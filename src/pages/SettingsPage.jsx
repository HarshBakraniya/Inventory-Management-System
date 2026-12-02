import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useTheme } from '../context/ThemeContext';
import {
  Settings,
  Building,
  Globe,
  FileText,
  Landmark,
  MapPin,
  Mail,
  Phone,
  Sun,
  Moon,
  Bell,
  CheckCircle,
  Receipt,
  Sliders,
  DollarSign,
  Palette,
  Shield,
  Save,
  AlertTriangle,
  CreditCard,
  Check,
  Sparkles,
} from 'lucide-react';

const INDIAN_STATES = [
  'Gujarat', 'Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu',
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Kerala', 'Madhya Pradesh', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Jammu & Kashmir', 'Ladakh'
];

export const SettingsPage = () => {
  const { companyProfile, updateCompanyProfile, addToast } = useInventory();
  const { theme, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('profile');
  const [successMessage, setSuccessMessage] = useState('');

  // Company Profile Form state
  const [businessName, setBusinessName] = useState(companyProfile.businessName);
  const [compAddress, setCompAddress] = useState(companyProfile.address);
  const [compEmail, setCompEmail] = useState(companyProfile.email || '');
  const [compPhone, setCompPhone] = useState(companyProfile.phone || '');
  const [bankName, setBankName] = useState(companyProfile.bankName || '');
  const [bankAccountNumber, setBankAccountNumber] = useState(companyProfile.bankAccountNumber || '');
  const [bankIfsc, setBankIfsc] = useState(companyProfile.bankIfsc || '');

  // Tax & Currency Form state
  const [country, setCountry] = useState(companyProfile.country || 'India');
  const [taxRegime, setTaxRegime] = useState(companyProfile.taxRegime || 'GST_INDIA');
  const [currencyCode, setCurrencyCode] = useState(companyProfile.currencyCode || 'INR');
  const [currencySymbol, setCurrencySymbol] = useState(companyProfile.currencySymbol || '₹');
  const [gstin, setGstin] = useState(companyProfile.gstin || '');
  const [taxRegistrationNumber, setTaxRegistrationNumber] = useState(
    companyProfile.taxRegistrationNumber || companyProfile.gstin || ''
  );
  const [defaultVatRate, setDefaultVatRate] = useState(companyProfile.defaultVatRate || 20);
  const [defaultSalesTaxRate, setDefaultSalesTaxRate] = useState(companyProfile.defaultSalesTaxRate || 8);
  const [compState, setCompState] = useState(companyProfile.state || '');

  // Document Defaults State
  const [defaultTermsOfDelivery, setDefaultTermsOfDelivery] = useState(
    companyProfile.defaultTermsOfDelivery || 'Door Delivery'
  );
  const [defaultPaymentTerms, setDefaultPaymentTerms] = useState(
    companyProfile.defaultPaymentTerms || 'Net 30 Days'
  );
  const [transportationNote, setTransportationNote] = useState(
    companyProfile.transportationNote || 'Transportation will be extra, as actual.'
  );
  const [declarationText, setDeclarationText] = useState(
    companyProfile.declarationText ||
      'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.'
  );
  const [thankYouNote, setThankYouNote] = useState(
    companyProfile.thankYouNote || 'Thank you for your business!'
  );
  const [authorizedSignatoryLabel, setAuthorizedSignatoryLabel] = useState(
    companyProfile.authorizedSignatoryLabel || 'Authorised Signatory'
  );
  const [defaultDueDays, setDefaultDueDays] = useState(14);
  const [defaultGstRate, setDefaultGstRate] = useState(18);
  const [invoicePrefix, setInvoicePrefix] = useState('INV');
  const [poPrefix, setPoPrefix] = useState('PO');
  const [soPrefix, setSoPrefix] = useState('SO');
  const [defaultNotes, setDefaultNotes] = useState('Thank you for your business. Please remit payment by the due date.');

  // Notifications State
  const [emailLowStock, setEmailLowStock] = useState(true);
  const [emailNewOrders, setEmailNewOrders] = useState(true);
  const [smsInvoiceAlerts, setSmsInvoiceAlerts] = useState(false);
  const [highValueThreshold, setHighValueThreshold] = useState(100000);

  React.useEffect(() => {
    if (companyProfile) {
      setBusinessName(companyProfile.businessName || '');
      setCompAddress(companyProfile.address || '');
      setCompEmail(companyProfile.email || '');
      setCompPhone(companyProfile.phone || '');
      setBankName(companyProfile.bankName || '');
      setBankAccountNumber(companyProfile.bankAccountNumber || '');
      setBankIfsc(companyProfile.bankIfsc || '');
      setCountry(companyProfile.country || 'India');
      setTaxRegime(companyProfile.taxRegime || 'GST_INDIA');
      setCurrencyCode(companyProfile.currencyCode || 'INR');
      setCurrencySymbol(companyProfile.currencySymbol || '₹');
      setGstin(companyProfile.gstin || '');
      setTaxRegistrationNumber(companyProfile.taxRegistrationNumber || companyProfile.gstin || '');
      setDefaultVatRate(companyProfile.defaultVatRate || 20);
      setDefaultSalesTaxRate(companyProfile.defaultSalesTaxRate || 8);
      setCompState(companyProfile.state || '');
      setDefaultTermsOfDelivery(companyProfile.defaultTermsOfDelivery || 'Door Delivery');
      setDefaultPaymentTerms(companyProfile.defaultPaymentTerms || 'Net 30 Days');
      setTransportationNote(companyProfile.transportationNote || 'Transportation will be extra, as actual.');
      setDeclarationText(companyProfile.declarationText || 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.');
      setThankYouNote(companyProfile.thankYouNote || 'Thank you for your business!');
      setAuthorizedSignatoryLabel(companyProfile.authorizedSignatoryLabel || 'Authorised Signatory');
    }
  }, [companyProfile]);

  const handleSaveAll = (e) => {
    if (e) e.preventDefault();

    if (compPhone.trim()) {
      const cleaned = compPhone.trim();
      if (cleaned.length !== 10) {
        addToast('Contact phone number must be exactly 10 digits', 'error');
        return;
      }
      if (!/^[6-9]/.test(cleaned)) {
        addToast('Contact phone number must start with 6, 7, 8, or 9', 'error');
        return;
      }
    }

    if (bankAccountNumber.trim()) {
      const cleanedAcc = bankAccountNumber.trim();
      if (cleanedAcc.length < 9 || cleanedAcc.length > 18) {
        addToast('Account number must be between 9 and 18 digits', 'error');
        return;
      }
    }

    updateCompanyProfile({
      businessName,
      country: 'India',
      taxRegime: 'GST_INDIA',
      currencyCode: 'INR',
      currencySymbol: '₹',
      gstin: gstin.trim(),
      taxRegistrationNumber: (taxRegistrationNumber || gstin).trim(),
      defaultVatRate,
      defaultSalesTaxRate,
      state: compState,
      address: compAddress,
      email: compEmail,
      phone: compPhone,
      bankName,
      bankAccountNumber,
      bankIfsc,
      defaultTermsOfDelivery,
      defaultPaymentTerms,
      transportationNote,
      declarationText,
      thankYouNote,
      authorizedSignatoryLabel,
    });

    setSuccessMessage('Configuration and profile updated successfully!');
    addToast('Settings saved successfully', 'success');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3500);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#76B900]" /> Workspace Settings
          </h1>
          <p className="text-xs text-theme-muted">
            Manage company profile, tax regimes, international currencies, document defaults, appearance, and alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSaveAll()}
          className="px-5 py-2.5 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] transition flex items-center gap-2 shadow-md cursor-pointer text-xs"
        >
          <Save className="w-4 h-4" /> Save All Changes
        </button>
      </div>

      {successMessage && (
        <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-300 p-4 rounded-2xl flex items-center gap-2 text-xs font-bold shadow-lg">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          {successMessage}
        </div>
      )}

      {(!(companyProfile.businessName || '').trim() ||
        !(companyProfile.address || '').trim() ||
        !(companyProfile.state || '').trim() ||
        (companyProfile.state || '').trim().toLowerCase() === 'select'
        ) && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-4 rounded-2xl flex items-start gap-3 shadow-lg">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="font-bold text-sm text-amber-400">Complete your company profile</div>
            <div>
              Add business name, address, and state so invoices and PDFs show correct details.
              <strong className="text-amber-1000"> GSTIN is optional</strong> if your business is not
              GST-registered — leave it blank. Bank details are optional.
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-theme pb-3 text-xs font-bold">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Building className="w-4 h-4" /> Company Profile
        </button>

        <button
          onClick={() => setActiveTab('tax')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'tax'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Globe className="w-4 h-4" /> Tax & Currency
        </button>

        <button
          onClick={() => setActiveTab('defaults')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'defaults'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Receipt className="w-4 h-4" /> Document Defaults
        </button>

        <button
          onClick={() => setActiveTab('appearance')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'appearance'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Palette className="w-4 h-4" /> Appearance & Theme
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'notifications'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Bell className="w-4 h-4" /> Notifications & Alerts
        </button>

        <button
          onClick={() => setActiveTab('subscription')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'subscription'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <CreditCard className="w-4 h-4" /> Subscription & Plan
        </button>
      </div>

      {/* TAB 1: COMPANY PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-theme pb-4">
              <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-theme-primary">Legal Business Profile</h2>
                <p className="text-xs text-theme-muted">Official business information displayed across invoices, bills, and purchase orders.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Registered Business Name</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#76B900]" /> Billing & Accounts Email
                </label>
                <input
                  type="email"
                  value={compEmail}
                  onChange={e => setCompEmail(e.target.value)}
                  placeholder="billing@company.com"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#76B900]" /> Contact Phone Number
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={compPhone}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={e => setCompPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  onPaste={e => {
                    e.preventDefault();
                    const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 10);
                    setCompPhone(digits);
                  }}
                  placeholder="e.g. 9876543210"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Registered Billing Address</label>
                <input
                  type="text"
                  value={compAddress}
                  onChange={e => setCompAddress(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>
            </div>

            {/* Banking Details */}
            <div className="pt-4 border-t border-theme">
              <h3 className="text-xs font-bold text-theme-primary mb-3 flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#76B900]" /> Settlement Banking Details (Printed on Invoices)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onKeyDown={e => {
                      if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                      if (e.ctrlKey || e.metaKey) return;
                      if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                    }}
                    onChange={e => setBankName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                    onPaste={e => {
                      e.preventDefault();
                      const clean = (e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, '');
                      setBankName(clean);
                    }}
                    placeholder="e.g. HDFC Bank"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Account Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={bankAccountNumber}
                    onKeyDown={e => {
                      if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                      if (e.ctrlKey || e.metaKey) return;
                      if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                    }}
                    onChange={e => setBankAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 18))}
                    onPaste={e => {
                      e.preventDefault();
                      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 18);
                      setBankAccountNumber(digits);
                    }}
                    placeholder="e.g. 50200012345678"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Routing / IFSC / SWIFT Code</label>
                  <input
                    type="text"
                    value={bankIfsc}
                    onChange={e => setBankIfsc(e.target.value.toUpperCase())}
                    placeholder="SWIFT / IFSC"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition shadow-md cursor-pointer"
              >
                Save Company Profile
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: TAX & CURRENCY */}
      {activeTab === 'tax' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-theme pb-4">
              <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-theme-primary">Tax Regime & Currency Configuration</h2>
                <p className="text-xs text-theme-muted">Inflix is configured for India GST compliance and Indian Rupee (INR) currency.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Country / Jurisdiction</label>
                <div className="w-full bg-theme-bg/60 border border-theme rounded-xl p-2.5 text-theme-primary font-medium flex items-center justify-between">
                  <span>India</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">Locked</span>
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Tax Compliance Regime</label>
                <div className="w-full bg-theme-bg/60 border border-theme rounded-xl p-2.5 text-theme-primary font-medium flex items-center justify-between">
                  <span>India GST (CGST, SGST & IGST)</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">GST_INDIA</span>
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Primary Currency</label>
                <div className="w-full bg-theme-bg/60 border border-theme rounded-xl p-2.5 text-theme-primary font-medium flex items-center justify-between">
                  <span>Indian Rupee (INR) — ₹</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">₹ INR</span>
                </div>
              </div>
            </div>

            {/* India GST Parameters */}
            <div className="p-4 rounded-xl border border-theme bg-theme-bg/60 space-y-4 text-xs">
              <h3 className="font-bold text-theme-primary flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#76B900]" />
                India Goods and Services Tax (GST) Parameters
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">GSTIN (15-Digit GST Number)</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={e => setGstin(e.target.value.toUpperCase())}
                    placeholder="24AAAAA0000A1Z5(Optional — leave blank if not GST registered)"
                    maxLength={15}
                    className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                  <p className="text-[10px] text-theme-muted mt-1">First 2 digits represent your state code.</p>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#76B900]" /> Principal State / Place of Supply
                  </label>
                  <select
                    value={compState}
                    onChange={e => setCompState(e.target.value)}
                    className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="select" name="unregistered">Select state</option>
                    {INDIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-theme-muted mt-1">Inter-state transactions automatically trigger IGST.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition shadow-md cursor-pointer"
              >
                Save Tax & Currency Settings
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: DOCUMENT DEFAULTS */}
      {activeTab === 'defaults' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-theme pb-4">
              <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-theme-primary">Document Sequencing & Billing Defaults</h2>
                <p className="text-xs text-theme-muted">Configure default payment due windows, document numbering prefixes, and invoice terms.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Invoice Number Prefix</label>
                <input
                  type="text"
                  value={invoicePrefix}
                  onChange={e => setInvoicePrefix(e.target.value.toUpperCase())}
                  placeholder="INV"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Purchase Order Prefix</label>
                <input
                  type="text"
                  value={poPrefix}
                  onChange={e => setPoPrefix(e.target.value.toUpperCase())}
                  placeholder="PO"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Sales Order Prefix</label>
                <input
                  type="text"
                  value={soPrefix}
                  onChange={e => setSoPrefix(e.target.value.toUpperCase())}
                  placeholder="SO"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Default Payment Terms (Net Days)</label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={defaultDueDays}
                  onChange={e => setDefaultDueDays(parseInt(e.target.value) || 14)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Default Item Tax Category</label>
                <select
                  value={defaultGstRate}
                  onChange={e => setDefaultGstRate(parseInt(e.target.value))}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  <option value={0}>0% (Tax Exempt / Nil)</option>
                  <option value={5}>5% Standard Reduced</option>
                  <option value={12}>12% Intermediate</option>
                  <option value={18}>18% Standard Business</option>
                  <option value={20}>20% Standard UK/EU VAT</option>
                  <option value={28}>28% Luxury / Higher Tier</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Terms of Delivery</label>
                <input
                  type="text"
                  value={defaultTermsOfDelivery}
                  onChange={e => setDefaultTermsOfDelivery(e.target.value)}
                  placeholder="e.g. Door Delivery / Ex-Works / FOB Port"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
                <p className="text-[10px] text-theme-muted mt-1">Default delivery terms printed on Proforma and Tax Invoices.</p>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Payment Terms</label>
                <input
                  type="text"
                  value={defaultPaymentTerms}
                  onChange={e => setDefaultPaymentTerms(e.target.value)}
                  placeholder="e.g. Net 30 Days / 50% advance, balance on delivery"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
                <p className="text-[10px] text-theme-muted mt-1">Payment schedule and terms printed on all documents.</p>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-theme-muted mb-1 font-semibold">Transportation Note</label>
              <input
                type="text"
                value={transportationNote}
                onChange={e => setTransportationNote(e.target.value)}
                placeholder="Transportation will be extra, as actual."
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
              />
              <p className="text-[10px] text-theme-muted mt-1">Appears under totals on invoices and proforma quotes.</p>
            </div>

            <div className="text-xs">
              <label className="block text-theme-muted mb-1 font-semibold">Legal Declaration Text</label>
              <textarea
                rows={2}
                value={declarationText}
                onChange={e => setDeclarationText(e.target.value)}
                placeholder="We declare that this invoice shows the actual price of the goods described..."
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
              />
              <p className="text-[10px] text-theme-muted mt-1">Statutory declaration printed on official Tax Invoices above the signature.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Thank You / Customer Appreciation Note</label>
                <input
                  type="text"
                  value={thankYouNote}
                  onChange={e => setThankYouNote(e.target.value)}
                  placeholder="Thank you for your business!"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Authorised Signatory Label</label>
                <input
                  type="text"
                  value={authorizedSignatoryLabel}
                  onChange={e => setAuthorizedSignatoryLabel(e.target.value)}
                  placeholder="Authorised Signatory"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-theme-muted mb-1 font-semibold">Standard Invoice Terms & Notes Template</label>
              <textarea
                rows={3}
                value={defaultNotes}
                onChange={e => setDefaultNotes(e.target.value)}
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition shadow-md cursor-pointer"
              >
                Save Document Defaults
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 4: APPEARANCE */}
      {activeTab === 'appearance' && (
        <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-theme pb-4">
            <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-theme-primary">Workspace Theme & Display Modes</h2>
              <p className="text-xs text-theme-muted">Toggle between dark mode and high-contrast light theme.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Dark Mode Card */}
            <div
              onClick={() => theme !== 'dark' && toggleTheme()}
              className={`p-5 rounded-2xl border-2 transition cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#76B900] bg-slate-900 shadow-lg'
                  : 'border-theme bg-slate-900/60 opacity-60 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-white flex items-center gap-2">
                  <Moon className="w-4 h-4 text-[#76B900]" /> Dark Workspace (NVIDIA Accent)
                </span>
                {theme === 'dark' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900] text-black">
                    Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Engineered for low-light environments with high-contrast lime (#76B900) highlights.
              </p>
            </div>

            {/* Light Mode Card */}
            <div
              onClick={() => theme !== 'light' && toggleTheme()}
              className={`p-5 rounded-2xl border-2 transition cursor-pointer ${
                theme === 'light'
                  ? 'border-[#76B900] bg-slate-50 shadow-lg text-slate-900'
                  : 'border-theme bg-slate-100/30 opacity-60 hover:opacity-100 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-500" /> Daylight Crisp Mode
                </span>
                {theme === 'light' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900] text-black">
                    Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Optimized for daytime visibility with high-legibility dark slate typography on clean surfaces.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-theme pb-4">
              <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-theme-primary">Inventory & Invoicing Triggers</h2>
                <p className="text-xs text-theme-muted">Configure automated email & system notifications for critical operational events.</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-4 rounded-xl border border-theme bg-theme-bg cursor-pointer hover:border-[#76B900]/50 transition">
                <div>
                  <div className="font-bold text-theme-primary">Low Stock Alerts</div>
                  <div className="text-[11px] text-theme-muted">Instant alert when product inventory falls below minimum safety stock threshold</div>
                </div>
                <input
                  type="checkbox"
                  checked={emailLowStock}
                  onChange={e => setEmailLowStock(e.target.checked)}
                  className="w-4 h-4 accent-[#76B900] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-xl border border-theme bg-theme-bg cursor-pointer hover:border-[#76B900]/50 transition">
                <div>
                  <div className="font-bold text-theme-primary">New Order Logging</div>
                  <div className="text-[11px] text-theme-muted">Notify dispatch & procurement teams when sales or purchase orders are created</div>
                </div>
                <input
                  type="checkbox"
                  checked={emailNewOrders}
                  onChange={e => setEmailNewOrders(e.target.checked)}
                  className="w-4 h-4 accent-[#76B900] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-xl border border-theme bg-theme-bg cursor-pointer hover:border-[#76B900]/50 transition">
                <div>
                  <div className="font-bold text-theme-primary">High-Value Invoice Alerts</div>
                  <div className="text-[11px] text-theme-muted">Priority notification for invoices exceeding the defined threshold</div>
                </div>
                <input
                  type="checkbox"
                  checked={smsInvoiceAlerts}
                  onChange={e => setSmsInvoiceAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#76B900] cursor-pointer"
                />
              </label>

              {smsInvoiceAlerts && (
                <div className="p-4 rounded-xl border border-theme bg-theme-bg ml-6 text-xs">
                  <label className="block text-theme-muted mb-1 font-semibold">
                    High Value Threshold ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    value={highValueThreshold}
                    onChange={e => setHighValueThreshold(parseFloat(e.target.value) || 100000)}
                    className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition shadow-md cursor-pointer"
              >
                Save Notification Preferences
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 6: SUBSCRIPTION & PLAN */}
      {activeTab === 'subscription' && (
        <div className="space-y-6">
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-theme-primary">Active Plan & Subscription Billing</h3>
                  <p className="text-xs text-theme-muted">
                    Organization tier details and live subscription pricing managed via System Administration.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider border ${
                  companyProfile.subscriptionStatus === 'pending_custom_quote'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-[#76B900]/15 text-[#76B900] border-[#76B900]/30'
                }`}>
                  {companyProfile.subscriptionStatus === 'pending_custom_quote'
                    ? 'Pending Custom Quote'
                    : (companyProfile.subscriptionStatus || 'Active')}
                </span>
                <span className="text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  {companyProfile.companyStatus || 'Active'}
                </span>
              </div>
            </div>

            {companyProfile.subscriptionStatus === 'pending_custom_quote' && (
              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-4 rounded-xl flex items-start gap-3 shadow-lg">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="font-bold text-sm text-amber-200">Enterprise Quote Requested</div>
                  <div>Your Enterprise requirements have been submitted to our sales team. An account specialist will contact your primary representative shortly with a custom SLA proposal and volume quota pricing.</div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-theme bg-theme-bg space-y-1">
                <div className="text-xs text-theme-muted font-medium">Current Plan Tier</div>
                <div className="text-xl font-black text-[#76B900]">{companyProfile.plan?.name || 'Business'}</div>
                <div className="text-[11px] text-theme-muted">{companyProfile.plan?.tagline || 'Multi-location operations'}</div>
              </div>

              <div className="p-4 rounded-xl border border-theme bg-theme-bg space-y-1">
                <div className="text-xs text-theme-muted font-medium">Subscription Rate</div>
                <div className="text-xl font-black text-theme-primary">
                  ₹{Number(
                    companyProfile?.billingCycle === 'yearly'
                      ? companyProfile.plan.priceYearly
                      : companyProfile.plan?.priceMonthly ?? companyProfile.plan?.price ?? 999
                  ).toLocaleString('en-IN')}

                  <span className="text-xs font-normal text-theme-muted">
                    {companyProfile?.billingCycle === 'yearly' ? ' / year' : ' / month'}
                  </span>
                  <div className="text-[11px] text-emerald-400 font-medium">
                    {companyProfile?.billingCycle === 'yearly'
                      ? 'Billed annually'
                      : 'Billed monthly'}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-theme bg-theme-bg space-y-1">
                <div className="text-xs text-theme-muted font-medium">Tenant Workspace ID</div>
                <div className="text-sm font-mono font-bold text-theme-primary truncate">{companyProfile.companyId || 'company-demo'}</div>
                <div className="text-[11px] text-theme-muted">Dedicated Organization Partition</div>
              </div>
            </div>

            {/* Plan Entitlements */}
            <div className="border border-theme rounded-xl p-4 bg-theme-bg/60 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-theme-primary flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#76B900]" /> Plan Quota & Entitlements
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-theme-surface border border-theme rounded-lg">
                  <div className="text-[11px] text-theme-muted">User Seats Allowed</div>
                  <div className="text-base font-bold text-theme-primary">
                    {companyProfile.plan?.limits?.maxUsers !== undefined && companyProfile.plan?.limits?.maxUsers !== null
                      ? `${companyProfile.plan.limits.maxUsers} Seats`
                      : companyProfile.plan?.maxUsers
                      ? `${companyProfile.plan.maxUsers} Seats`
                      : 'Unlimited Seats'}
                  </div>
                </div>
                <div className="p-3 bg-theme-surface border border-theme rounded-lg">
                  <div className="text-[11px] text-theme-muted">Warehouse Hubs</div>
                  <div className="text-base font-bold text-theme-primary">
                    {companyProfile.plan?.limits?.maxWarehouses !== undefined && companyProfile.plan?.limits?.maxWarehouses !== null
                      ? `${companyProfile.plan.limits.maxWarehouses} Hubs`
                      : companyProfile.plan?.maxWarehouses
                      ? `${companyProfile.plan.maxWarehouses} Hubs`
                      : 'Unlimited Hubs'}
                  </div>
                </div>
                <div className="p-3 bg-theme-surface border border-theme rounded-lg">
                  <div className="text-[11px] text-theme-muted">SKU Catalog Capacity</div>
                  <div className="text-base font-bold text-theme-primary">
                    {companyProfile.plan?.limits?.maxSkus !== undefined && companyProfile.plan?.limits?.maxSkus !== null
                      ? `${companyProfile.plan.limits.maxSkus.toLocaleString()} SKUs`
                      : companyProfile.plan?.maxProducts
                      ? `${companyProfile.plan.maxProducts.toLocaleString()} SKUs`
                      : 'Unlimited SKUs'}
                  </div>
                </div>
              </div>

              {/* Feature Entitlements Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                <div className="p-2 rounded-lg bg-theme-surface border border-theme flex items-center justify-between">
                  <span className="text-theme-muted">CSV Exports:</span>
                  <span className={companyProfile.plan?.entitlements?.csvExports ? 'text-emerald-400 font-bold' : 'text-slate-500 font-bold'}>
                    {companyProfile.plan?.entitlements?.csvExports ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-theme-surface border border-theme flex items-center justify-between">
                  <span className="text-theme-muted">Auto Reorders:</span>
                  <span className={companyProfile.plan?.entitlements?.autoPurchaseOrders ? 'text-emerald-400 font-bold' : 'text-slate-500 font-bold'}>
                    {companyProfile.plan?.entitlements?.autoPurchaseOrders ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-theme-surface border border-theme flex items-center justify-between">
                  <span className="text-theme-muted">Tax Engine:</span>
                  <span className={companyProfile.plan?.entitlements?.advancedTaxEngine ? 'text-emerald-400 font-bold' : 'text-slate-400 font-bold'}>
                    {companyProfile.plan?.entitlements?.advancedTaxEngine ? 'Advanced' : 'Standard'}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-theme-surface border border-theme flex items-center justify-between">
                  <span className="text-theme-muted">Priority SLA:</span>
                  <span className={companyProfile.plan?.entitlements?.prioritySupport ? 'text-emerald-400 font-bold' : 'text-slate-500 font-bold'}>
                    {companyProfile.plan?.entitlements?.prioritySupport ? '24/7 SLA' : 'Standard'}
                  </span>
                </div>
              </div>

              {companyProfile.plan?.features && companyProfile.plan.features.length > 0 && (
                <div className="pt-2">
                  <div className="text-xs font-semibold text-theme-muted mb-2">Included Capabilities:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {companyProfile.plan.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-theme-primary">
                        <Check className="w-3.5 h-3.5 text-[#76B900] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-[#76B900]/20 bg-[#76B900]/5 text-xs text-theme-muted flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-[#76B900] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-theme-primary">Enterprise Plan Governance: </span>
                Subscription plans and custom enterprise pricing are managed directly by Inflix System Administrators. Plan upgrades, seat additions, and price changes synchronize immediately across your organization.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
