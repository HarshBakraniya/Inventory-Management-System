import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { formatCurrency } from '../utils/formatCurrency';
import {
  Receipt,
  CheckCircle,
  Clock,
  Printer,
  CreditCard,
  FileText,
  DollarSign,
  X,
  Search,
  Globe,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Building2,
  Calendar,
  AlertTriangle,
  RefreshCw,
  Send,
  Check,
  Ban,
  Download,
} from 'lucide-react';
import { generateDocumentPdf } from '../utils/exportPdf';

export const InvoicesPage = () => {
  const {
    invoices,
    proformaInvoices,
    recordPayment,
    companyProfile,
    convertProformaToTaxInvoice,
    updateProformaStatus,
    deleteProformaInvoice,
    addToast,
  } = useInventory();

  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const [activeTab, setActiveTab] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [proformaStatusFilter, setProformaStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [selectedInvoiceForView, setSelectedInvoiceForView] = useState(null);
  const [selectedProformaForView, setSelectedProformaForView] = useState(null);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState(null);

  // Payment Form
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMode, setPaymentMode] = useState('Bank Transfer');
  const [paymentRef, setPaymentRef] = useState('');

  const currCode = companyProfile.currencyCode || 'INR';
  const currSym = companyProfile.currencySymbol || '₹';
  const isGst = (companyProfile.taxRegime || 'GST_INDIA') === 'GST_INDIA';
  const isVat = companyProfile.taxRegime === 'VAT';
  const isSalesTax = companyProfile.taxRegime === 'SALES_TAX';

  const getTaxLabel = () => {
    if (isGst) return 'Total GST';
    if (isVat) return 'Total VAT';
    if (isSalesTax) return 'Total Sales Tax';
    return 'Tax';
  };

  const getTaxIdLabel = () => {
    if (isGst) return 'GSTIN';
    if (isVat) return 'VAT Reg #';
    if (isSalesTax) return 'Tax ID';
    return 'Tax ID';
  };

  // Compute expired status on proforma dynamically if validUntil is passed
  const getProformaEffectiveStatus = (pi) => {
    if (pi.status === 'Sent') {
      const validUntilDate = new Date(pi.validUntil);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (validUntilDate < today) {
        return 'Expired';
      }
    }
    return pi.status;
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'sales' && inv.type === 'Sales') ||
      (activeTab === 'purchase' && inv.type === 'Purchase');

    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;

    const partyName = inv.type === 'Sales' ? inv.buyerDetails.name : inv.supplierDetails.name;
    const partyTaxId = inv.type === 'Sales'
      ? (inv.buyerDetails.gstin || inv.buyerDetails.taxId)
      : (inv.supplierDetails.gstin || inv.supplierDetails.taxId);

    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (partyTaxId && partyTaxId.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesTab && matchesStatus && matchesSearch;
  });

  const filteredProformas = proformaInvoices.filter(pi => {
    const effStatus = getProformaEffectiveStatus(pi);
    const matchesStatus = proformaStatusFilter === 'all' || effStatus === proformaStatusFilter;
    const proformaNum = pi.proformaNumber || pi.invoiceNumber || '';
    const party = pi.otherPartyDetails || pi.buyerDetails || {};
    const partyName = party.name || '';
    const partyTaxId = party.gstin || party.taxId || '';

    const matchesSearch =
      proformaNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partyTaxId.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  // Receivables & Payables breakdown
  const salesInvoices = invoices.filter(i => i.type === 'Sales');
  const purchaseInvoices = invoices.filter(i => i.type === 'Purchase');

  const outstandingReceivables = salesInvoices
  .filter((i) => i.status !== 'Paid')
  .reduce((sum, i) => {
    const total = Number(i.totalAmount) || 0;
    const paid = Number(i.amountPaid) || 0;
    return sum + Math.max(0, total - paid);
  }, 0);

  const outstandingPayables = purchaseInvoices
    .filter((i) => i.status !== 'Paid')
    .reduce((sum, i) => {
      const total = Number(i.totalAmount) || 0;
      const paid = Number(i.amountPaid) || 0;
      return sum + Math.max(0, total - paid);
    }, 0);

  const totalCollectedSales = salesInvoices.reduce(
    (sum, i) => sum + (Number(i.amountPaid) || 0),
    0
  );

  const activeProformasCount = proformaInvoices.filter(
    p => getProformaEffectiveStatus(p) === 'Sent' || getProformaEffectiveStatus(p) === 'Accepted'
  ).length;

  const handleOpenPaymentModal = (inv) => {
    if (inv.status === 'Paid') {
    addToast('Invoice is already paid', 'error');
    return;
    }
    setSelectedInvoiceForView(null);
    setSelectedProformaForView?.(null);
    const balance = Math.max(
      0,
      (Number(inv.totalAmount) || 0) - (Number(inv.amountPaid) || 0)
    );
    if (balance <= 0) {
      addToast('No balance due', 'error');
      return;
    }
    setSelectedInvoiceForPayment(inv);
    setPaymentAmount(balance);
    setPaymentMode(isGst ? 'UPI' : 'Bank Transfer');
    setPaymentRef('');
  };

  const handleRecordPaymentSubmit = (e) => {
    e.preventDefault();
    if (!selectedInvoiceForPayment) return;

    const inv = selectedInvoiceForPayment;
    const balance = Math.max(
      0,
      (Number(inv.totalAmount) || 0) - (Number(inv.amountPaid) || 0)
    );
    let pay = Number(paymentAmount);

    if (!pay || pay <= 0 || Number.isNaN(pay)) {
      addToast('Enter a valid amount', 'error');
      return;
    }
    if (pay > balance) {
      pay = balance; // or toast and return
    }

    recordPayment(inv.id, pay);
    setSelectedInvoiceForPayment(null);
  };

  const handleConvertProforma = async (proformaId) => {
    try {
      const inv = await convertProformaToTaxInvoice(proformaId);
      if (inv && inv.id) {
        setSelectedInvoiceForView(inv);
        setActiveTab('sales');
        setSelectedProformaForView(null); // if you have this
      }
    } catch (err) {
      console.error(err);
      addToast(err.message || 'Failed to convert proforma', 'error');
    }
  };

  const handleDownloadInvoicePdfDirect = async (inv) => {
    try {
      setIsDownloadingPdf(true);
      const fileName = `${inv.type === 'Purchase' ? 'Bill' : 'Invoice'}-${inv.invoiceNumber.replace(/\//g, '-')}.pdf`;
      await generateDocumentPdf(inv, companyProfile, false, fileName);
      addToast('PDF downloaded successfully', 'success');
    } catch (err) {
      console.error('PDF generation error:', err);
      const message = err instanceof Error ? err.message : String(err);
      addToast(`Failed to generate PDF: ${message}`, 'error');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDownloadProformaPdfDirect = async (pi) => {
    try {
      setIsDownloadingPdf(true);
      const fileName = `Proforma-${(pi.invoiceNumber || pi.proformaNumber).replace(/\//g, '-')}.pdf`;
      await generateDocumentPdf(pi, companyProfile, true, fileName);
      addToast('PDF downloaded successfully', 'success');
    } catch (err) {
      console.error('PDF generation error:', err);
      const message = err instanceof Error ? err.message : String(err);
      addToast(`Failed to generate PDF: ${message}`, 'error');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary flex items-center gap-2">
            <Receipt className="w-6 h-6 text-[#76B900]" /> Billing & Document Center
          </h1>
          <p className="text-xs text-theme-muted">
            Proforma Invoices (Quotes), Statutory GST Tax Invoices, Purchase Bills & Payment Ledger.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-xl border border-theme bg-theme-surface">
          <Globe className="w-4 h-4 text-[#76B900]" />
          <span>{companyProfile.country || 'India'} • {isGst ? 'GST Regime' : isVat ? 'VAT Regime' : 'Sales Tax'} ({currCode} {currSym})</span>
        </div>
      </div>

      {/* Outstanding Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Receivables Card */}
        <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
              Outstanding Receivables
            </span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0 text-2xl font-extrabold text-emerald-400 mt-2 [overflow-wrap:anywhere]">
            {formatCurrency(outstandingReceivables, currCode, currSym)}
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Pending payments from customer invoices</p>
        </div>

        {/* Payables Card */}
        <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
              Outstanding Payables
            </span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0 text-2xl font-extrabold text-amber-400 mt-2 [overflow-wrap:anywhere]">
            {formatCurrency(outstandingPayables, currCode, currSym)}
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Pending payments for purchase bills</p>
        </div>

        {/* Total Settled Card */}
        <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
              Collected Collections
            </span>
            <div className="p-2 bg-sky-500/10 text-sky-400 rounded-xl">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0 text-2xl font-extrabold text-theme-primary mt-2 [overflow-wrap:anywhere]">
            {formatCurrency(totalCollectedSales, currCode, currSym)}
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Total customer receipts recorded</p>
        </div>

        {/* Active Proformas Card */}
        <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
              Active Quotations
            </span>
            <div className="p-2 bg-[#76B900]/10 text-[#76B900] rounded-xl">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0 text-2xl font-extrabold text-theme-primary mt-2 [overflow-wrap:anywhere]">
            {activeProformasCount} <span className="text-xs font-normal text-theme-muted">quotes active</span>
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Proforma invoices ready for conversion</p>
        </div>
      </div>

      {/* Control Bar & Tabs */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Document Navigation Tabs */}
        <div className="flex bg-theme-surface border border-theme p-1 rounded-xl gap-1 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#76B900] text-black shadow-sm'
                : 'text-theme-muted hover:text-theme-primary'
            }`}
          >
            All Invoices & Bills ({invoices.length})
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'sales'
                ? 'bg-[#76B900] text-black shadow-sm'
                : 'text-theme-muted hover:text-theme-primary'
            }`}
          >
            Sales Invoices ({salesInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab('purchase')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'purchase'
                ? 'bg-[#76B900] text-black shadow-sm'
                : 'text-theme-muted hover:text-theme-primary'
            }`}
          >
            Purchase Bills ({purchaseInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab('proforma')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'proforma'
                ? 'bg-[#76B900] text-black shadow-sm'
                : 'text-theme-muted hover:text-theme-primary'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Proforma Invoices ({proformaInvoices.length})
          </button>
        </div>

        {/* Search & Status Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
            <input
              type="text"
              placeholder="Search by Voucher # or party..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-theme-surface border border-theme rounded-xl pl-9 pr-3 py-1.5 text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
            />
          </div>

          {activeTab !== 'proforma' ? (
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-theme-surface border border-theme rounded-xl px-3 py-1.5 text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
            >
              <option value="all">All Statuses</option>
              <option value="Outstanding">Outstanding</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Overdue">Overdue</option>
            </select>
          ) : (
            <select
              value={proformaStatusFilter}
              onChange={e => setProformaStatusFilter(e.target.value)}
              className="bg-theme-surface border border-theme rounded-xl px-3 py-1.5 text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
            >
              <option value="all">All Quotation Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
              <option value="Converted">Converted</option>
            </select>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'proforma' ? (
        /* PROFORMA INVOICES TABLE */
        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Voucher No.</th>
                  <th className="py-3.5 px-4">Customer Party</th>
                  <th className="py-3.5 px-4">Issue Date</th>
                  <th className="py-3.5 px-4">Valid Until</th>
                  <th className="py-3.5 px-4">Taxable Amt</th>
                  <th className="py-3.5 px-4">Total Quote</th>
                  <th className="py-3.5 px-4">Quote Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme text-xs text-theme-primary">
                {filteredProformas.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-theme-muted">
                      No proforma invoices found. Generate quotes directly from Sales Orders.
                    </td>
                  </tr>
                ) : (
                  filteredProformas.map(pi => {
                    const effStatus = getProformaEffectiveStatus(pi);
                    const piSym = pi.currencySymbol || currSym;
                    const piCode = pi.currencyCode || currCode;

                    return (
                      <tr key={pi.id} className="hover:bg-theme-surface-hover/60 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#76B900]">
                          {pi.proformaNumber || pi.invoiceNumber}
                          {pi.convertedToInvoiceId && (
                            <div className="text-[10px] text-emerald-400 font-normal">
                              Converted to Tax Invoice
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-theme-primary">{pi.otherPartyDetails?.name || pi.buyerDetails?.name}</div>
                          <div className="text-[10px] font-mono text-theme-muted">
                            {(pi.otherPartyDetails?.gstin || pi.otherPartyDetails?.taxId || pi.buyerDetails?.gstin || pi.buyerDetails?.taxId)
                              ? `${getTaxIdLabel()}: ${pi.otherPartyDetails?.gstin || pi.otherPartyDetails?.taxId || pi.buyerDetails?.gstin || pi.buyerDetails?.taxId}`
                              : 'Unregistered'} • {pi.placeOfSupply}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-theme-muted">{pi.issueDate}</td>
                        <td className="py-3.5 px-4 font-mono">
                          <span
                            className={
                              effStatus === 'Expired'
                                ? 'text-red-400 font-bold'
                                : 'text-theme-muted'
                            }
                          >
                            {pi.validUntil}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          {formatCurrency(pi.totalTaxableValue, piCode, piSym)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-theme-primary">
                          {formatCurrency(pi.totalAmount, piCode, piSym)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                effStatus === 'Converted'
                                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                  : effStatus === 'Accepted'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : effStatus === 'Sent'
                                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                                  : effStatus === 'Expired'
                                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                  : effStatus === 'Rejected'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                              }`}
                            >
                              {effStatus}
                            </span>
                            {effStatus !== 'Converted' && effStatus !== 'Accepted' && (
                              <select
                                value={pi.status}
                                onChange={e => updateProformaStatus(pi.id, e.target.value)}
                                className="bg-theme-bg border border-theme text-[10px] rounded px-1 py-0.5 text-theme-primary focus:outline-none"
                              >
                                <option value="Draft">Draft</option>
                                <option value="Sent">Sent</option>
                                <option value="Accepted">Accepted</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {effStatus === 'Accepted' && !pi.convertedToInvoiceId && (
                              <button
                                onClick={() => handleConvertProforma(pi.id)}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#76B900] text-black hover:bg-[#8ad100] transition flex items-center gap-1 shadow-sm cursor-pointer"
                                title="Convert accepted quote directly into GST Tax Invoice"
                              >
                                <RefreshCw className="w-3 h-3" /> Convert
                              </button>
                            )}
                            <button
                              onClick={() => handleDownloadProformaPdfDirect(pi)}
                              disabled={isDownloadingPdf}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#76B900]/10 text-[#76B900] border border-[#76B900]/30 hover:bg-[#76B900]/20 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Directly Download Proforma PDF"
                            >
                              <Download className="w-3 h-3" /> PDF
                            </button>
                            <button
                              onClick={() => setSelectedProformaForView(pi)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-theme-surface-hover border border-theme text-theme-primary hover:border-[#76B900] transition flex items-center gap-1 cursor-pointer"
                            >
                              <Printer className="w-3 h-3 text-[#76B900]" /> Print
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* TAX INVOICES & PURCHASE BILLS TABLE */
        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Voucher No.</th>
                  <th className="py-3.5 px-4">Document Type</th>
                  <th className="py-3.5 px-4">Party & {getTaxIdLabel()}</th>
                  <th className="py-3.5 px-4">Taxable Amt</th>
                  <th className="py-3.5 px-4">{getTaxLabel()}</th>
                  <th className="py-3.5 px-4">Grand Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme text-xs text-theme-primary">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-theme-muted">
                      No invoices or bills match the selected filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map(inv => {
                    const partyName = inv.type === 'Sales' ? inv.buyerDetails.name : inv.supplierDetails.name;
                    const partyTaxId = inv.type === 'Sales'
                      ? (inv.buyerDetails.gstin || inv.buyerDetails.taxId)
                      : (inv.supplierDetails.gstin || inv.supplierDetails.taxId);
                    const partyState = inv.type === 'Sales' ? inv.buyerDetails.state : inv.supplierDetails.state;
                    const totalTax = inv.totalTax !== undefined
                      ? inv.totalTax
                      : (inv.totalCgst || 0) + (inv.totalSgst || 0) + (inv.totalIgst || 0);

                    const invSym = inv.currencySymbol || currSym;
                    const invCode = inv.currencyCode || currCode;

                    return (
                      <tr key={inv.id} className="hover:bg-theme-surface-hover/60 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#76B900]">
                          {inv.invoiceNumber}
                          <div className="text-[10px] text-theme-muted font-normal">{inv.issueDate}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              inv.type === 'Sales'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}
                          >
                            {inv.type === 'Sales' ? (isGst ? 'Tax Invoice' : 'Sales Invoice') : 'Bill'}
                          </span>
                          {inv.proformaId && (
                            <div className="text-[9px] text-sky-400 mt-0.5">Ex-Proforma</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-theme-primary">{partyName}</div>
                          <div className="text-[10px] font-mono text-theme-muted">
                            {partyTaxId ? `${getTaxIdLabel()}: ${partyTaxId}` : 'Unregistered'} {partyState ? `• ${partyState}` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          {formatCurrency(inv.totalTaxableValue, invCode, invSym)}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          {formatCurrency(totalTax, invCode, invSym)}
                          {isGst && (
                            <div className="text-[10px] text-theme-muted">
                              {inv.isInterState ? 'IGST' : 'CGST+SGST'}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-theme-primary">
                          {formatCurrency(inv.totalAmount, invCode, invSym)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              inv.status === 'Paid'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : inv.status === 'Partially Paid'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : inv.status === 'Overdue'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            }`}
                          >
                            {inv.status}
                          </span>
                          {inv.amountPaid > 0 && inv.status !== 'Paid' && (
                            <div className="text-[10px] text-theme-muted mt-0.5 font-mono">
                              Paid: {formatCurrency(inv.amountPaid, invCode, invSym)}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {inv.status !== 'Paid' && (
                              <button
                                onClick={() => handleOpenPaymentModal(inv)}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#76B900] text-black hover:bg-[#8ad100] transition flex items-center gap-1 shadow-sm cursor-pointer"
                              >
                                <CreditCard className="w-3 h-3" /> Pay
                              </button>
                            )}
                            <button
                              onClick={() => handleDownloadInvoicePdfDirect(inv)}
                              disabled={isDownloadingPdf}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#76B900]/10 text-[#76B900] border border-[#76B900]/30 hover:bg-[#76B900]/20 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title={`Directly Download ${inv.type === 'Sales' ? 'Invoice' : 'Bill'} PDF`}
                            >
                              <Download className="w-3 h-3" /> PDF
                            </button>
                            <button
                              onClick={() => setSelectedInvoiceForView(inv)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-theme-surface-hover border border-theme text-theme-primary hover:border-[#76B900] transition flex items-center gap-1 cursor-pointer"
                            >
                              <Printer className="w-3 h-3 text-[#76B900]" /> Print
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {selectedInvoiceForPayment && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative h-fit my-auto">
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <h3 className="font-bold text-lg text-theme-primary flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#76B900]" /> Record Settlement / Payment
              </h3>
              <button
                onClick={() => setSelectedInvoiceForPayment(null)}
                className="text-theme-muted hover:text-theme-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-theme-bg p-3 rounded-xl border border-theme text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-theme-muted">Voucher No.:</span>
                <span className="font-mono font-bold text-[#76B900]">{selectedInvoiceForPayment.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Party Name:</span>
                <span className="font-bold text-theme-primary">
                  {selectedInvoiceForPayment.type === 'Sales'
                    ? selectedInvoiceForPayment.buyerDetails.name
                    : selectedInvoiceForPayment.supplierDetails.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Total Amount:</span>
                <span className="font-mono text-theme-primary">
                  {formatCurrency(selectedInvoiceForPayment.totalAmount, selectedInvoiceForPayment.currencyCode || currCode, selectedInvoiceForPayment.currencySymbol || currSym)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Already Paid:</span>
                <span className="font-mono text-emerald-400">
                  {formatCurrency(selectedInvoiceForPayment.amountPaid, selectedInvoiceForPayment.currencyCode || currCode, selectedInvoiceForPayment.currencySymbol || currSym)}
                </span>
              </div>
              <div className="flex justify-between font-bold border-t border-theme pt-1">
                <span className="text-theme-muted">Remaining Balance:</span>
                <span className="font-mono text-amber-400">
                  {formatCurrency(selectedInvoiceForPayment.totalAmount - selectedInvoiceForPayment.amountPaid, selectedInvoiceForPayment.currencyCode || currCode, selectedInvoiceForPayment.currencySymbol || currSym)}
                </span>
              </div>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">
                  Payment Amount ({selectedInvoiceForPayment.currencySymbol || currSym})
                </label>
                <input
                  type="number"
                  step="0.01"
                  max={selectedInvoiceForPayment.totalAmount - selectedInvoiceForPayment.amountPaid}
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={e => setPaymentMode(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT / RTGS / ACH / Wire)</option>
                  <option value="UPI">UPI / QR Code</option>
                  <option value="Credit Card">Credit / Debit Card</option>
                  <option value="Cheque">Cheque / Demand Draft</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">UTR / Transaction Ref / Note</label>
                <input
                  type="text"
                  placeholder="e.g. UTR #9876543210"
                  value={paymentRef}
                  onChange={e => setPaymentRef(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceForPayment(null)}
                  className="px-4 py-2 rounded-xl border border-theme text-theme-muted hover:text-theme-primary transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] transition shadow-md cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PHASE 4: TAX INVOICE & PURCHASE BILL DETAIL / PRINT MODAL (11 SPECIFIC SECTIONS) */}
      {selectedInvoiceForView && (
        <div className="invoice-modal-overlay fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex justify-center overflow-y-auto py-8 px-4">
          <div className="invoice-modal-card bg-white text-[#0f172a] rounded-2xl max-w-4xl w-full p-8 space-y-6 shadow-2xl relative h-fit print:p-0 print:m-0 print:shadow-none">
            {/* Modal Controls (no-print) */}
            <div className="flex items-center justify-between border-b pb-4 no-print">
              <span className="font-bold text-slate-700 text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#5e9400]" />
                {selectedInvoiceForView.type === 'Sales'
                  ? isGst ? 'Statutory GST Tax Invoice' : isVat ? 'VAT Invoice' : 'Commercial Sales Invoice'
                  : 'Vendor Purchase Bill'}
              </span>
              <div className="flex items-center gap-2">
                {selectedInvoiceForView.status !== 'Paid' && (
                  <button
                    onClick={() => handleOpenPaymentModal(selectedInvoiceForView)}
                    className="px-3.5 py-2 rounded-xl bg-[#76B900] text-black font-bold text-xs hover:bg-[#8ad100] transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Record Payment
                  </button>
                )}
                <button
                  disabled={isDownloadingPdf}
                  onClick={async () => {
                    try {
                      setIsDownloadingPdf(true);
                      const fileName = `${selectedInvoiceForView.type === 'Purchase' ? 'Bill' : 'Invoice'}-${selectedInvoiceForView.invoiceNumber.replace(/\//g, '-')}.pdf`;
                      await generateDocumentPdf(selectedInvoiceForView, companyProfile, false, fileName);
                      addToast('PDF downloaded successfully', 'success');
                    } catch (err) {
                      console.error('PDF generation error:', err);
                      const message = err instanceof Error ? err.message : String(err);
                      addToast(`Failed to generate PDF: ${message}`, 'error');
                    } finally {
                      setIsDownloadingPdf(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#76B900] text-black font-bold text-xs hover:bg-[#8ad100] transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isDownloadingPdf ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" /> Download PDF
                    </>
                  )}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-200 transition flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print / Save as PDF
                </button>
                <button
                  onClick={() => setSelectedInvoiceForView(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Printable Body */}
            <div id="invoice-printable-content" className="space-y-5 text-[#1e293b] text-xs font-sans bg-white p-2">
              {/* SECTION 1: HEADER */}
              <div className="flex justify-between items-start border-b-2 border-[#0f172a] pb-5">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-[#020617]">
                    {companyProfile.businessName || 'Inflix Logistics Pvt Ltd'}
                  </h1>
                  <p className="text-[#475569] max-w-md mt-1 leading-relaxed">{companyProfile.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015'}</p>
                  <div className="mt-2 space-y-0.5 text-[#334155] font-mono text-[11px]">
                    <div><span className="font-semibold">{getTaxIdLabel()}:</span> <span className="font-bold text-[#020617]">{companyProfile.taxRegistrationNumber || companyProfile.gstin || '24ABCDE1234F1Z5'}</span></div>
                    <div><span className="font-semibold">State / Jurisdiction:</span> {companyProfile.state || 'Gujarat'}, {companyProfile.country || 'India'}</div>
                    {companyProfile.email && <div><span className="font-semibold">Email:</span> {companyProfile.email} | <span className="font-semibold">Phone:</span> {companyProfile.phone}</div>}
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="inline-block px-3 py-1 bg-[#0f172a] text-white font-bold uppercase tracking-wider text-[11px] rounded">
                    {selectedInvoiceForView.type === 'Sales'
                      ? (isGst ? 'TAX INVOICE' : isVat ? 'VAT INVOICE' : 'SALES INVOICE')
                      : 'PURCHASE BILL'}
                  </div>
                  <div className="text-sm font-mono font-extrabold text-[#020617]">
                    Voucher No.: <span className="text-[#5e9400]">{selectedInvoiceForView.invoiceNumber}</span>
                  </div>
                  <div className="text-[#475569] font-mono text-[11px]">Issue Date: {selectedInvoiceForView.issueDate}</div>
                  <div className="text-[#475569] font-mono text-[11px]">Due Date: {selectedInvoiceForView.dueDate}</div>
                  <div className="text-[#475569] font-mono text-[11px]">
                    Place of Supply: <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.placeOfSupply}</span>
                  </div>
                  {isGst && (
                    <div className="text-[10px] text-[#64748b] font-mono">
                      Supply Type: {selectedInvoiceForView.isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'}
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 2: BILL-TO & SHIP-TO PARTY */}
              <div className="grid grid-cols-2 bg-[#f8fafc] p-4 rounded-xl border border-[#e2e8f0]">
                <div className="pr-4">
                  <h3 className="font-bold text-[#0f172a] uppercase text-[10px] tracking-wider mb-1 text-[#5e9400]">
                    {selectedInvoiceForView.type === 'Sales' ? 'Billed To (Customer):' : 'Billed By (Supplier):'}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#020617]">
                      {selectedInvoiceForView.type === 'Sales'
                        ? selectedInvoiceForView.buyerDetails.name
                        : selectedInvoiceForView.supplierDetails.name}
                    </span>
                    {(selectedInvoiceForView.type === 'Sales' ? (selectedInvoiceForView.buyerDetails.customerType || selectedInvoiceForView.otherPartyDetails?.customerType) : (selectedInvoiceForView.supplierDetails.supplierType || selectedInvoiceForView.otherPartyDetails?.supplierType)) && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#5e9400] border border-[#76B900]/30">
                        {selectedInvoiceForView.type === 'Sales'
                          ? (selectedInvoiceForView.buyerDetails.customerType || selectedInvoiceForView.otherPartyDetails?.customerType)
                          : (selectedInvoiceForView.supplierDetails.supplierType || selectedInvoiceForView.otherPartyDetails?.supplierType)}
                      </span>
                    )}
                  </div>
                  <p className="text-[#475569] text-[11px] mt-0.5">
                    {selectedInvoiceForView.type === 'Sales'
                      ? selectedInvoiceForView.buyerDetails.address || 'Standard Delivery Address'
                      : selectedInvoiceForView.supplierDetails.address || 'Vendor Business Address'}
                  </p>
                  <div className="text-[#334155] mt-1 font-mono text-[11px] space-y-0.5">
                    <div>
                      {getTaxIdLabel()}:{' '}
                      <span className="font-bold">
                        {(selectedInvoiceForView.type === 'Sales'
                          ? (selectedInvoiceForView.buyerDetails.gstin || selectedInvoiceForView.buyerDetails.taxId)
                          : (selectedInvoiceForView.supplierDetails.gstin || selectedInvoiceForView.supplierDetails.taxId)) || 'Unregistered'}
                      </span>
                    </div>
                    <div>
                      State/Province:{' '}
                      {(selectedInvoiceForView.type === 'Sales'
                        ? selectedInvoiceForView.buyerDetails.state
                        : selectedInvoiceForView.supplierDetails.state) || companyProfile.state}
                    </div>
                  </div>
                </div>

                <div className="pl-4 border-l border-[#e2e8f0]">
                  <h3 className="font-bold text-[#0f172a] uppercase text-[10px] tracking-wider mb-1 text-[#5e9400]">
                    Shipped / Consigned To:
                  </h3>
                  <div className="font-bold text-sm text-[#020617]">
                    {selectedInvoiceForView.type === 'Sales'
                      ? selectedInvoiceForView.buyerDetails.name
                      : companyProfile.businessName}
                  </div>
                  <p className="text-[#475569] text-[11px] mt-0.5">
                    {selectedInvoiceForView.type === 'Sales'
                      ? (selectedInvoiceForView.buyerDetails.shippingAddress || selectedInvoiceForView.buyerDetails.address || 'Same as Billing Address')
                      : companyProfile.address}
                  </p>
                  <div className="text-[#334155] mt-1 font-mono text-[11px]">
                    <div>Destination State: {selectedInvoiceForView.placeOfSupply}</div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: TERMS */}
              <div className="grid grid-cols-3 bg-[#f1f5f9] p-3 rounded-lg border border-[#e2e8f0] text-[11px]">
                <div className="pr-2">
                  <span className="text-[#64748b] font-semibold">Terms of Delivery:</span>{' '}
                  <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.termsOfDelivery || companyProfile.defaultTermsOfDelivery || 'Door Delivery'}</span>
                </div>
                <div className="px-2 border-l border-[#e2e8f0]">
                  <span className="text-[#64748b] font-semibold">Payment Terms:</span>{' '}
                  <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days'}</span>
                </div>
                <div className="pl-2 border-l border-[#e2e8f0]">
                  <span className="text-[#64748b] font-semibold">Due Date:</span>{' '}
                  <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.dueDate || '-'}</span>
                </div>
              </div>

              {/* SECTION 4: LINE ITEMS TABLE */}
              <div className="border border-[#e2e8f0] rounded-lg overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#f1f5f9] border-b border-[#cbd5e1] text-[#334155] font-bold text-[10px] uppercase">
                      <th className="py-2.5 px-3 text-left">#</th>
                      <th className="py-2.5 px-3 text-left">Item Description</th>
                      <th className="py-2.5 px-2 text-center">HSN/SAC</th>
                      <th className="py-2.5 px-2 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Rate</th>
                      <th className="py-2.5 px-3 text-right">Taxable Value</th>
                      {isGst ? (
                        selectedInvoiceForView.isInterState ? (
                          <th className="py-2.5 px-3 text-right">IGST</th>
                        ) : (
                          <>
                            <th className="py-2.5 px-2 text-right">CGST</th>
                            <th className="py-2.5 px-2 text-right">SGST</th>
                          </>
                        )
                      ) : (
                        <th className="py-2.5 px-3 text-right">{getTaxLabel()}</th>
                      )}
                      <th className="py-2.5 px-3 text-right">Total ({selectedInvoiceForView.currencySymbol || currSym})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0] text-xs">
                    {selectedInvoiceForView.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-[#f8fafc]">
                        <td className="py-2 px-3 text-[#64748b] font-mono text-[11px]">{idx + 1}</td>
                        <td className="py-2 px-3 font-bold text-[#020617]">{item.description}</td>
                        <td className="py-2 px-2 text-center font-mono text-[#64748b] text-[11px]">{item.hsnCode}</td>
                        <td className="py-2 px-2 text-center font-mono font-bold">{item.quantity}</td>
                        <td className="py-2 px-3 text-right font-mono text-[11px]">
                          {formatCurrency(item.unitPrice, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[11px]">
                          {formatCurrency(item.taxableValue, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                        </td>
                        {isGst ? (
                          selectedInvoiceForView.isInterState ? (
                            <td className="py-2 px-3 text-right font-mono text-[11px]">
                              {formatCurrency(item.igstAmount || 0, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                              <span className="text-[9px] text-[#94a3b8] block">({item.gstRate}%)</span>
                            </td>
                          ) : (
                            <>
                              <td className="py-2 px-2 text-right font-mono text-[11px]">
                                {formatCurrency(item.cgstAmount || 0, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                                <span className="text-[9px] text-[#94a3b8] block">({(item.gstRate || 0) / 2}%)</span>
                              </td>
                              <td className="py-2 px-2 text-right font-mono text-[11px]">
                                {formatCurrency(item.sgstAmount || 0, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                                <span className="text-[9px] text-[#94a3b8] block">({(item.gstRate || 0) / 2}%)</span>
                              </td>
                            </>
                          )
                        ) : (
                          <td className="py-2 px-3 text-right font-mono text-[11px]">
                            {formatCurrency(item.taxAmount || 0, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                            <span className="text-[9px] text-[#94a3b8] block">({item.taxRate || 0}%)</span>
                          </td>
                        )}
                        <td className="py-2 px-3 text-right font-mono font-black text-[#020617]">
                          {formatCurrency(item.lineTotal, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* SECTION 5: TOTALS SECTION */}
              <div className="flex justify-between items-start pt-2">
                {/* SECTION 7: BANK DETAILS */}
                <div className="max-w-sm space-y-3">
                  <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0] text-[11px]">
                    {selectedInvoiceForView.type === 'Purchase' && (selectedInvoiceForView.supplierDetails?.bankName || selectedInvoiceForView.otherPartyDetails?.bankName) ? (
                      <>
                        <div className="font-bold text-[#0f172a] mb-1 flex items-center">
                          <Building2 className="w-3.5 h-3.5 text-[#5e9400] mr-1.5 shrink-0" /> Vendor Remittance Bank Details:
                        </div>
                        <div className="space-y-0.5 text-[#475569] font-mono">
                          <div>Bank Name: <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.supplierDetails?.bankName || selectedInvoiceForView.otherPartyDetails?.bankName || '-'}</span></div>
                          <div>Account No.: <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.supplierDetails?.bankAccountNumber || selectedInvoiceForView.otherPartyDetails?.bankAccountNumber || '-'}</span></div>
                          <div>IFSC / SWIFT: <span className="font-bold text-[#0f172a]">{selectedInvoiceForView.supplierDetails?.bankIfsc || selectedInvoiceForView.otherPartyDetails?.bankIfsc || '-'}</span></div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="font-bold text-[#0f172a] mb-1 flex items-center">
                          <Building2 className="w-3.5 h-3.5 text-[#5e9400] mr-1.5 shrink-0" /> Company Remittance Bank Details:
                        </div>
                        <div className="space-y-0.5 text-[#475569] font-mono">
                          <div>Bank Name: <span className="font-bold text-[#0f172a]">{companyProfile.bankName || 'HDFC Bank'}</span></div>
                          <div>Account No.: <span className="font-bold text-[#0f172a]">{companyProfile.bankAccountNumber || '50200012345678'}</span></div>
                          <div>IFSC / SWIFT: <span className="font-bold text-[#0f172a]">{companyProfile.bankIfsc || 'HDFC0001234'}</span></div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* SECTION 6: TRANSPORTATION NOTE */}
                  <div className="text-[11px] text-[#475569] italic bg-[#fffbeb] p-2.5 rounded-lg border border-[#fde68a]">
                    <span className="font-bold text-[#1e293b] not-italic">Transportation: </span>
                    {selectedInvoiceForView.transportationNote || companyProfile.transportationNote || 'Transportation will be extra, as actual.'}
                  </div>
                </div>

                {/* Numerical Totals */}
                <div className="w-72 space-y-1.5 text-right font-mono text-xs">
                  <div className="flex justify-between text-[#475569]">
                    <span>Taxable Subtotal:</span>
                    <span className="font-bold text-[#0f172a]">{formatCurrency(selectedInvoiceForView.totalTaxableValue, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</span>
                  </div>

                  {isGst ? (
                    selectedInvoiceForView.isInterState ? (
                      <div className="flex justify-between text-[#475569]">
                        <span>Integrated GST (IGST):</span>
                        <span>{formatCurrency(selectedInvoiceForView.totalIgst, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between text-[#475569]">
                          <span>Central GST (CGST):</span>
                          <span>{formatCurrency(selectedInvoiceForView.totalCgst, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</span>
                        </div>
                        <div className="flex justify-between text-[#475569]">
                          <span>State GST (SGST):</span>
                          <span>{formatCurrency(selectedInvoiceForView.totalSgst, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</span>
                        </div>
                      </>
                    )
                  ) : (
                    <div className="flex justify-between text-[#475569]">
                      <span>{getTaxLabel()}:</span>
                      <span>{formatCurrency(selectedInvoiceForView.totalTax || 0, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</span>
                    </div>
                  )}

                  {selectedInvoiceForView.roundOff !== 0 && (
                    <div className="flex justify-between text-[#64748b] text-[11px]">
                      <span>Round Off:</span>
                      <span>{selectedInvoiceForView.roundOff > 0 ? `+${selectedInvoiceForView.roundOff}` : selectedInvoiceForView.roundOff}</span>
                    </div>
                  )}

                  <div className="flex justify-between font-black text-base border-t-2 border-[#020617] pt-2 text-[#020617]">
                    <span>Total Amount:</span>
                    <span>{formatCurrency(selectedInvoiceForView.totalAmount, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 9: STATUS & PAYMENT SETTLEMENT */}
              <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0] flex items-center justify-between text-xs">
                <div className="flex items-center">
                  <span className="font-bold text-[#334155] mr-3">Settlement Status:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold mr-3 ${
                      selectedInvoiceForView.status === 'Paid'
                        ? 'bg-[#d1fae5] text-[#065f46]'
                        : selectedInvoiceForView.status === 'Partially Paid'
                        ? 'bg-[#fef3c7] text-[#92400e]'
                        : 'bg-[#fef9c3] text-[#854d0e]'
                    }`}
                  >
                    {selectedInvoiceForView.status}
                  </span>
                  <span className="font-mono text-[#475569] mr-3">
                    Paid: <strong className="text-[#047857]">{formatCurrency(selectedInvoiceForView.amountPaid, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</strong>
                  </span>
                  <span className="font-mono text-[#475569]">
                    Balance Due: <strong className="text-[#be123c]">{formatCurrency(selectedInvoiceForView.totalAmount - selectedInvoiceForView.amountPaid, selectedInvoiceForView.currencyCode || currCode, selectedInvoiceForView.currencySymbol || currSym)}</strong>
                  </span>
                </div>
                {selectedInvoiceForView.status !== 'Paid' && (
                  <button
                    onClick={() => handleOpenPaymentModal(selectedInvoiceForView)}
                    className="no-print pdf-ignore px-3 py-1 bg-[#76B900] text-black font-bold rounded-lg text-xs hover:bg-[#8ad100] transition cursor-pointer"
                  >
                    Record Payment
                  </button>
                )}
              </div>

              {/* SECTION 8: STATUTORY DECLARATION */}
              <div className="border-t border-[#e2e8f0] pt-3 text-[10px] text-[#64748b] leading-relaxed">
                <strong className="text-[#334155]">Declaration: </strong>
                {selectedInvoiceForView.declarationText || companyProfile.declarationText || 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.'}
              </div>

              {/* SECTION 10: FOOTER & SIGNATORY */}
              <div className="flex justify-between items-end pt-4 border-t border-[#e2e8f0]">
                <div className="text-xs text-[#475569]">
                  <div className="font-bold text-[#1e293b]">
                    {selectedInvoiceForView.thankYouNote || companyProfile.thankYouNote || 'Thank you for your business!'}
                  </div>
                  <div className="text-[10px] text-[#94a3b8] mt-0.5">
                    This is a computer generated commercial billing document.
                  </div>
                </div>

                <div className="text-center w-56">
                  <div className="text-[11px] font-bold text-[#020617] mb-8">
                    For {companyProfile.businessName}
                  </div>
                  <div className="border-t border-[#94a3b8] pt-1 text-[10px] text-[#475569] font-semibold">
                    {selectedInvoiceForView.authorizedSignatoryLabel || companyProfile.authorizedSignatoryLabel || 'Authorised Signatory'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROFORMA INVOICE DETAIL & PRINT MODAL */}
      {selectedProformaForView && (
        <div className="invoice-modal-overlay fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex justify-center overflow-y-auto py-8 px-4">
          <div className="invoice-modal-card bg-white text-[#0f172a] rounded-2xl max-w-4xl w-full p-8 space-y-6 shadow-2xl relative h-fit print:p-0 print:m-0 print:shadow-none">
            {/* Controls (no-print) */}
            <div className="flex items-center justify-between border-b pb-4 no-print">
              <span className="font-bold text-slate-700 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-600" /> Commercial Proforma Quotation Preview
              </span>
              <div className="flex items-center gap-2">
                {selectedProformaForView.status !== 'Converted' && (
                  <button
                    onClick={() => {
                      const pi = selectedProformaForView;
                      setSelectedProformaForView(null);
                      handleConvertProforma(pi.id);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#76B900]" /> Convert to Tax Invoice
                  </button>
                )}
                <button
                  disabled={isDownloadingPdf}
                  onClick={async () => {
                    try {
                      setIsDownloadingPdf(true);
                      const fileName = `Proforma-${(selectedProformaForView.invoiceNumber || selectedProformaForView.proformaNumber).replace(/\//g, '-')}.pdf`;
                      await generateDocumentPdf(selectedProformaForView, companyProfile, true, fileName);
                      addToast('PDF downloaded successfully', 'success');
                    } catch (err) {
                      console.error('PDF generation error:', err);
                      const message = err instanceof Error ? err.message : String(err);
                      addToast(`Failed to generate PDF: ${message}`, 'error');
                    } finally {
                      setIsDownloadingPdf(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#76B900] text-black font-bold text-xs hover:bg-[#8ad100] transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isDownloadingPdf ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" /> Download PDF
                    </>
                  )}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-200 transition flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Quotation
                </button>
                <button
                  onClick={() => setSelectedProformaForView(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Proforma Printable Body */}
            <div id="proforma-printable-content" className="space-y-5 text-[#1e293b] text-xs font-sans bg-white p-2">
              {/* Header */}
              <div className="flex justify-between items-start border-b-2 border-[#0284c7] pb-5">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-[#020617]">
                    {companyProfile.businessName || 'Inflix Logistics Pvt Ltd'}
                  </h1>
                  <p className="text-[#475569] max-w-md mt-1 leading-relaxed">{companyProfile.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015'}</p>
                  <div className="mt-2 space-y-0.5 text-[#334155] font-mono text-[11px]">
                    <div><span className="font-semibold">{getTaxIdLabel()}:</span> {companyProfile.taxRegistrationNumber || companyProfile.gstin || '24ABCDE1234F1Z5'}</div>
                    <div><span className="font-semibold">State / Region:</span> {companyProfile.state || 'Gujarat'}, {companyProfile.country || 'India'}</div>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="inline-block px-3 py-1 bg-[#0284c7] text-white font-black uppercase tracking-wider text-[11px] rounded">
                    PROFORMA INVOICE / QUOTATION
                  </div>
                  <div className="text-sm font-mono font-extrabold text-[#020617]">
                    Voucher No.: <span className="text-[#0369a1]">{selectedProformaForView.proformaNumber || selectedProformaForView.invoiceNumber}</span>
                  </div>
                  <div className="text-[#475569] font-mono text-[11px]">Issue Date: {selectedProformaForView.issueDate}</div>
                  <div className="text-[#e11d48] font-mono text-[11px] font-bold">Valid Until: {selectedProformaForView.validUntil}</div>
                  <div className="text-[#475569] font-mono text-[11px]">Place of Supply: {selectedProformaForView.placeOfSupply}</div>
                </div>
              </div>

              {/* Quotation Notice */}
              <div className="bg-[#f0f9ff] border border-[#bae6fd] text-[#0c4a6e] p-3 rounded-lg text-[11px] flex items-center justify-between">
                <span>
                  <strong>Commercial Quotation:</strong> This document is a formal quotation of estimated prices and taxes. It is not an official tax invoice.
                </span>
                <span className="font-bold uppercase tracking-wider px-2 py-0.5 bg-[#bae6fd] rounded text-[10px]">
                  Status: {getProformaEffectiveStatus(selectedProformaForView)}
                </span>
              </div>

              {/* Bill-To & Delivery Details */}
              <div className="grid grid-cols-2 bg-[#f8fafc] p-4 rounded-xl border border-[#e2e8f0]">
                <div className="pr-4">
                  <h3 className="font-bold text-[#020617] uppercase text-[10px] tracking-wider mb-1 text-[#0369a1]">
                    Quotation Prepared For:
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#020617]">{selectedProformaForView.otherPartyDetails?.name || selectedProformaForView.buyerDetails?.name}</span>
                    {(selectedProformaForView.otherPartyDetails?.customerType || selectedProformaForView.buyerDetails?.customerType) && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-600 border border-sky-500/30">
                        {selectedProformaForView.otherPartyDetails?.customerType || selectedProformaForView.buyerDetails?.customerType}
                      </span>
                    )}
                  </div>
                  <p className="text-[#475569] text-[11px] mt-0.5">{selectedProformaForView.otherPartyDetails?.billingAddress || selectedProformaForView.otherPartyDetails?.address || selectedProformaForView.buyerDetails?.address || 'Client Address'}</p>
                  <div className="text-[#334155] mt-1 font-mono text-[11px]">
                    <div>{getTaxIdLabel()}: {selectedProformaForView.otherPartyDetails?.gstin || selectedProformaForView.otherPartyDetails?.taxId || selectedProformaForView.buyerDetails?.gstin || selectedProformaForView.buyerDetails?.taxId || 'Unregistered'}</div>
                    <div>State: {selectedProformaForView.otherPartyDetails?.state || selectedProformaForView.buyerDetails?.state || selectedProformaForView.placeOfSupply}</div>
                  </div>
                </div>

                <div className="pl-4 border-l border-[#e2e8f0]">
                  <h3 className="font-bold text-[#020617] uppercase text-[10px] tracking-wider mb-1 text-[#0369a1]">
                    Commercial Terms:
                  </h3>
                  <div className="text-[#334155] space-y-1 text-[11px]">
                    <div><strong>Terms of Delivery:</strong> {selectedProformaForView.termsOfDelivery || companyProfile.defaultTermsOfDelivery || 'Door Delivery'}</div>
                    <div><strong>Payment Terms:</strong> {selectedProformaForView.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days'}</div>
                    <div><strong>Quotation Validity:</strong> 30 Days from Issue</div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-[#e2e8f0] rounded-lg overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#f1f5f9] border-b border-[#cbd5e1] text-[#334155] font-bold text-[10px] uppercase">
                      <th className="py-2.5 px-3 text-left">#</th>
                      <th className="py-2.5 px-3 text-left">Product Description</th>
                      <th className="py-2.5 px-2 text-center">HSN/SAC</th>
                      <th className="py-2.5 px-2 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Rate</th>
                      <th className="py-2.5 px-3 text-right">Taxable Value</th>
                      <th className="py-2.5 px-3 text-right">Est. Tax</th>
                      <th className="py-2.5 px-3 text-right">Total ({selectedProformaForView.currencySymbol || currSym})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0] text-xs">
                    {selectedProformaForView.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 text-[#64748b] font-mono text-[11px]">{idx + 1}</td>
                        <td className="py-2 px-3 font-bold text-[#020617]">{item.description}</td>
                        <td className="py-2 px-2 text-center font-mono text-[#64748b] text-[11px]">{item.hsnCode}</td>
                        <td className="py-2 px-2 text-center font-mono font-bold">{item.quantity}</td>
                        <td className="py-2 px-3 text-right font-mono text-[11px]">
                          {formatCurrency(item.unitPrice, selectedProformaForView.currencyCode || currCode, selectedProformaForView.currencySymbol || currSym)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[11px]">
                          {formatCurrency(item.taxableValue, selectedProformaForView.currencyCode || currCode, selectedProformaForView.currencySymbol || currSym)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-[11px]">
                          {formatCurrency(
                            (item.cgstAmount || 0) + (item.sgstAmount || 0) + (item.igstAmount || 0) || (item.taxAmount || 0),
                            selectedProformaForView.currencyCode || currCode,
                            selectedProformaForView.currencySymbol || currSym
                          )}
                          <span className="text-[9px] text-[#94a3b8] block">({item.gstRate || item.taxRate || 0}%)</span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-black text-[#020617]">
                          {formatCurrency(item.lineTotal, selectedProformaForView.currencyCode || currCode, selectedProformaForView.currencySymbol || currSym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals & Notes */}
              <div className="flex justify-between items-start pt-2">
                <div className="max-w-sm space-y-2 text-[11px] text-[#475569]">
                  <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0]">
                    <strong className="text-[#020617]">Transportation: </strong>
                    {selectedProformaForView.transportationNote || companyProfile.transportationNote || 'Transportation will be extra, as actual.'}
                  </div>
                  {selectedProformaForView.notes && (
                    <div className="text-[#64748b] italic">
                      Note: {selectedProformaForView.notes}
                    </div>
                  )}
                </div>

                <div className="w-72 space-y-1.5 text-right font-mono text-xs">
                  <div className="flex justify-between text-[#475569]">
                    <span>Taxable Subtotal:</span>
                    <span className="font-bold text-[#020617]">
                      {formatCurrency(selectedProformaForView.totalTaxableValue, selectedProformaForView.currencyCode || currCode, selectedProformaForView.currencySymbol || currSym)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <span>Estimated Taxes:</span>
                    <span>
                      {formatCurrency(
                        selectedProformaForView.totalTax !== undefined
                          ? selectedProformaForView.totalTax
                          : selectedProformaForView.totalCgst + selectedProformaForView.totalSgst + selectedProformaForView.totalIgst,
                        selectedProformaForView.currencyCode || currCode,
                        selectedProformaForView.currencySymbol || currSym
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-black text-base border-t-2 border-[#0369a1] pt-2 text-[#020617]">
                    <span>Estimated Total:</span>
                    <span>{formatCurrency(selectedProformaForView.totalAmount, selectedProformaForView.currencyCode || currCode, selectedProformaForView.currencySymbol || currSym)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-end pt-4 border-t border-[#e2e8f0]">
                <div className="text-xs text-[#475569]">
                  <div className="font-bold text-[#1e293b]">
                    {selectedProformaForView.thankYouNote || 'Thank you for considering our quotation!'}
                  </div>
                  <div className="text-[10px] text-[#94a3b8] mt-0.5">
                    Goods will be dispatched following purchase confirmation or advance remittance.
                  </div>
                </div>

                <div className="text-center w-56">
                  <div className="text-[11px] font-bold text-[#020617] mb-8">
                    For {companyProfile.businessName}
                  </div>
                  <div className="border-t border-[#94a3b8] pt-1 text-[10px] text-[#475569] font-semibold">
                    Sales & Quotations Department
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
