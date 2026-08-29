import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useTheme } from '../context/ThemeContext';
import { SUPPORTED_CURRENCIES, SUPPORTED_COUNTRIES } from '../utils/formatCurrency';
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
  Database,
  Server,
  HardDrive,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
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
  const { companyProfile, updateCompanyProfile, addToast, dbStatus, connectMongo, fetchInitialData } = useInventory();
  const { theme, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('profile');
  const [successMessage, setSuccessMessage] = useState('');
  const [mongoUriInput, setMongoUriInput] = useState(dbStatus?.uri || 'mongodb://127.0.0.1:27017/inflix');
  const [isConnectingDb, setIsConnectingDb] = useState(false);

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
  const [compState, setCompState] = useState(companyProfile.state || 'Gujarat');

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

  const handleCountryChange = (newCountry) => {
    setCountry(newCountry);
    const countryData = SUPPORTED_COUNTRIES.find(c => c.name === newCountry);
    if (countryData) {
      setTaxRegime(countryData.defaultTaxRegime);
      setCurrencyCode(countryData.defaultCurrency);
      const curr = SUPPORTED_CURRENCIES[countryData.defaultCurrency];
      if (curr) {
        setCurrencySymbol(curr.symbol);
      }
      setCompState(countryData.defaultState);
    }
  };

  const handleCurrencyChange = (newCode) => {
    setCurrencyCode(newCode);
    const curr = SUPPORTED_CURRENCIES[newCode];
    if (curr) {
      setCurrencySymbol(curr.symbol);
    }
  };

  const handleSaveAll = (e) => {
    if (e) e.preventDefault();

    updateCompanyProfile({
      businessName,
      country,
      taxRegime,
      currencyCode,
      currencySymbol,
      gstin: taxRegime === 'GST_INDIA' ? gstin : taxRegistrationNumber,
      taxRegistrationNumber: taxRegime === 'GST_INDIA' ? gstin : taxRegistrationNumber,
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
          onClick={() => setActiveTab('database')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'database'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Database className="w-4 h-4" /> Database Connection
          <span className={`w-2 h-2 rounded-full ${dbStatus?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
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
                  value={compPhone}
                  onChange={e => setCompPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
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
                    onChange={e => setBankName(e.target.value)}
                    placeholder="e.g. JPMorgan / HDFC Bank"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Account / IBAN Number</label>
                  <input
                    type="text"
                    value={bankAccountNumber}
                    onChange={e => setBankAccountNumber(e.target.value)}
                    placeholder="1234567890"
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
                <h2 className="text-base font-bold text-theme-primary">Tax Regime & Global Currency Settings</h2>
                <p className="text-xs text-theme-muted">Select your country tax authority (India GST, International VAT, or US Sales Tax) and preferred currency formatting.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Country / Jurisdiction</label>
                <select
                  value={country}
                  onChange={e => handleCountryChange(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  {SUPPORTED_COUNTRIES.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Tax Compliance Regime</label>
                <select
                  value={taxRegime}
                  onChange={e => setTaxRegime(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  <option value="GST_INDIA">India GST (CGST, SGST & IGST)</option>
                  <option value="VAT">Value Added Tax (VAT - UK/EU/UAE/Global)</option>
                  <option value="SALES_TAX">State Sales Tax (US / Canada)</option>
                  <option value="NONE">No Tax / Tax Exempt</option>
                </select>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Primary Currency</label>
                <select
                  value={currencyCode}
                  onChange={e => handleCurrencyChange(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  {Object.values(SUPPORTED_CURRENCIES).map(curr => (
                    <option key={curr.code} value={curr.code}>
                      {curr.name} ({curr.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dynamic Tax Fields based on Regime */}
            <div className="p-4 rounded-xl border border-theme bg-theme-bg/60 space-y-4 text-xs">
              <h3 className="font-bold text-theme-primary flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#76B900]" />
                {taxRegime === 'GST_INDIA' && 'India Goods and Services Tax (GST) Parameters'}
                {taxRegime === 'VAT' && 'Value Added Tax (VAT) Parameters'}
                {taxRegime === 'SALES_TAX' && 'State Sales Tax Parameters'}
                {taxRegime === 'NONE' && 'Tax Exemption Details'}
              </h3>

              {taxRegime === 'GST_INDIA' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">GSTIN (15-Digit GST Number)</label>
                    <input
                      type="text"
                      value={gstin}
                      onChange={e => setGstin(e.target.value.toUpperCase())}
                      placeholder="24AAAAA0000A1Z5"
                      maxLength={15}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                      required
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
                      {INDIAN_STATES.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-theme-muted mt-1">Inter-state transactions automatically trigger IGST.</p>
                  </div>
                </div>
              )}

              {taxRegime === 'VAT' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">VAT Registration Number</label>
                    <input
                      type="text"
                      value={taxRegistrationNumber}
                      onChange={e => setTaxRegistrationNumber(e.target.value)}
                      placeholder="GB 123 4567 89"
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Default VAT Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={defaultVatRate}
                      onChange={e => setDefaultVatRate(parseFloat(e.target.value) || 20)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Tax Jurisdiction / Region</label>
                    <input
                      type="text"
                      value={compState}
                      onChange={e => setCompState(e.target.value)}
                      placeholder="e.g. England / Dubai / Bavaria"
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>
                </div>
              )}

              {taxRegime === 'SALES_TAX' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Sales Tax Permit / EIN</label>
                    <input
                      type="text"
                      value={taxRegistrationNumber}
                      onChange={e => setTaxRegistrationNumber(e.target.value)}
                      placeholder="XX-XXXXXXX"
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Default Sales Tax Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={defaultSalesTaxRate}
                      onChange={e => setDefaultSalesTaxRate(parseFloat(e.target.value) || 8)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">State / Province</label>
                    <input
                      type="text"
                      value={compState}
                      onChange={e => setCompState(e.target.value)}
                      placeholder="e.g. California / Ontario"
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>
                </div>
              )}

              {taxRegime === 'NONE' && (
                <div className="text-theme-muted text-xs">
                  Zero tax will be applied to generated invoices and orders. Currency formatting will remain active.
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition shadow-md cursor-pointer"
              >
                Save Tax & Currency Regime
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

      {/* TAB 6: DATABASE CONNECTION */}
      {activeTab === 'database' && (
        <div className="space-y-6">
          {/* Live Status Card */}
          <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-theme-primary">MongoDB Database Engine</h2>
                  <p className="text-xs text-theme-muted">Manage real-time MongoDB database connection and cloud persistence.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  fetchInitialData();
                  addToast('Database status refreshed', 'info');
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-theme bg-theme-bg text-theme-muted hover:text-theme-primary text-xs font-semibold cursor-pointer transition"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
              </button>
            </div>

            {/* Status Banner */}
            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              dbStatus?.connected
                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                : 'bg-amber-950/40 border-amber-800 text-amber-300'
            }`}>
              <div className="flex items-center gap-3">
                {dbStatus?.connected ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
                )}
                <div>
                  <div className="font-bold text-sm">
                    {dbStatus?.connected
                      ? `Connected to MongoDB: "${dbStatus.dbName || 'inflix'}"`
                      : 'Using in-memory storage (not persisted)'}
                  </div>
                  <div className="text-xs opacity-80 mt-0.5">
                    {dbStatus?.connected
                      ? `All products, orders, invoices, and users are persistently synced to MongoDB (${dbStatus.host || '127.0.0.1'}).`
                      : 'Changes are kept in server memory only and will reset if the server restarts. Connect below to persist.'}
                  </div>
                </div>
              </div>

              <div className="shrink-0 font-mono text-[11px] px-3 py-1 rounded-lg bg-black/40 border border-theme">
                {dbStatus?.connected ? 'PERSISTENT STORAGE' : 'IN-MEMORY STORE'}
              </div>
            </div>

            {/* Connection Form */}
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">
                  MongoDB Connection URI (Local or MongoDB Atlas)
                </label>
                <input
                  type="text"
                  value={mongoUriInput}
                  onChange={e => setMongoUriInput(e.target.value)}
                  placeholder="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/inflix?retryWrites=true&w=majority"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-3 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
                <p className="text-[11px] text-theme-muted mt-1">
                  You can paste your MongoDB Atlas connection string or local MongoDB URI.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={isConnectingDb || !mongoUriInput.trim()}
                  onClick={async () => {
                    setIsConnectingDb(true);
                    try {
                      await connectMongo(mongoUriInput.trim());
                    } catch (err) {
                      // toast already shown in connectMongo
                    } finally {
                      setIsConnectingDb(false);
                    }
                  }}
                  className={`px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold transition shadow-md flex items-center gap-2 cursor-pointer ${
                    isConnectingDb ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#8ad100]'
                  }`}
                >
                  {isConnectingDb ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Connecting...
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4" /> Connect to MongoDB
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setMongoUriInput('mongodb://127.0.0.1:27017/inflix')}
                  className="px-4 py-2.5 rounded-xl border border-theme bg-theme-bg text-theme-muted hover:text-theme-primary transition text-xs font-semibold cursor-pointer"
                >
                  Use Local Preset (127.0.0.1)
                </button>
              </div>
            </div>

            {/* Helpful Guide Card */}
            <div className="p-4 rounded-xl border border-theme bg-theme-bg/60 space-y-3 text-xs">
              <h3 className="font-bold text-theme-primary flex items-center gap-2">
                <Server className="w-4 h-4 text-[#76B900]" /> Connecting to MongoDB Atlas Cloud
              </h3>
              <p className="text-theme-muted">
                To connect to a cloud MongoDB Atlas cluster:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-theme-muted pl-1">
                <li>Log in to <strong className="text-theme-primary">cloud.mongodb.com</strong> and select your Cluster.</li>
                <li>Click <strong className="text-theme-primary">Connect</strong> &rarr; <strong className="text-theme-primary">Drivers (Node.js)</strong>.</li>
                <li>Copy the connection string (replace <code className="text-[#76B900]">&lt;password&gt;</code> with your database user password).</li>
                <li>Paste it into the URI input above and click <strong className="text-theme-primary">Connect to MongoDB</strong>.</li>
              </ol>
              <p className="text-[11px] text-theme-muted border-t border-theme/50 pt-2">
                You can also configure <code className="text-[#76B900]">MONGODB_URI</code> in your root <code className="text-[#76B900]">.env</code> file for automatic connection on boot.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
