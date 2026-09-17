import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSuperAdmin } from './SuperAdminContext';
import {
  MessageSquare,
  Search,
  CheckCircle,
  Clock,
  Mail,
  Phone,
  Building2,
  User,
  Filter,
  RefreshCw,
  FileText,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Send,
  ShieldCheck,
  Tag,
  ArrowRight,
} from 'lucide-react';

export const SuperAdminEnterpriseInquiries = () => {
  const { apiFetch, addToast, admin } = useSuperAdmin();

  const [tickets, setTickets] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'open' | 'replied' | 'closed'

  // Admin reply form
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const messagesEndRef = useRef(null);

  const fetchTickets = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await apiFetch('/api/admin/support/tickets');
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
  }, [apiFetch, selectedTicketId]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || tickets[0] || null;

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTicket?.messages]);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    setSendingReply(true);
    try {
      const res = await apiFetch(`/api/admin/support/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({
          text: replyText.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        addToast('Reply sent and pushed to user via SSE', 'success');
        setReplyText('');
        if (data.ticket) {
          setTickets(prev => prev.map(t => t.id === data.ticket.id ? data.ticket : t));
        } else {
          fetchTickets(true);
        }
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to send reply', 'error');
      }
    } catch (err) {
      addToast('Network error sending reply', 'error');
    } finally {
      setSendingReply(false);
    }
  };

  const handleUpdateStatus = async (ticketId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await apiFetch(`/api/admin/support/tickets/${ticketId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        const data = await res.json();
        addToast(`Ticket #${selectedTicket?.ticketNumber || ticketId} marked as ${newStatus}`, 'success');
        if (data.ticket) {
          setTickets(prev => prev.map(t => t.id === ticketId ? data.ticket : t));
        } else {
          fetchTickets(true);
        }
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to update status', 'error');
      }
    } catch (err) {
      addToast('Network error updating ticket status', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredTickets = tickets.filter(t => {
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'open'
        ? t.status === 'open'
        : statusFilter === 'replied'
        ? t.status === 'replied'
        : t.status === 'closed';

    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      (t.ticketNumber && t.ticketNumber.toLowerCase().includes(term)) ||
      (t.subject && t.subject.toLowerCase().includes(term)) ||
      (t.companyName && t.companyName.toLowerCase().includes(term)) ||
      (t.contactName && t.contactName.toLowerCase().includes(term)) ||
      (t.email && t.email.toLowerCase().includes(term));

    return matchesStatus && matchesSearch;
  });

  const renderStatusBadge = (status) => {
    if (status === 'open') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
          Needs Reply
        </span>
      );
    }
    if (status === 'replied') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" /> Replied
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
        Closed
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-purple-400" />
            Help & Support Tickets
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Review user inquiries, respond in real-time with SSE delivery, and manage customer resolution statuses.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchTickets(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-xs font-semibold text-slate-300 transition flex items-center gap-2 cursor-pointer border border-slate-700/60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing || loading ? 'animate-spin text-purple-400' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Dual-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Ticket List & Filters */}
        <div className="lg:col-span-4 bg-[#0E1424] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <span>All Tickets</span>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
                {tickets.length}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'open', label: 'Needs Reply' },
                { id: 'replied', label: 'Replied' },
                { id: 'closed', label: 'Closed' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white bg-slate-800/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by ticket #, company, subject..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-[#0B0F19] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-purple-400" />
              <p>Loading support tickets...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-2 bg-[#0B0F19]/60 rounded-xl border border-dashed border-slate-800 p-4">
              <MessageSquare className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="font-semibold text-slate-300">No tickets found</p>
              <p className="text-[11px] text-slate-500">Inbound inquiries will appear here automatically.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
              {filteredTickets.map(t => {
                const isSelected = selectedTicket?.id === t.id;
                const lastMsg = t.messages && t.messages.length > 0 ? t.messages[t.messages.length - 1] : null;

                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-[#0B0F19] border-purple-500 shadow-lg shadow-purple-900/20'
                        : 'bg-[#0B0F19]/60 border-slate-800/80 hover:border-slate-700 hover:bg-[#0B0F19]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-purple-400">
                        {t.ticketNumber || t.id.slice(0, 10)}
                      </span>
                      {renderStatusBadge(t.status)}
                    </div>

                    <div>
                      <div className="font-bold text-xs text-white truncate">{t.subject}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate">{t.companyName || 'Independent User'}</span>
                      </div>
                    </div>

                    {lastMsg && (
                      <p className="text-[11px] text-slate-400 line-clamp-1 italic bg-slate-900/60 p-1.5 rounded-lg border border-slate-800">
                        <span className="font-semibold text-slate-300">
                          {lastMsg.sender === 'admin' ? 'Support Team: ' : `${t.contactName || 'User'}: `}
                        </span>
                        {lastMsg.text}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                      <span className="flex items-center gap-1">
                        <User className="w-2.5 h-2.5 text-slate-400" /> {t.contactName || 'Customer'}
                      </span>
                      <span>{new Date(t.updatedAt || t.createdAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Ticket Thread & Reply Box */}
        <div className="lg:col-span-8 bg-[#0E1424] border border-slate-800 rounded-2xl shadow-xl flex flex-col min-h-[620px] overflow-hidden">
          {selectedTicket ? (
            <>
              {/* Thread Header */}
              <div className="p-5 border-b border-slate-800 bg-[#0B0F19]/70 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-purple-300 bg-purple-500/15 px-2.5 py-0.5 rounded-md border border-purple-500/30">
                        {selectedTicket.ticketNumber || selectedTicket.id}
                      </span>
                      <span className="text-[11px] text-slate-300 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                        {selectedTicket.category || 'General'}
                      </span>
                      {renderStatusBadge(selectedTicket.status)}
                    </div>
                    <h2 className="text-base font-bold text-white">{selectedTicket.subject}</h2>
                  </div>

                  {/* Quick Status Action Buttons */}
                  <div className="flex items-center gap-2">
                    {selectedTicket.status !== 'closed' ? (
                      <button
                        onClick={() => handleUpdateStatus(selectedTicket.id, 'closed')}
                        disabled={updatingStatus}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 transition cursor-pointer"
                      >
                        Close Ticket
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(selectedTicket.id, 'open')}
                        disabled={updatingStatus}
                        className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-xs font-semibold text-purple-300 border border-purple-500/40 transition cursor-pointer"
                      >
                        Reopen Ticket
                      </button>
                    )}
                  </div>
                </div>

                {/* User & Company Info Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-[#0B0F19] rounded-xl border border-slate-800 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-300 truncate">
                    <Building2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span className="truncate">{selectedTicket.companyName || 'Independent User'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300 truncate">
                    <User className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span className="truncate">{selectedTicket.contactName || 'No Name'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300 truncate">
                    <Mail className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <a href={`mailto:${selectedTicket.email}`} className="text-purple-400 hover:underline truncate">
                      {selectedTicket.email}
                    </a>
                  </div>
                  {selectedTicket.phone && (
                    <div className="flex items-center gap-2 text-slate-300 truncate col-span-full">
                      <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{selectedTicket.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Message Thread History */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[420px]">
                {selectedTicket.messages && selectedTicket.messages.map((m, idx) => {
                  const isAdmin = m.sender === 'admin';
                  return (
                    <div
                      key={m.id || idx}
                      className={`flex gap-3 max-w-[85%] ${isAdmin ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                          isAdmin
                            ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                            : 'bg-emerald-600 text-white font-extrabold shadow-md shadow-emerald-900/40'
                        }`}
                      >
                        {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>

                      <div className="space-y-1">
                        <div
                          className={`flex items-center gap-2 text-[10px] text-slate-400 ${
                            isAdmin ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <span className="font-semibold text-slate-200">
                            {isAdmin ? m.senderName || 'Inflix Support Team' : `${selectedTicket.contactName || 'User'}`}
                          </span>
                          <span>•</span>
                          <span>
                            {m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>

                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            isAdmin
                              ? 'bg-gradient-to-r from-purple-900/70 to-indigo-900/70 text-slate-100 border border-purple-700/60 shadow-md'
                              : 'bg-slate-900 text-slate-200 border border-slate-800'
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

              {/* Admin Reply Box */}
              <div className="p-4 border-t border-slate-800 bg-[#0B0F19]/80">
                <form onSubmit={handleSendReply} className="space-y-2">
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      placeholder="Write your response to the user (sent live via SSE)..."
                      className="flex-1 bg-[#0E1424] border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none"
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply(e);
                        }
                      }}
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || !replyText.trim()}
                      className="px-5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs rounded-xl hover:from-purple-500 hover:to-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-purple-900/30"
                    >
                      {sendingReply ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span className="hidden sm:inline">Send Reply</span>
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center justify-between px-1">
                    <span>Press Enter to send, Shift + Enter for new line.</span>
                    <span className="text-purple-400 font-mono">Live SSE push active</span>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="m-auto py-24 text-center space-y-3 text-slate-400">
              <MessageSquare className="w-12 h-12 text-slate-600 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Select a Support Ticket</h3>
                <p className="text-xs max-w-sm mx-auto">
                  Click on any conversation on the left to read user inquiries and reply in real-time.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminEnterpriseInquiries;
