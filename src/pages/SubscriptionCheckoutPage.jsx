import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useAuth } from '../context/AuthContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { loadRazorpayScript } from '../utils/razorpay';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
  GET_SUBSCRIPTION_PLAN,
  GET_MY_ADDRESSES,
  CREATE_SUBSCRIPTION_MUTATION,
  VERIFY_SUBSCRIPTION_PAYMENT_MUTATION,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import { Check, ArrowLeft, Calendar, Clock, MapPin, ShieldCheck } from 'lucide-react';

function getTomorrowIso() {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  return dt.toISOString().slice(0, 10);
}

export default function SubscriptionCheckoutPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const initialSlot =
    searchParams.get('slot') === 'SLOT_8_9_AM' ? 'SLOT_8_9_AM' : 'SLOT_6_8_AM';
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isOnline = useNetworkStatus();

  const { data: planData, loading: loadingPlan, error: planError } = useQuery(
    GET_SUBSCRIPTION_PLAN,
    { variables: { slug } },
  );
  const plan = planData?.subscriptionPlan;

  const { data: addrData } = useQuery(GET_MY_ADDRESSES, {
    skip: !isAuthenticated,
    fetchPolicy: 'network-only',
  });
  const addresses = useMemo(() => addrData?.myAddresses || [], [addrData]);

  const [createSubscription] = useMutation(CREATE_SUBSCRIPTION_MUTATION);
  const [verifySubscriptionPayment] = useMutation(VERIFY_SUBSCRIPTION_PAYMENT_MUTATION);

  const [startDate, setStartDate] = useState(getTomorrowIso());
  const [timeSlot, setTimeSlot] = useState(initialSlot);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
      setPincode(def.pincode || '');
    }
  }, [addresses, selectedAddressId]);

  const handleSelectAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setPincode(addr.pincode || '');
  };

  const handleStartSubscription = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to start a subscription');
      navigate('/login');
      return;
    }

    let finalAddress = manualAddress.trim();
    let finalPincode = pincode.trim();

    if (selectedAddressId && addresses.length > 0) {
      const addr = addresses.find((a) => a.id === selectedAddressId);
      if (addr) {
        finalAddress = `${addr.addressLine1}${addr.addressLine2 ? ', ' + addr.addressLine2 : ''}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
        finalPincode = addr.pincode;
      }
    }

    if (!finalAddress || !finalPincode) {
      toast.error('Please provide your Kolkata delivery address and pincode');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await createSubscription({
        variables: {
          input: {
            planId: plan.id,
            startDate,
            timeSlot,
            deliveryAddress: finalAddress,
            pincode: finalPincode,
            notes: notes.trim() || undefined,
          },
        },
      });

      const resp = data?.createSubscription;
      if (!resp) throw new Error('Could not initiate subscription');

      const { subscription, razorpayOrderId, amount, currency, keyId } = resp;

      const isSimulated =
        razorpayOrderId.startsWith('sub_sim_') ||
        razorpayOrderId.startsWith('sub_mock_');

      // Simulation mode (only when backend explicitly returns a simulated order ID)
      if (isSimulated) {
        await verifySubscriptionPayment({
          variables: {
            input: {
              subscriptionId: subscription.id,
              razorpayOrderId,
              razorpayPaymentId: `pay_sim_${Date.now()}`,
              razorpaySignature: 'simulated_sig',
            },
          },
        });
        toast.success('Subscription activated! Your morning deliveries are scheduled.');
        navigate('/dashboard');
        return;
      }

      // Ensure Razorpay SDK is lazily loaded before opening live/test checkout
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        toast.error(
          'Could not load Razorpay checkout. Your pending subscription is saved in your dashboard to retry payment.',
        );
        setIsSubmitting(false);
        navigate('/dashboard');
        return;
      }

      // Live/Test Razorpay checkout modal
      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'Fruit Junction',
        description: `${plan.name} (${plan.durationDays} morning deliveries)`,
        order_id: razorpayOrderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phoneNumber ? String(user.phoneNumber) : '',
        },
        theme: { color: '#ea580c' },
        handler: async (paymentResponse) => {
          try {
            await verifySubscriptionPayment({
              variables: {
                input: {
                  subscriptionId: subscription.id,
                  razorpayOrderId: paymentResponse.razorpay_order_id,
                  razorpayPaymentId: paymentResponse.razorpay_payment_id,
                  razorpaySignature: paymentResponse.razorpay_signature,
                },
              },
            });
            toast.success('Payment verified! Subscription is now active.');
            navigate('/dashboard');
          } catch (err) {
            toast.error(err?.message || 'Payment verification failed');
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            toast.info('Payment cancelled. You can complete it anytime from My Subscriptions.');
            setIsSubmitting(false);
          },
        },
      });
      rzp.on('payment.failed', (respErr) => {
        const desc = respErr?.error?.description || 'Payment failed. Please try again.';
        toast.error(desc);
        setIsSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      toast.error(err?.message || 'Failed to start subscription');
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--surface-canvas)' }}>
      <Header />
      <main style={{ flex: 1, maxWidth: '960px', width: '100%', margin: '0 auto', padding: 'calc(var(--header-h) + var(--safe-top) + 1rem) 1rem calc(3.5rem + var(--safe-bottom))' }}>
        <Link
          to="/#subscription"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', textDecoration: 'none', fontWeight: 600, marginBottom: '1.5rem' }}
        >
          <ArrowLeft size={16} /> Back to Plans
        </Link>

        {loadingPlan && <p style={{ color: '#64748b' }}>Loading plan details...</p>}
        {planError && (
          <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '1rem 1.25rem', borderRadius: '12px' }}>
            Could not load this subscription plan. Please make sure the server is running and try again.
          </div>
        )}

        {plan && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.25rem', alignItems: 'start' }}>
            {/* Left: Plan Summary */}
            <div style={{ background: '#fff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0' }}>
              {plan.badge && (
                <span style={{ display: 'inline-block', background: '#fff7ed', color: '#ea580c', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.7rem', borderRadius: '999px', marginBottom: '0.75rem' }}>
                  {plan.badge}
                </span>
              )}
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>{plan.name}</h1>
              <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>{plan.description}</p>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f172a' }}>
                  ₹{Number(plan.price).toLocaleString('en-IN')}
                </span>
                <span style={{ color: '#64748b', fontWeight: 600 }}>/{plan.periodLabel}</span>
              </div>

              <p style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 700, marginBottom: '1.25rem' }}>
                {plan.durationDays} morning deliveries (~₹{Math.round(plan.price / plan.durationDays)}/drop)
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {(plan.features || []).map((f, i) => (
                  <li key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.9rem', color: '#334155' }}>
                    <Check size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Schedule & Address Form */}
            <form
              onSubmit={handleStartSubscription}
              style={{ background: '#fff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
            >
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Set Up Your Morning Delivery</h2>

              {!isAuthenticated && (
                <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '0.85rem 1rem', borderRadius: '10px', fontSize: '0.88rem', color: '#9a3412' }}>
                  Please <Link to="/login" style={{ color: '#ea580c', fontWeight: 700 }}>log in</Link> or <Link to="/register" style={{ color: '#ea580c', fontWeight: 700 }}>create an account</Link> to activate your subscription.
                </div>
              )}

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem' }}>
                  <Calendar size={15} /> Start Date (orders lock at 8 PM IST)
                </label>
                <input
                  type="date"
                  value={startDate}
                  min={getTomorrowIso()}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem' }}>
                  <Clock size={15} /> Morning Time Slot
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  {[
                    { value: 'SLOT_6_8_AM', label: '6:00 – 8:00 AM' },
                    { value: 'SLOT_8_9_AM', label: '8:00 – 9:00 AM' },
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.value}
                      onClick={() => setTimeSlot(s.value)}
                      style={{
                        padding: '0.7rem',
                        borderRadius: '10px',
                        border: timeSlot === s.value ? '2px solid #ea580c' : '1px solid #cbd5e1',
                        background: timeSlot === s.value ? '#fff7ed' : '#fff',
                        color: timeSlot === s.value ? '#c2410c' : '#334155',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem' }}>
                  <MapPin size={15} /> Delivery Address (Kolkata)
                </label>
                {addresses.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        onClick={() => handleSelectAddress(addr)}
                        style={{
                          padding: '0.75rem',
                          borderRadius: '10px',
                          border: selectedAddressId === addr.id ? '2px solid #ea580c' : '1px solid #e2e8f0',
                          background: selectedAddressId === addr.id ? '#fff7ed' : '#f8fafc',
                          cursor: 'pointer',
                          fontSize: '0.86rem',
                          color: '#334155',
                        }}
                      >
                        <strong>{addr.label}</strong> — {addr.addressLine1}, {addr.city} ({addr.pincode})
                      </label>
                    ))}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <textarea
                      rows={2}
                      placeholder="Flat / Tower, Society name, Street, Kolkata"
                      value={manualAddress}
                      onChange={(e) => setManualAddress(e.target.value)}
                      required
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                    <input
                      type="text"
                      placeholder="Kolkata Pincode (e.g., 700091)"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      required
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem', display: 'block' }}>
                  Delivery / Dietary Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Leave at security gate / No papaya / Sugar-free"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isOnline}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  padding: '0.85rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: 'var(--citrus-orange)',
                  color: '#fff',
                  fontSize: '1rem',
                  fontWeight: 800,
                  cursor: isSubmitting || !isOnline ? 'not-allowed' : 'pointer',
                  boxShadow: 'var(--shadow-citrus)',
                }}
              >
                {!isOnline
                  ? 'Offline — reconnect to subscribe'
                  : isSubmitting
                    ? 'Activating...'
                    : `Pay ₹${Number(plan.price).toLocaleString('en-IN')} & Activate`}
              </button>

              <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                <ShieldCheck size={14} color="#16a34a" /> Secured by Razorpay • Pause or skip anytime before 8 PM
              </p>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
