import React, { useState, useEffect } from 'react';
import {
  Package,
  Shield,
  ArrowRight,
  Layers,
  TrendingUp,
  Menu,
  X,
  Zap,
  Receipt,
  Users,
  CheckCircle2,
  Lock,
  Cpu,
  BarChart3,
  Star,
  Sun,
  Moon,
  Play,
  Calculator,
  Check,
  Send,
  Building2,
  Mail,
  MessageSquare,
  User,
  Globe,
  HelpCircle,
  ChevronDown,
  XCircle,
  FileSpreadsheet,
  BadgeCheck,
  CheckCircle,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useInventory } from '../context/InventoryContext';
import { useNavigate } from 'react-router-dom';
import { EnterpriseInquiryModal } from '../components/EnterpriseInquiryModal';

export const LandingPage = ({ onEnterApp, onLoginClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, selectPlan, addToast, companyProfile } = useInventory();
  const navigate = useNavigate();

  // Interactive Demo Tab State
  const [demoTab, setDemoTab] = useState('inventory');

  // ROI Calculator State
  const [orderVolume, setOrderVolume] = useState(500);
  const hoursSaved = Math.round(orderVolume * 0.15);
  const moneySaved = Math.round(hoursSaved * 450);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Enterprise Requirement Modal State
  const [isEnterpriseModalOpen, setIsEnterpriseModalOpen] = useState(false);

  // FAQ Open State
  const [openFaq, setOpenFaq] = useState(null);

  // Real-Time Public Pricing & Billing Cycle State
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'
  const [publicPlans, setPublicPlans] = useState([]);

  //Payment gateway
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [payMethod, setPayMethod] = useState('upi'); // 'upi' | 'card' | 'account'
  const [payUpi, setPayUpi] = useState('');
  const [payCard, setPayCard] = useState('');
  const [payCardExpiry, setPayCardExpiry] = useState('');
  const [payCardCvv, setPayCardCvv] = useState('');
  const [payAccount, setPayAccount] = useState('');
  const [payIfsc, setPayIfsc] = useState('');
  const [payName, setPayName] = useState('');
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [showDemoSuccess, setShowDemoSuccess] = useState(false);

  const handlePlanClick = async (plan) => {
    if (plan.id === 'plan-enterprise' || plan.ctaLabel === 'Contact Sales Team') {
      setIsEnterpriseModalOpen(true);
      return;
    }

    if (!isAuthenticated) {
      const planParam = plan.id === 'plan-business' ? 'business' : 'starter';
      navigate(`/register?plan=${planParam}`);
      return;
    }

    // Free / starter → no payment box
    const price = Number(plan.priceMonthly ?? plan.price ?? 0);
    if (price === 0) {
      const res = await selectPlan(plan.id, billingCycle);
      if (res.success) {
        if (onEnterApp) onEnterApp();
        else navigate('/app');
      }
      return;
    }

    // Paid plan → open payment modal (middle step)
    setPendingPlan(plan);
    setPayMethod('upi');
    setPayUpi('');
    setPayCard('');
    setPayCardExpiry('');
    setPayCardCvv('');
    setPayAccount('');
    setPayIfsc('');
    setPayName('');
    setIsPaymentModalOpen(true);
  };

  const closePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setPendingPlan(null);
    setPaySubmitting(false);
  };

  const handleFakePay = async () => {
    if (!pendingPlan) return;

    if (payMethod === 'upi') {
      const upi = payUpi.trim();
      if (upi.length < 5 || !upi.includes('@')) {
        addToast?.('Enter a UPI ID like name@upi') || alert('Enter a UPI ID like name@upi');
        return;
      }
    }

    if (payMethod === 'card') {
      if (payCard.length !== 12) {
        addToast?.('Card number must be exactly 12 digits') || alert('Card: 12 digits');
        return;
      }
      if (payCardExpiry.length !== 4 && payCardExpiry.length !== 5) {
        addToast?.('Enter expiry as MMYY') || alert('Expiry MMYY');
        return;
      }
      if (payCardCvv.length !== 3) {
        addToast?.('CVV must be 3 digits') || alert('CVV 3 digits');
        return;
      }
    }

    if (payMethod === 'account') {
      if (payAccount.length < 9 || payAccount.length > 18) {
        addToast?.('Account number: 9–18 digits') || alert('Account 9–18 digits');
        return;
      }
      if (payIfsc.length < 4) {
        addToast?.('Enter IFSC (IFSC1234)') || alert('IFSC required');
        return;
      }
    }

    setPaySubmitting(true);
    // Fake delay
    await new Promise((r) => setTimeout(r, 600));

    const res = await selectPlan(pendingPlan.id, billingCycle);
    setPaySubmitting(false);

    if (res.success) {
      setShowDemoSuccess(true);
    } else {
      addToast?.('Could not activate plan') || alert('Could not activate plan');
    }
  };

  useEffect(() => {
    fetch('/api/public/plans')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setPublicPlans(data);
        }
      })
      .catch(() => {});
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName,
          email: contactEmail,
          message: contactMsg,
          subject: 'Landing Page Support Inquiry',
          category: 'General',
        }),
      });
    } catch (_) {}
    setContactSubmitted(true);
    setTimeout(() => {
      setContactName('');
      setContactEmail('');
      setContactMsg('');
      setContactSubmitted(false);
    }, 4000);
  };

  const faqs = [
    {
      q: 'Does Inflix support international tax systems like VAT and US Sales Tax?',
      a: 'Yes! Inflix features a flexible tax regime abstraction supporting India GST (CGST/SGST/IGST), international VAT (UK, Europe, UAE, etc.), US State Sales Tax, and Zero-Tax / Tax-Exempt operations, complete with multi-currency formatting in USD, EUR, GBP, INR, AED, and more.',
    },
    {
      q: 'How does Inflix prevent inventory discrepancies across multiple warehouses?',
      a: 'All inventory movements, transfers, and order allocations execute as atomic state transactions. Stock balances decrement and increment simultaneously without race conditions, and every adjustment requires a logged operational justification.',
    },
    {
      q: 'Can I export reports and financial data to Excel / CSV?',
      a: 'Inflix includes a comprehensive Reports & Analytics engine. You can instantly export Inventory Valuations, Sales Summaries, Purchase Procurements, Tax Compliance summaries, and Aged Receivables/Payables to standardized CSV spreadsheets.',
    },
    {
      q: 'Can multiple team members and departments collaborate on inventory?',
      a: 'Yes. Inflix supports multi-user collaboration across operations, logistics, procurement, and finance. Every stock transfer, adjustment, and order action is immutably logged with timestamp and user attribution.',
    },
    {
      q: 'How do automated reorder alerts work?',
      a: 'Each product has a configurable safety minimum stock threshold. When stock dips below this level, Inflix highlights the product in amber/red on the dashboard and lets you generate a pre-filled Purchase Order with 1 click.',
    },
  ];

  return (
    <div className="min-h-screen bg-theme-bg text-theme-primary relative selection:bg-[#76B900] selection:text-black transition-colors">
      {/* 1. Floating Pill Navbar */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-6xl mx-auto rounded-full px-5 py-3 border border-theme glass-panel shadow-2xl flex items-center justify-between transition-all duration-300">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={onEnterApp}>
          <div className="w-9 h-9 rounded-full bg-[#76B900] text-black flex items-center justify-center font-bold shadow-[0_0_15px_rgba(118,185,0,0.4)]">
            <Package className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-theme-primary text-lg tracking-tight">
            In<span className="text-[#76B900]">flix</span>
          </span>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-theme-muted">
          <a href="#features" className="hover:text-theme-primary transition">Capabilities</a>
          <a href="#comparison" className="hover:text-theme-primary transition">Why Inflix</a>
          <a href="#pricing" className="hover:text-theme-primary transition">Pricing</a>
          <a href="#faq" className="hover:text-theme-primary transition">FAQ</a>
          <a href="#contact" className="hover:text-theme-primary transition">Contact</a>
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full border border-theme bg-theme-surface text-theme-muted hover:text-theme-primary transition cursor-pointer"
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {onLoginClick && (
            <button
              onClick={onLoginClick}
              className="px-4 py-2 rounded-full border border-theme bg-theme-surface hover:bg-theme-surface-hover text-xs font-bold text-theme-primary transition cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            onClick={onEnterApp}
            className="px-5 py-2 rounded-full bg-[#76B900] text-black text-xs font-bold hover:bg-[#8ad100] transition shadow-[0_0_20px_rgba(118,185,0,0.3)] flex items-center gap-1.5 cursor-pointer"
          >
            Dashboard <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-full border border-theme bg-theme-surface text-theme-muted"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-theme-muted hover:text-theme-primary p-1"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="absolute top-16 left-0 w-full bg-theme-surface border border-theme rounded-2xl p-4 shadow-2xl flex flex-col gap-3 md:hidden">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-medium text-theme-muted hover:text-theme-primary py-1"
            >
              Capabilities
            </a>
            <a
              href="#comparison"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-medium text-theme-muted hover:text-theme-primary py-1"
            >
              Why Inflix
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-medium text-theme-muted hover:text-theme-primary py-1"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-medium text-theme-muted hover:text-theme-primary py-1"
            >
              FAQ
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-medium text-theme-muted hover:text-theme-primary py-1"
            >
              Contact
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onEnterApp();
              }}
              className="w-full py-2.5 rounded-xl bg-[#76B900] text-black font-bold text-xs flex items-center justify-center gap-2 mt-2"
            >
              Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="pt-36 pb-12 px-6 max-w-6xl mx-auto text-center relative overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#76B900]/10 rounded-full blur-[130px] pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-theme-accent bg-[#76B900]/10 text-[#76B900] text-xs font-semibold mb-6 backdrop-blur-md">
          <Zap className="w-3.5 h-3.5" /> Enterprise Multi-Warehouse Engine v2.5 with Global Tax Compliance
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-theme-primary tracking-tight leading-[1.1] mb-6 max-w-4xl mx-auto">
          Precision Real-Time Inventory & Supply Chain Intelligence
        </h1>

        <p className="text-base sm:text-lg text-theme-muted max-w-2xl mx-auto mb-10 font-normal leading-relaxed">
          Orchestrate stock movements, automated purchase reorders, multi-hub transfers, international GST/VAT billing, and immutable audit logs in one unified operating system.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
          <button
            onClick={onEnterApp}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#76B900] text-black text-sm font-bold hover:bg-[#8ad100] transition shadow-[0_0_30px_rgba(118,185,0,0.35)] flex items-center justify-center gap-2 cursor-pointer"
          >
            Enter Dashboard Console <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#demo"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-theme bg-theme-surface hover:bg-theme-surface-hover text-theme-primary text-sm font-bold transition flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 text-[#76B900]" /> Interactive Demo
          </a>
        </div>

        {/* Stats Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-theme-surface border border-theme p-6 rounded-2xl shadow-xl max-w-4xl mx-auto text-left mb-8">
          <div>
            <div className="text-2xl font-extrabold text-[#76B900]">99.99%</div>
            <div className="text-[11px] text-theme-muted">Stock Sync Accuracy</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-theme-primary">$18.5M+</div>
            <div className="text-[11px] text-theme-muted">Global Invoices Processed</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-theme-primary">4 Hubs</div>
            <div className="text-[11px] text-theme-muted">Multi-Warehouse Nodes</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#76B900]">&lt;10ms</div>
            <div className="text-[11px] text-theme-muted">Atomic Update Latency</div>
          </div>
        </div>

        {/* Social Proof & Trust Badges Strip */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-4 text-xs font-semibold text-theme-muted border-t border-theme/60 max-w-4xl mx-auto">
          <div className="flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-[#76B900]" />
            <span>ISO 27001 Certified Security</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-[#76B900]" />
            <span>India GST & Global VAT Compliant</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#76B900]" />
            <span>SOC2 Type II Ready Controls</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#76B900]" />
            <span>99.99% Uptime SLA Guaranteed</span>
          </div>
        </div>
      </section>

      {/* 3. Core Features Grid */}
      <section id="features" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">
            Built for Modern High-Velocity Commerce
          </h2>
          <p className="text-xs text-theme-muted max-w-xl mx-auto">
            Everything you need to orchestrate supply chains, manage suppliers, and fulfill customer orders accurately.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl hover:border-[#76B900]/40 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-theme-primary">Pure Atomic Transfers</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Atomic state operations ensure zero race conditions or corrupted inventory counts during inter-warehouse transfers.
            </p>
          </div>

          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl hover:border-[#76B900]/40 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-theme-primary">Automated PO Engine</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Auto-calculate supplier performance ratings and trigger 1-click purchase order reorders for low-stock items.
            </p>
          </div>

          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl hover:border-[#76B900]/40 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-theme-primary">Multi-Regime Tax Invoicing</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Automated GST (CGST/SGST/IGST), VAT, and Sales Tax calculation with instant PDF generation and printable invoices.
            </p>
          </div>

          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl hover:border-[#76B900]/40 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-theme-primary">Multi-User Team Access</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Seamless team collaboration with individual logins, department organization, and unified audit tracking.
            </p>
          </div>

          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl hover:border-[#76B900]/40 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-theme-primary">Immutable Audit Logs</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Every stock adjustment, transfer, and status change is immutably logged with timestamp and user attribution.
            </p>
          </div>

          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl hover:border-[#76B900]/40 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#76B900]/15 text-[#76B900] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-theme-primary">Live Visual Analytics & CSVs</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Interactive revenue charts, stock health distribution, cashflow balances, and 1-click Excel/CSV report exports.
            </p>
          </div>
        </div>
      </section>

      {/* 4. SPREADSHEET VS INFLIX COMPARISON MATRIX */}
      <section id="comparison" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#76B900]/10 text-[#76B900] border border-[#76B900]/30">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Modern Architecture Upgrade
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">
            Manual Spreadsheets vs Inflix OS
          </h2>
          <p className="text-xs text-theme-muted max-w-xl mx-auto">
            Stop losing thousands in phantom stock, delayed reorders, and tax calculation mistakes.
          </p>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-theme-surface-hover/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-4 px-6 w-1/3">Operational Capability</th>
                  <th className="py-4 px-6 w-1/3 text-red-400/80">Traditional Excel / Sheets</th>
                  <th className="py-4 px-6 w-1/3 text-[#76B900] font-extrabold bg-[#76B900]/5">
                    Inflix Intelligent OS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme">
                <tr className="hover:bg-theme-surface-hover/40 transition">
                  <td className="py-3.5 px-6 font-bold text-theme-primary">Multi-Warehouse Stock Sync</td>
                  <td className="py-3.5 px-6 text-theme-muted flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" /> Manual tabs, sync latency & errors
                  </td>
                  <td className="py-3.5 px-6 font-bold text-theme-primary bg-[#76B900]/5">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-4 h-4 text-[#76B900] shrink-0" /> Atomic real-time updates across all hubs
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-theme-surface-hover/40 transition">
                  <td className="py-3.5 px-6 font-bold text-theme-primary">GST / VAT / Sales Tax Engine</td>
                  <td className="py-3.5 px-6 text-theme-muted flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" /> Fragile custom formulas prone to breaks
                  </td>
                  <td className="py-3.5 px-6 font-bold text-theme-primary bg-[#76B900]/5">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-4 h-4 text-[#76B900] shrink-0" /> Auto CGST/SGST/IGST/VAT compliance & print
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-theme-surface-hover/40 transition">
                  <td className="py-3.5 px-6 font-bold text-theme-primary">Purchase Reorder Automation</td>
                  <td className="py-3.5 px-6 text-theme-muted flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" /> Manual scanning when stock is already empty
                  </td>
                  <td className="py-3.5 px-6 font-bold text-theme-primary bg-[#76B900]/5">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-4 h-4 text-[#76B900] shrink-0" /> 1-Click purchase order generation on safety min
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-theme-surface-hover/40 transition">
                  <td className="py-3.5 px-6 font-bold text-theme-primary">Audit Trail & Immutability</td>
                  <td className="py-3.5 px-6 text-theme-muted flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" /> Easily overwritten cells with zero accountability
                  </td>
                  <td className="py-3.5 px-6 font-bold text-theme-primary bg-[#76B900]/5">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-4 h-4 text-[#76B900] shrink-0" /> Timestamped ledger with required change reasons
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-theme-surface-hover/40 transition">
                  <td className="py-3.5 px-6 font-bold text-theme-primary">Multi-User Team Collaboration</td>
                  <td className="py-3.5 px-6 text-theme-muted flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" /> All-or-nothing shared credentials
                  </td>
                  <td className="py-3.5 px-6 font-bold text-theme-primary bg-[#76B900]/5">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-4 h-4 text-[#76B900] shrink-0" /> Dedicated user accounts with department audit tracking
                    </span>
                  </td>
                </tr>

                <tr className="hover:bg-theme-surface-hover/40 transition">
                  <td className="py-3.5 px-6 font-bold text-theme-primary">Executive Visual Analytics</td>
                  <td className="py-3.5 px-6 text-theme-muted flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" /> Clunky static charts needing manual refresh
                  </td>
                  <td className="py-3.5 px-6 font-bold text-theme-primary bg-[#76B900]/5">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-4 h-4 text-[#76B900] shrink-0" /> 5 Live visual charts + instant CSV exports
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Pricing Tiers Section */}
      <section id="pricing" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">
            Transparent Pricing Plans
          </h2>
          <p className="text-xs text-theme-muted max-w-xl mx-auto">
            Choose the right tier for your operations. All plans include full tax billing, report exports, and multi-user support.
          </p>

          {/* Monthly / Yearly Billing Toggle */}
          <div className="flex items-center justify-center pt-2">
            <div className="bg-theme-surface border border-theme p-1 rounded-xl flex items-center shadow-md">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-[#76B900] text-black shadow-sm'
                    : 'text-theme-muted hover:text-theme-primary'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  billingCycle === 'yearly'
                    ? 'bg-[#76B900] text-black shadow-sm'
                    : 'text-theme-muted hover:text-theme-primary'
                }`}
              >
                <span>Annual Billing</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-extrabold uppercase ${
                  billingCycle === 'yearly' ? 'bg-black text-[#76B900]' : 'bg-[#76B900]/20 text-[#76B900]'
                }`}>
                  Save 17%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {((publicPlans && publicPlans.length > 0) ? publicPlans : [
            {
              id: 'plan-starter',
              name: 'Starter',
              tagline: 'Ideal for growing single-warehouse stores.',
              priceMonthly: 299,
              priceYearly: 2978,
              yearlyDiscountPercent: 17,
              isPopular: false,
              ctaLabel: 'Starter Plan',
              features: [
                'Up to 500 Active SKUs',
                '1 Warehouse Node',
                'Basic GST / VAT Invoices',
                '3 User Accounts',
              ],
            },
            {
              id: 'plan-business',
              name: 'Business',
              tagline: 'For multi-hub enterprises and distributors.',
              priceMonthly: 999,
              priceYearly: 9950,
              yearlyDiscountPercent: 17,
              isPopular: true,
              ctaLabel: 'Get Started Now',
              features: [
                'Unlimited Active SKUs',
                'Up to 5 Warehouse Hubs',
                'Advanced GST-VAT-Sales Tax Engine',
                'Up to 15 User Accounts',
                'Auto Purchase Orders & CSV Exports',
              ],
            },
            {
              id: 'plan-enterprise',
              name: 'Enterprise',
              tagline: 'Custom scale, ERP connectors & dedicated SLA.',
              priceMonthly: 2999,
              priceYearly: 29870,
              yearlyDiscountPercent: 17,
              isPopular: false,
              ctaLabel: 'Contact Sales Team',
              features: [
                'Unlimited Warehouses & SKUs',
                'Dedicated Node Infrastructure',
                'ERP & Custom API Integration',
                '24/7 Priority Support & SLA',
              ],
            },
          ]).map((plan) => {
            const isMonthly = billingCycle === 'monthly';
            const monthlyPrice = Number(plan.priceMonthly !== undefined ? plan.priceMonthly : (plan.price || 299));
            const discount = Number(plan.yearlyDiscountPercent || 17);
            const computedYearly = Number(plan.priceYearly || Math.round(monthlyPrice * 12 * (1 - discount / 100)));
            const displayPrice = isMonthly ? monthlyPrice : Math.round(computedYearly / 12);
            const isPopular = Boolean(plan.isPopular);

            return (
              <div
                key={plan.id || plan.name}
                className={`bg-theme-surface rounded-2xl p-6 flex flex-col justify-between space-y-6 relative overflow-hidden transition-all ${
                  isPopular
                    ? 'border-2 border-[#76B900] shadow-2xl'
                    : 'border border-theme shadow-xl'
                }`}
              >
                {isPopular && (
                  <div className="absolute top-0 right-0 bg-[#76B900] text-black font-bold text-[10px] px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                    Most Popular
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="font-bold text-lg text-theme-primary">{plan.name}</h3>
                    <p className="text-xs text-theme-muted">{plan.tagline}</p>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className={`text-3xl font-black ${isPopular ? 'text-[#76B900]' : 'text-theme-primary'}`}>
                        ₹{displayPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs font-normal text-theme-muted">/ month</span>
                      {!isMonthly && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 ml-auto">
                          Save {discount}%
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-theme-muted mt-0.5">
                      {isMonthly ? 'Billed monthly' : `Billed annually (₹${computedYearly.toLocaleString('en-IN')}/yr)`}
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs text-theme-muted pt-2 border-t border-theme">
                    {(plan.features || []).map((feat, idx) => (
                      <li key={idx} className={`flex items-center gap-2 ${isPopular ? 'text-theme-primary font-medium' : ''}`}>
                        <Check className="w-4 h-4 text-[#76B900] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.id === 'plan-enterprise' || plan.ctaLabel === 'Contact Sales Team' ? (
                  <button
                    type="button"
                    onClick={() => setIsEnterpriseModalOpen(true)}
                    className="w-full text-center py-2.5 bg-theme-bg border border-theme hover:bg-theme-surface-hover text-theme-primary rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    {plan.ctaLabel || 'Contact Sales Team'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePlanClick(plan)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isPopular
                        ? 'bg-[#76B900] text-black hover:bg-[#8ad100] shadow-md py-3'
                        : 'bg-theme-bg border border-theme hover:bg-theme-surface-hover text-theme-primary'
                    }`}
                  >
                    {plan.id === 'plan-starter' ? 'Starter Plan' : (plan.ctaLabel || 'Get Started Now')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Interactive Demo / Feature Preview */}
      <section id="demo" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">
            Interactive Feature Preview
          </h2>
          <p className="text-xs text-theme-muted max-w-xl mx-auto">
            Test drive key modules directly below or click "Launch System" to open the live console.
          </p>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex border-b border-theme gap-4 text-xs font-bold">
            <button
              onClick={() => setDemoTab('inventory')}
              className={`pb-3 border-b-2 transition cursor-pointer ${
                demoTab === 'inventory'
                  ? 'border-[#76B900] text-[#76B900]'
                  : 'border-transparent text-theme-muted hover:text-theme-primary'
              }`}
            >
              Inventory Management
            </button>
            <button
              onClick={() => setDemoTab('orders')}
              className={`pb-3 border-b-2 transition cursor-pointer ${
                demoTab === 'orders'
                  ? 'border-[#76B900] text-[#76B900]'
                  : 'border-transparent text-theme-muted hover:text-theme-primary'
              }`}
            >
              Sales Orders & Fulfillment
            </button>
            <button
              onClick={() => setDemoTab('invoice')}
              className={`pb-3 border-b-2 transition cursor-pointer ${
                demoTab === 'invoice'
                  ? 'border-[#76B900] text-[#76B900]'
                  : 'border-transparent text-theme-muted hover:text-theme-primary'
              }`}
            >
              Tax Invoices & Billing
            </button>
          </div>

          {demoTab === 'inventory' && (
            <div className="p-4 bg-theme-bg border border-theme rounded-xl text-xs space-y-3 font-mono">
              <div className="flex justify-between items-center text-theme-muted font-bold text-[11px] border-b border-theme pb-2">
                <span>SKU / PRODUCT</span>
                <span>STOCK LEVEL</span>
                <span>STATUS</span>
              </div>
              <div className="flex justify-between items-center text-theme-primary">
                <span>PRD-001 | Ultra-Fast Ergonomic Mouse</span>
                <span className="font-bold text-[#76B900]">124 Units</span>
                <span className="text-emerald-400 font-bold">In Stock</span>
              </div>
              <div className="flex justify-between items-center text-theme-primary">
                <span>PRD-002 | Mechanical RGB Keyboard</span>
                <span className="font-bold text-amber-400">12 Units</span>
                <span className="text-amber-400 font-bold">Reorder Alert</span>
              </div>
              <div className="flex justify-between items-center text-theme-primary">
                <span>PRD-003 | 27" 4K IPS Gaming Monitor</span>
                <span className="font-bold text-[#76B900]">45 Units</span>
                <span className="text-emerald-400 font-bold">In Stock</span>
              </div>
            </div>
          )}

          {demoTab === 'orders' && (
            <div className="p-4 bg-theme-bg border border-theme rounded-xl text-xs space-y-3 font-mono">
              <div className="flex justify-between items-center text-theme-muted font-bold text-[11px] border-b border-theme pb-2">
                <span>ORDER #</span>
                <span>CUSTOMER</span>
                <span>TOTAL AMOUNT</span>
                <span>STATUS</span>
              </div>
              <div className="flex justify-between items-center text-theme-primary">
                <span className="text-[#76B900]">SO-2026-101</span>
                <span>Acme Global Corp</span>
                <span>$14,500.00</span>
                <span className="text-emerald-400 font-bold">Completed</span>
              </div>
              <div className="flex justify-between items-center text-theme-primary">
                <span className="text-[#76B900]">SO-2026-102</span>
                <span>Apex Solutions</span>
                <span>$8,200.00</span>
                <span className="text-emerald-400 font-bold">Completed</span>
              </div>
            </div>
          )}

          {demoTab === 'invoice' && (
            <div className="p-4 bg-theme-bg border border-theme rounded-xl text-xs space-y-3 font-mono">
              <div className="flex justify-between items-center text-theme-muted font-bold text-[11px] border-b border-theme pb-2">
                <span>TAX INVOICE #</span>
                <span>TAXABLE AMT</span>
                <span>TAX APPLIED</span>
                <span>GRAND TOTAL</span>
              </div>
              <div className="flex justify-between items-center text-theme-primary">
                <span className="text-[#76B900]">INV-2026-001</span>
                <span>$12,288.14</span>
                <span className="text-blue-400">$2,211.86 (18% Tax)</span>
                <span className="font-bold">$14,500.00</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Live ROI & Metric Calculator */}
      <section id="roi" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="bg-theme-surface border border-theme rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#76B900]/15 text-[#76B900]">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-theme-primary">Calculate Your Operational Savings</h2>
              <p className="text-xs text-theme-muted">See how much time and money Inflix saves your business every month.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
            <div className="space-y-4">
              <label className="block text-xs font-bold text-theme-primary">
                Monthly Orders Processed: <span className="text-[#76B900] text-sm font-mono font-bold">{orderVolume}</span>
              </label>
              <input
                type="range"
                min="50"
                max="5000"
                step="50"
                value={orderVolume}
                onChange={e => setOrderVolume(parseInt(e.target.value))}
                className="w-full accent-[#76B900] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-theme-muted font-mono">
                <span>50 orders/mo</span>
                <span>2,500 orders/mo</span>
                <span>5,000 orders/mo</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-theme-bg border border-theme rounded-xl">
                <div className="text-2xl font-extrabold text-[#76B900] font-mono">{hoursSaved} hrs</div>
                <div className="text-[11px] text-theme-muted mt-1">Manual Labor Saved / Month</div>
              </div>
              <div className="p-4 bg-theme-bg border border-theme rounded-xl">
                <div className="text-2xl font-extrabold text-emerald-400 font-mono">${(moneySaved * 0.012).toFixed(0)}</div>
                <div className="text-[11px] text-theme-muted mt-1">Estimated Cost Reduction</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ Accordion Section */}
      <section id="faq" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#76B900]/10 text-[#76B900] border border-[#76B900]/30">
            <HelpCircle className="w-3.5 h-3.5" /> Frequently Asked Questions
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">
            Everything You Need to Know
          </h2>
          <p className="text-xs text-theme-muted max-w-xl mx-auto">
            Quick answers about international taxes, data export, warehouse scaling, and team security.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-theme-surface border border-theme rounded-2xl overflow-hidden transition shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between text-xs font-bold text-theme-primary hover:bg-theme-surface-hover/50 transition cursor-pointer"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#76B900] transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-theme-muted leading-relaxed border-t border-theme/40 bg-theme-bg/30">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Contact Us Section */}
      <section id="contact" className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="bg-theme-surface border border-theme rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">Get in Touch with Our Team</h2>
            <p className="text-xs text-theme-muted max-w-md mx-auto">
              Need help with your account, have a question, or found something that isn't working right? Send us a message and our team will get back to you.
            </p>
          </div>

          {contactSubmitted ? (
            <div className="p-6 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="font-bold text-sm">Thank you for contacting Inflix!</div>
              <p className="text-xs text-emerald-400/80">Our supply chain specialist will reach out to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="max-w-xl mx-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#76B900]" /> Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="Jane Doe"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#76B900]" /> Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="jane@company.com"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#76B900]" /> Message / Inquiry
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us about your warehouse scale and requirements..."
                  value={contactMsg}
                  onChange={e => setContactMsg(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition shadow-[0_0_20px_rgba(118,185,0,0.3)] flex items-center justify-center gap-2 cursor-pointer"
              >
                Send Message <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 10. Testimonials */}
      <section className="py-16 px-6 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-primary">
            Trusted by Global Supply Chain Leaders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-theme-surface border border-theme p-6 rounded-2xl space-y-4">
            <div className="flex text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-theme-muted italic">
              "Inflix eliminated inventory discrepancies across our 4 regional hubs in Gujarat and Maharashtra. The tax invoice generator and instant CSV reporting saved us hours every week."
            </p>
            <div className="text-xs font-bold text-theme-primary">
              — VP Operations, Electronics Distributor
            </div>
          </div>

          <div className="bg-theme-surface border border-theme p-6 rounded-2xl space-y-4">
            <div className="flex text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-theme-muted italic">
              "The reorder threshold alerts and supplier rating scores streamlined our entire procurement workflow and prevented stockouts during seasonal peaks."
            </p>
            <div className="text-xs font-bold text-theme-primary">
              — Supply Chain Director, Retail Hardware
            </div>
          </div>

          <div className="bg-theme-surface border border-theme p-6 rounded-2xl space-y-4">
            <div className="flex text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-theme-muted italic">
              "The user audit logs and aged receivables reports give our finance team complete visibility and control over unpaid customer bills."
            </p>
            <div className="text-xs font-bold text-theme-primary">
              — Chief Financial Officer, Industrial Spares
            </div>
          </div>
        </div>
      </section>

      {/* 11. Footer */}
      <footer className="border-t border-theme py-12 px-6 max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-theme-muted">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#76B900] text-black flex items-center justify-center font-bold">
            <Package className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-theme-primary">Inflix Management System</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>All Systems Operational (Node Hub Active)</span>
        </div>

        <div>
          © 2026 Inflix Inc. All rights reserved.
        </div>
      </footer>

      {/* Enterprise Requirement Inquiry Modal */}
      <EnterpriseInquiryModal
        isOpen={isEnterpriseModalOpen}
        onClose={() => setIsEnterpriseModalOpen(false)}
      />

      {/* Payment model */}
      {isPaymentModalOpen && pendingPlan && (
        <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-theme-primary">Complete payment</h3>
                <p className="text-xs text-theme-muted mt-1">
                  {pendingPlan.name} plan · demo checkout (numbers need not be real)
                </p>
              </div>
              <button type="button" onClick={closePaymentModal} className="text-theme-muted hover:text-theme-primary">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Method tabs */}
            <div className="flex gap-2 text-xs font-bold">
              {[
                { id: 'upi', label: 'UPI' },
                { id: 'card', label: 'Card' },
                { id: 'account', label: 'Bank A/C' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayMethod(m.id)}
                  className={`flex-1 py-2 rounded-xl border transition ${
                    payMethod === m.id
                      ? 'bg-[#76B900] text-black border-[#76B900]'
                      : 'border-theme text-theme-muted hover:text-theme-primary'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* UPI */}
            {payMethod === 'upi' && (
              <div>
                <label className="block text-xs font-semibold text-theme-muted mb-1">UPI ID</label>
                <input
                  value={payUpi}
                  onChange={(e) => setPayUpi(e.target.value.slice(0, 50))}
                  placeholder="name@upi"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm text-theme-primary"
                />
              </div>
            )}

            {/* Card — 12 digit fake */}
            {payMethod === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-theme-muted mb-1">Card number (12 digits)</label>
                  <input
                    inputMode="numeric"
                    value={payCard}
                    onChange={(e) => setPayCard(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    placeholder="123456789012"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm font-mono text-theme-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-theme-muted mb-1">Expiry (MMYY)</label>
                    <input
                      inputMode="numeric"
                      value={payCardExpiry}
                      onChange={(e) => setPayCardExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="1228"
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm font-mono text-theme-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-muted mb-1">CVV</label>
                    <input
                      inputMode="numeric"
                      value={payCardCvv}
                      onChange={(e) => setPayCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder="123"
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm font-mono text-theme-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-theme-muted mb-1">Name on card</label>
                  <input
                    value={payName}
                    onChange={(e) => setPayName(e.target.value.slice(0, 40))}
                    placeholder="Demo User"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm text-theme-primary"
                  />
                </div>
              </div>
            )}

            {/* Bank account */}
            {payMethod === 'account' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-theme-muted mb-1">Account number (9–18 digits)</label>
                  <input
                    inputMode="numeric"
                    value={payAccount}
                    onChange={(e) => setPayAccount(e.target.value.replace(/\D/g, '').slice(0, 18))}
                    placeholder="502000123456"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm font-mono text-theme-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-theme-muted mb-1">IFSC</label>
                  <input
                    value={payIfsc}
                    onChange={(e) => setPayIfsc(e.target.value.toUpperCase().slice(0, 11))}
                    placeholder="HDFC0001234"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-sm font-mono text-theme-primary"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-theme">
              <button
                type="button"
                onClick={closePaymentModal}
                className="flex-1 py-2.5 rounded-xl border border-theme text-theme-muted font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={paySubmitting}
                onClick={handleFakePay}
                className="flex-1 py-2.5 rounded-xl bg-[#76B900] text-black font-bold text-sm disabled:opacity-50"
              >
                {paySubmitting ? 'Processing…' : 'Pay & Activate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDemoSuccess && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-theme bg-theme-bg p-6 shadow-2xl">

            <div className="flex flex-col items-center text-center">

              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
                <svg
                  className="w-9 h-9 text-emerald-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <h2 className="text-xl font-bold text-theme-primary">
                Payment Successful!
              </h2>

              <p className="text-sm text-theme-secondary mt-2">
                Your subscription for
                <span className="font-bold text-theme-primary">
                  {' '}{companyProfile?.businessName || 'your company'}
                </span>
                {' '}has been activated successfully.
              </p>

              <div className="w-full mt-5 p-3 rounded-xl border border-theme bg-theme-surface">
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                  Inflix Payment
                </p>
                <p className="text-xs text-theme-muted mt-1">
                  Your subscription is now active. You can start enjoying your plan's features and services.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowDemoSuccess(false);
                  closePaymentModal();

                  if (onEnterApp) onEnterApp();
                  else navigate('/app');
                }}
                className="w-full mt-6 py-3 rounded-xl bg-[#76B900] hover:bg-[#68A500] text-white font-bold transition-colors"
              >
                Continue to Dashboard
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};
