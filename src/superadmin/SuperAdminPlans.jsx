import React, { useState, useEffect, useCallback } from 'react';
import { useSuperAdmin } from './SuperAdminContext';
import {
  CreditCard,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  Users,
  Warehouse,
  Package,
  RefreshCw,
  AlertCircle,
  FileSpreadsheet,
  Zap,
  ShieldCheck,
  Headphones,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export const SuperAdminPlans = () => {
  const { apiFetch, addToast } = useSuperAdmin();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create/Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [planName, setPlanName] = useState('');
  const [planTagline, setPlanTagline] = useState('');
  const [planPriceMonthly, setPlanPriceMonthly] = useState(299);
  const [yearlyDiscountPercent, setYearlyDiscountPercent] = useState(17);
  const [isPopular, setIsPopular] = useState(false);
  const [ctaLabel, setCtaLabel] = useState('Start 14-Day Free Trial');
  const [sortOrder, setSortOrder] = useState(1);
  const [maxUsers, setMaxUsers] = useState('3');
  const [maxWarehouses, setMaxWarehouses] = useState('1');
  const [maxSkus, setMaxSkus] = useState('500');
  const [entitlements, setEntitlements] = useState({
    csvExports: false,
    autoPurchaseOrders: false,
    advancedTaxEngine: false,
    erpIntegration: false,
    prioritySupport: false,
    dedicatedInfrastructure: false,
  });
  const [featuresText, setFeaturesText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Computed preview of yearly price
  const computedYearlyPrice = Math.round(
    (Number(planPriceMonthly) || 0) * 12 * (1 - (Number(yearlyDiscountPercent) || 0) / 100)
  );

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/super-admin/plans');
      if (res.ok) {
        setPlans(await res.json());
      } else {
        addToast('Could not load subscription plans', 'error');
      }
    } catch (err) {
      addToast('Network error loading plans', 'error');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, addToast]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setPlanName('');
    setPlanTagline('');
    setPlanPriceMonthly(999);
    setYearlyDiscountPercent(17);
    setIsPopular(false);
    setCtaLabel('Get Started Now');
    setSortOrder((plans.length || 0) + 1);
    setMaxUsers('5');
    setMaxWarehouses('2');
    setMaxSkus('2500');
    setEntitlements({
      csvExports: true,
      autoPurchaseOrders: false,
      advancedTaxEngine: false,
      erpIntegration: false,
      prioritySupport: false,
      dedicatedInfrastructure: false,
    });
    setFeaturesText('Standard GST Invoicing\nSpreadsheet CSV Data Exports\nMulti-Warehouse Inventory Transfer');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (plan) => {
    setEditingPlan(plan);
    setPlanName(plan.name || '');
    setPlanTagline(plan.tagline || '');
    setPlanPriceMonthly(plan.priceMonthly ?? plan.price ?? 299);
    setYearlyDiscountPercent(plan.yearlyDiscountPercent ?? 17);
    setIsPopular(Boolean(plan.isPopular));
    setCtaLabel(plan.ctaLabel || 'Get Started Now');
    setSortOrder(plan.sortOrder || 1);
    setMaxUsers(
      plan.limits?.maxUsers !== undefined && plan.limits?.maxUsers !== null
        ? String(plan.limits.maxUsers)
        : plan.maxUsers ? String(plan.maxUsers) : ''
    );
    setMaxWarehouses(
      plan.limits?.maxWarehouses !== undefined && plan.limits?.maxWarehouses !== null
        ? String(plan.limits.maxWarehouses)
        : plan.maxWarehouses ? String(plan.maxWarehouses) : ''
    );
    setMaxSkus(
      plan.limits?.maxSkus !== undefined && plan.limits?.maxSkus !== null
        ? String(plan.limits.maxSkus)
        : plan.maxProducts ? String(plan.maxProducts) : ''
    );
    setEntitlements({
      csvExports: Boolean(plan.entitlements?.csvExports),
      autoPurchaseOrders: Boolean(plan.entitlements?.autoPurchaseOrders),
      advancedTaxEngine: Boolean(plan.entitlements?.advancedTaxEngine),
      erpIntegration: Boolean(plan.entitlements?.erpIntegration),
      prioritySupport: Boolean(plan.entitlements?.prioritySupport),
      dedicatedInfrastructure: Boolean(plan.entitlements?.dedicatedInfrastructure),
    });
    setFeaturesText((plan.features || []).join('\n'));
    setIsModalOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!planName.trim()) {
      addToast('Plan name is required', 'error');
      return;
    }

    const monthlyNum = Number(planPriceMonthly);
    if (isNaN(monthlyNum) || monthlyNum <= 0) {
      addToast('Monthly price must be greater than zero.', 'error');
      return;
    }

    const discountNum = Number(yearlyDiscountPercent);
    if (isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      addToast('Yearly discount must be between 0% and 100%.', 'error');
      return;
    }

    setIsSubmitting(true);
    const features = featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      name: planName.trim(),
      tagline: planTagline.trim(),
      priceMonthly: Number(planPriceMonthly),
      yearlyDiscountPercent: Number(yearlyDiscountPercent) || 17,
      isPopular: Boolean(isPopular),
      ctaLabel: ctaLabel.trim(),
      sortOrder: Number(sortOrder) || 1,
      limits: {
        maxSkus: maxSkus === '' || Number(maxSkus) < 0 ? null : Number(maxSkus),
        maxWarehouses: maxWarehouses === '' || Number(maxWarehouses) < 0 ? null : Number(maxWarehouses),
        maxUsers: maxUsers === '' || Number(maxUsers) < 0 ? null : Number(maxUsers),
      },
      entitlements: {
        csvExports: Boolean(entitlements.csvExports),
        autoPurchaseOrders: Boolean(entitlements.autoPurchaseOrders),
        advancedTaxEngine: Boolean(entitlements.advancedTaxEngine),
        erpIntegration: Boolean(entitlements.erpIntegration),
        prioritySupport: Boolean(entitlements.prioritySupport),
        dedicatedInfrastructure: Boolean(entitlements.dedicatedInfrastructure),
      },
      features,
    };

    try {
      if (editingPlan) {
        // Update
        const res = await apiFetch(`/api/super-admin/plans/${editingPlan.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        const updated = await res.json();
        if (res.ok) {
          addToast(`Plan "${updated.name}" updated successfully. Live pricing and limits propagated to tenants.`, 'success');
          setPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? updated : p)));
          setIsModalOpen(false);
        } else {
          addToast(updated.error || 'Failed to update plan', 'error');
        }
      } else {
        // Create
        const res = await apiFetch('/api/super-admin/plans', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const created = await res.json();
        if (res.ok) {
          addToast(`New plan "${created.name}" created`, 'success');
          setPlans((prev) => [...prev, created]);
          setIsModalOpen(false);
        } else {
          addToast(created.error || 'Failed to create plan', 'error');
        }
      }
    } catch (err) {
      addToast('Network error saving plan', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePlan = async (plan) => {
    if (['plan-starter', 'plan-business', 'plan-growth', 'plan-enterprise'].includes(plan.id)) {
      addToast('Core system default plans cannot be deleted.', 'error');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete plan "${plan.name}"?`)) {
      return;
    }

    try {
      const res = await apiFetch(`/api/super-admin/plans/${plan.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        addToast(`Plan "${plan.name}" deleted`, 'info');
        setPlans((prev) => prev.filter((p) => p.id !== plan.id));
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to delete plan', 'error');
      }
    } catch (err) {
      addToast('Network error deleting plan', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Subscription Plans & Pricing CRUD</h1>
          <p className="text-xs text-slate-400">
            Define canonical tiers (Starter, Business, Enterprise), monthly rates in INR (₹), annual discount formulas, SKU/hub quotas, and feature entitlements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchPlans}
            className="p-2 rounded-xl bg-[#131B2E] border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-400' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-purple-900/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Plan</span>
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCore = ['plan-starter', 'plan-business', 'plan-growth', 'plan-enterprise'].includes(plan.id);
          const monthly = plan.priceMonthly ?? plan.price ?? 0;
          const yearly =
            plan.priceYearly ??
            Math.round(monthly * 12 * (1 - (plan.yearlyDiscountPercent || 17) / 100));
          const skusLimit =
            plan.limits?.maxSkus !== undefined && plan.limits?.maxSkus !== null
              ? plan.limits.maxSkus.toLocaleString()
              : plan.maxProducts
              ? plan.maxProducts.toLocaleString()
              : 'Unlimited';
          const warehousesLimit =
            plan.limits?.maxWarehouses !== undefined && plan.limits?.maxWarehouses !== null
              ? plan.limits.maxWarehouses
              : plan.maxWarehouses || 'Unlimited';
          const usersLimit =
            plan.limits?.maxUsers !== undefined && plan.limits?.maxUsers !== null
              ? plan.limits.maxUsers
              : plan.maxUsers || 'Unlimited';

          return (
            <div
              key={plan.id}
              className={`bg-[#131B2E] border rounded-3xl p-6 flex flex-col justify-between shadow-xl space-y-6 relative group transition ${
                plan.isPopular ? 'border-purple-500 shadow-purple-500/10' : 'border-slate-800 hover:border-purple-500/40'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full shadow-md flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Most Popular
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 font-mono">
                      {plan.id}
                    </span>
                    <h3 className="text-xl font-black text-white">{plan.name}</h3>
                    {plan.tagline && <p className="text-xs text-slate-400 mt-0.5">{plan.tagline}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(plan)}
                      title="Edit Plan & Pricing"
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-purple-600/30 text-slate-300 hover:text-purple-300 transition cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {!isCore && (
                      <button
                        onClick={() => handleDeletePlan(plan)}
                        title="Delete Plan"
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Price Display */}
                <div className="p-3.5 rounded-2xl bg-[#0B0F19] border border-slate-800">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">₹{monthly.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-slate-400">/ month</span>
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-1 font-medium flex items-center justify-between">
                    <span>₹{yearly.toLocaleString('en-IN')} / yr billed annually</span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded-md border border-emerald-500/20">
                      Save {plan.yearlyDiscountPercent || 17}%
                    </span>
                  </div>
                </div>

                {/* Quotas */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-[#0B0F19]/60 border border-slate-800/80">
                    <div className="text-[10px] text-slate-400">Users</div>
                    <div className="text-xs font-bold text-slate-100">{usersLimit}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-[#0B0F19]/60 border border-slate-800/80">
                    <div className="text-[10px] text-slate-400">Warehouses</div>
                    <div className="text-xs font-bold text-slate-100">{warehousesLimit}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-[#0B0F19]/60 border border-slate-800/80">
                    <div className="text-[10px] text-slate-400">SKUs</div>
                    <div className="text-xs font-bold text-slate-100">{skusLimit}</div>
                  </div>
                </div>

                {/* Entitlements Check List */}
                <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Feature Entitlements:</div>
                  <div className="grid grid-cols-2 gap-1 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      {plan.entitlements?.csvExports ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className={plan.entitlements?.csvExports ? 'text-slate-200' : 'text-slate-500'}>CSV Export</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-300">
                      {plan.entitlements?.autoPurchaseOrders ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className={plan.entitlements?.autoPurchaseOrders ? 'text-slate-200' : 'text-slate-500'}>Auto Reorder</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-300">
                      {plan.entitlements?.advancedTaxEngine ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className={plan.entitlements?.advancedTaxEngine ? 'text-slate-200' : 'text-slate-500'}>Tax Engine</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-300">
                      {plan.entitlements?.prioritySupport ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className={plan.entitlements?.prioritySupport ? 'text-slate-200' : 'text-slate-500'}>Priority SLA</span>
                    </div>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Features Displayed:</div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {(plan.features || []).map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center justify-between">
                <span>Status: {plan.isActive ? 'Active' : 'Disabled'}</span>
                {isCore && <span className="font-mono text-purple-400">System Protected</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131B2E] border border-slate-800 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-white text-sm">
                  {editingPlan ? `Edit Plan: ${editingPlan.name}` : 'Create New Subscription Plan'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Plan Name</label>
                  <input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="e.g. Starter, Business, Enterprise"
                    required
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tagline</label>
                  <input
                    type="text"
                    value={planTagline}
                    onChange={(e) => setPlanTagline(e.target.value)}
                    placeholder="e.g. Multi-warehouse inventory & automation"
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Monthly Rate + Annual Discount + Calculated Preview */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-[#0B0F19]/80 border border-slate-800 rounded-2xl">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Monthly Price (₹ INR)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={planPriceMonthly}
                    onChange={(e) => setPlanPriceMonthly(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#131B2E] border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Yearly Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={yearlyDiscountPercent}
                    onChange={(e) => setYearlyDiscountPercent(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#131B2E] border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Calculated Yearly (₹ INR)</label>
                  <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-emerald-400 font-mono font-bold">
                    ₹{computedYearlyPrice.toLocaleString('en-IN')} / yr
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Automated formula</span>
                </div>
              </div>

              {/* Badges & Meta */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="e.g. Start 14-Day Free Trial"
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sort Order</label>
                  <input
                    type="number"
                    min="1"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(parseInt(e.target.value) || 1)}
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="isPopular"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="isPopular" className="text-slate-300 font-semibold cursor-pointer select-none">
                    Most Popular Tier
                  </label>
                </div>
              </div>

              {/* Limits */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Usage Limits (Leave blank or enter -1 for Unlimited)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Max SKUs</label>
                    <input
                      type="text"
                      placeholder="e.g. 500 or blank"
                      value={maxSkus}
                      onChange={(e) => setMaxSkus(e.target.value)}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Max Warehouses</label>
                    <input
                      type="text"
                      placeholder="e.g. 1 or blank"
                      value={maxWarehouses}
                      onChange={(e) => setMaxWarehouses(e.target.value)}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Max Users</label>
                    <input
                      type="text"
                      placeholder="e.g. 3 or blank"
                      value={maxUsers}
                      onChange={(e) => setMaxUsers(e.target.value)}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Feature Entitlements Checkboxes */}
              <div className="space-y-2 p-3 bg-[#0B0F19]/60 border border-slate-800 rounded-2xl">
                <label className="block text-slate-300 font-semibold text-xs">Feature Entitlements Gate</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entitlements.csvExports}
                      onChange={(e) => setEntitlements({ ...entitlements, csvExports: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0"
                    />
                    <span>CSV Spreadsheet Exports</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entitlements.autoPurchaseOrders}
                      onChange={(e) => setEntitlements({ ...entitlements, autoPurchaseOrders: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0"
                    />
                    <span>Automated Purchase Orders</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entitlements.advancedTaxEngine}
                      onChange={(e) => setEntitlements({ ...entitlements, advancedTaxEngine: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0"
                    />
                    <span>Advanced Tax Engine</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entitlements.erpIntegration}
                      onChange={(e) => setEntitlements({ ...entitlements, erpIntegration: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0"
                    />
                    <span>ERP & SAP Integration</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entitlements.prioritySupport}
                      onChange={(e) => setEntitlements({ ...entitlements, prioritySupport: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0"
                    />
                    <span>Priority 24/7 SLA Support</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entitlements.dedicatedInfrastructure}
                      onChange={(e) => setEntitlements({ ...entitlements, dedicatedInfrastructure: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 bg-[#0B0F19] border-slate-700 focus:ring-0"
                    />
                    <span>Dedicated Cloud Cluster</span>
                  </label>
                </div>
              </div>

              {/* Marketing Bullet Points */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Public Features Copy (One bullet point per line)
                </label>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder="Up to 500 Active SKUs&#10;1 Warehouse Node&#10;Basic GST Invoices&#10;Up to 3 User Accounts"
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-500 resize-none font-sans"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-700 text-slate-300 hover:text-white rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold cursor-pointer transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingPlan ? 'Update Plan' : 'Create Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
