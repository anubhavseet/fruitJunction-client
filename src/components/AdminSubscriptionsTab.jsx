import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { getTomorrowIstIso } from '../utils/subscriptionDates';
import {
  ADMIN_GET_DAILY_DELIVERIES,
  ADMIN_GET_SUBSCRIPTIONS,
  ADMIN_UPDATE_DELIVERY_STATUS,
  ADMIN_UPDATE_SUBSCRIPTION_STATUS,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, Printer, Phone, Truck, Download } from 'lucide-react';

const SLOT_LABELS = {
  SLOT_6_8_AM: '6–8 AM',
  SLOT_8_9_AM: '8–9 AM',
};

export default function AdminSubscriptionsTab() {
  const [view, setView] = useState('dispatch'); // 'dispatch' | 'subscribers'
  const [date, setDate] = useState(() => getTomorrowIstIso());
  const [pincodeFilter, setPincodeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [riderDrafts, setRiderDrafts] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});

  const {
    data: deliveriesData,
    loading: loadingDeliveries,
    refetch: refetchDeliveries,
  } = useQuery(ADMIN_GET_DAILY_DELIVERIES, {
    variables: { date, pincode: pincodeFilter.trim() || undefined },
    fetchPolicy: 'network-only',
  });
  const deliveries = deliveriesData?.adminDailyDeliveries || [];

  const {
    data: subsData,
    loading: loadingSubs,
    refetch: refetchSubs,
  } = useQuery(ADMIN_GET_SUBSCRIPTIONS, {
    variables: {
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      pincode: pincodeFilter.trim() || undefined,
    },
    fetchPolicy: 'network-only',
  });
  const subscriptions = subsData?.adminSubscriptions || [];

  const [updateDelivery] = useMutation(ADMIN_UPDATE_DELIVERY_STATUS);
  const [updateSubStatus] = useMutation(ADMIN_UPDATE_SUBSCRIPTION_STATUS);

  const handleSubStatusChange = async (subscriptionId, nextStatus) => {
    try {
      await updateSubStatus({ variables: { subscriptionId, status: nextStatus } });
      toast.success(`Subscription marked ${nextStatus.replace(/_/g, ' ')}`);
      refetchSubs();
      refetchDeliveries();
    } catch (err) {
      toast.error(err?.message || 'Failed to update subscription status');
    }
  };

  const handleExportDispatchCsv = () => {
    const header = ['Date', 'Pincode', 'Slot', 'Customer', 'Phone', 'Plan', 'Address', 'Notes', 'Rider', 'Status'];
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = deliveries.map((del) => {
      const sub = del.subscription || {};
      return [
        del.deliveryDate,
        sub.pincode,
        SLOT_LABELS[sub.timeSlot] || sub.timeSlot,
        sub.user?.name,
        sub.user?.phoneNumber,
        sub.plan?.name,
        sub.deliveryAddress,
        sub.notes,
        del.assignedRider,
        del.status,
      ].map(escape).join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fruit-junction-dispatch-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStatus = async (del, status) => {
    try {
      await updateDelivery({
        variables: {
          input: {
            deliveryId: del.id,
            status,
            assignedRider: riderDrafts[del.id] ?? del.assignedRider ?? undefined,
            proofNote: noteDrafts[del.id] ?? del.proofNote ?? undefined,
          },
        },
      });
      toast.success(`Marked ${status.replace(/_/g, ' ')}`);
      refetchDeliveries();
      refetchSubs();
    } catch (err) {
      toast.error(err?.message || 'Failed to update delivery');
    }
  };

  const activeCount = deliveries.filter((d) => d.status !== 'SKIPPED').length;
  const deliveredCount = deliveries.filter((d) => d.status === 'DELIVERED').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setView('dispatch')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              fontWeight: 700,
              cursor: 'pointer',
              background: view === 'dispatch' ? '#ea580c' : '#e2e8f0',
              color: view === 'dispatch' ? '#fff' : '#334155',
            }}
          >
            Morning Dispatch ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setView('subscribers')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              fontWeight: 700,
              cursor: 'pointer',
              background: view === 'subscribers' ? '#ea580c' : '#e2e8f0',
              color: view === 'subscribers' ? '#fff' : '#334155',
            }}
          >
            All Subscribers ({subscriptions.length})
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          {view === 'dispatch' && (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ padding: '0.45rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          )}
          {view === 'subscribers' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter subscription status"
              style={{ padding: '0.45rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff' }}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="PENDING_PAYMENT">Pending Payment</option>
              <option value="PAUSED">Paused</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          )}
          <input
            type="text"
            placeholder="Filter pincode"
            value={pincodeFilter}
            onChange={(e) => setPincodeFilter(e.target.value)}
            style={{ padding: '0.45rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', width: '130px' }}
          />
          {view === 'dispatch' && (
            <>
              <button
                type="button"
                onClick={handleExportDispatchCsv}
                disabled={deliveries.length === 0}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontWeight: 600, cursor: deliveries.length ? 'pointer' : 'not-allowed' }}
              >
                <Download size={15} /> CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontWeight: 600, cursor: 'pointer' }}
              >
                <Printer size={15} /> Print Sheet
              </button>
            </>
          )}
        </div>
      </div>

      {view === 'dispatch' && (
        <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '0.85rem 1.25rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
            <span>Prep list for {date}</span>
            <span>{deliveredCount} / {activeCount} delivered</span>
          </div>

          {loadingDeliveries ? (
            <p style={{ padding: '1.25rem', color: '#64748b' }}>Loading dispatch sheet...</p>
          ) : deliveries.length === 0 ? (
            <p style={{ padding: '1.25rem', color: '#64748b' }}>No deliveries scheduled for {date}.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', background: '#f8fafc', color: '#475569' }}>
                    <th style={{ padding: '0.7rem 1rem' }}>Pincode / Slot</th>
                    <th style={{ padding: '0.7rem 1rem' }}>Customer</th>
                    <th style={{ padding: '0.7rem 1rem' }}>Plan & Address</th>
                    <th style={{ padding: '0.7rem 1rem' }}>Rider</th>
                    <th style={{ padding: '0.7rem 1rem' }}>Status / Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((del) => {
                    const sub = del.subscription;
                    return (
                      <tr key={del.id} style={{ borderTop: '1px solid #f1f5f9', opacity: del.status === 'SKIPPED' ? 0.55 : 1 }}>
                        <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap' }}>
                          <strong>{sub?.pincode}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{SLOT_LABELS[sub?.timeSlot] || sub?.timeSlot}</div>
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <strong>{sub?.user?.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{sub?.user?.phoneNumber}</div>
                        </td>
                        <td style={{ padding: '0.75rem 1rem', maxWidth: '280px' }}>
                          <span style={{ fontWeight: 700, color: '#ea580c' }}>{sub?.plan?.name}</span>
                          <div style={{ fontSize: '0.8rem', color: '#334155' }}>{sub?.deliveryAddress}</div>
                          {sub?.notes && <div style={{ fontSize: '0.76rem', color: '#64748b' }}>Note: {sub.notes}</div>}
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                            <input
                              type="text"
                              placeholder="Assign rider"
                              value={riderDrafts[del.id] ?? del.assignedRider ?? ''}
                              onChange={(e) => setRiderDrafts((prev) => ({ ...prev, [del.id]: e.target.value }))}
                              style={{ width: '130px', padding: '0.35rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
                            />
                            <input
                              type="text"
                              placeholder="Proof / note"
                              value={noteDrafts[del.id] ?? del.proofNote ?? ''}
                              onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [del.id]: e.target.value }))}
                              style={{ width: '130px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.76rem' }}
                            />
                          </div>
                        </td>
                        <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '999px', background: del.status === 'DELIVERED' ? '#dcfce7' : del.status === 'SKIPPED' ? '#e2e8f0' : del.status === 'OUT_FOR_DELIVERY' ? '#dbeafe' : '#ffedd5', color: del.status === 'DELIVERED' ? '#166534' : del.status === 'SKIPPED' ? '#475569' : del.status === 'OUT_FOR_DELIVERY' ? '#1d4ed8' : '#9a3412' }}>
                              {del.status.replace(/_/g, ' ')}
                            </span>
                            {del.status !== 'SKIPPED' && del.status !== 'DELIVERED' && (
                              <>
                                {del.status !== 'OUT_FOR_DELIVERY' && (
                                  <button
                                    type="button"
                                    title="Mark Out for Delivery"
                                    onClick={() => handleStatus(del, 'OUT_FOR_DELIVERY')}
                                    style={{ border: 'none', background: '#dbeafe', color: '#1d4ed8', borderRadius: '6px', padding: '0.25rem 0.45rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', fontWeight: 700 }}
                                  >
                                    <Truck size={13} /> Out
                                  </button>
                                )}
                                <button
                                  type="button"
                                  title="Mark Delivered"
                                  onClick={() => handleStatus(del, 'DELIVERED')}
                                  style={{ border: 'none', background: '#dcfce7', color: '#166534', borderRadius: '6px', padding: '0.25rem 0.45rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', fontWeight: 700 }}
                                >
                                  <CheckCircle2 size={14} /> Done
                                </button>
                                <button
                                  type="button"
                                  title="Mark Missed"
                                  onClick={() => handleStatus(del, 'MISSED')}
                                  style={{ border: 'none', background: '#fee2e2', color: '#991b1b', borderRadius: '6px', padding: '0.25rem 0.4rem', cursor: 'pointer' }}
                                >
                                  <XCircle size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {view === 'subscribers' && (
        <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
          {loadingSubs ? (
            <p style={{ padding: '1.25rem', color: '#64748b' }}>Loading subscribers...</p>
          ) : subscriptions.length === 0 ? (
            <p style={{ padding: '1.25rem', color: '#64748b' }}>No subscriptions found yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', background: '#f8fafc', color: '#475569' }}>
                  <th style={{ padding: '0.7rem 1rem' }}>Customer</th>
                  <th style={{ padding: '0.7rem 1rem' }}>Plan</th>
                  <th style={{ padding: '0.7rem 1rem' }}>Zone</th>
                  <th style={{ padding: '0.7rem 1rem' }}>Remaining</th>
                  <th style={{ padding: '0.7rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.7rem 1rem' }}>WhatsApp</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub) => (
                  <tr key={sub.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <strong>{sub.user?.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{sub.user?.email}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <strong>{sub.plan?.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>₹{Number(sub.amountPaid).toLocaleString('en-IN')}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>{sub.pincode}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {sub.remainingDeliveries} / {sub.totalDeliveries}
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>ends {sub.endDate}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <select
                        className="status-select-sm"
                        aria-label={`Status for ${sub.user?.name || 'subscriber'}`}
                        value={sub.status}
                        onChange={(e) => handleSubStatusChange(sub.id, e.target.value)}
                      >
                        <option value="PENDING_PAYMENT">PENDING PAYMENT</option>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="PAUSED">PAUSED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                      <div style={{ fontSize: '0.74rem', color: sub.paymentStatus === 'PAID' ? '#166534' : sub.paymentStatus === 'FAILED' ? '#b91c1c' : '#b45309', fontWeight: 700, marginTop: '0.25rem' }}>
                        Pay: {sub.paymentStatus}
                        {sub.razorpayPaymentId ? ` · ${sub.razorpayPaymentId}` : ''}
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {sub.user?.phoneNumber && (
                        <a
                          href={`https://wa.me/91${String(sub.user.phoneNumber).replace(/\D/g, '').slice(-10)}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#16a34a', fontWeight: 700, textDecoration: 'none' }}
                        >
                          <Phone size={14} /> Chat
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
