import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useAuth } from '../context/AuthContext';
import { loadRazorpayScript } from '../utils/razorpay';
import {
  GET_MY_SUBSCRIPTIONS,
  SKIP_SUBSCRIPTION_DAY_MUTATION,
  PAUSE_SUBSCRIPTION_MUTATION,
  RESUME_SUBSCRIPTION_MUTATION,
  RETRY_SUBSCRIPTION_PAYMENT_MUTATION,
  VERIFY_SUBSCRIPTION_PAYMENT_MUTATION,
  CANCEL_SUBSCRIPTION_MUTATION,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import { Calendar, Pause, Play, SkipForward, Clock, MapPin, CreditCard, X } from 'lucide-react';

function getTomorrowIso() {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  return dt.toISOString().slice(0, 10);
}

const SLOT_LABELS = {
  SLOT_6_8_AM: '6:00 – 8:00 AM',
  SLOT_8_9_AM: '8:00 – 9:00 AM',
};

const BADGE_STYLES = {
  ACTIVE: { bg: '#dcfce7', color: '#166534' },
  PAUSED: { bg: '#fef9c3', color: '#854d0e' },
  COMPLETED: { bg: '#e0f2fe', color: '#075985' },
  PENDING_PAYMENT: { bg: '#ffedd5', color: '#9a3412' },
  CANCELLED: { bg: '#fee2e2', color: '#991b1b' },
};

export default function MySubscriptionsTab() {
  const { user } = useAuth();
  const { data, loading, refetch } = useQuery(GET_MY_SUBSCRIPTIONS, {
    fetchPolicy: 'network-only',
  });
  const subscriptions = data?.mySubscriptions || [];

  const [skipDay] = useMutation(SKIP_SUBSCRIPTION_DAY_MUTATION);
  const [pauseSub] = useMutation(PAUSE_SUBSCRIPTION_MUTATION);
  const [resumeSub] = useMutation(RESUME_SUBSCRIPTION_MUTATION);
  const [retryPayment] = useMutation(RETRY_SUBSCRIPTION_PAYMENT_MUTATION);
  const [verifySubscriptionPayment] = useMutation(VERIFY_SUBSCRIPTION_PAYMENT_MUTATION);
  const [cancelSub] = useMutation(CANCEL_SUBSCRIPTION_MUTATION);
  const [busyId, setBusyId] = useState(null);

  const handleCompletePayment = async (sub) => {
    setBusyId(`pay-${sub.id}`);
    try {
      const { data: retryData } = await retryPayment({
        variables: { subscriptionId: sub.id },
      });
      const resp = retryData?.retrySubscriptionPayment;
      if (!resp) throw new Error('Could not initiate payment');

      const { razorpayOrderId, amount, currency, keyId } = resp;
      const isSimulated =
        razorpayOrderId.startsWith('sub_sim_') ||
        razorpayOrderId.startsWith('sub_mock_');

      if (isSimulated) {
        await verifySubscriptionPayment({
          variables: {
            input: {
              subscriptionId: sub.id,
              razorpayOrderId,
              razorpayPaymentId: `pay_sim_${Date.now()}`,
              razorpaySignature: 'simulated_sig',
            },
          },
        });
        toast.success('Subscription activated! Your morning deliveries are scheduled.');
        refetch();
        setBusyId(null);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        toast.error('Could not load Razorpay checkout. Please check your connection and retry.');
        setBusyId(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'Fruit Junction',
        description: `${sub.plan?.name || 'Subscription'} (${sub.totalDeliveries} morning deliveries)`,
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
                  subscriptionId: sub.id,
                  razorpayOrderId: paymentResponse.razorpay_order_id,
                  razorpayPaymentId: paymentResponse.razorpay_payment_id,
                  razorpaySignature: paymentResponse.razorpay_signature,
                },
              },
            });
            toast.success('Payment verified! Subscription is now active.');
            refetch();
          } catch (err) {
            toast.error(err?.message || 'Payment verification failed');
          } finally {
            setBusyId(null);
          }
        },
        modal: {
          ondismiss: () => setBusyId(null),
        },
      });
      rzp.on('payment.failed', (respErr) => {
        toast.error(respErr?.error?.description || 'Payment failed. Please try again.');
        setBusyId(null);
      });
      rzp.open();
    } catch (err) {
      toast.error(err?.message || 'Could not start payment');
      setBusyId(null);
    }
  };

  const handleCancelPending = async (subscriptionId) => {
    setBusyId(`cancel-${subscriptionId}`);
    try {
      await cancelSub({ variables: { subscriptionId } });
      toast.success('Pending subscription cancelled.');
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Could not cancel subscription');
    } finally {
      setBusyId(null);
    }
  };

  const handleSkip = async (subscriptionId, deliveryDate) => {
    setBusyId(`${subscriptionId}-${deliveryDate}`);
    try {
      await skipDay({ variables: { subscriptionId, deliveryDate } });
      toast.success(`Skipped ${deliveryDate}. Your delivery rolled over automatically.`);
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Could not skip this date');
    } finally {
      setBusyId(null);
    }
  };

  const handlePause = async (subscriptionId) => {
    setBusyId(subscriptionId);
    try {
      await pauseSub({ variables: { subscriptionId } });
      toast.success('Subscription paused. Resume anytime with no lost days.');
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Could not pause subscription');
    } finally {
      setBusyId(null);
    }
  };

  const handleResume = async (subscriptionId) => {
    setBusyId(subscriptionId);
    try {
      await resumeSub({
        variables: { subscriptionId, resumeDate: getTomorrowIso() },
      });
      toast.success('Subscription resumed!');
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Could not resume subscription');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <p style={{ color: '#64748b', padding: '1rem 0' }}>Loading your subscriptions...</p>;
  }

  if (subscriptions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: '#f8fafc', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
        <Calendar size={36} color="#ea580c" style={{ marginBottom: '0.75rem' }} />
        <h3 style={{ margin: '0 0 0.4rem', color: '#0f172a' }}>No active subscriptions yet</h3>
        <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
          Try our 7-Day Fresh Trial or flagship ₹3,000/mo Health Routine box.
        </p>
        <Link
          to="/#subscription"
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #ea580c, #f97316)',
            color: '#fff',
            fontWeight: 700,
            padding: '0.7rem 1.4rem',
            borderRadius: '10px',
            textDecoration: 'none',
          }}
        >
          Browse Plans
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {subscriptions.map((sub) => {
        const badge = BADGE_STYLES[sub.status] || BADGE_STYLES.ACTIVE;
        const pct =
          sub.totalDeliveries > 0
            ? Math.min(100, Math.round((sub.completedDeliveries / sub.totalDeliveries) * 100))
            : 0;
        const upcoming = (sub.deliveries || [])
          .filter((d) => d.status === 'SCHEDULED' || d.status === 'OUT_FOR_DELIVERY')
          .slice(0, 7);

        return (
          <div
            key={sub.id}
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                  {sub.plan?.name || 'Fruit Junction Plan'}
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  {sub.startDate} → {sub.endDate} • ₹{Number(sub.amountPaid).toLocaleString('en-IN')}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <span style={{ background: badge.bg, color: badge.color, fontWeight: 700, fontSize: '0.75rem', padding: '0.3rem 0.75rem', borderRadius: '999px' }}>
                  {sub.status.replace(/_/g, ' ')}
                </span>
                {sub.status === 'PENDING_PAYMENT' && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === `pay-${sub.id}`}
                      onClick={() => handleCompletePayment(sub)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.85rem', borderRadius: '8px', border: 'none', background: '#ea580c', color: '#fff', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      <CreditCard size={14} /> {busyId === `pay-${sub.id}` ? 'Opening...' : 'Complete Payment'}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === `cancel-${sub.id}`}
                      onClick={() => handleCancelPending(sub.id)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.4rem 0.7rem', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                    >
                      <X size={14} /> Cancel
                    </button>
                  </>
                )}
                {sub.status === 'ACTIVE' && (
                  <button
                    type="button"
                    disabled={busyId === sub.id}
                    onClick={() => handlePause(sub.id)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    <Pause size={14} /> Pause
                  </button>
                )}
                {sub.status === 'PAUSED' && (
                  <button
                    type="button"
                    disabled={busyId === sub.id}
                    onClick={() => handleResume(sub.id)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.8rem', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    <Play size={14} /> Resume
                  </button>
                )}
              </div>
            </div>

            {/* Progress */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                <span>{sub.completedDeliveries} delivered • {sub.remainingDeliveries} remaining</span>
                <span>{pct}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #ea580c, #16a34a)', borderRadius: '999px' }} />
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.84rem', color: '#475569', marginBottom: '1rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={14} color="#ea580c" /> {SLOT_LABELS[sub.timeSlot] || sub.timeSlot}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <MapPin size={14} color="#16a34a" /> {sub.deliveryAddress}
              </span>
              {sub.paymentStatus && (
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.18rem 0.55rem',
                    borderRadius: '999px',
                    background:
                      sub.paymentStatus === 'PAID'
                        ? '#dcfce7'
                        : sub.paymentStatus === 'FAILED'
                          ? '#fee2e2'
                          : '#fef3c7',
                    color:
                      sub.paymentStatus === 'PAID'
                        ? '#166534'
                        : sub.paymentStatus === 'FAILED'
                          ? '#991b1b'
                          : '#92400e',
                  }}
                >
                  Payment: {sub.paymentStatus}
                  {sub.razorpayPaymentId ? ` (${sub.razorpayPaymentId})` : ''}
                </span>
              )}
            </div>

            {/* Upcoming 7 Scheduled Deliveries */}
            {sub.status === 'ACTIVE' && upcoming.length > 0 && (
              <div>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', margin: '0 0 0.5rem' }}>
                  Upcoming deliveries (skip before 8:00 PM IST — skipped days roll over automatically):
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {upcoming.map((d) => (
                    <div
                      key={d.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '0.4rem 0.65rem',
                        fontSize: '0.82rem',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{d.deliveryDate}</span>
                      {d.status === 'SCHEDULED' && (
                        <button
                          type="button"
                          disabled={busyId === `${sub.id}-${d.deliveryDate}`}
                          onClick={() => handleSkip(sub.id, d.deliveryDate)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            border: 'none',
                            background: '#fff7ed',
                            color: '#ea580c',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            padding: '0.2rem 0.45rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <SkipForward size={12} /> Skip
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sub.remainingDeliveries <= 4 && sub.status === 'ACTIVE' && sub.plan?.slug && (
              <div style={{ marginTop: '1rem', padding: '0.7rem 1rem', background: '#fff7ed', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#9a3412', fontWeight: 600 }}>
                  Running low on deliveries! Renew now so your morning habit doesn’t break.
                </span>
                <Link
                  to={`/subscribe/${sub.plan.slug}`}
                  style={{ background: '#ea580c', color: '#fff', fontWeight: 700, fontSize: '0.82rem', padding: '0.4rem 0.9rem', borderRadius: '8px', textDecoration: 'none' }}
                >
                  Renew Plan
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
