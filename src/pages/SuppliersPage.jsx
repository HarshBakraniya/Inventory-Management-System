import React,{ useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Truck, Users, Plus, Star, Search, Eye, EyeOff, Edit, MapPin, AlertTriangle, CreditCard } from 'lucide-react';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu & Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

function nextPartyCode(prefix, list, codeKey = 'code') {
  const taken = new Set(
    (list || []).map((x) => String(x[codeKey] || x.id || '').toUpperCase())
  );
  let n = (list || []).length + 1;
  for (let i = 0; i < 10000; i++) {
    const code = `${prefix}-${String(n).padStart(4, '0')}`;
    if (!taken.has(code.toUpperCase())) return code;
    n += 1;
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

const isGstinValid = (val) => {
  if (!val) return true;
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val.trim().toUpperCase());
};

const SUPPLIER_TYPES = ['Manufacturer', 'Local / Direct Supplier', 'Authorized Distributor'];
const CUSTOMER_TYPES = ['Wholesale / B2B Customer', 'Regular / Account Customer'];

export const SuppliersPage = ({ initialTab = 'suppliers' }) => {
  const {
    suppliers,
    customers,
    purchaseOrders,
    addSupplier,
    addCustomer,
    updateSupplier,
    updateCustomer,
    deleteSupplier,
    deleteCustomer,
    addToast,
  } = useInventory();

  const [activeSubTab, setActiveSubTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [supCode, setSupCode] = useState('');
  const [custCode, setCustCode] = useState('');

  useEffect(() => {
    setActiveSubTab(initialTab);
  }, [initialTab]);

  // Supplier Modal state
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supName, setSupName] = useState('');
  const [supType, setSupType] = useState('Manufacturer');
  const [supContact, setSupContact] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supAddress, setSupAddress] = useState('');
  const [supCountry, setSupCountry] = useState('India');
  const [supState, setSupState] = useState('');
  const [supGstin, setSupGstin] = useState('');
  const [supTaxId, setSupTaxId] = useState('');
  const [supBankName, setSupBankName] = useState('');
  const [supBankAccountNumber, setSupBankAccountNumber] = useState('');
  const [supBankIfsc, setSupBankIfsc] = useState('');

  // Customer Modal state
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [custName, setCustName] = useState('');
  const [custType, setCustType] = useState('Regular / Account Customer');
  const [custContact, setCustContact] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custCountry, setCustCountry] = useState('India');
  const [custState, setCustState] = useState('');
  const [custGstin, setCustGstin] = useState('');
  const [custTaxId, setCustTaxId] = useState('');

  const openAddSupplier = () => {
    setEditingSupplier(null);
    setSupName('');
    setSupCode(nextPartyCode('SUP', suppliers));
    setSupType('Manufacturer');
    setSupContact('');
    setSupEmail('');
    setSupPhone('');
    setSupAddress('');
    setSupCountry('India');
    setSupState('');
    setSupGstin('');
    setSupTaxId('');
    setSupBankName('');
    setSupBankAccountNumber('');
    setSupBankIfsc('');
    setIsSupplierModalOpen(true);
  };

  const openEditSupplier = (sup) => {
    setEditingSupplier(sup);
    setSupName(sup.name);
    setSupCode(sup.code || sup.id || '');
    setSupType(sup.supplierType || 'Manufacturer');
    setSupContact(sup.contactPerson || '');
    setSupEmail(sup.email || '');
    setSupPhone(sup.phone || '');
    setSupAddress(sup.address || '');
    setSupCountry('India');
    setSupState(sup.state || '');
    setSupGstin(sup.gstin || '');
    setSupTaxId(sup.taxId || '');
    setSupBankName(sup.bankName || '');
    setSupBankAccountNumber(sup.bankAccountNumber || '');
    setSupBankIfsc(sup.bankIfsc || '');
    setIsSupplierModalOpen(true);
  };

  const openAddCustomer = () => {
    setEditingCustomer(null);
    setCustName('');
    setCustCode(nextPartyCode('CUST', customers));
    setCustType('Regular / Account Customer');
    setCustContact('');
    setCustEmail('');
    setCustPhone('');
    setCustAddress('');
    setCustCountry('India');
    setCustState('');
    setCustGstin('');
    setCustTaxId('');
    setIsCustomerModalOpen(true);
  };

  const openEditCustomer = (cust) => {
    setEditingCustomer(cust);
    setCustName(cust.name);
    setCustCode(cust.code || cust.id || '');
    setCustType(cust.customerType || 'Regular / Account Customer');
    setCustContact(cust.contactPerson || '');
    setCustEmail(cust.email || '');
    setCustPhone(cust.phone || '');
    setCustAddress(cust.address || '');
    setCustCountry('India');
    setCustState(cust.state || '');
    setCustGstin(cust.gstin || '');
    setCustTaxId(cust.taxId || '');
    setIsCustomerModalOpen(true);
  };

  const handleSupplierSubmit = (e) => {
    e.preventDefault();
    if (!supName.trim()) return;

    if (supPhone.trim()) {
      const cleanedPhone = supPhone.trim();
      if (cleanedPhone.length !== 10) {
        addToast('Phone number must be exactly 10 digits', 'error');
        return;
      }
      if (!/^[6-9]/.test(cleanedPhone)) {
        addToast('Phone number must start with 6, 7, 8, or 9', 'error');
        return;
      }
    }

    const isBankApplicable = supType === 'Manufacturer' || supType === 'Authorized Distributor';

    if (isBankApplicable && supBankAccountNumber.trim()) {
      const cleanedAcc = supBankAccountNumber.trim();
      if (cleanedAcc.length < 9 || cleanedAcc.length > 18) {
        addToast('Account number must be between 9 and 18 digits', 'error');
        return;
      }
    }
    let code = (supCode || '').trim() || nextPartyCode('SUP', suppliers);
    const taken = suppliers.some(
      (s) => (s.code || s.id || '').toUpperCase() === code.toUpperCase() && s.id !== editingSupplier?.id
    );
    if (taken) {
      code = nextPartyCode('SUP', suppliers);
      setSupCode(code);
    }

    const supplierPayload = {
      name: supName.trim(),
      code,
      contactPerson: supContact.trim() || undefined,
      email: supEmail.trim() || undefined,
      phone: supPhone.trim() || undefined,
      address: supAddress.trim() || undefined,
      country: supCountry || 'India',
      state: supState.trim() || undefined,
      gstin: supGstin.trim().toUpperCase() || undefined,
      taxId: supTaxId.trim() || undefined,
      bankName: supBankName.trim() || undefined,
      bankAccountNumber: supBankAccountNumber.trim() || undefined,
      bankIfsc: supBankIfsc.trim().toUpperCase() || undefined,
      isActive: editingSupplier?.isActive ?? true,
    };

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, supplierPayload);
    } else {
      addSupplier(supplierPayload);
    }

    setIsSupplierModalOpen(false);
  };

  const handleCustomerSubmit = (e) => {
    e.preventDefault();
    if (!custName.trim()) return;

    if (custPhone.trim()) {
      const cleanedPhone = custPhone.trim();
      if (cleanedPhone.length !== 10) {
        addToast('Phone number must be exactly 10 digits', 'error');
        return;
      }
      if (!/^[6-9]/.test(cleanedPhone)) {
        addToast('Phone number must start with 6, 7, 8, or 9', 'error');
        return;
      }
    }

    let code = (custCode || '').trim() || nextPartyCode('CUST', customers);
    const taken = customers.some(
      (c) => (c.code || c.id || '').toUpperCase() === code.toUpperCase() && c.id !== editingCustomer?.id
    );
    if (taken) {
      code = nextPartyCode('CUST', customers);
      setCustCode(code);
    }

    const customerPayload = {
      name: custName.trim(),
      code,
      customerType: custType,
      contactPerson: custContact.trim() || undefined,
      email: custEmail.trim() || undefined,
      phone: custPhone.trim() || undefined,
      address: custAddress.trim() || undefined,
      country: custCountry || 'India',
      state: custState.trim() || undefined,
      gstin: custCountry === 'India' ? (custGstin.trim().toUpperCase() || undefined) : undefined,
      taxId: custCountry !== 'India' ? (custTaxId.trim() || undefined) : undefined,
      totalOrders: editingCustomer?.totalOrders ?? 0,
      outstandingBalance: editingCustomer?.outstandingBalance ?? 0,
      isActive: editingCustomer?.isActive ?? true,
    };

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, customerPayload);
    } else {
      addCustomer(customerPayload);
    }

    setIsCustomerModalOpen(false);
  };

  const filteredSuppliers = suppliers.filter(s => {
    if (!showInactive && s.isActive === false) return false;
    if (showInactive && s.isActive !== false) return false;
    const term = searchTerm.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      (s.supplierType && s.supplierType.toLowerCase().includes(term)) ||
      (s.contactPerson && s.contactPerson.toLowerCase().includes(term)) ||
      (s.gstin && s.gstin.toLowerCase().includes(term)) ||
      (s.taxId && s.taxId.toLowerCase().includes(term)) ||
      (s.state && s.state.toLowerCase().includes(term)) ||
      (s.country && s.country.toLowerCase().includes(term))
    );
  });

  const filteredCustomers = customers.filter(c => {
    if (!showInactive && c.isActive === false) return false;
    if (showInactive && c.isActive !== false) return false;
    const term = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      (c.customerType && c.customerType.toLowerCase().includes(term)) ||
      (c.contactPerson && c.contactPerson.toLowerCase().includes(term)) ||
      (c.gstin && c.gstin.toLowerCase().includes(term)) ||
      (c.taxId && c.taxId.toLowerCase().includes(term)) ||
      (c.state && c.state.toLowerCase().includes(term)) ||
      (c.country && c.country.toLowerCase().includes(term))
    );
  });

  const isSupGstinWarning =
    supCountry === 'India' &&
    supGstin.trim().length > 0 &&
    (supGstin.trim().length !== 15 || !isGstinValid(supGstin));

  const isCustGstinWarning =
    custCountry === 'India' &&
    custGstin.trim().length > 0 &&
    (custGstin.trim().length !== 15 || !isGstinValid(custGstin));

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary">Suppliers & Customers</h1>
          <p className="text-sm text-theme-muted">
            Manage vendor relationships, tax profiles (GSTIN / Tax ID), billing addresses, and accounts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowInactive(!showInactive)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
              showInactive
                ? 'bg-[#76B900]/20 text-[#76B900] border-[#76B900]/40'
                : 'bg-theme-surface text-theme-muted border-theme hover:text-theme-primary'
            }`}
          >
            {showInactive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {showInactive ? 'Showing Inactive' : 'Hide Inactive'}
          </button>

          {activeSubTab === 'suppliers' ? (
            <button
              onClick={openAddSupplier}
              className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl text-xs hover:bg-[#8ad100] transition flex items-center gap-1.5 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Supplier
            </button>
          ) : (
            <button
              onClick={openAddCustomer}
              className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl text-xs hover:bg-[#8ad100] transition flex items-center gap-1.5 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Customer
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-theme gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveSubTab('suppliers')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition font-bold text-xs cursor-pointer ${
            activeSubTab === 'suppliers'
              ? 'border-[#76B900] text-[#76B900]'
              : 'border-transparent text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Truck className="w-4 h-4" /> Suppliers ({filteredSuppliers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('customers')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition font-bold text-xs cursor-pointer ${
            activeSubTab === 'customers'
              ? 'border-[#76B900] text-[#76B900]'
              : 'border-transparent text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Users className="w-4 h-4" /> Customers ({filteredCustomers.length})
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
        <input
          type="text"
          placeholder="Filter by name, GSTIN, Tax ID, state, contact..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-theme-surface border border-theme rounded-xl text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
        />
      </div>

      {/* Suppliers Table */}
      {activeSubTab === 'suppliers' ? (
        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Supplier ID</th>
                  <th className="py-3.5 px-4">Supplier & Address</th>
                  <th className="py-3.5 px-4">Tax ID / Location</th>
                  <th className="py-3.5 px-4">Contact Person</th>
                  <th className="py-3.5 px-4">Email & Phone</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme text-xs text-theme-primary">
                {filteredSuppliers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-theme-muted">
                      No suppliers found.
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map(sup => {
                    const supPOs = purchaseOrders.filter(
                      p => p.supplierId === sup.id || p.supplierName === sup.name
                    );
                    const receivedPOs = supPOs.filter(p => p.status === 'Received');
                    const computedRating =
                      supPOs.length > 0 ? Math.round((receivedPOs.length / supPOs.length) * 100) : sup.rating || 95;

                    const isIndia = (sup.country || 'India') === 'India';

                    return (
                      <tr key={sup.id} className="hover:bg-theme-surface-hover transition">
                        <td className="py-3 px-4 font-mono font-bold text-[#76B900] whitespace-nowrap">
                          {sup.code || sup.id}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-theme-primary">{sup.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-bg border border-theme text-theme-muted">
                              {sup.supplierType || 'Manufacturer'}
                            </span>
                          </div>
                          {sup.address ? (
                            <div className="text-[11px] text-theme-muted flex items-start gap-1 mt-0.5 max-w-xs">
                              <MapPin className="w-3 h-3 text-[#76B900] shrink-0 mt-0.5" />
                              <span className="truncate" title={sup.address}>{sup.address}</span>
                            </div>
                          ) : (
                            <div className="text-[10px] text-theme-muted italic">No address on file</div>
                          )}
                          {sup.bankName && (
                            <div className="text-[10px] text-theme-muted font-mono mt-0.5 flex items-center gap-1">
                              <CreditCard className="w-2.5 h-2.5 text-[#76B900]" />
                              <span>{sup.bankName} (A/C: {sup.bankAccountNumber ? `•••${String(sup.bankAccountNumber).slice(-4)}` : '-'})</span>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {isIndia ? (
                            <div>
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                sup.gstin ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-theme-muted'
                              }`}>
                                {sup.gstin ? `GSTIN: ${sup.gstin}` : 'No GSTIN'}
                              </span>
                            </div>
                          ) : (
                            <div>
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                sup.taxId ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'bg-slate-500/10 text-theme-muted'
                              }`}>
                                {sup.taxId ? `Tax ID: ${sup.taxId}` : 'No Tax ID'}
                              </span>
                            </div>
                          )}
                          <div className="text-[11px] text-theme-muted mt-1">
                            {sup.state || 'N/A'}{sup.country ? `, ${sup.country}` : ', India'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-theme-muted">{sup.contactPerson || 'N/A'}</td>
                        <td className="py-3 px-4 text-theme-muted">
                          <div>{sup.email || 'N/A'}</div>
                          <div className="text-[10px] font-mono">{sup.phone || ''}</div>
                        </td>
                        <td className="py-3 px-4">
                          {sup.isActive !== false ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                              Active
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                              Deactivated
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {sup.isActive !== false &&
                          <button
                            onClick={() => openEditSupplier(sup)}
                            className="px-2.5 py-1 text-[11px] font-bold text-theme-primary hover:text-[#76B900] bg-theme-bg rounded-lg border border-theme hover:border-[#76B900] inline-flex items-center gap-1 cursor-pointer transition"
                          >
                            <Edit className="w-3 h-3" /> Edit
                          </button>
                          }
                          {sup.isActive !== false ? (
                            <button
                              onClick={() => deleteSupplier(sup.id)}
                              className="px-2.5 py-1 text-[11px] font-bold text-red-400 hover:text-red-300 bg-red-500/10 rounded-lg border border-red-500/30 cursor-pointer"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => updateSupplier(sup.id, { isActive: true })}
                              className="px-2.5 py-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 rounded-lg border border-emerald-500/30 cursor-pointer"
                            >
                              Reactivate
                            </button>
                          )}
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
        /* Customers Table */
        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Customer ID</th>
                  <th className="py-3.5 px-4">Customer & Address</th>
                  <th className="py-3.5 px-4">Tax ID / Location</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Email & Phone</th>
                  <th className="py-3.5 px-4">Total Orders</th>
                  <th className="py-3.5 px-4">Outstanding Balance</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme text-xs text-theme-primary">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-theme-muted">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map(cust => {
                    const isIndia = (cust.country || 'India') === 'India';

                    return (
                      <tr key={cust.id} className="hover:bg-theme-surface-hover transition">
                        <td className="py-3 px-4 font-mono font-bold text-[#76B900] whitespace-nowrap">
                          {cust.code || cust.id}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-theme-primary">{cust.name}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              cust.customerType === 'Wholesale / B2B Customer'
                                ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                                : 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                            }`}>
                              {cust.customerType || 'Regular / Account Customer'}
                            </span>
                          </div>
                          {cust.address ? (
                            <div className="text-[11px] text-theme-muted flex items-start gap-1 mt-0.5 max-w-xs">
                              <MapPin className="w-3 h-3 text-[#76B900] shrink-0 mt-0.5" />
                              <span className="truncate" title={cust.address}>{cust.address}</span>
                            </div>
                          ) : (
                            <div className="text-[10px] text-theme-muted italic">No address on file</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {isIndia ? (
                            <div>
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                cust.gstin ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-theme-muted'
                              }`}>
                                {cust.gstin ? `GSTIN: ${cust.gstin}` : 'No GSTIN'}
                              </span>
                            </div>
                          ) : (
                            <div>
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                cust.taxId ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'bg-slate-500/10 text-theme-muted'
                              }`}>
                                {cust.taxId ? `Tax ID: ${cust.taxId}` : 'No Tax ID'}
                              </span>
                            </div>
                          )}
                          <div className="text-[11px] text-theme-muted mt-1">
                            {cust.state || 'N/A'}{cust.country ? `, ${cust.country}` : ', India'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-theme-muted">{cust.contactPerson || 'N/A'}</td>
                        <td className="py-3 px-4 text-theme-muted">
                          <div>{cust.email || 'N/A'}</div>
                          <div className="text-[10px] font-mono">{cust.phone || ''}</div>
                        </td>
                        <td className="py-3 px-4 font-bold text-theme-primary">{cust.totalOrders}</td>
                        <td className="py-3 px-4 font-mono text-emerald-400 font-bold">
                          ₹{cust.outstandingBalance.toFixed(2)}
                        </td>
                        <td className="py-3 px-4">
                          {cust.isActive !== false ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                              Active
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                              Deactivated
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {cust.isActive !== false &&
                          <button
                            onClick={() => openEditCustomer(cust)}
                            className="px-2.5 py-1 text-[11px] font-bold text-theme-primary hover:text-[#76B900] bg-theme-bg rounded-lg border border-theme hover:border-[#76B900] inline-flex items-center gap-1 cursor-pointer transition"
                          >
                            <Edit className="w-3 h-3" /> Edit
                          </button>
                          }
                          {cust.isActive !== false ? (
                            <button
                              onClick={() => deleteCustomer(cust.id)}
                              className="px-2.5 py-1 text-[11px] font-bold text-red-400 hover:text-red-300 bg-red-500/10 rounded-lg border border-red-500/30 cursor-pointer"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => updateCustomer(cust.id, { isActive: true })}
                              className="px-2.5 py-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 rounded-lg border border-emerald-500/30 cursor-pointer"
                            >
                              Reactivate
                            </button>
                          )}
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

      {/* Add / Edit Supplier Modal */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-lg w-full p-6 shadow-2xl relative h-fit my-auto">
            <h2 className="text-lg font-bold text-theme-primary mb-4">
              {editingSupplier ? `Edit Supplier: ${editingSupplier.name}` : 'Add New Supplier'}
            </h2>
            <form onSubmit={handleSupplierSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    Supplier Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={supName}
                    onChange={e => setSupName(e.target.value)}
                    placeholder="e.g. Global Tech Supplies"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Supplier ID</label>
                    <input
                      type="text"
                      value={supCode}
                      readOnly
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary"
                    />      
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Contact Person</label>
                <input
                  type="text"
                  value={supContact}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={e => setSupContact(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                  onPaste={e => {
                    e.preventDefault();
                    setSupContact((e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, ''));
                  }}
                  placeholder="e.g. John Miller"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Email</label>
                  <input
                    type="email"
                    value={supEmail}
                    onChange={e => setSupEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Phone</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={supPhone}
                    onKeyDown={e => {
                      if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                      if (e.ctrlKey || e.metaKey) return;
                      if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                    }}
                    onChange={e => setSupPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    onPaste={e => {
                      e.preventDefault();
                      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 10);
                      setSupPhone(digits);
                    }}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              </div>

              {/* Address Field */}
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">
                  Address (Billing / Registered Office)
                </label>
                <textarea
                  rows={2}
                  value={supAddress}
                  onChange={e => setSupAddress(e.target.value)}
                  placeholder="Full billing/registered address, building, street, PIN/ZIP code..."
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                />
              </div>

              {/* Country & State / Region */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    Vendor Type
                  </label>
                  <select
                    value={supType}
                    onChange={e => setSupType(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {SUPPLIER_TYPES.map(t => (
                      <option key={t} value={t} className="bg-theme-surface text-theme-primary">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">State / UT</label>
                  <select
                    value={supState}
                    onChange={e => setSupState(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="unregistered">Select state</option>
                    {INDIAN_STATES.map(s => (
                      <option key={s} value={s} className="bg-theme-surface text-theme-primary">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* GSTIN */}
              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                  <span>GSTIN</span>
                  <span className="text-[10px] text-theme-muted font-normal">15-char Indian Tax Number</span>
                </label>
                <input
                  type="text"
                  value={supGstin}
                  onChange={e => setSupGstin(e.target.value.toUpperCase())}
                  maxLength={15}
                  placeholder="e.g. 24AAAAA0000A1Z5"
                  className={`w-full bg-theme-bg border rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none ${
                    isSupGstinWarning ? 'border-amber-500/60 focus:border-amber-500' : 'border-theme focus:border-[#76B900]'
                  }`}
                />
                {isSupGstinWarning && (
                  <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Standard GSTIN format is 15 alphanumeric characters (e.g. 24AAAAA0000A1Z5)
                  </p>
                )}
              </div>

              {/* Conditional Bank Details (only Manufacturer & Authorized Distributor) */}
              {(supType === 'Manufacturer' || supType === 'Authorized Distributor') && (
                <div className="p-3 bg-theme-bg/60 border border-theme rounded-xl space-y-3">
                  <span className="font-bold text-theme-primary text-xs flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#76B900]" /> Vendor Bank Details (Optional)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-theme-muted mb-1 font-semibold">Bank Name</label>
                      <input
                        type="text"
                        value={supBankName}
                        onKeyDown={e => {
                          if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                          if (e.ctrlKey || e.metaKey) return;
                          if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                        }}
                        onChange={e => setSupBankName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                        onPaste={e => {
                          e.preventDefault();
                          const clean = (e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, '');
                          setSupBankName(clean);
                        }}
                        placeholder="e.g. HDFC Bank"
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2 text-theme-primary focus:outline-none focus:border-[#76B900]"
                      />
                    </div>
                    <div>
                      <label className="block text-theme-muted mb-1 font-semibold">Account Number</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={supBankAccountNumber}
                        onKeyDown={e => {
                          if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                          if (e.ctrlKey || e.metaKey) return;
                          if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                        }}
                        onChange={e => setSupBankAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 18))}
                        onPaste={e => {
                          e.preventDefault();
                          const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 18);
                          setSupBankAccountNumber(digits);
                        }}
                        placeholder="e.g. 50200012345678"
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                      />
                    </div>
                    <div>
                      <label className="block text-theme-muted mb-1 font-semibold">IFSC Code</label>
                      <input
                        type="text"
                        value={supBankIfsc}
                        onChange={e => setSupBankIfsc(e.target.value.toUpperCase())}
                        placeholder="e.g. HDFC0001234"
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-theme">
                <button
                  type="button"
                  onClick={() => setIsSupplierModalOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted rounded-xl hover:bg-theme-surface-hover font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] cursor-pointer shadow-md"
                >
                  {editingSupplier ? 'Update Supplier' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-lg w-full p-6 shadow-2xl relative h-fit my-auto">
            <h2 className="text-lg font-bold text-theme-primary mb-4">
              {editingCustomer ? `Edit Customer: ${editingCustomer.name}` : 'Add New Customer'}
            </h2>
            <form onSubmit={handleCustomerSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    Customer Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={custName}
                    onChange={e => setCustName(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Customer ID</label>
                    <input
                      type="text"
                      value={custCode}
                      readOnly
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary"
                    />
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Contact Person</label>
                <input
                  type="text"
                  value={custContact}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={e => setCustContact(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                  onPaste={e => {
                    e.preventDefault();
                    setCustContact((e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, ''));
                  }}
                  placeholder="e.g. Wile E. Coyote"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Email</label>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={e => setCustEmail(e.target.value)}
                    placeholder="orders@acme.com"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Phone</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={custPhone}
                    onKeyDown={e => {
                      if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                      if (e.ctrlKey || e.metaKey) return;
                      if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                    }}
                    onChange={e => setCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    onPaste={e => {
                      e.preventDefault();
                      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 10);
                      setCustPhone(digits);
                    }}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              </div>

              {/* Address Field */}
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">
                  Address (Billing / Registered Office)
                </label>
                <textarea
                  rows={2}
                  value={custAddress}
                  onChange={e => setCustAddress(e.target.value)}
                  placeholder="Full billing/registered address, building, street, PIN/ZIP code..."
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                />
              </div>

              {/* Customer type & State / Region */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    Customer Type
                  </label>
                  <select
                    value={custType}
                    onChange={e => setCustType(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {CUSTOMER_TYPES.map(t => (
                      <option key={t} value={t} className="bg-theme-surface text-theme-primary">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">State / UT</label>
                  <select
                    value={custState}
                    onChange={e => setCustState(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="unregistered">Select state</option>
                    {INDIAN_STATES.map(s => (
                      <option key={s} value={s} className="bg-theme-surface text-theme-primary">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* GSTIN */}
              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                  <span>GSTIN</span>
                  <span className="text-[10px] text-theme-muted font-normal">15-char Indian Tax Number</span>
                </label>
                <input
                  type="text"
                  value={custGstin}
                  onChange={e => setCustGstin(e.target.value.toUpperCase())}
                  maxLength={15}
                  placeholder="e.g. 24AAAAA0000A1Z5"
                  className={`w-full bg-theme-bg border rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none ${
                    isCustGstinWarning ? 'border-amber-500/60 focus:border-amber-500' : 'border-theme focus:border-[#76B900]'
                  }`}
                />
                {isCustGstinWarning && (
                  <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Standard GSTIN format is 15 alphanumeric characters (e.g. 24AAAAA0000A1Z5)
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-theme">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted rounded-xl hover:bg-theme-surface-hover font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] cursor-pointer shadow-md"
                >
                  {editingCustomer ? 'Update Customer' : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
