import React, { useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { X, Building2, User, Mail, Phone, MessageSquare, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export const EnterpriseInquiryModal = ({ isOpen, onClose }) => {
  const { currentUser, companyProfile, fetchCompanyProfile } = useInventory();

  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [requirements, setRequirements] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    setIsSubmitted(false);
    setErrorMessage('');
    setIsSubmitting(false);
    setCompanyName(companyProfile?.businessName || '');
    setContactName(currentUser?.name || '');
    setEmail(currentUser?.email || '');
    setPhone(companyProfile?.phone ? String(companyProfile.phone).replace(/\D/g, '') : '');
    setRequirements('');
  }, [isOpen]); // only when modal opens/closes — NOT currentUser / companyProfile

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!companyName.trim() || !contactName.trim() || !email.trim() || !phone.trim() || !requirements.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    const cleanPhone = phone.trim().replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setErrorMessage('Phone number must be exactly 10 digits.');
      return;
    }
    if (!/^[6-9]/.test(cleanPhone)) {
      setErrorMessage('Phone number must start with 6, 7, 8, or 9.');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('ims-token');
      const res = await fetch('/api/enterprise-inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          companyName: companyName.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          requirements: requirements.trim(),
          companyId: companyProfile?.companyId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to submit inquiry. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitted(true);
      if (companyProfile?.companyId && fetchCompanyProfile) {
        fetchCompanyProfile();
      }
    } catch (err) {
      setErrorMessage('Network error submitting inquiry. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-theme-surface border border-theme rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-theme-muted hover:text-theme-primary transition p-1 cursor-pointer"
          title="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-theme pb-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-theme-primary">Enterprise Plan Consultation</h3>
            <p className="text-xs text-theme-muted">
              Need help with your account, have a question, or found something that isn't working right? Send us a message and our team will get back to you.
            </p>
          </div>
        </div>

        {isSubmitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-theme-primary">Requirement Submitted</h4>
              <p className="text-xs text-theme-muted max-w-sm mx-auto leading-relaxed">
                Thanks — our team will reach out to discuss a custom Enterprise plan for your business.
              </p>
            </div>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2.5 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition cursor-pointer shadow-md"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#76B900]" /> Company / Org Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  placeholder="Apex Global Corp"
                  required
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#76B900]" /> Contact Person Name
                </label>
                <input
                  type="text"
                  value={contactName}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={e => setContactName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                  onPaste={e => {
                    e.preventDefault();
                    setContactName((e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, ''));
                  }}
                  placeholder="Jane Doe"
                  required
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#76B900]" /> Business Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="jane@company.com"
                  required
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#76B900]" /> Phone (10 Digits)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  onPaste={e => {
                    e.preventDefault();
                    setPhone((e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 10));
                  }}
                  placeholder="e.g. 9876543210"
                  required
                  maxLength={10}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#76B900]" /> Tell us about your requirements
              </label>
              <textarea
                rows={4}
                value={requirements}
                onChange={e => setRequirements(e.target.value)}
                placeholder="Describe your warehouse footprint, monthly SKU volume, ERP connectors (SAP, Tally, etc.), or dedicated infrastructure SLA..."
                required
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] leading-relaxed"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-theme">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-theme text-theme-muted hover:text-theme-primary transition font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-purple-600/25 transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Submitting...' : 'Send Message'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EnterpriseInquiryModal;
