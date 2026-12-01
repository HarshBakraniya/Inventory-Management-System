import React, { useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { formatCurrency } from '../utils/formatCurrency';
import {
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Warehouse,
  DollarSign,
  Plus,
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  Scale,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

export const DashboardPage = ({ onNavigateToOrdersWithReorder = () => {}, setActiveTab }) => {
  const {
    products,
    warehouses,
    transactions,
    salesOrders,
    purchaseOrders,
    invoices,
    suppliers,
    companyProfile,
    companyProfileLoaded,
    addPurchaseOrder,
    addToast,
  } = useInventory();

  const currCode = companyProfile.currencyCode || 'INR';
  const currSym = companyProfile.currencySymbol || '₹';
  const canAutoReorder = companyProfile?.plan?.entitlements?.autoPurchaseOrders ?? true;

   // profile missing values
  const profileMissing = [];
  const businessName = (companyProfile?.businessName || '').trim();
  const address = (companyProfile?.address || '').trim();
  const state = (companyProfile?.state || '').trim();
  const gstin = (companyProfile?.gstin || '').trim();

  if (!businessName) {
    profileMissing.push('business name');
  }

  if (!address || address.toLowerCase() === 'select') {
    profileMissing.push('address');
  }

  if (!state || state.toLowerCase() === 'select') {
    profileMissing.push('state');
  }

  if (!gstin) {
    profileMissing.push('GSTIN (optional)');
  }

  const needsProfile = profileMissing.length > 0;
  const [showProfileReminder, setShowProfileReminder] = useState(false);

  useEffect(() => {
    // Wait until company profile has finished loading
    if (!companyProfileLoaded) {
      setShowProfileReminder(false);
      return;
    }

    const reminderDismissed = sessionStorage.getItem('profileReminderDismissed');

    if (!needsProfile || reminderDismissed) {
      setShowProfileReminder(false);
      return;
    }

    setShowProfileReminder(true);

    const timer = setTimeout(() => {
      setShowProfileReminder(false);
      sessionStorage.setItem('profileReminderDismissed', 'true');
    }, 30000);

    return () => clearTimeout(timer);

    }, [companyProfileLoaded,needsProfile,companyProfile?.businessName,companyProfile?.address,companyProfile?.state,companyProfile?.gstin] 
  );

  // Filter active products
  const activeProducts = products.filter(p => p.isActive !== false);

  const totalStockItems = activeProducts.reduce((sum, p) => sum + p.currentStock, 0);
  const lowStockProducts = activeProducts.filter(p => p.currentStock > 0 && p.currentStock <= p.minStock);
  const outOfStockProducts = activeProducts.filter(p => p.currentStock === 0);
  const healthyStockProducts = activeProducts.filter(p => p.currentStock > p.minStock);
  const totalInventoryValue = activeProducts.reduce((sum, p) => sum + p.currentStock * p.unitPrice, 0);

  // Revenue & Purchases computation
  const totalSalesRevenue = salesOrders.reduce((sum, so) => sum + (so.totalAmount || 0), 0);
  const totalPurchaseExpenses = purchaseOrders.reduce((sum, po) => sum + (po.totalAmount || 0), 0);
  const totalOrdersCount = salesOrders.length;

  // Receivables (Unpaid Sales Invoices) vs Payables (Unpaid Purchase Bills)
  const salesInvoices = invoices.filter(i => i.type === 'Sales');
  const purchaseInvoices = invoices.filter(i => i.type === 'Purchase');

  const totalReceivables = salesInvoices.reduce(
    (sum, i) => sum + (i.status !== 'Paid' ? i.totalAmount - i.amountPaid : 0),
    0
  );
  const totalPayables = purchaseInvoices.reduce(
    (sum, i) => sum + (i.status !== 'Paid' ? i.totalAmount - i.amountPaid : 0),
    0
  );
  const netWorkingBalance = totalReceivables - totalPayables;

  // Reorder Modal State
  const [reorderModalOpen, setReorderModalOpen] = useState(false);
  const [selectedLowProd, setSelectedLowProd] = useState(null);
  const [reorderQty, setReorderQty] = useState(10);
  const [selectedSupplierName, setSelectedSupplierName] = useState('');

  const handleOpenReorder = (prod) => {
    if (!canAutoReorder) {
      addToast('Automated Purchase Orders are available on Business and Enterprise plans. Please upgrade to unlock 1-click reorder automation.', 'error');
      return;
    }
    setSelectedLowProd(prod);
    const suggested = Math.max(10, prod.minStock * 2 - prod.currentStock);
    setReorderQty(suggested);
    const matchedSupplier = suppliers.find(s => s.id === prod.supplierId);
    setSelectedSupplierName(matchedSupplier ? matchedSupplier.name : suppliers[0]?.name || 'Global Tech Supplies');
    setReorderModalOpen(true);
  };

  const handleConfirmReorder = (e) => {
    e.preventDefault();
    if (!selectedLowProd) return;
    if (!canAutoReorder) {
      addToast('Automated Purchase Orders are available on Business and Enterprise plans. Please upgrade to unlock 1-click reorder automation.', 'error');
      setReorderModalOpen(false);
      return;
    }
    if (!reorderQty || Number(reorderQty) < 1) {
      addToast('Enter a valid reorder quantity (at least 1).', 'error');
      return;
    }
    addPurchaseOrder({
      supplierName: selectedSupplierName,
      items: [{ productId: selectedLowProd.id, quantity: Number(reorderQty), unitPrice: selectedLowProd.unitPrice }],
    });
    setReorderModalOpen(false);
  };

  // 1. Stock Status Distribution Data
  const stockDistributionData = [
    { name: 'Optimal Stock', value: healthyStockProducts.length, color: '#76B900' },
    { name: 'Low Stock Alert', value: lowStockProducts.length, color: '#f59e0b' },
    { name: 'Out of Stock', value: outOfStockProducts.length, color: '#ef4444' },
  ];

  // 2. Revenue vs Purchases Monthly/Time Trend Data (Synthesized from existing orders & mock history)
  const revenueTrendData = [
    { month: 'Oct', sales: totalSalesRevenue * 0.4, purchases: totalPurchaseExpenses * 0.5 },
    { month: 'Nov', sales: totalSalesRevenue * 0.65, purchases: totalPurchaseExpenses * 0.6 },
    { month: 'Dec', sales: totalSalesRevenue * 0.85, purchases: totalPurchaseExpenses * 0.75 },
    { month: 'Jan', sales: totalSalesRevenue * 0.7, purchases: totalPurchaseExpenses * 0.65 },
    { month: 'Feb', sales: totalSalesRevenue * 0.9, purchases: totalPurchaseExpenses * 0.8 },
    { month: 'Mar (Active)', sales: totalSalesRevenue, purchases: totalPurchaseExpenses },
  ];

  // 3. Top 5 Products by Valuation
  const topProductsByValuation = [...activeProducts]
    .sort((a, b) => b.currentStock * b.unitPrice - a.currentStock * a.unitPrice)
    .slice(0, 5)
    .map(p => ({
      name: p.name.length > 18 ? p.name.substring(0, 18) + '...' : p.name,
      fullName: p.name,
      value: Math.round(p.currentStock * p.unitPrice),
      stock: p.currentStock,
    }));

  // 4. Order Status Breakdown Data
  const completedSales = salesOrders.filter(o => o.status === 'Completed').length;
  const pendingSales = salesOrders.filter(o => o.status === 'Pending').length;
  const cancelledSales = salesOrders.filter(o => o.status === 'Cancelled').length;

  const orderStatusData = [
    { name: 'Completed Sales', count: completedSales, color: '#10b981' },
    { name: 'Pending Sales', count: pendingSales, color: '#f59e0b' },
    { name: 'Purchase Orders', count: purchaseOrders.length, color: '#38bdf8' },
    { name: 'Cancelled Orders', count: cancelledSales, color: '#64748b' },
  ];

  // 5. Receivables vs Payables Data
  const receivablesPayablesData = [
    { category: 'Customer Receivables', amount: totalReceivables, fill: '#10b981' },
    { category: 'Vendor Payables', amount: totalPayables, fill: '#ef4444' },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-theme-surface border border-theme p-3 rounded-xl shadow-xl text-xs font-mono">
          <div className="font-bold text-theme-primary mb-1">{label}</div>
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center gap-2" style={{ color: entry.color || entry.fill }}>
              <span>{entry.name}:</span>
              <span className="font-bold">
                {typeof entry.value === 'number'
                  ? entry.value > 1000
                    ? formatCurrency(entry.value, currCode, currSym)
                    : entry.value
                  : entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      { companyProfileLoaded && showProfileReminder && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-theme-primary">
          <strong>Complete your company profile.</strong>
          {' '}Missing: {profileMissing.join(', ')}.
          GSTIN is optional if you are not GST-registered. Update under{' '}
          <span className="font-semibold text-[#76B900]">
            <button
              onClick={() => setActiveTab('settings')}
              className="font-semibold text-[#76B900] hover:underline cursor-pointer"
                    >
              Settings
            </button>
          </span>.
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-theme-primary tracking-tight">Executive Operations Dashboard</h1>
          <p className="text-xs text-theme-muted">
            Live analytics across inventory valuation, sales revenue, purchasing expenses, and cashflow health.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-xl border border-theme bg-theme-surface">
          <span className="w-2 h-2 rounded-full bg-[#76B900] animate-pulse"></span>
          <span>Currency: {currCode} ({currSym})</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-[#76B900]/10 rounded-xl text-[#76B900]">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-theme-muted uppercase tracking-wider">Total Stock Units</div>
            <div className="min-w-0 text-2xl font-extrabold text-theme-primary [overflow-wrap:anywhere]">{totalStockItems.toLocaleString()}</div>
            <div className="text-[10px] text-theme-muted">{activeProducts.length} active SKUs tracked</div>
          </div>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-theme-muted uppercase tracking-wider">Low Stock Alerts</div>
            <div className="min-w-0 text-2xl font-extrabold text-amber-400 [overflow-wrap:anywhere]">{lowStockProducts.length + outOfStockProducts.length}</div>
            <div className="text-[10px] text-amber-300/80">{outOfStockProducts.length} completely out of stock</div>
          </div>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-theme-muted uppercase tracking-wider">Sales Revenue</div>
            <div className="min-w-0 text-2xl font-extrabold text-emerald-400 [overflow-wrap:anywhere]">
              {formatCurrency(totalSalesRevenue, currCode, currSym)}
            </div>
            <div className="text-[10px] text-theme-muted">From {totalOrdersCount} logged sales orders</div>
          </div>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-[#76B900]/10 rounded-xl text-[#76B900]">
            <Warehouse className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-theme-muted uppercase tracking-wider">Inventory Valuation</div>
            <div className="min-w-0 text-2xl font-extrabold text-theme-primary [overflow-wrap:anywhere]">
              {formatCurrency(totalInventoryValue, currCode, currSym)}
            </div>
            <div className="text-[10px] text-theme-muted">Across {warehouses.filter(w => w.isActive !== false).length} active hubs</div>
          </div>
        </div>
      </div>

      {/* Low Stock Warning Banner with One-Click Reorder */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 font-extrabold text-amber-400 text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Safety Stock Replenishment Required ({lowStockProducts.length + outOfStockProducts.length} items)</span>
            </div>
            <span className="text-xs text-amber-300/80">Click reorder to auto-generate a Purchase Order</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[...outOfStockProducts, ...lowStockProducts].slice(0, 6).map(p => {
              const suggested = Math.max(10, p.minStock * 2 - p.currentStock);
              const isOut = p.currentStock === 0;
              return (
                <div
                  key={p.id}
                  className="bg-theme-surface p-3 rounded-xl border border-amber-500/30 text-xs flex justify-between items-center"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-bold text-theme-primary truncate">{p.name}</div>
                    <div className="text-amber-400 text-[11px]">
                      Stock: <span className="font-extrabold">{p.currentStock}</span> / Min: {p.minStock}{' '}
                      {isOut && <span className="text-red-400 font-bold">(EMPTY)</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenReorder(p)}
                    className="px-3 py-1.5 bg-[#76B900] text-black font-extrabold rounded-lg hover:bg-[#8ad100] transition flex items-center gap-1 shadow-md text-[11px] shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Reorder ({suggested})
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CHARTS GRID — ROW 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Revenue vs Purchases Trend (2 cols on lg) */}
        <div className="lg:col-span-2 bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#76B900]" />
              <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">
                Sales Revenue vs Purchase Costs
              </h2>
            </div>
            <span className="text-[11px] text-theme-muted font-mono">Period Comparison</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#76B900" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#76B900" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="purchasesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={val => `${currSym}${val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="sales" name="Sales Revenue" stroke="#76B900" strokeWidth={2} fillOpacity={1} fill="url(#salesGrad)" />
                <Area type="monotone" dataKey="purchases" name="Procurement Costs" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#purchasesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Stock Health Distribution (1 col on lg) */}
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-[#76B900]" />
            <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">
              Stock Health Status
            </h2>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stockDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {stockDistributionData.map(item => (
              <div key={item.name} className="p-2 rounded-xl bg-theme-bg/60 border border-theme">
                <div className="font-extrabold text-base" style={{ color: item.color }}>
                  {item.value}
                </div>
                <div className="text-[10px] text-theme-muted truncate">{item.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS GRID — ROW 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 3: Top 5 Products by Stock Valuation */}
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#76B900]" />
            <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">
              Top Products by Valuation
            </h2>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={topProductsByValuation}
                margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              >
                <XAxis type="number" stroke="#94a3b8" fontSize={10} tickFormatter={val => `${currSym}${val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}`} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Valuation" fill="#76B900" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Order Status Distribution */}
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#76B900]" />
            <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">
              Order Pipeline Volume
            </h2>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderStatusData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Orders Count" radius={[6, 6, 0, 0]}>
                  {orderStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 5: Receivables vs Payables (Working Capital) */}
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#76B900]" />
              <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">
                Outstanding Balance Health
              </h2>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                netWorkingBalance >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}
            >
              Net: {formatCurrency(netWorkingBalance, currCode, currSym)}
            </span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={receivablesPayablesData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={val => `${currSym}${val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" name="Unsettled Amount" radius={[6, 6, 0, 0]}>
                  {receivablesPayablesData.map((entry, index) => (
                    <Cell key={`cell-rp-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <div className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
              <div className="text-[10px] text-emerald-400 font-bold uppercase">Customer Inflows Due</div>
              <div className="text-sm font-extrabold text-emerald-400 mt-1">
                {formatCurrency(totalReceivables, currCode, currSym)}
              </div>
            </div>

            <div className="p-2.5 rounded-xl border border-red-500/30 bg-red-500/5">
              <div className="text-[10px] text-red-400 font-bold uppercase">Vendor Bills Payable</div>
              <div className="text-sm font-extrabold text-red-400 mt-1">
                {formatCurrency(totalPayables, currCode, currSym)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Warehouse Summary & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Stock Movements */}
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">Recent Stock Movements</h2>
          <div className="divide-y divide-theme max-h-80 overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <p className="py-4 text-xs text-theme-muted text-center">No transactions recorded yet.</p>
            ) : (
              transactions.map(tx => {
                const product = activeProducts.find(p => p.id === tx.productId);
                return (
                  <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      {tx.type === 'Stock In' || tx.type === 'Purchase' ? (
                        <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                          <ArrowDownLeft className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-theme-primary">{product ? product.name : tx.productId}</div>
                        <div className="text-[11px] text-theme-muted">{tx.notes}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-[#76B900]">
                        {tx.type === 'Stock Out' || tx.type === 'Sale' ? '-' : '+'}{tx.quantity}
                      </div>
                      <div className="text-theme-muted text-[10px] font-mono">
                        {new Date(tx.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Warehouses Summary */}
        <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
          <h2 className="text-sm font-bold text-theme-primary uppercase tracking-wider">Warehouse Storage Capacity</h2>
          <div className="space-y-3">
            {warehouses.filter(wh => wh.isActive !== false).length === 0 ? (
              <p className="py-8 text-xs text-theme-muted text-center">No warehouses created yet. Add a warehouse to monitor capacity.</p>
            ) : (
              warehouses.filter(wh => wh.isActive !== false).map(wh => {
                const whProducts = activeProducts.filter(p => p.warehouseId === wh.id);
                const whStock = whProducts.reduce((sum, p) => sum + p.currentStock, 0);
                const rawPercentage = wh.capacity > 0 ? Math.round((whStock / wh.capacity) * 100) : 0;
                const barPercentage = Math.min(100, rawPercentage);
                const isOverstocked = rawPercentage > 100;
                const isHigh = rawPercentage > 85 && !isOverstocked;

                return (
                  <div key={wh.id} className="p-3.5 border border-theme rounded-xl space-y-2 bg-theme-bg/60">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-theme-primary">{wh.name}</span>
                      <span className="text-theme-muted text-[11px]">{wh.location}</span>
                    </div>
                    <div className="w-full bg-theme-surface rounded-full h-2 overflow-hidden border border-theme">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          isOverstocked
                            ? 'bg-rose-600'
                            : isHigh
                            ? 'bg-rose-500'
                            : rawPercentage > 60
                            ? 'bg-amber-500'
                            : 'bg-[#76B900]'
                        }`}
                        style={{ width: `${barPercentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-theme-muted">
                      <span className={isOverstocked ? 'text-rose-400 font-semibold' : ''}>
                        {whStock.toLocaleString()} / {(wh.capacity || 0).toLocaleString()} units
                      </span>
                      <span
                        className={`font-bold ${
                          isOverstocked
                            ? 'text-rose-400'
                            : isHigh
                            ? 'text-amber-400'
                            : 'text-[#76B900]'
                        }`}
                      >
                        {rawPercentage}% utilized {isOverstocked ? '(!)' : ''}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Reorder Modal */}
      {reorderModalOpen && selectedLowProd && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative h-fit my-auto">
            <h3 className="font-bold text-lg text-theme-primary flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#76B900]" /> Fast Purchase Reorder
            </h3>

            <div className="bg-theme-bg p-3 rounded-xl border border-theme text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-theme-muted">Product:</span>
                <span className="font-bold text-theme-primary">{selectedLowProd.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">SKU:</span>
                <span className="font-mono text-[#76B900]">{selectedLowProd.sku}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Current Stock / Min:</span>
                <span className="font-bold text-amber-400">
                  {selectedLowProd.currentStock} / {selectedLowProd.minStock}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Unit Cost:</span>
                <span className="font-mono text-theme-primary">
                  {formatCurrency(selectedLowProd.unitPrice, currCode, currSym)}
                </span>
              </div>
            </div>

            <form onSubmit={handleConfirmReorder} className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Select Vendor / Supplier</label>
                <select
                  value={selectedSupplierName}
                  onChange={e => setSelectedSupplierName(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.state})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Reorder Quantity (Units)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={reorderQty}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={e => {
                    const raw = e.target.value.replace(/\D/g, '');
                    setReorderQty(raw === '' ? '' : parseInt(raw, 10));
                  }}
                  onPaste={e => {
                    e.preventDefault();
                    const raw = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
                    setReorderQty(raw === '' ? '' : parseInt(raw, 10));
                  }}
                  placeholder="e.g. 10"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>

              <div className="flex justify-between text-xs font-bold border-t border-theme pt-2">
                <span>Estimated PO Total:</span>
                <span className="text-[#76B900] font-mono">
                  {formatCurrency((Number(reorderQty) || 0) * selectedLowProd.unitPrice, currCode, currSym)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReorderModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-theme text-theme-muted hover:text-theme-primary transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] transition shadow-md cursor-pointer"
                >
                  Generate PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
