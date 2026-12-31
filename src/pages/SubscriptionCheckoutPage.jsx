import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useAuth } from '../context/AuthContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { loadRazorpayScript } from '../utils/razorpay';
import {
  getMinStartDateIso,
  isSundayIso,
  generateDeliveryPreview,
  getCutoffMessage,
  formatShortDate,
} from '../utils/subscriptionDates';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import NotFoundPage from './NotFoundPage';
import { SUBSCRIPTION_PLAN_PAGES, LOCALITY_PAGES, SITE_URL } from '../data/seoPages';
import { getOfferValidityDates } from '../utils/productSchema';
import { trackBeginCheckout, trackPurchase } from '../utils/analytics';
import {
  GET_SUBSCRIPTION_PLAN,
  GET_MY_ADDRESSES,
  CREATE_SUBSCRIPTION_MUTATION,
  VERIFY_SUBSCRIPTION_PAYMENT_MUTATION,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import { Check, ArrowLeft, Calendar, Clock, MapPin, ShieldCheck, AlertCircle, Plus } from 'lucide-react';

function getSavedZonePincode() {
  try {
    const raw = localStorage.getItem('fj_selected_zone');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.pincode) return String(parsed.pincode);
    }
  } catch {
    // ignore storage errors
  }
  return '';
}

