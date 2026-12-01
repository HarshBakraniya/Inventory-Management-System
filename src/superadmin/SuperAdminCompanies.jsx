import React, { useState, useEffect, useCallback } from 'react';
import { useSuperAdmin } from './SuperAdminContext';
import {
  Building2,
  Search,
  AlertTriangle,
  CheckCircle,
  Eye,
  Sliders,
  Trash2,
  X,
  CreditCard,
  Users,
  Package,
  Warehouse,
  ShoppingBag,
  Clock,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

export const SuperAdminCompanies = () => {
  const { apiFetch, addToast } = useSuperAdmin();
  const [companies, setCompanies] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Drill-in Modal state
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [drillData, setDrillData] = useState(null);
  const [drillLoading, setDrillLoading] = useState(false);

  // Plan Edit Modal state
  const [editingPlanCompany, setEditingPlanCompany] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedSubStatus, setSelectedSubStatus] = useState('active');
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);

  const [companyActionModal, setCompanyActionModal] = useState(
  {
    open: false,
    type: null,
    company: null,
  });

  const fetchCompaniesAndPlans = useCallback(async () => {
    setLoading(true);
    try {
      const [compRes, planRes] = await Promise.all([
        apiFetch('/api/admin/companies'),
        apiFetch('/api/admin/plans'),
      ]);
      if (compRes.ok) {
        const data = await compRes.json();
        setCompanies(Array.isArray(data) ? data : (Array.isArray(data?.companies) ? data.companies : []));
      }
      if (planRes.ok) {
        const data = await planRes.json();
        setPlans(Array.isArray(data) ? data : (Array.isArray(data?.plans) ? data.plans : []));
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchCompaniesAndPlans();
  }, [fetchCompaniesAndPlans]);

  // Toggle company suspension
  const handleToggleStatus = async (comp) => {
    if (!comp) return;
    const newStatus = comp.status === 'suspended' ? 'active' : 'suspended';
    const actionLabel = newStatus === 'suspended' ? 'suspend' : 'reactivate';
    const compName = comp.businessName || comp.name || comp.id || 'Organization';

    try {
      const res = await apiFetch(`/api/admin/companies/${comp.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(`Organization ${compName} ${newStatus === 'suspended' ? 'suspended' : 'reactivated'} successfully`, 'success');
        setCompanies(prev => prev.map(c => c.id === comp.id ? { ...c, status: newStatus } : c));
      } else {
        addToast(data.error || 'Failed to update company status', 'error');
      }
    } catch (err) {
      addToast('Network error updating status', 'error');
    }
  };

  const openCompanyActionModal = (type, comp) => {
    setCompanyActionModal({
      open: true,
      type,
      company: comp,
    });
  };

  const closeCompanyActionModal = () => {
    setCompanyActionModal({
      open: false,
      type: null,
      company: null,
    });
  };

  // Open drill-in modal
  const handleOpenDrillIn = async (compId) => {
    setSelectedCompanyId(compId);
    setDrillLoading(true);
    try {
      const res = await apiFetch(`/api/admin/companies/${compId}`);
      if (res.ok) {
        setDrillData(await res.json());
      } else {
        addToast('Could not load company drill-down data', 'error');
        setSelectedCompanyId(null);
      }
    } catch (err) {
      addToast('Network error loading company details', 'error');
      setSelectedCompanyId(null);
    } finally {
      setDrillLoading(false);
    }
  };

  // Open plan edit modal
  const handleOpenPlanModal = (comp) => {
    if (!comp) return;
    setEditingPlanCompany(comp);
    setSelectedPlanId(comp.planId || 'plan-business');
    setSelectedSubStatus(comp.subscriptionStatus || 'active');
  };

  // Save plan change
  const handleSavePlanChange = async (e) => {
    e.preventDefault();
    if (!editingPlanCompany) return;
    setIsUpdatingPlan(true);
    const compName = editingPlanCompany.businessName || editingPlanCompany.name || editingPlanCompany.id || 'Organization';

    try {
      const res = await apiFetch(`/api/admin/companies/${editingPlanCompany.id}/plan`, {
        method: 'PATCH',
        body: JSON.stringify({
          planId: selectedPlanId,
          subscriptionStatus: selectedSubStatus,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const targetPlan = plans.find(p => p.id === selectedPlanId);
        addToast(`Updated subscription for ${compName}`, 'success');
        setCompanies(prev => prev.map(c => c.id === editingPlanCompany.id ? {
          ...c,
          planId: selectedPlanId,
          planName: targetPlan?.name || c.planName,
          planPrice: targetPlan?.price !== undefined ? targetPlan.price : c.planPrice,
          subscriptionStatus: selectedSubStatus,
        } : c));
        setEditingPlanCompany(null);
      } else {
        addToast(data.error || 'Failed to update plan', 'error');
      }
    } catch (err) {
      addToast('Network error updating plan', 'error');
    } finally {
      setIsUpdatingPlan(false);
    }
  };

  // Delete company
  const handleDeleteCompany = async (comp) => {
    if (!comp || comp.id === 'company-demo') {
      addToast('Cannot delete the primary demo company', 'error');
      return;
    }
    const compName = comp.businessName || comp.name || comp.id || 'Organization';

    if (!window.confirm(`PERMANENT ACTION: Are you sure you want to permanently delete organization "${compName}" and all associated products, warehouses, and users?`)) {
      return;
    }

    try {
      const res = await apiFetch(`/api/admin/companies/${comp.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        addToast(`Company ${compName} deleted`, 'info');
        setCompanies(prev => prev.filter(c => c.id !== comp.id));
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to delete company', 'error');
      }
    } catch (err) {
      addToast('Network error deleting company', 'error');
    }
  };

  const filteredCompanies = (Array.isArray(companies) ? companies : []).filter(c => {
    if (!c) return false;
    const bName = (c.businessName || c.name || c.id || '').toLowerCase();
    const cId = (c.id || '').toLowerCase();
    const email = (c.primaryContactEmail || '').toLowerCase();
    const gstin = (c.gstin || '').toLowerCase();
    const sTerm = (searchTerm || '').toLowerCase();

    const matchesSearch =
      bName.includes(sTerm) ||
      cId.includes(sTerm) ||
      email.includes(sTerm) ||
      gstin.includes(sTerm);

    if (statusFilter === 'active') return matchesSearch && c.status === 'active';
    if (statusFilter === 'suspended') return matchesSearch && c.status === 'suspended';
    return matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Organization Tenants ({companies.length})</h1>
          <p className="text-xs text-slate-400">
            Audit canonical tenant records, enforce administrative account suspension, and reassign pricing plans.
          </p>
        </div>
        <button
          onClick={fetchCompaniesAndPlans}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#131B2E] border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white hover:border-purple-500/50 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0B0F19] border border-slate-700/80 rounded-xl pl-10 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {['all', 'active', 'suspended'].map(filter => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition cursor-pointer ${
                statusFilter === filter
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                  : 'bg-[#0B0F19] border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Companies Table */}
      <div className="bg-[#131B2E] border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0B0F19]/80 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Organization & ID</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Plan & Monthly Fee</th>
                <th className="py-3 px-4">Workspace Partition</th>
                <th className="py-3 px-4">Registered</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs">
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No companies matched your search filter.
                  </td>
                </tr>
              ) : (
                filteredCompanies.map(comp => {
                  const isSuspended = comp.status === 'suspended';
                  return (
                    <tr key={comp.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{comp.businessName || comp.name || comp.id || 'Organization'}</span>
                          {comp.id === 'company-demo' && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              DEMO ROOT
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">{comp.id}</div>
                        {comp.gstin && (
                          <div className="text-[10px] text-emerald-400 font-mono font-semibold">GSTIN: {comp.gstin}</div>
                        )}
                        {comp.address && (
                          <div className="text-[10px] text-slate-400 truncate max-w-xs" title={comp.address}>
                            {comp.address}
                          </div>
                        )}
                        {comp.primaryContactEmail && (
                          <div className="text-[10px] text-slate-500 truncate max-w-xs">{comp.primaryContactEmail}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isSuspended
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isSuspended ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                          {isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-bold text-purple-300 flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-purple-400" />
                          <span>{comp.planName || 'Growth'}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-300 mt-0.5">
                          ₹{Number(comp.planPrice || 0).toLocaleString('en-IN')}/mo
                        </div>
                        {comp.subscriptionStatus === 'pending_custom_quote' ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Awaiting Custom Quote
                          </span>
                        ) : (
                          <div className="text-[10px] text-slate-500 capitalize">{comp.subscriptionStatus || 'active'}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3 text-[11px] text-slate-300">
                          <span title="Users" className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-sky-400" /> {comp.stats?.users || 0}
                          </span>
                          <span title="Warehouses" className="flex items-center gap-1">
                            <Warehouse className="w-3.5 h-3.5 text-amber-400" /> {comp.stats?.warehouses || 0}
                          </span>
                          <span title="Catalog Products" className="flex items-center gap-1">
                            <Package className="w-3.5 h-3.5 text-[#76B900]" /> {comp.stats?.products || 0}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-400 text-[11px]">
                        {new Date(comp.registeredAt || Date.now()).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-right space-x-1">
                        <button
                          onClick={() => handleOpenDrillIn(comp.id)}
                          title="Drill-in to company data"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleOpenPlanModal(comp)}
                          title="Change Plan & Pricing"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-purple-600/30 text-purple-300 hover:text-purple-200 transition cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => openCompanyActionModal('status', comp)}
                          title={isSuspended ? 'Reactivate company access' : 'Suspend company access'}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            isSuspended
                              ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                          }`}
                        >
                          {isSuspended ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        </button>

                        {comp.id !== 'company-demo' && (
                          <button
                            onClick={() => openCompanyActionModal('delete', comp)}
                            title="Permanently delete company"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* MODAL 1: DRILL-IN DETAILS MODAL */}
      {selectedCompanyId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131B2E] border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    {drillData?.company?.businessName || 'Company Drill-In'}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Partition ID: {selectedCompanyId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedCompanyId(null);
                  setDrillData(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-200">
              {drillLoading ? (
                <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-purple-400" />
                  <span>Loading organization tenant records...</span>
                </div>
              ) : drillData ? (
                <>
                  {/* Status Banner */}
                  <div className={`p-4 rounded-xl border flex items-center justify-between ${
                    drillData.company?.status === 'suspended'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  }`}>
                    <div>
                      <div className="font-bold">Organization Status: {drillData.company?.status === 'suspended' ? 'Suspended' : 'Active'}</div>
                      <div className="text-[11px] opacity-80">
                        {drillData.company?.status === 'suspended'
                          ? 'All incoming requests with this companyId are rejected with HTTP 403 Forbidden.'
                          : 'Staff users can freely log in and access warehouses, inventory, and invoicing.'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">Plan Assigned</div>
                      <div className="font-bold text-white">{drillData.plan?.name} (₹{drillData.plan?.price}/mo)</div>
                    </div>
                  </div>

                  {/* Legal & Trade Profile */}
                  <div className="border border-slate-800 rounded-xl p-4 bg-[#0B0F19] space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-purple-400" /> Organization Legal & Trade Credentials
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Registered Legal Name</span>
                        <span className="font-semibold text-white">{drillData.profile?.businessName || drillData.company?.businessName || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">GSTIN / Tax ID</span>
                        <span className="font-mono text-emerald-400">{drillData.profile?.gstin || drillData.profile?.taxRegistrationNumber || 'Unregistered'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Contact Phone</span>
                        <span className="font-mono text-slate-200">{drillData.profile?.phone || drillData.company?.primaryContactPhone || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Work Email</span>
                        <span className="font-mono text-slate-200">{drillData.profile?.email || drillData.company?.primaryContactEmail || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Operating State</span>
                        <span className="text-slate-200">{drillData.profile?.state || drillData.profile?.state === "select" ? "Unregistered" : 'Unregistered'}</span>
                      </div>
                      <div className="sm:col-span-2 md:col-span-3">
                        <span className="text-slate-400 block text-[10px]">Registered Address</span>
                        <span className="text-slate-300">{drillData.profile?.address || 'No registered address on file.'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Staff Users */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                      <Users className="w-4 h-4 text-sky-400" /> Tenant Staff Accounts ({drillData.users?.length || 0})
                    </h4>
                    <div className="border border-slate-800 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-[#0B0F19] text-slate-400">
                          <tr>
                            <th className="py-2 px-3">Name</th>
                            <th className="py-2 px-3">Email</th>
                            <th className="py-2 px-3">Department</th>
                            <th className="py-2 px-3">Status</th>
                            <th className="py-2 px-3">Last Active</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {drillData.users?.map(u => (
                            <tr key={u.id}>
                              <td className="py-2 px-3 font-semibold text-white">{u.name}</td>
                              <td className="py-2 px-3 text-slate-400">{u.email}</td>
                              <td className="py-2 px-3 text-slate-400">{u.department || 'N/A'}</td>
                              <td className="py-2 px-3 text-emerald-400">{u.status || 'Active'}</td>
                              <td className="py-2 px-3 text-slate-400 font-mono">
                                {u.lastActive ? new Date(u.lastActive).toLocaleString() : 'N/A'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Warehouses & Products Overview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-slate-800 rounded-xl p-4 space-y-2 bg-[#0B0F19]">
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Warehouse className="w-4 h-4 text-amber-400" /> Warehouses ({drillData.warehouses?.length || 0})
                      </h4>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {drillData.warehouses?.map(w => (
                          <div key={w.id} className="flex items-center justify-between text-[11px] p-1.5 bg-[#131B2E] rounded-lg">
                            <span className="font-medium text-slate-200">{w.name}</span>
                            <span className="text-slate-400 font-mono">{w.location}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border border-slate-800 rounded-xl p-4 space-y-2 bg-[#0B0F19]">
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-purple-400" /> Recent Logins ({drillData.recentActivity?.length || 0})
                      </h4>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {drillData.recentActivity?.map(a => (
                          <div key={a.id} className="flex items-center justify-between text-[11px] p-1.5 bg-[#131B2E] rounded-lg">
                            <div>
                              <span className="font-medium text-white">{a.userName}</span>
                              <span className="text-slate-500 ml-2">({a.event})</span>
                            </div>
                            <span className="text-slate-400 font-mono text-[10px]">
                              {new Date(a.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <div className="p-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => {
                  setSelectedCompanyId(null);
                  setDrillData(null);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close Drill-In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CHANGE PLAN & PRICING MODAL */}
      {editingPlanCompany && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131B2E] border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-white text-sm">Assign Plan & Subscription</h3>
              </div>
              <button
                onClick={() => setEditingPlanCompany(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-300">
              Modifying plan tier for <span className="font-bold text-white">{editingPlanCompany.businessName || editingPlanCompany.name || editingPlanCompany.id || 'Organization'}</span>. Changes take effect immediately in the tenant's Settings/Billing portal.
            </div>

            <form onSubmit={handleSavePlanChange} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Subscription Tier</label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-500"
                >
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{p.price}/mo ({p.billingInterval || 'monthly'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Subscription Billing Status</label>
                <select
                  value={selectedSubStatus}
                  onChange={(e) => setSelectedSubStatus(e.target.value)}
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="active">Active (Paid / Current)</option>
                  <option value="pending_custom_quote">Pending Custom Quote</option>
                  <option value="trialing">Trialing (Evaluation Period)</option>
                  <option value="past_due">Past Due (Invoice Overdue)</option>
                  <option value="cancelled">Cancelled (Terminated)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingPlanCompany(null)}
                  className="px-4 py-2 border border-slate-700 text-slate-300 hover:text-white rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPlan}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold cursor-pointer transition disabled:opacity-50"
                >
                  {isUpdatingPlan ? 'Saving...' : 'Apply Plan Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {companyActionModal.open && companyActionModal.company && (() => {
        const comp = companyActionModal.company;
        const isDelete = companyActionModal.type === 'delete';
        const isSuspended = comp.status === 'suspended';

        const compName =
          comp.businessName || comp.name || comp.id || 'Organization';

        const actionText = isDelete
          ? 'Permanently Delete'
          : isSuspended
            ? 'Reactivate'
            : 'Suspend';

        const description = isDelete
          ? `This will permanently delete "${compName}" and all associated products, warehouses, and users. This action cannot be undone.`
          : isSuspended
            ? `Are you sure you want to reactivate "${compName}"? Users will regain access to the organization.`
            : `Are you sure you want to suspend "${compName}"? Already logged-in users will be blocked on their next request.`;

        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">

            <div className="w-full max-w-md bg-[#111827] border border-slate-700/80 rounded-xl shadow-2xl">

              {/* Header */}
              <div className="flex items-start gap-3 px-5 py-4 border-b border-slate-700/70">

                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isDelete
                      ? 'bg-rose-500/10 text-rose-400'
                      : isSuspended
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {isDelete ? (
                    <Trash2 className="w-4 h-4" />
                  ) : isSuspended ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {actionText} Organization
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {description}
                  </p>
                </div>

              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 px-5 py-4 bg-[#0f172a]/50">

                <button
                  type="button"
                  onClick={closeCompanyActionModal}
                  className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800/60 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeCompanyActionModal();

                    if (isDelete) {
                      handleDeleteCompany(comp);
                    } else {
                      handleToggleStatus(comp);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isDelete
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : isSuspended
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  {actionText}
                </button>

              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
};
