import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInventory } from '../context/InventoryContext';
import {
  LifeBuoy,
  MessageSquare,
  Send,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  User,
  ShieldCheck,
  ChevronRight,
  Tag,
  Search,
} from 'lucide-react';

export const HelpSupportPage = () => {
  const { currentUser, companyProfile, addToast } = useInventory();

  const [tickets, setTickets] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showReopenRequest, setShowReopenRequest] = useState(false);

  // New Ticket Form State
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('General');
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Reply State
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  // Search / Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const messagesEndRef = useRef(null);

  const fetchTickets = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    try {
      const token = localStorage.getItem('ims-token');
      const res = await fetch('/api/support/tickets', {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setTickets(list);
        if (list.length > 0 && !selectedTicketId) {
          setSelectedTicketId(list[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load support tickets:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedTicketId]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Real-time SSE support reply listener
  useEffect(() => {
    const handleSseReply = (e) => {
      const payload = e.detail;
      if (!payload) return;
      // Refresh tickets in background
      fetchTickets(true);
    };

    window.addEventListener('inflix-support-reply', handleSseReply);
    return () => {
      window.removeEventListener('inflix-support-reply', handleSseReply);
    };
  }, [fetchTickets]);

  // Scroll to bottom of message thread when ticket messages change
  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || tickets[0] || null;

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTicket?.messages]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!subject.trim() || !message.trim()) {
      setFormError('Please enter both a subject and details for your inquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('ims-token');
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          subject: subject.trim(),
          category,
          priority,
          message: message.trim(),
          contactName: currentUser?.name || 'Authorized User',
          email: currentUser?.email || 'user@inflix.com',
          companyName: companyProfile?.businessName || 'My Organization',
          companyId: companyProfile?.companyId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to submit ticket. Please try again.');
        return;
      }

      addToast('Your support ticket has been submitted to our team!', 'success');
      setSubject('');
      setMessage('');
      setCategory('General');
      setPriority('medium');
      setShowNewTicketModal(false);

      if (data.ticket) {
        setTickets(prev => [data.ticket, ...prev]);
        setSelectedTicketId(data.ticket.id);
      } else {
        fetchTickets(true);
      }
    } catch (err) {
      setFormError('Network error submitting ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    setReplying(true);
    try {
      const token = localStorage.getItem('ims-token');
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          text: replyText.trim(),
          senderName: currentUser?.name || 'User',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || 'Failed to send reply', 'error');
        return;
      }

      setReplyText('');
      addToast('Reply sent successfully', 'success');

      if (data.ticket) {
        setTickets(prev => prev.map(t => t.id === data.ticket.id ? data.ticket : t));
      } else {
        fetchTickets(true);
      }
    } catch (err) {
      addToast('Network error sending reply', 'error');
    } finally {
      setReplying(false);
    }
  };

  const filteredTickets = tickets.filter(t => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      !term ||
      (t.subject && t.subject.toLowerCase().includes(term)) ||
      (t.ticketNumber && t.ticketNumber.toLowerCase().includes(term)) ||
      (t.category && t.category.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const renderStatusBadge = (status) => {
    if (status === 'replied') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" /> Replied
        </span>
      );
    }
    if (status === 'closed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/15 text-slate-400 border border-slate-500/30">
          Closed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
        <Clock className="w-3 h-3" /> Open
      </span>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-theme-primary">Help & Support</h1>
          </div>
          <p className="text-xs text-theme-muted mt-1 max-w-2xl">
            Need help with your account, have a question, or found something that isn't working right? Send us a message and our team will get back to you.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchTickets(true)}
            disabled={refreshing}
            className="p-2.5 rounded-xl border border-theme bg-theme-surface hover:bg-theme-surface-hover text-theme-muted hover:text-theme-primary transition cursor-pointer"
            title="Refresh conversations"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#76B900]' : ''}`} />
          </button>

          <button
            onClick={() => setShowNewTicketModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition cursor-pointer shadow-[0_0_15px_rgba(118,185,0,0.3)]"
          >
            <PlusCircle className="w-4 h-4" /> New Support Ticket
          </button>
        </div>
      </div>

      {/* Main Content: Dual-Pane Conversation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Ticket List */}
        <div className="lg:col-span-4 bg-theme-surface border border-theme rounded-2xl p-4 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#76B900]" /> Conversations ({tickets.length})
            </h2>
            <div className="flex items-center gap-1">
              {['all', 'open', 'replied'].map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize transition cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#76B900] text-black'
                      : 'text-theme-muted hover:text-theme-primary bg-theme-bg/60'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search tickets by topic..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl pl-9 pr-3 py-2 text-xs text-theme-primary placeholder-theme-muted focus:outline-none focus:border-[#76B900]"
            />
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-theme-muted space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#76B900]" />
              <p>Loading your support tickets...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-12 text-center text-xs text-theme-muted space-y-3 bg-theme-bg/40 rounded-xl border border-dashed border-theme p-4">
              <MessageSquare className="w-8 h-8 text-theme-muted/50 mx-auto" />
              <div>
                <p className="font-semibold text-theme-primary">No tickets found</p>
                <p className="text-[11px] text-theme-muted mt-0.5">Need assistance? Start a conversation using the button above.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {filteredTickets.map(t => {
                const isSelected = selectedTicket?.id === t.id;
                const lastMsg = t.messages && t.messages.length > 0 ? t.messages[t.messages.length - 1] : null;

                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-theme-bg border-[#76B900] shadow-[0_0_12px_rgba(118,185,0,0.15)]'
                        : 'bg-theme-surface border-theme hover:border-theme-muted/60 hover:bg-theme-surface-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-theme-muted">
                        {t.ticketNumber || t.id.slice(0, 10)}
                      </span>
                      {renderStatusBadge(t.status)}
                    </div>

                    <div className="font-bold text-xs text-theme-primary truncate">
                      {t.subject}
                    </div>

                    {lastMsg && (
                      <p className="text-[11px] text-theme-muted line-clamp-1 italic">
                        {lastMsg.sender === 'admin' ? 'Admin: ' : 'You: '}
                        {lastMsg.text}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-theme-muted pt-1 border-t border-theme/40">
                      <span className="flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5 text-[#76B900]" /> {t.category || 'General'}
                      </span>
                      <span>{new Date(t.updatedAt || t.createdAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Thread & Reply Box */}
        <div className="lg:col-span-8 bg-theme-surface border border-theme rounded-2xl shadow-xl flex flex-col min-h-[580px] overflow-hidden">
          {selectedTicket ? (
            <>
              {/* Thread Header */}
              <div className="p-4 sm:p-5 border-b border-theme bg-theme-bg/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#76B900] bg-[#76B900]/10 px-2 py-0.5 rounded-md border border-[#76B900]/30">
                      {selectedTicket.ticketNumber || selectedTicket.id}
                    </span>
                    <span className="text-[11px] font-semibold text-theme-muted px-2 py-0.5 rounded bg-theme-surface border border-theme">
                      {selectedTicket.category || 'General'}
                    </span>
                    {renderStatusBadge(selectedTicket.status)}
                  </div>
                  <h2 className="text-base font-bold text-theme-primary">{selectedTicket.subject}</h2>
                </div>

                <div className="text-right text-[11px] text-theme-muted font-mono">
                  Created: {new Date(selectedTicket.createdAt).toLocaleDateString()}
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[420px]">
                {selectedTicket.messages && selectedTicket.messages.map((m, idx) => {
                  const isAdmin = m.sender === 'admin';
                  return (
                    <div
                      key={m.id || idx}
                      className={`flex gap-3 max-w-[85%] ${isAdmin ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                          isAdmin
                            ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                            : 'bg-[#76B900] text-black font-extrabold'
                        }`}
                      >
                        {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>

                      <div className="space-y-1">
                        <div
                          className={`flex items-center gap-2 text-[10px] text-theme-muted ${
                            isAdmin ? 'justify-start' : 'justify-end'
                          }`}
                        >
                          <span className="font-semibold text-theme-primary">
                            {isAdmin ? 'Inflix Support Team' : m.senderName || currentUser?.name || 'You'}
                          </span>
                          <span>•</span>
                          <span>
                            {m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>

                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            isAdmin
                              ? 'bg-slate-900 text-slate-100 border border-slate-700 shadow-md'
                              : 'bg-[#76B900]/15 text-theme-primary border border-[#76B900]/30'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{m.text}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* User Reply Box */}
              <div className="p-4 border-t border-theme bg-theme-bg/30">
                {selectedTicket.status === 'closed' && (
                  <div className="p-4 bg-theme-bg rounded-xl border border-theme text-center space-y-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 mx-auto" />
                    <p className="text-xs text-theme-muted">
                      This ticket is closed. If your issue is still unresolved, you can request to reopen this conversation.
                    </p>
                    {!showReopenRequest ? (
                      <button
                        onClick={() => setShowReopenRequest(true)}
                        className="px-4 py-2 bg-[#76B900]/10 text-[#76B900] border border-[#76B900]/30 hover:bg-[#76B900]/20 rounded-lg text-xs font-bold transition"
                      >
                        Request to Reopen
                      </button>
                    ) : (
                      <form
                        onSubmit={async (e) => {
                          const message = replyText.trim();
                          if (!message) {
                            e.preventDefault();
                            return;
                          }
                          await handleSendReply(e);
                          setShowReopenRequest(false);
                        }}
                        className="space-y-2 text-left"
                      >
                        <textarea
                          rows={3}
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          placeholder="Explain why you need this ticket reopened..."
                          className="w-full bg-theme-surface border border-theme rounded-xl p-3 text-xs text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowReopenRequest(false);
                              setReplyText('');
                            }}
                            className="px-4 py-2 text-theme-muted border border-theme rounded-lg text-xs font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={replying || !replyText.trim()}
                            className="px-4 py-2 bg-[#76B900] text-black rounded-lg text-xs font-bold disabled:opacity-50"
                          >
                            {replying ? 'Sending...' : 'Send Request'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

              { selectedTicket.status !== 'closed' && (
                <form onSubmit={handleSendReply} className="mt-2 flex gap-2">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Type your message or follow-up question here..."
                    className="flex-1 bg-theme-bg border border-theme rounded-xl p-3 text-xs text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendReply(e);
                      }
                    }}
                  />
                  <button
                    type="submit"
                    disabled={replying || !replyText.trim()}
                    className="px-5 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    {replying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span className="hidden sm:inline">Reply</span>
                  </button>
                </form>
              )}
              </div>
            </>
          ) : (
            <div className="m-auto py-20 text-center space-y-3 text-theme-muted">
              <LifeBuoy className="w-12 h-12 text-[#76B900]/60 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-theme-primary">Select a Conversation</h3>
                <p className="text-xs max-w-sm mx-auto">
                  Choose a ticket from the left column or create a new support ticket to chat with our support team.
                </p>
              </div>
              <button
                onClick={() => setShowNewTicketModal(true)}
                className="mt-2 px-5 py-2.5 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition cursor-pointer"
              >
                Create Support Ticket
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Support Ticket Modal */}
      {showNewTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-theme-surface border border-theme rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-theme pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30 flex items-center justify-center font-bold">
                  <LifeBuoy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-theme-primary">Create Support Ticket</h3>
                  <p className="text-xs text-theme-muted">
                    Our team typically responds to priority requests within a few hours.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowNewTicketModal(false)}
                className="text-theme-muted hover:text-theme-primary p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl flex items-center gap-2 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Subject / Issue Summary</label>
                <input
                  type="text"
                  placeholder="e.g. Assistance with tax invoice numbering or multi-warehouse stock"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="General">General Inquiry</option>
                    <option value="Technical">Technical Support</option>
                    <option value="Billing">Billing & Subscription</option>
                    <option value="Feature Request">Feature Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Detailed Message</label>
                <textarea
                  rows={4}
                  placeholder="Describe what you are encountering or what assistance you need..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-4 py-2.5 border border-theme bg-theme-bg hover:bg-theme-surface-hover text-theme-muted rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] transition cursor-pointer shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Support Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpSupportPage;