export default function SubscriptionCheckoutPage() {
  const { slug } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const slotQuery = searchParams.get('slot');
  const routeSlot = slotQuery || location.state?.slot;
  const initialSlot = routeSlot === 'SLOT_8_9_AM' ? 'SLOT_8_9_AM' : 'SLOT_6_8_AM';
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

  const minStartDate = useMemo(
    () => getMinStartDateIso(plan?.deliveryDays),
    [plan?.deliveryDays],
  );

  const [startDate, setStartDate] = useState(() => getMinStartDateIso());
  const [timeSlot, setTimeSlot] = useState(initialSlot);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [useManualAddress, setUseManualAddress] = useState(false);
  const [manualAddress, setManualAddress] = useState('');
  const [pincode, setPincode] = useState(() => getSavedZonePincode());
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (startDate < minStartDate) {
      setStartDate(minStartDate);
    }
  }, [minStartDate, startDate]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId && !useManualAddress) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
      setPincode(def.pincode || getSavedZonePincode());
    }
  }, [addresses, selectedAddressId, useManualAddress]);

  const matchedSeoPlan = useMemo(
    () => SUBSCRIPTION_PLAN_PAGES.find((p) => p.slug === slug),
    [slug],
  );
  const fallbackPlan = useMemo(() => {
    if (!matchedSeoPlan) return null;
    return {
      ...matchedSeoPlan,
      description: matchedSeoPlan.lead || matchedSeoPlan.description,
      features: matchedSeoPlan.highlights || [],
      deliveryDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    };
  }, [matchedSeoPlan]);
  const effectivePlan = plan || fallbackPlan;

  const schedulePreview = useMemo(() => {
    if (!effectivePlan) return null;
    return generateDeliveryPreview(startDate, effectivePlan.durationDays, effectivePlan.deliveryDays);
  }, [effectivePlan, startDate]);

  const sundaySelected = isSundayIso(startDate);
  const cutoffHint = useMemo(() => getCutoffMessage(), []);
  const returnToPath = `/subscribe/${slug}`;
  const loginHref = `/login?redirect=${encodeURIComponent(returnToPath)}`;
  const registerHref = `/register?redirect=${encodeURIComponent(returnToPath)}`;

  const handleSlotChange = (nextSlot) => {
    setTimeSlot(nextSlot);
  };

  const handleSelectAddress = (addr) => {
    setUseManualAddress(false);
    setSelectedAddressId(addr.id);
    setPincode(addr.pincode || '');
  };

  const handleStartSubscription = async (e) => {
    e.preventDefault();
    if (!plan?.id) {
      toast.error('Subscription plan is still loading. Please try again in a moment.');
      return;
    }
    if (!isAuthenticated) {
      toast.error('Please sign in to activate your subscription');
      navigate(loginHref);
      return;
    }

    let finalAddress = manualAddress.trim();
    let finalPincode = pincode.trim();

    if (!useManualAddress && selectedAddressId && addresses.length > 0) {
      const addr = addresses.find((a) => a.id === selectedAddressId);
      if (addr) {
        finalAddress = `${addr.addressLine1}${addr.addressLine2 ? ', ' + addr.addressLine2 : ''}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
        finalPincode = String(addr.pincode || '').trim();
      }
    }

    if (!finalAddress) {
      toast.error('Please provide your Kolkata delivery address');
      return;
    }

    if (!/^\d{6}$/.test(finalPincode)) {
      toast.error('Please enter a valid 6-digit Kolkata pincode');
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

      const subItem = {
        id: plan.slug || plan.id,
        name: plan.name,
        category: 'Subscription Plan',
        price: Number(plan.price),
        quantity: 1,
      };
      trackBeginCheckout([subItem], Number(plan.price));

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
        navigate('/dashboard?tab=subscriptions');
        return;
      }

      // Ensure Razorpay SDK is lazily loaded before opening live/test checkout
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        toast.error(
          'Could not load Razorpay checkout. Your pending subscription is saved in My Subscriptions to retry payment.',
        );
        setIsSubmitting(false);
        navigate('/dashboard?tab=subscriptions');
        return;
      }

      // Live/Test Razorpay checkout modal
      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'Fruit Junction',
        description: `${plan.name} (${plan.durationDays} Mon–Sat deliveries)`,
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
            trackPurchase({
              transactionId: subscription.id,
              value: Number(plan.price),
              items: [subItem],
              paymentMethod: 'RAZORPAY',
            });
            navigate('/dashboard?tab=subscriptions');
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

  const siblingPlans = SUBSCRIPTION_PLAN_PAGES.filter((p) => p.slug !== slug);

  const planSchema = useMemo(() => {
    if (!effectivePlan) return null;
    const planPrice = Number(effectivePlan.price || 0);
    const { validFrom, priceValidUntil } = getOfferValidityDates();
    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Morning Plans', item: `${SITE_URL}/plans` },
          { '@type': 'ListItem', position: 3, name: effectivePlan.name, item: `${SITE_URL}/subscribe/${slug || ''}` },
        ],
      },
      {
        '@type': 'Offer',
        name: `${effectivePlan.name} — Fruit Junction Kolkata`,
        description: matchedSeoPlan?.lead || effectivePlan.description,
        priceCurrency: 'INR',
        price: planPrice,
        validFrom,
        priceValidUntil,
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/subscribe/${slug || ''}`,
      },
    ];
    if (matchedSeoPlan?.faqs?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: matchedSeoPlan.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }, [effectivePlan, matchedSeoPlan, slug]);

  if (!effectivePlan && !loadingPlan) {
    return <NotFoundPage />;
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--surface-canvas)' }}>
      <SEO
        title={
          matchedSeoPlan?.title ||
          (effectivePlan ? `${effectivePlan.name} | Fruit Junction Kolkata` : 'Morning Subscription | Fruit Junction')
        }
        description={
          matchedSeoPlan?.description ||
          (effectivePlan
            ? `Subscribe to ${effectivePlan.name} (${effectivePlan.durationDays} Mon–Sat drops, ₹${Number(effectivePlan.price).toLocaleString('en-IN')}) delivered 6–9 AM in Kolkata.`
            : 'Start a morning fruit, salad & juice subscription across Kolkata.')
        }
        path={`/subscribe/${slug || ''}`}
        noindex={Boolean(slotQuery)}
        schema={planSchema}
      />
      <Header />
      <main style={{ flex: 1, maxWidth: '960px', width: '100%', margin: '0 auto', padding: 'calc(var(--header-h) + var(--safe-top) + 1rem) 1rem calc(3.5rem + var(--safe-bottom))' }}>
        <Link
          to="/plans"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', textDecoration: 'none', fontWeight: 600, marginBottom: '1.5rem' }}
        >
          <ArrowLeft size={16} /> Back to Plans
        </Link>

        {!effectivePlan && loadingPlan && <p style={{ color: '#64748b' }}>Loading plan details...</p>}
        {planError && (
          <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '1rem 1.25rem', borderRadius: '12px', marginBottom: '1rem' }}>
            Could not reach live checkout right now. Plan details are shown below — please refresh shortly to activate.
          </div>
        )}

        {effectivePlan && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.25rem', alignItems: 'start' }}>
            {/* Left: Plan Summary */}
            <div style={{ background: '#fff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {effectivePlan.badge ? (
                  <span style={{ display: 'inline-block', background: '#fff7ed', color: '#ea580c', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.7rem', borderRadius: '999px' }}>
                    {effectivePlan.badge}
                  </span>
                ) : <span />}
                <Link to="/plans" style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ea580c', textDecoration: 'none' }}>
                  Switch plan
                </Link>
              </div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>{effectivePlan.name}</h1>
              <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>{effectivePlan.description}</p>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f172a' }}>
                  ₹{Number(effectivePlan.price).toLocaleString('en-IN')}
                </span>
                <span style={{ color: '#64748b', fontWeight: 600 }}>/{effectivePlan.periodLabel}</span>
              </div>

              <p style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 700, marginBottom: '1.25rem' }}>
                {effectivePlan.durationDays} Mon–Sat morning drops (~₹{Math.round(effectivePlan.price / effectivePlan.durationDays)}/drop) · Sundays off
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {(effectivePlan.features || []).map((f, i) => (
                  <li key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.9rem', color: '#334155' }}>
                    <Check size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {schedulePreview?.startDate && (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.85rem 1rem', fontSize: '0.84rem', color: '#334155' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>Estimated Schedule Preview</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <span style={{ color: '#64748b' }}>First drop</span>
                    <strong>{formatShortDate(schedulePreview.startDate)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <span style={{ color: '#64748b' }}>Estimated end</span>
                    <strong>{formatShortDate(schedulePreview.endDate)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.4rem', marginTop: '0.4rem', borderTop: '1px dashed #cbd5e1' }}>
                    <span style={{ color: '#64748b' }}>Morning delivery</span>
                    <strong style={{ color: '#16a34a' }}>FREE</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Schedule & Address Form */}
            <form
              onSubmit={handleStartSubscription}
              style={{ background: '#fff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
            >
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Set Up Your Morning Delivery</h2>

              {!isAuthenticated && (
                <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '0.85rem 1rem', borderRadius: '10px', fontSize: '0.88rem', color: '#9a3412' }}>
                  Please <Link to={loginHref} style={{ color: '#ea580c', fontWeight: 700 }}>log in</Link> or <Link to={registerHref} style={{ color: '#ea580c', fontWeight: 700 }}>create an account</Link> to activate your subscription — you will return straight to this plan.
                </div>
              )}

              <div>
                <label htmlFor="sub-start-date" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem' }}>
                  <Calendar size={15} /> Start Date (Mon–Sat)
                </label>
                <input
                  id="sub-start-date"
                  type="date"
                  value={startDate}
                  min={minStartDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
                />
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                  {cutoffHint}
                </p>
                {sundaySelected && (
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.8rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                    <AlertCircle size={14} /> No drops on Sundays — your first delivery will automatically start on Monday ({formatShortDate(schedulePreview?.startDate)}).
                  </p>
                )}
              </div>

              <div>
                <label id="sub-slot-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem' }}>
                  <Clock size={15} /> Morning Time Slot
                </label>
                <div role="radiogroup" aria-labelledby="sub-slot-label" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  {[
                    { value: 'SLOT_6_8_AM', label: '6:00 – 8:00 AM' },
                    { value: 'SLOT_8_9_AM', label: '8:00 – 9:00 AM' },
                  ].map((s) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={timeSlot === s.value}
                      key={s.value}
                      onClick={() => handleSlotChange(s.value)}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem', color: '#334155', margin: 0 }}>
                    <MapPin size={15} /> Delivery Address (Kolkata)
                  </label>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setUseManualAddress((prev) => !prev);
                        if (!useManualAddress) setPincode(getSavedZonePincode());
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', border: 'none', background: 'none', color: '#ea580c', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', padding: 0 }}
                    >
                      <Plus size={13} /> {useManualAddress ? 'Use saved address' : 'Enter different address'}
                    </button>
                  )}
                </div>
                {addresses.length > 0 && !useManualAddress ? (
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
                      inputMode="numeric"
                      maxLength={6}
                      pattern="\d{6}"
                      placeholder="Kolkata Pincode (e.g., 700091)"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="sub-notes" style={{ fontWeight: 700, fontSize: '0.88rem', color: '#334155', marginBottom: '0.4rem', display: 'block' }}>
                  Delivery / Dietary Note (Optional)
                </label>
                <input
                  id="sub-notes"
                  type="text"
                  placeholder="e.g., Leave at security gate / No papaya / Sugar-free"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isOnline || !isAuthenticated || !plan?.id}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  padding: '0.85rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: !isAuthenticated ? '#94a3b8' : 'var(--citrus-orange)',
                  color: '#fff',
                  fontSize: '1rem',
                  fontWeight: 800,
                  cursor: isSubmitting || !isOnline || !isAuthenticated || !plan?.id ? 'not-allowed' : 'pointer',
                  boxShadow: isAuthenticated ? 'var(--shadow-citrus)' : 'none',
                }}
              >
                {!isOnline
                  ? 'Offline — reconnect to subscribe'
                  : !isAuthenticated
                    ? 'Sign in above to continue'
                    : !plan?.id
                      ? loadingPlan
                        ? 'Syncing live pricing...'
                        : 'Checkout temporarily unavailable'
                      : isSubmitting
                        ? 'Activating...'
                        : `Pay ₹${Number(effectivePlan.price).toLocaleString('en-IN')} & Activate`}
              </button>

              <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                <ShieldCheck size={14} color="#16a34a" /> One-time prepaid pass via Razorpay • Pause or skip before 8 PM IST
              </p>
            </form>
          </div>
        )}

        {matchedSeoPlan && (
          <section
            aria-label={`${matchedSeoPlan.name} plan guide and FAQs`}
            style={{
              marginTop: '1.75rem',
              background: '#fff',
              borderRadius: '20px',
              padding: '1.75rem',
              border: '1px solid #e2e8f0',
              display: 'grid',
              gap: '1.5rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.4rem' }}>
                About the {matchedSeoPlan.name} Pass (₹{matchedSeoPlan.price.toLocaleString('en-IN')})
              </h2>
              <p style={{ color: '#475569', fontSize: '0.94rem', lineHeight: 1.6, margin: 0 }}>
                {matchedSeoPlan.lead} {matchedSeoPlan.idealFor}
              </p>
            </div>

            {matchedSeoPlan.highlights?.length > 0 && (
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.5rem' }}>
                  What You Get Every Mon–Sat Morning
                </h3>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#334155', fontSize: '0.9rem', lineHeight: 1.65 }}>
                  {matchedSeoPlan.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {matchedSeoPlan.sampleRotation?.length > 0 && (
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.5rem' }}>
                  Sample Morning Rotation
                </h3>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#334155', fontSize: '0.9rem', lineHeight: 1.65 }}>
                  {matchedSeoPlan.sampleRotation.map((row) => (
                    <li key={row}>{row}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.5rem' }}>
                Serviceable Kolkata Morning Zones
              </h3>
              <p style={{ color: '#475569', fontSize: '0.88rem', lineHeight: 1.55, margin: '0 0 0.6rem' }}>
                Free morning delivery (6:00–8:00 AM or 8:00–9:00 AM) across all serviceable Kolkata neighborhoods:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {LOCALITY_PAGES.map((loc) => (
                  <Link
                    key={loc.slug}
                    to={loc.path}
                    style={{ fontSize: '0.82rem', fontWeight: 600, color: '#9a3412', background: '#fff7ed', padding: '0.35rem 0.7rem', borderRadius: '999px', textDecoration: 'none' }}
                  >
                    {loc.name} ({loc.pincode})
                  </Link>
                ))}
              </div>
            </div>

            {matchedSeoPlan.faqs?.length > 0 && (
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.6rem' }}>
                  {matchedSeoPlan.name} FAQs
                </h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {matchedSeoPlan.faqs.map((faq) => (
                    <div key={faq.q} style={{ background: '#f8fafc', borderRadius: '12px', padding: '0.85rem 1rem' }}>
                      <strong style={{ display: 'block', fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.25rem' }}>
                        {faq.q}
                      </strong>
                      <span style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.55 }}>{faq.a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.5rem' }}>
                Explore Other Morning Passes
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                {siblingPlans.map((sp) => (
                  <Link
                    key={sp.slug}
                    to={sp.path}
                    style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', border: '1px solid #cbd5e1', padding: '0.4rem 0.75rem', borderRadius: '10px', textDecoration: 'none' }}
                  >
                    {sp.name} (₹{sp.price.toLocaleString('en-IN')})
                  </Link>
                ))}
                <Link
                  to="/plans"
                  style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ea580c', border: '1px solid #fed7aa', background: '#fff7ed', padding: '0.4rem 0.75rem', borderRadius: '10px', textDecoration: 'none' }}
                >
                  Compare all plans →
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
