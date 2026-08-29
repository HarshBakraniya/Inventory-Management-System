import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Truck, Users, Plus, Star, Search, Eye, EyeOff, Edit, MapPin, AlertTriangle } from 'lucide-react';

const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'UAE',
  'Singapore',
  'Other',
];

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

const isGstinValid = (val) => {
  if (!val) return true;
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val.trim().toUpperCase());
};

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
  } = useInventory();

  const [activeSubTab, setActiveSubTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  // Supplier Modal state
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supAddress, setSupAddress] = useState('');
  const [supCountry, setSupCountry] = useState('India');
  const [supState, setSupState] = useState('Gujarat');
  const [supGstin, setSupGstin] = useState('');
  const [supTaxId, setSupTaxId] = useState('');

  // Customer Modal state
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [custName, setCustName] = useState('');
  const [custContact, setCustContact] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custCountry, setCustCountry] = useState('India');
  const [custState, setCustState] = useState('Gujarat');
  const [custGstin, setCustGstin] = useState('');
  const [custTaxId, setCustTaxId] = useState('');

  const openAddSupplier = () => {
    setEditingSupplier(null);
    setSupName('');
    setSupContact('');
    setSupEmail('');
    setSupPhone('');
    setSupAddress('');
    setSupCountry('India');
    setSupState('Gujarat');
    setSupGstin('');
    setSupTaxId('');
    setIsSupplierModalOpen(true);
  };

  const openEditSupplier = (sup) => {
    setEditingSupplier(sup);
    setSupName(sup.name);
    setSupContact(sup.contactPerson || '');
    setSupEmail(sup.email || '');
    setSupPhone(sup.phone || '');
    setSupAddress(sup.address || '');
    const countryVal = sup.country || 'India';
    setSupCountry(countryVal);
    setSupState(sup.state || (countryVal === 'India' ? 'Gujarat' : ''));
    setSupGstin(sup.gstin || '');
    setSupTaxId(sup.taxId || '');
    setIsSupplierModalOpen(true);
  };

  const openAddCustomer = () => {
    setEditingCustomer(null);
    setCustName('');
    setCustContact('');
    setCustEmail('');
    setCustPhone('');
    setCustAddress('');
    setCustCountry('India');
    setCustState('Gujarat');
    setCustGstin('');
    setCustTaxId('');
    setIsCustomerModalOpen(true);
  };

  const openEditCustomer = (cust) => {
    setEditingCustomer(cust);
    setCustName(cust.name);
    setCustContact(cust.contactPerson || '');
    setCustEmail(cust.email || '');
    setCustPhone(cust.phone || '');
    setCustAddress(cust.address || '');
    const countryVal = cust.country || 'India';
    setCustCountry(countryVal);
    setCustState(cust.state || (countryVal === 'India' ? 'Gujarat' : ''));
    setCustGstin(cust.gstin || '');
    setCustTaxId(cust.taxId || '');
    setIsCustomerModalOpen(true);
  };

  const handleSupplierCountryChange = (newCountry) => {
    setSupCountry(newCountry);
    if (newCountry === 'India') {
      if (!INDIAN_STATES.includes(supState)) {
        setSupState('Gujarat');
      }
    }
  };

  const handleCustomerCountryChange = (newCountry) => {
    setCustCountry(newCountry);
    if (newCountry === 'India') {
      if (!INDIAN_STATES.includes(custState)) {
        setCustState('Gujarat');
      }
    }
  };

  const handleSupplierSubmit = (e) => {
    e.preventDefault();
    if (!supName.trim()) return;

    const supplierPayload = {
      name: supName.trim(),
      contactPerson: supContact.trim() || undefined,
      email: supEmail.trim() || undefined,
      phone: supPhone.trim() || undefined,
      address: supAddress.trim() || undefined,
      country: supCountry,
      state: supState.trim() || (supCountry === 'India' ? 'Gujarat' : ''),
      gstin: supCountry === 'India' ? (supGstin.trim().toUpperCase() || undefined) : undefined,
      taxId: supCountry !== 'India' ? (supTaxId.trim() || undefined) : undefined,
      rating: editingSupplier?.rating ?? 95,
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

    const customerPayload = {
      name: custName.trim(),
      contactPerson: custContact.trim() || undefined,
      email: custEmail.trim() || undefined,
      phone: custPhone.trim() || undefined,
      address: custAddress.trim() || undefined,
      country: custCountry,
      state: custState.trim() || (custCountry === 'India' ? 'Gujarat' : ''),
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
    const term = searchTerm.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      (s.contactPerson && s.contactPerson.toLowerCase().includes(term)) ||
      (s.gstin && s.gstin.toLowerCase().includes(term)) ||
      (s.taxId && s.taxId.toLowerCase().includes(term)) ||
      (s.state && s.state.toLowerCase().includes(term)) ||
      (s.country && s.country.toLowerCase().includes(term))
    );
  });

  const filteredCustomers = customers.filter(c => {
    if (!showInactive && c.isActive === false) return false;
    const term = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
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
                  <th className="py-3.5 px-4">Supplier & Address</th>
                  <th className="py-3.5 px-4">Tax ID / Location</th>
                  <th className="py-3.5 px-4">Contact Person</th>
                  <th className="py-3.5 px-4">Email & Phone</th>
                  <th className="py-3.5 px-4">Performance Rating</th>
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
                        <td className="py-3 px-4">
                          <div className="font-bold text-theme-primary">{sup.name}</div>
                          {sup.address ? (
                            <div className="text-[11px] text-theme-muted flex items-start gap-1 mt-0.5 max-w-xs">
                              <MapPin className="w-3 h-3 text-[#76B900] shrink-0 mt-0.5" />
                              <span className="truncate" title={sup.address}>{sup.address}</span>
                            </div>
                          ) : (
                            <div className="text-[10px] text-theme-muted italic">No address on file</div>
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
                          <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                            <Star className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                            <span>{computedRating}% Score</span>
                            <span className="text-[10px] text-theme-muted font-normal">({supPOs.length} POs)</span>
                          </div>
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
                          <button
                            onClick={() => openEditSupplier(sup)}
                            className="px-2.5 py-1 text-[11px] font-bold text-theme-primary hover:text-[#76B900] bg-theme-bg rounded-lg border border-theme hover:border-[#76B900] inline-flex items-center gap-1 cursor-pointer transition"
                          >
                            <Edit className="w-3 h-3" /> Edit
                          </button>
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
                        <td className="py-3 px-4">
                          <div className="font-bold text-theme-primary">{cust.name}</div>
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
                          <button
                            onClick={() => openEditCustomer(cust)}
                            className="px-2.5 py-1 text-[11px] font-bold text-theme-primary hover:text-[#76B900] bg-theme-bg rounded-lg border border-theme hover:border-[#76B900] inline-flex items-center gap-1 cursor-pointer transition"
                          >
                            <Edit className="w-3 h-3" /> Edit
                          </button>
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
                <label className="block text-theme-muted mb-1 font-semibold">Contact Person</label>
                <input
                  type="text"
                  value={supContact}
                  onChange={e => setSupContact(e.target.value)}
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
                    value={supPhone}
                    onChange={e => setSupPhone(e.target.value)}
                    placeholder="+91 98765 43210"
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
                  <label className="block text-theme-muted mb-1 font-semibold">Country</label>
                  <select
                    value={supCountry}
                    onChange={e => handleSupplierCountryChange(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {COUNTRIES.map(c => (
                      <option key={c} value={c} className="bg-theme-surface text-theme-primary">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    {supCountry === 'India' ? 'State / UT' : 'State / Province / Region'}
                  </label>
                  {supCountry === 'India' ? (
                    <select
                      value={supState}
                      onChange={e => setSupState(e.target.value)}
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {INDIAN_STATES.map(s => (
                        <option key={s} value={s} className="bg-theme-surface text-theme-primary">
                          {s}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={supState}
                      onChange={e => setSupState(e.target.value)}
                      placeholder="e.g. California, Ontario, London"
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  )}
                </div>
              </div>

              {/* GSTIN (India) OR Tax ID (Non-India) */}
              {supCountry === 'India' ? (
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
              ) : (
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                    <span>Tax ID / VAT Number</span>
                    <span className="text-[10px] text-theme-muted font-normal">National Tax Identifier</span>
                  </label>
                  <input
                    type="text"
                    value={supTaxId}
                    onChange={e => setSupTaxId(e.target.value)}
                    placeholder="e.g. EIN-12-3456789 or VAT-GB123456789"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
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
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">
                  Customer Company Name <span className="text-red-400">*</span>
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
                <label className="block text-theme-muted mb-1 font-semibold">Contact Person</label>
                <input
                  type="text"
                  value={custContact}
                  onChange={e => setCustContact(e.target.value)}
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
                    value={custPhone}
                    onChange={e => setCustPhone(e.target.value)}
                    placeholder="+91 98765 43210"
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

              {/* Country & State / Region */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Country</label>
                  <select
                    value={custCountry}
                    onChange={e => handleCustomerCountryChange(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {COUNTRIES.map(c => (
                      <option key={c} value={c} className="bg-theme-surface text-theme-primary">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    {custCountry === 'India' ? 'State / UT' : 'State / Province / Region'}
                  </label>
                  {custCountry === 'India' ? (
                    <select
                      value={custState}
                      onChange={e => setCustState(e.target.value)}
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {INDIAN_STATES.map(s => (
                        <option key={s} value={s} className="bg-theme-surface text-theme-primary">
                          {s}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={custState}
                      onChange={e => setCustState(e.target.value)}
                      placeholder="e.g. California, Ontario, London"
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  )}
                </div>
              </div>

              {/* GSTIN (India) OR Tax ID (Non-India) */}
              {custCountry === 'India' ? (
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
              ) : (
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                    <span>Tax ID / VAT Number</span>
                    <span className="text-[10px] text-theme-muted font-normal">National Tax Identifier</span>
                  </label>
                  <input
                    type="text"
                    value={custTaxId}
                    onChange={e => setCustTaxId(e.target.value)}
                    placeholder="e.g. EIN-12-3456789 or VAT-GB123456789"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              )}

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
