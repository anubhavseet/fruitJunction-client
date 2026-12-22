import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useAuth } from '../context/AuthContext';
import { loadRazorpayScript } from '../utils/razorpay';
import {
  getMinStartDateIso,
  canSkipDeliveryDate,
  formatShortDate,
  isSundayIso,
} from '../utils/subscriptionDates';
import {
  GET_MY_SUBSCRIPTIONS,
  SKIP_SUBSCRIPTION_DAY_MUTATION,
  PAUSE_SUBSCRIPTION_MUTATION,
  RESUME_SUBSCRIPTION_MUTATION,
  RETRY_SUBSCRIPTION_PAYMENT_MUTATION,
  VERIFY_SUBSCRIPTION_PAYMENT_MUTATION,
  CANCEL_SUBSCRIPTION_MUTATION,
  UPDATE_SUBSCRIPTION_PREFERENCES_MUTATION,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import {
  Calendar,
  Pause,
  Play,
  SkipForward,
  Clock,
  MapPin,
  CreditCard,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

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

const DELIVERY_PILL_STYLES = {
  DELIVERED: { bg: '#dcfce7', color: '#166534' },
  OUT_FOR_DELIVERY: { bg: '#dbeafe', color: '#1d4ed8' },
  SCHEDULED: { bg: '#f8fafc', color: '#0f172a' },
  SKIPPED: { bg: '#e2e8f0', color: '#475569' },
  MISSED: { bg: '#fee2e2', color: '#991b1b' },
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
  const [updatePreferences] = useMutation(UPDATE_SUBSCRIPTION_PREFERENCES_MUTATION);

  const [busyId, setBusyId] = useState(null);
  const [editingPrefsId, setEditingPrefsId] = useState(null);
  const [prefsDraft, setPrefsDraft] = useState({ timeSlot: 'SLOT_6_8_AM', notes: '' });
  const [resumingId, setResumingId] = useState(null);
  const [resumeDateDraft, setResumeDateDraft] = useState(() => getMinStartDateIso());
  const [expandedHistoryIds, setExpandedHistoryIds] = useState({});

  const minResumeDate = getMinStartDateIso();

  const toggleHistory = (subId) => {
    setExpandedHistoryIds((prev) => ({ ...prev, [subId]: !prev[subId] }));
  };

  const openPrefs = (sub) => {
    setEditingPrefsId(sub.id);
    setPrefsDraft({ timeSlot: sub.timeSlot || 'SLOT_6_8_AM', notes: sub.notes || '' });
  };

  const handleSavePrefs = async (subscriptionId) => {
    setBusyId(`prefs-${subscriptionId}`);
    try {
      await updatePreferences({
        variables: {
          input: {
            subscriptionId,
            timeSlot: prefsDraft.timeSlot,
            notes: prefsDraft.notes,
          },
        },
      });
      toast.success('Delivery preferences updated!');
      setEditingPrefsId(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Could not update preferences');
    } finally {
      setBusyId(null);
    }
  };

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
        description: `${sub.plan?.name || 'Subscription'} (${sub.totalDeliveries} Mon–Sat deliveries)`,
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
      toast.success(`Skipped ${formatShortDate(deliveryDate)}. Rolled over automatically.`);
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

  const handleConfirmResume = async (subscriptionId) => {
    const safeDate = resumeDateDraft < minResumeDate ? minResumeDate : resumeDateDraft;
    setBusyId(`resume-${subscriptionId}`);
    try {
      await resumeSub({
        variables: { subscriptionId, resumeDate: safeDate },
      });
      toast.success(`Subscription resumed starting ${formatShortDate(safeDate)}!`);
      setResumingId(null);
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
          Try our 7-Day Fresh Trial or flagship ₹3,000/mo Health Routine box (Mon–Sat morning drops).
        </p>
        <Link
          to="/plans"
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
        const allDeliveries = sub.deliveries || [];
        const upcoming = allDeliveries
          .filter((d) => d.status === 'SCHEDULED' || d.status === 'OUT_FOR_DELIVERY')
          .slice(0, 7);
        const showHistory = Boolean(expandedHistoryIds[sub.id]);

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
                  {formatShortDate(sub.startDate)} → {formatShortDate(sub.endDate)} • ₹{Number(sub.amountPaid).toLocaleString('en-IN')}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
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
                {(sub.status === 'ACTIVE' || sub.status === 'PAUSED') && (
                  <button
                    type="button"
                    onClick={() => (editingPrefsId === sub.id ? setEditingPrefsId(null) : openPrefs(sub))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    <SlidersHorizontal size={13} /> Preferences
                  </button>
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
                    onClick={() => {
                      setResumeDateDraft(minResumeDate);
                      setResumingId(resumingId === sub.id ? null : sub.id);
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.8rem', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    <Play size={14} /> Resume
                  </button>
                )}
              </div>
            </div>

            {/* Inline Preferences Editor */}
            {editingPrefsId === sub.id && (
              <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Update delivery slot & notes</div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {[
                    { value: 'SLOT_6_8_AM', label: '6:00 – 8:00 AM' },
                    { value: 'SLOT_8_9_AM', label: '8:00 – 9:00 AM' },
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.value}
                      onClick={() => setPrefsDraft((prev) => ({ ...prev, timeSlot: s.value }))}
                      style={{
                        padding: '0.45rem 0.85rem',
                        borderRadius: '8px',
                        border: prefsDraft.timeSlot === s.value ? '2px solid #ea580c' : '1px solid #cbd5e1',
                        background: prefsDraft.timeSlot === s.value ? '#fff7ed' : '#fff',
                        color: prefsDraft.timeSlot === s.value ? '#c2410c' : '#334155',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Gate instructions or dietary notes"
                  value={prefsDraft.notes}
                  onChange={(e) => setPrefsDraft((prev) => ({ ...prev, notes: e.target.value }))}
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem' }}
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    disabled={busyId === `prefs-${sub.id}`}
                    onClick={() => handleSavePrefs(sub.id)}
                    style={{ border: 'none', background: '#ea580c', color: '#fff', fontWeight: 700, fontSize: '0.82rem', padding: '0.45rem 0.9rem', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    {busyId === `prefs-${sub.id}` ? 'Saving...' : 'Save Preferences'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPrefsId(null)}
                    style={{ border: '1px solid #cbd5e1', background: '#fff', color: '#334155', fontWeight: 600, fontSize: '0.82rem', padding: '0.45rem 0.8rem', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Inline Resume Date Picker */}
            {resumingId === sub.id && sub.status === 'PAUSED' && (
              <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 700, color: '#166534' }}>
                  Resume starting:
                </label>
                <input
                  type="date"
                  min={minResumeDate}
                  value={resumeDateDraft}
                  onChange={(e) => setResumeDateDraft(e.target.value)}
                  style={{ padding: '0.45rem 0.7rem', borderRadius: '8px', border: '1px solid #86efac', fontSize: '0.86rem' }}
                />
                {isSundayIso(resumeDateDraft) && (
                  <span style={{ fontSize: '0.78rem', color: '#b45309', fontWeight: 600 }}>
                    Sundays off — resumes Monday.
                  </span>
                )}
                <button
                  type="button"
                  disabled={busyId === `resume-${sub.id}`}
                  onClick={() => handleConfirmResume(sub.id)}
                  style={{ border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, fontSize: '0.82rem', padding: '0.45rem 0.9rem', borderRadius: '8px', cursor: 'pointer' }}
                >
                  {busyId === `resume-${sub.id}` ? 'Resuming...' : 'Confirm Resume'}
                </button>
                <button
                  type="button"
                  onClick={() => setResumingId(null)}
                  style={{ border: '1px solid #cbd5e1', background: '#fff', color: '#334155', fontWeight: 600, fontSize: '0.82rem', padding: '0.45rem 0.75rem', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>
            )}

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

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', fontSize: '0.84rem', color: '#475569', marginBottom: '1rem', alignItems: 'center' }}>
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

            {sub.notes && (
              <p style={{ margin: '0 0 1rem', fontSize: '0.82rem', color: '#64748b' }}>
                <strong>Note:</strong> {sub.notes}
              </p>
            )}

            {/* Upcoming 7 Scheduled Deliveries */}
            {sub.status === 'ACTIVE' && upcoming.length > 0 && (
              <div>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', margin: '0 0 0.5rem' }}>
                  Upcoming deliveries (skip before 8:00 PM IST — skipped days roll over automatically):
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {upcoming.map((d) => {
                    const skipCheck = canSkipDeliveryDate(d.deliveryDate);
                    return (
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
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{formatShortDate(d.deliveryDate)}</span>
                        {d.status === 'SCHEDULED' && (
                          <button
                            type="button"
                            disabled={!skipCheck.allowed || busyId === `${sub.id}-${d.deliveryDate}`}
                            title={skipCheck.allowed ? 'Skip this delivery' : skipCheck.reason}
                            onClick={() => handleSkip(sub.id, d.deliveryDate)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                              border: 'none',
                              background: skipCheck.allowed ? '#fff7ed' : '#f1f5f9',
                              color: skipCheck.allowed ? '#ea580c' : '#94a3b8',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              padding: '0.2rem 0.45rem',
                              borderRadius: '6px',
                              cursor: skipCheck.allowed ? 'pointer' : 'not-allowed',
                            }}
                          >
                            <SkipForward size={12} /> {skipCheck.allowed ? 'Skip' : 'Locked'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Full delivery history toggle */}
            {allDeliveries.length > 0 && (
              <div style={{ marginTop: '0.9rem' }}>
                <button
                  type="button"
                  onClick={() => toggleHistory(sub.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', border: 'none', background: 'none', color: '#475569', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  {showHistory ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  {showHistory ? 'Hide' : 'View'} full schedule ({allDeliveries.length} drops)
                </button>
                {showHistory && (
                  <div style={{ marginTop: '0.6rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {allDeliveries.map((d) => {
                      const pill = DELIVERY_PILL_STYLES[d.status] || DELIVERY_PILL_STYLES.SCHEDULED;
                      return (
                        <span
                          key={d.id}
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '0.25rem 0.55rem',
                            borderRadius: '8px',
                            background: pill.bg,
                            color: pill.color,
                            border: '1px solid rgba(15,23,42,0.06)',
                          }}
                        >
                          {formatShortDate(d.deliveryDate)} · {d.status.replace(/_/g, ' ')}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {sub.remainingDeliveries <= 4 && sub.status === 'ACTIVE' && sub.plan?.slug && (
              <div style={{ marginTop: '1rem', padding: '0.7rem 1rem', background: '#fff7ed', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#9a3412', fontWeight: 600 }}>
                  Running low on deliveries! Renew now so your morning habit doesn’t break.
                </span>
                <Link
                  to={`/subscribe/${sub.plan.slug}?slot=${sub.timeSlot || 'SLOT_6_8_AM'}`}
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
