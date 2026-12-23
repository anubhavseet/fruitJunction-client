import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import {
  GET_WHATSAPP_STATUS,
  GET_WHATSAPP_CONVERSATIONS,
  GET_WHATSAPP_MESSAGES,
  GET_WHATSAPP_CUSTOMER_CONTEXT,
  SEND_WHATSAPP_MESSAGE,
  SEND_WHATSAPP_TEMPLATE,
  SET_WHATSAPP_BOT_PAUSED,
  MARK_WHATSAPP_CONVERSATION_READ,
  UPDATE_WHATSAPP_CONVERSATION_STATUS,
  START_WHATSAPP_CHAT,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import {
  MessageSquare,
  Send,
  Bot,
  User,
  CheckCheck,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Plus,
} from 'lucide-react';

const STATUS_TICKS = {
  QUEUED: '○',
  SENT: '✓',
  DELIVERED: '✓✓',
  READ: '✓✓',
  FAILED: '!',
};

export default function AdminWhatsAppTab({ initialConversationId = null, onClearInitial }) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(initialConversationId);
  const [draftText, setDraftText] = useState('');
  const [showTemplateComposer, setShowTemplateComposer] = useState(false);
  const [templateName, setTemplateName] = useState('fj_support_followup');
  const [templateVars, setTemplateVars] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (initialConversationId) {
      setSelectedId(initialConversationId);
      onClearInitial?.();
    }
  }, [initialConversationId, onClearInitial]);

  const { data: statusData, refetch: refetchStatus } = useQuery(GET_WHATSAPP_STATUS, {
    fetchPolicy: 'network-only',
    pollInterval: 15000,
  });
  const waStatus = statusData?.whatsappStatus;
  const templates = waStatus?.templates || [];

  const { data: convData, refetch: refetchConvs } = useQuery(GET_WHATSAPP_CONVERSATIONS, {
    variables: { filter: filter === 'ALL' ? undefined : filter, search: search.trim() || undefined },
    fetchPolicy: 'network-only',
    pollInterval: 8000,
  });
  const conversations = convData?.whatsappConversations || [];
  const selectedConv = conversations.find((c) => c.id === selectedId) || null;

  const { data: msgData, refetch: refetchMsgs } = useQuery(GET_WHATSAPP_MESSAGES, {
    variables: { conversationId: selectedId, limit: 120 },
    skip: !selectedId,
    fetchPolicy: 'network-only',
    pollInterval: 6000,
  });
  const messages = msgData?.whatsappMessages || [];

  const { data: ctxData, refetch: refetchCtx } = useQuery(GET_WHATSAPP_CUSTOMER_CONTEXT, {
    variables: { conversationId: selectedId },
    skip: !selectedId,
    fetchPolicy: 'network-only',
  });
  const context = ctxData?.whatsappCustomerContext;
  const withinWindow = Boolean(context?.withinServiceWindow);

  const [sendMessage] = useMutation(SEND_WHATSAPP_MESSAGE);
  const [sendTemplate] = useMutation(SEND_WHATSAPP_TEMPLATE);
  const [setBotPaused] = useMutation(SET_WHATSAPP_BOT_PAUSED);
  const [markRead] = useMutation(MARK_WHATSAPP_CONVERSATION_READ);
  const [updateConvStatus] = useMutation(UPDATE_WHATSAPP_CONVERSATION_STATUS);
  const [startChat] = useMutation(START_WHATSAPP_CHAT);

  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedId]);

  const handleSelectConversation = async (conv) => {
    setSelectedId(conv.id);
    setShowTemplateComposer(false);
    if (conv.unreadCount > 0) {
      try {
        await markRead({ variables: { conversationId: conv.id } });
        refetchConvs();
        refetchStatus();
      } catch {
        // non-fatal
      }
    }
  };

  const handleStartNewChat = async (e) => {
    e.preventDefault();
    if (!newPhone.trim()) return;
    try {
      const { data } = await startChat({
        variables: { input: { phone: newPhone.trim() } },
      });
      const conv = data?.startWhatsAppChat;
      if (conv) {
        setNewPhone('');
        setShowNewChat(false);
        await refetchConvs();
        setSelectedId(conv.id);
      }
    } catch (err) {
      toast.error(err?.message || 'Could not start chat');
    }
  };

  const handleSendText = async (e) => {
    e.preventDefault();
    if (!selectedId || !draftText.trim()) return;
    setIsSending(true);
    try {
      await sendMessage({
        variables: { conversationId: selectedId, text: draftText.trim() },
      });
      setDraftText('');
      refetchMsgs();
      refetchConvs();
    } catch (err) {
      toast.error(err?.message || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleSendTemplate = async (e) => {
    e.preventDefault();
    if (!selectedId || !templateName) return;
    const vars = templateVars
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setIsSending(true);
    try {
      await sendTemplate({
        variables: {
          input: {
            conversationId: selectedId,
            templateName,
            variables: vars,
          },
        },
      });
      setTemplateVars('');
      setShowTemplateComposer(false);
      toast.success(`Template "${templateName}" sent`);
      refetchMsgs();
      refetchConvs();
    } catch (err) {
      toast.error(err?.message || 'Failed to send template');
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleBot = async () => {
    if (!selectedConv) return;
    try {
      await setBotPaused({
        variables: { conversationId: selectedConv.id, paused: !selectedConv.botPaused },
      });
      toast.success(selectedConv.botPaused ? 'Bot resumed' : 'Bot paused for human handoff');
      refetchConvs();
    } catch (err) {
      toast.error(err?.message || 'Could not update bot state');
    }
  };

  const handleToggleResolved = async () => {
    if (!selectedConv) return;
    const next = selectedConv.status === 'RESOLVED' ? 'OPEN' : 'RESOLVED';
    try {
      await updateConvStatus({
        variables: { conversationId: selectedConv.id, status: next },
      });
      toast.success(`Conversation marked ${next}`);
      refetchConvs();
      refetchStatus();
    } catch (err) {
      toast.error(err?.message || 'Could not update status');
    }
  };

  const selectedTemplateObj = templates.find((t) => t.name === templateName);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Live Status / Setup Banner */}
      {waStatus && !waStatus.configured && (
        <div
          style={{
            background: '#fff7ed',
            border: '1px solid #fed7aa',
            borderRadius: '14px',
            padding: '0.9rem 1.15rem',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start',
            fontSize: '0.86rem',
            color: '#9a3412',
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>WhatsApp Cloud API is in standby mode (`WHATSAPP_ENABLED=false`).</strong>
            <div style={{ marginTop: '0.25rem', lineHeight: 1.45 }}>
              Add <code>WHATSAPP_ENABLED=true</code>, <code>WHATSAPP_PHONE_NUMBER_ID</code>,{' '}
              <code>WHATSAPP_ACCESS_TOKEN</code>, <code>WHATSAPP_VERIFY_TOKEN</code>, and{' '}
              <code>WHATSAPP_APP_SECRET</code> to your EC2 <code>.env</code>, then point Meta&apos;s webhook to{' '}
              <code>{waStatus.webhookUrl}</code>.
            </div>
          </div>
        </div>
      )}

      {/* 3-pane Inbox Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(240px, 290px) minmax(0, 1fr) minmax(220px, 260px)',
          gap: '0.85rem',
          minHeight: '560px',
          alignItems: 'stretch',
        }}
      >
        {/* Left: Conversation List */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '0.85rem', borderBottom: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>
                Chats ({conversations.length})
              </strong>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => setShowNewChat((prev) => !prev)}
                  title="Start chat by phone"
                  style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '7px', padding: '0.28rem 0.45rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  <Plus size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    refetchConvs();
                    refetchStatus();
                    if (selectedId) {
                      refetchMsgs();
                      refetchCtx();
                    }
                  }}
                  title="Refresh"
                  style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '7px', padding: '0.28rem 0.45rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>

            {showNewChat && (
              <form onSubmit={handleStartNewChat} style={{ display: 'flex', gap: '0.35rem' }}>
                <input
                  type="text"
                  placeholder="9876543210"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  style={{ flex: 1, minWidth: 0, padding: '0.4rem 0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
                />
                <button
                  type="submit"
                  style={{ border: 'none', background: '#ea580c', color: '#fff', borderRadius: '8px', padding: '0.4rem 0.65rem', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Open
                </button>
              </form>
            )}

            <input
              type="text"
              placeholder="Search name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
            />
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              {['ALL', 'UNREAD', 'OPEN', 'RESOLVED'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  style={{
                    border: 'none',
                    borderRadius: '999px',
                    padding: '0.22rem 0.55rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: filter === f ? '#0f172a' : '#f1f5f9',
                    color: filter === f ? '#fff' : '#475569',
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.length === 0 ? (
              <p style={{ padding: '1.25rem', color: '#94a3b8', fontSize: '0.84rem', textAlign: 'center' }}>
                No conversations yet. Messages appear automatically when customers write to your WhatsApp Business number.
              </p>
            ) : (
              conversations.map((c) => {
                const active = c.id === selectedId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectConversation(c)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      border: 'none',
                      borderBottom: '1px solid #f1f5f9',
                      background: active ? '#fff7ed' : '#fff',
                      padding: '0.75rem 0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.22rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                      <strong style={{ fontSize: '0.86rem', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.customerName || c.user?.name || c.waId}
                      </strong>
                      {c.unreadCount > 0 && (
                        <span style={{ background: '#16a34a', color: '#fff', fontSize: '0.68rem', fontWeight: 800, padding: '1px 6px', borderRadius: '999px' }}>
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>+{c.waId}</div>
                    <div style={{ fontSize: '0.78rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.lastMessageText || 'No messages yet'}
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', marginTop: '2px' }}>
                      <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '1px 6px', borderRadius: '999px', background: c.botPaused ? '#fef3c7' : '#dcfce7', color: c.botPaused ? '#92400e' : '#166534' }}>
                        {c.botPaused ? 'Human' : 'Bot'}
                      </span>
                      <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '1px 6px', borderRadius: '999px', background: '#f1f5f9', color: '#475569' }}>
                        {c.status}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Message Thread */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {!selectedConv ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', color: '#94a3b8' }}>
              <MessageSquare size={36} style={{ marginBottom: '0.6rem', opacity: 0.6 }} />
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Select a conversation or start one by phone number</p>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div style={{ padding: '0.8rem 1rem', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>
                    {selectedConv.customerName || selectedConv.waId}
                  </strong>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>+{selectedConv.waId}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleToggleBot}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', border: '1px solid #cbd5e1', background: selectedConv.botPaused ? '#fff7ed' : '#f0fdf4', color: selectedConv.botPaused ? '#c2410c' : '#166534', borderRadius: '8px', padding: '0.35rem 0.65rem', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    {selectedConv.botPaused ? <Bot size={13} /> : <User size={13} />}
                    {selectedConv.botPaused ? 'Resume Bot' : 'Pause Bot'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleResolved}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', border: '1px solid #cbd5e1', background: '#fff', color: '#334155', borderRadius: '8px', padding: '0.35rem 0.65rem', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    <CheckCircle2 size={13} />
                    {selectedConv.status === 'RESOLVED' ? 'Reopen' : 'Resolve'}
                  </button>
                  <a
                    href={`https://wa.me/${selectedConv.waId}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#166534', borderRadius: '8px', padding: '0.35rem 0.6rem', fontSize: '0.76rem', fontWeight: 700, textDecoration: 'none' }}
                  >
                    <ExternalLink size={12} /> wa.me
                  </a>
                </div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {messages.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: '0.84rem', textAlign: 'center', marginTop: '2rem' }}>
                    No messages yet in this thread.
                  </p>
                ) : (
                  messages.map((m) => {
                    const outbound = m.direction === 'OUTBOUND';
                    return (
                      <div
                        key={m.id}
                        style={{
                          alignSelf: outbound ? 'flex-end' : 'flex-start',
                          maxWidth: '80%',
                          background: outbound
                            ? m.source === 'BOT'
                              ? '#eff6ff'
                              : m.source === 'NOTIFICATION'
                                ? '#fefce8'
                                : '#dcfce7'
                            : '#fff',
                          border: '1px solid rgba(15,23,42,0.08)',
                          borderRadius: '12px',
                          padding: '0.55rem 0.8rem',
                          fontSize: '0.84rem',
                          color: '#0f172a',
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        <div style={{ fontSize: '0.66rem', fontWeight: 800, color: '#64748b', marginBottom: '2px' }}>
                          {m.source}
                        </div>
                        <div>{m.body}</div>
                        <div style={{ fontSize: '0.68rem', color: m.deliveryStatus === 'FAILED' ? '#b91c1c' : m.deliveryStatus === 'READ' ? '#0284c7' : '#64748b', marginTop: '4px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px' }}>
                          <span>{new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                          {outbound && (
                            <span title={m.errorMessage || m.deliveryStatus}>
                              {STATUS_TICKS[m.deliveryStatus] || ''}
                            </span>
                          )}
                        </div>
                        {m.errorMessage && (
                          <div style={{ fontSize: '0.7rem', color: '#b91c1c', marginTop: '2px' }}>
                            {m.errorMessage}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* 24-hour window notice & composers */}
              <div style={{ borderTop: '1px solid #e2e8f0', padding: '0.75rem', background: '#fff' }}>
                {!withinWindow && !showTemplateComposer && (
                  <div style={{ marginBottom: '0.5rem', fontSize: '0.78rem', color: '#92400e', background: '#fef3c7', padding: '0.45rem 0.7rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Outside Meta&apos;s 24h reply window — send an approved template to start.</span>
                    <button
                      type="button"
                      onClick={() => setShowTemplateComposer(true)}
                      style={{ border: 'none', background: '#92400e', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.55rem', borderRadius: '6px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                    >
                      Use Template
                    </button>
                  </div>
                )}

                {showTemplateComposer || !withinWindow ? (
                  <form onSubmit={handleSendTemplate} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                      <select
                        value={templateName}
                        onChange={(e) => setTemplateName(e.target.value)}
                        style={{ flex: 1, padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                      >
                        {templates.map((t) => (
                          <option key={t.name} value={t.name}>{t.label} ({t.name})</option>
                        ))}
                      </select>
                      {withinWindow && (
                        <button
                          type="button"
                          onClick={() => setShowTemplateComposer(false)}
                          style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '8px', padding: '0.45rem 0.7rem', fontSize: '0.78rem', cursor: 'pointer' }}
                        >
                          Text
                        </button>
                      )}
                    </div>
                    {selectedTemplateObj && (
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        Placeholders (comma-separated): {selectedTemplateObj.placeholders.join(', ')}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <input
                        type="text"
                        placeholder="Var1, Var2, ..."
                        value={templateVars}
                        onChange={(e) => setTemplateVars(e.target.value)}
                        style={{ flex: 1, padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                      <button
                        type="submit"
                        disabled={isSending || !waStatus?.configured}
                        style={{ border: 'none', background: '#ea580c', color: '#fff', borderRadius: '8px', padding: '0.5rem 0.9rem', fontWeight: 700, fontSize: '0.82rem', cursor: isSending || !waStatus?.configured ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                      >
                        <Send size={14} /> Send
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleSendText} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => setShowTemplateComposer(true)}
                      title="Send template instead"
                      style={{ border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', borderRadius: '8px', padding: '0.5rem 0.65rem', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Template
                    </button>
                    <input
                      type="text"
                      placeholder="Type a WhatsApp reply..."
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      style={{ flex: 1, padding: '0.55rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem' }}
                    />
                    <button
                      type="submit"
                      disabled={isSending || !draftText.trim() || !waStatus?.configured}
                      style={{ border: 'none', background: '#16a34a', color: '#fff', borderRadius: '8px', padding: '0.55rem 0.95rem', fontWeight: 700, fontSize: '0.84rem', cursor: isSending || !draftText.trim() || !waStatus?.configured ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      <Send size={14} /> Send
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right: Customer Context */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '0.9rem', overflowY: 'auto' }}>
          <strong style={{ fontSize: '0.88rem', color: '#0f172a', display: 'block', marginBottom: '0.75rem' }}>
            Customer Context
          </strong>
          {!selectedConv ? (
            <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Pick a chat to view linked orders and subscriptions.</p>
          ) : !context?.user ? (
            <p style={{ fontSize: '0.82rem', color: '#64748b' }}>No Fruit Junction account matched this phone number yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.8rem' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{context.user.name}</div>
                <div style={{ color: '#64748b' }}>{context.user.email}</div>
                <div style={{ color: '#64748b' }}>+91 {context.user.phoneNumber}</div>
                <div style={{ marginTop: '4px', fontSize: '0.72rem', fontWeight: 700, color: withinWindow ? '#166534' : '#92400e', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCheck size={13} /> {withinWindow ? '24h window open' : '24h window closed'}
                </div>
              </div>

              <div>
                <div style={{ fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>Recent Orders ({context.recentOrders.length})</div>
                {context.recentOrders.length === 0 ? (
                  <div style={{ color: '#94a3b8' }}>None</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {context.recentOrders.map((o) => (
                      <div key={o.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.45rem 0.6rem' }}>
                        <strong>#{o.id.slice(0, 8).toUpperCase()}</strong> · ₹{Number(o.totalAmount).toFixed(0)}
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{o.status} / {o.paymentStatus}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>Subscriptions ({context.subscriptions.length})</div>
                {context.subscriptions.length === 0 ? (
                  <div style={{ color: '#94a3b8' }}>None</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {context.subscriptions.map((s) => (
                      <div key={s.id} style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '8px', padding: '0.45rem 0.6rem' }}>
                        <strong>{s.plan?.name}</strong>
                        <div style={{ fontSize: '0.72rem', color: '#9a3412' }}>
                          {s.status} · {s.remainingDeliveries}/{s.totalDeliveries} left
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
