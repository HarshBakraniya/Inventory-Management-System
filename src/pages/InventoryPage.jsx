import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { formatCurrency } from '../utils/formatCurrency';
import {
  Plus,
  SlidersHorizontal,
  ArrowLeftRight,
  Search,
  AlertTriangle,
  Eye,
  EyeOff,
  Download,
} from 'lucide-react';

const UNIT_OPTIONS = ['pcs', 'kg', 'g', 'litre', 'ml', 'pack', 'box', 'metre', 'set', 'pair'];

export const InventoryPage = () => {
  const {
    products,
    warehouses,
    adjustStock,
    transferStock,
    addProduct,
    updateProduct,
    deleteProduct,
    companyProfile,
    addToast,
  } = useInventory();

  const currCode = companyProfile.currencyCode || 'INR';
  const currSym = companyProfile.currencySymbol || '₹';

  // Filters & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedWarehouse, setSelectedWarehouse] = useState('All');
  const [showInactive, setShowInactive] = useState(false);

  // Adjust Stock Modal State
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [adjustProductId, setAdjustProductId] = useState('');
  const [adjustType, setAdjustType] = useState('Stock In');
  const [adjustDelta, setAdjustDelta] = useState('');
  const [adjustNotes, setAdjustNotes] = useState('');

  // Transfer Stock Modal State
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferProductId, setTransferProductId] = useState('');
  const [transferFromWh, setTransferFromWh] = useState('');
  const [transferToWh, setTransferToWh] = useState('');
  const [transferQty, setTransferQty] = useState('1');
  const [transferNotes, setTransferNotes] = useState('');

  // Add/Edit Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodSku, setProdSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [prodUnit, setProdUnit] = useState('pcs');
  const [prodWhId, setProdWhId] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodMinStock, setProdMinStock] = useState('');
  const [prodUnitPrice, setProdUnitPrice] = useState('');
  const [prodHsn, setProdHsn] = useState('');
  const [prodGstRate, setProdGstRate] = useState(18);

  // Derive categories list for filter dropdown and smart selector
  const existingCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
  const categories = ['All', ...existingCategories];

  // Filter products based on search & filters
  const filteredProducts = products.filter(p => {
    if (!showInactive && p.isActive === false) return false;
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.hsnCode && p.hsnCode.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesWarehouse = selectedWarehouse === 'All' || p.warehouseId === selectedWarehouse;
    return matchesSearch && matchesCategory && matchesWarehouse;
  });

  // Open Adjust Modal
  const handleOpenAdjust = (product) => {
    const target = product || products[0];
    if (!target) return;
    setAdjustProductId(target.id);
    setAdjustType('Stock In');
    setAdjustDelta('');
    setAdjustNotes('');
    setIsAdjustOpen(true);
  };

  const handleSubmitAdjust = (e) => {
    e.preventDefault();
    if (adjustDelta === '' || isNaN(Number(adjustDelta))) {
      addToast('Please enter a valid adjustment quantity.', 'error');
      return;
    }
    if (!adjustNotes.trim()) {
      addToast('Mandatory justification note required for audited stock adjustments.', 'error');
      return;
    }
    adjustStock(adjustProductId, Number(adjustDelta), adjustType, adjustNotes);
    setIsAdjustOpen(false);
  };

  // Open Transfer Modal
  const handleOpenTransfer = (product) => {
    const target = product || products[0];
    if (!target) return;
    const activeWhs = warehouses.filter(w => w.isActive !== false);
    setTransferProductId(target.id);
    setTransferFromWh(target.warehouseId || activeWhs[0]?.id || 'wh-1');
    setTransferToWh(activeWhs.find(w => w.id !== target.warehouseId)?.id || activeWhs[1]?.id || activeWhs[0]?.id || 'wh-2');
    setTransferQty('1');
    setTransferNotes('');
    setIsTransferOpen(true);
  };

  const handleSubmitTransfer = (e) => {
    e.preventDefault();
    if (transferFromWh === transferToWh) {
      addToast('Source and destination warehouses must be different.', 'error');
      return;
    }
    if (!transferNotes.trim()) {
      addToast('Mandatory transfer note required.', 'error');
      return;
    }
    const transferQuantity = Number(transferQty) || 0;
    if (transferQty === '' || transferQuantity <= 0) {
      addToast('Transfer quantity must be greater than zero.', 'error');
      return;
    }

    const sourceProduct = products.find(p => p.id === transferProductId);
    const sourceStock = sourceProduct ? (Number(sourceProduct.currentStock) || 0) : 0;
    if (!sourceProduct || sourceStock < transferQuantity) {
      addToast(`Insufficient stock in source warehouse to transfer ${transferQuantity.toLocaleString()} units.`, 'error');
      return;
    }

    const destWh = warehouses.find(w => w.id === transferToWh);
    const destWhCap = destWh ? (Number(destWh.capacity) || 0) : 0;
    if (destWh && destWhCap > 0) {
      const destWhCurrentStock = products
        .filter(p => p.warehouseId === transferToWh)
        .reduce((sum, p) => sum + (Number(p.currentStock) || 0), 0);
      const prospectiveDestTotal = destWhCurrentStock + transferQuantity;

      if (prospectiveDestTotal > destWhCap) {
        const remainingDestCapacity = Math.max(0, destWhCap - destWhCurrentStock);
        addToast(
          `Cannot transfer: this would put destination warehouse "${destWh.name || 'Warehouse'}" at ${prospectiveDestTotal.toLocaleString()} units, exceeding its ${destWhCap.toLocaleString()}-unit capacity. Only ${remainingDestCapacity.toLocaleString()} units of capacity remain.`,
          'error'
        );
        return;
      }
    }

    transferStock(transferProductId, transferFromWh, transferToWh, transferQuantity, transferNotes);
    setIsTransferOpen(false);
  };

  // Open Product Modal (Add/Edit)
  const handleOpenProductModal = (prod) => {
    if (prod) {
      setEditingProduct(prod);
      setProdSku(prod.sku || '');
      setProdName(prod.name || '');
      setProdWhId(prod.warehouseId || '');
      setProdStock(String(prod.currentStock ?? ''));
      setProdMinStock(String(prod.minStock ?? ''));
      setProdUnitPrice(String(prod.unitPrice ?? ''));
      setProdHsn(prod.hsnCode || '');
      setProdGstRate(Number(prod.gstRate ?? 18));
      setProdUnit(prod.unit || 'pcs');

      if (existingCategories.includes(prod.category)) {
        setProdCategory(prod.category);
        setIsNewCategory(false);
        setCustomCategory('');
      } else if (prod.category) {
        setProdCategory('__ADD_NEW__');
        setIsNewCategory(true);
        setCustomCategory(prod.category);
      } else {
        setProdCategory('');
        setIsNewCategory(false);
        setCustomCategory('');
      }
    } else {
      setEditingProduct(null);
      setProdSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
      setProdName('');
      const activeWhs = warehouses.filter(w => w.isActive !== false);
      setProdWhId(activeWhs[0]?.id || (warehouses[0]?.id || ''));
      setProdStock('');
      setProdMinStock('');
      setProdUnitPrice('');
      setProdHsn(''); // Force explicit entry
      setProdGstRate(18);
      setProdUnit('pcs');
      setProdCategory(''); // Default to Select Category placeholder
      setIsNewCategory(false);
      setCustomCategory('');
    }
    setIsProductModalOpen(true);
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    const finalCategory = (isNewCategory ? customCategory : prodCategory).trim();
    if (!finalCategory) {
      addToast('Please select or enter a product category.', 'error');
      return;
    }
    if (!prodHsn.trim()) {
      addToast('HSN/SAC Code is required for tax and invoicing compliance.', 'error');
      return;
    }
    if (prodStock === '' || isNaN(Number(prodStock)) || Number(prodStock) < 0) {
      addToast('Please enter a valid current stock quantity.', 'error');
      return;
    }

    const stockValue = Number(prodStock) || 0;
    const minStockValue = prodMinStock === '' ? 0 : (Number(prodMinStock) || 0);
    const unitPriceValue = prodUnitPrice === '' ? 0 : (Number(prodUnitPrice) || 0);
    const gstRateValue = Number(prodGstRate) || 0;

    // --- Overstock guard ---
    const warehouse = warehouses.find(w => w.id === prodWhId);
    if (warehouse && Number(warehouse.capacity) > 0) {
      const otherStock = products
        .filter(p => p.warehouseId === prodWhId && (!editingProduct || p.id !== editingProduct.id))
        .reduce((sum, p) => sum + Number(p.currentStock || 0), 0);
      const prospectiveTotal = otherStock + stockValue;
      if (prospectiveTotal > Number(warehouse.capacity)) {
        addToast('You cannot add stock exceeding the capacity.', 'error');
        return; // block save — do not proceed to addProduct/updateProduct below
      }
    }
    // --- end guard ---

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        sku: prodSku.trim(),
        name: prodName.trim(),
        category: finalCategory,
        warehouseId: prodWhId,
        currentStock: stockValue,
        minStock: minStockValue,
        unitPrice: unitPriceValue,
        unit: prodUnit,
        hsnCode: prodHsn.trim(),
        gstRate: gstRateValue,
      });
      setIsProductModalOpen(false);
    } else {
      if (isSkuLimitReached) {
        addToast(`SKU quota reached (${maxSkus}). Please upgrade to Business or Enterprise to add more products.`, 'error');
        return;
      }
      try {
        await addProduct({
          sku: prodSku.trim(),
          name: prodName.trim(),
          category: finalCategory,
          warehouseId: prodWhId,
          currentStock: stockValue,
          minStock: minStockValue,
          maxStock: minStockValue * 5,
          unitPrice: unitPriceValue,
          unit: prodUnit,
          isActive: true,
          hsnCode: prodHsn.trim(),
          gstRate: gstRateValue,
        });
        setIsProductModalOpen(false);
      } catch (err) {
        // Handled by context toast, preserve modal inputs
      }
    }
  };

  const handleExportCsv = async () => {
    const allowed = companyProfile?.plan?.entitlements?.csvExports ?? true;
    if (!allowed) {
      addToast('CSV Exports are available on Business and Enterprise plans. Please upgrade to unlock spreadsheet exports.', 'error');
      return;
    }
    try {
      const token = localStorage.getItem('ims-token');
      const res = await fetch('/api/reports/export-csv?type=inventory', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        addToast(err.error || 'Failed to export CSV', 'error');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory-report-${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addToast('Inventory CSV exported successfully', 'success');
    } catch (err) {
      addToast('Export failed', 'error');
    }
  };

  const currentPlan = companyProfile?.plan;
  const maxSkus = currentPlan?.limits?.maxSkus ?? currentPlan?.maxProducts ?? null;
  const activeProducts = products.filter(p => p.isActive !== false);
  const isSkuLimitReached = maxSkus !== null && activeProducts.length >= maxSkus;

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-theme-primary">Inventory Management</h1>
            {maxSkus !== null && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  isSkuLimitReached
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : activeProducts.length / maxSkus >= 0.8
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-[#76B900]/10 text-[#76B900] border-[#76B900]/30'
                }`}
              >
                SKUs: {activeProducts.length} / {maxSkus.toLocaleString()}
                {isSkuLimitReached && <span className="font-bold underline ml-1">Limit Reached</span>}
              </span>
            )}
          </div>
          <p className="text-xs text-theme-muted">Track stock levels, configure tax/HSN codes, and perform audited adjustments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-export-inventory-csv"
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-xl text-xs font-semibold border border-theme bg-theme-surface hover:bg-theme-surface-hover text-theme-muted hover:text-theme-primary transition flex items-center gap-1.5 cursor-pointer"
            title={companyProfile?.plan?.entitlements?.csvExports === false ? 'Upgrade to Business to unlock CSV Exports' : 'Export Inventory CSV'}
          >
            <Download className="w-4 h-4 text-[#76B900]" />
            <span>Export CSV</span>
          </button>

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

          <button
            id="btn-add-product"
            onClick={() => handleOpenProductModal()}
            className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl text-xs hover:bg-[#8ad100] transition flex items-center gap-2 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
          <button
            id="btn-adjust-stock"
            onClick={() => handleOpenAdjust()}
            className="px-4 py-2 border border-theme text-theme-primary rounded-xl font-bold text-xs hover:bg-theme-surface-hover transition flex items-center gap-2 bg-theme-surface cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#76B900]" /> Adjust Stock
          </button>
          <button
            id="btn-transfer-stock"
            onClick={() => handleOpenTransfer()}
            className="px-4 py-2 border border-theme text-theme-primary rounded-xl font-bold text-xs hover:bg-theme-surface-hover transition flex items-center gap-2 bg-theme-surface cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 text-[#76B900]" /> Transfer Stock
          </button>
        </div>
      </div>

      {/* Controls & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-theme-surface p-4 rounded-2xl border border-theme shadow-lg">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
          <input
            id="input-search-inventory"
            type="text"
            placeholder="Search product name, SKU, or HSN code..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-theme-bg border border-theme rounded-xl text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
          />
        </div>
        <select
          id="select-category-filter"
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-theme rounded-xl text-xs bg-theme-bg text-theme-primary focus:outline-none focus:border-[#76B900]"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
        <select
          id="select-warehouse-filter"
          value={selectedWarehouse}
          onChange={e => setSelectedWarehouse(e.target.value)}
          className="px-3 py-2 border border-theme rounded-xl text-xs bg-theme-bg text-theme-primary focus:outline-none focus:border-[#76B900]"
        >
          <option value="All">All Warehouses</option>
          {warehouses.map(wh => (
            <option key={wh.id} value={wh.id}>
              {wh.name}
            </option>
          ))}
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">SKU / Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">HSN / SAC</th>
                <th className="py-3.5 px-4 text-center">GST Rate</th>
                <th className="py-3.5 px-4">Warehouse</th>
                <th className="py-3.5 px-4">Current Stock</th>
                <th className="py-3.5 px-4">Unit Price</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme text-xs text-theme-primary">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-theme-muted">
                    No products found matching active filters.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => {
                  const warehouse = warehouses.find(w => w.id === product.warehouseId);
                  const isLowStock = product.currentStock <= product.minStock;

                  return (
                    <tr key={product.id} className="hover:bg-theme-surface-hover transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-theme-primary">{product.name}</div>
                        <div className="text-[10px] text-theme-muted font-mono">{product.sku}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-theme-bg text-theme-primary border border-theme">
                          {product.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-theme-bg text-[#76B900] border border-theme">
                          {product.hsnCode || '—'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                          {product.gstRate ?? 18}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-theme-muted">
                        {warehouse ? warehouse.name : 'Unassigned'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold ${
                              isLowStock ? 'text-amber-400' : 'text-theme-primary'
                            }`}
                          >
                            {product.currentStock} {product.unit}
                          </span>
                          {isLowStock && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/40">
                              <AlertTriangle className="w-3 h-3" /> Low
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-theme-muted">Min: {product.minStock}</div>
                      </td>
                      <td className="py-3 px-4 font-bold font-mono text-theme-primary">
                        {formatCurrency(product.unitPrice, currCode, currSym)}
                      </td>
                      <td className="py-3 px-4">
                        {product.isActive !== false ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                            Active
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                            Deactivated
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenAdjust(product)}
                            className="text-[11px] font-bold px-2 py-1 text-theme-primary bg-theme-bg hover:bg-theme-surface-hover rounded-lg border border-theme cursor-pointer"
                          >
                            Adjust
                          </button>
                          <button
                            onClick={() => handleOpenTransfer(product)}
                            className="text-[11px] font-bold px-2 py-1 text-theme-primary bg-theme-bg hover:bg-theme-surface-hover rounded-lg border border-theme cursor-pointer"
                          >
                            Transfer
                          </button>
                          <button
                            onClick={() => handleOpenProductModal(product)}
                            className="text-[11px] font-bold px-2 py-1 text-theme-muted hover:text-theme-primary cursor-pointer"
                          >
                            Edit
                          </button>
                          {product.isActive !== false ? (
                            <button
                              onClick={() => deleteProduct(product.id)}
                              className="text-[11px] font-bold px-2 py-1 text-red-400 hover:text-red-300 cursor-pointer"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => updateProduct(product.id, { isActive: true })}
                              className="text-[11px] font-bold px-2 py-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                            >
                              Reactivate
                            </button>
                          )}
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

      {/* Adjust Stock Modal */}
      {isAdjustOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-md w-full p-6 shadow-2xl relative h-fit my-auto">
            <h2 className="text-lg font-bold text-theme-primary mb-4">Adjust Stock Level</h2>
            <form onSubmit={handleSubmitAdjust} className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Product</label>
                <select
                  id="select-adjust-product"
                  value={adjustProductId}
                  onChange={e => setAdjustProductId(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Current: {p.currentStock}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Adjustment Type</label>
                <select
                  id="select-adjust-type"
                  value={adjustType}
                  onChange={e => setAdjustType(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                >
                  <option value="Stock In">Stock In (Increase)</option>
                  <option value="Stock Out">Stock Out (Decrease)</option>
                  <option value="Stock Adjustment">Stock Adjustment (+/-)</option>
                </select>
              </div>
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Quantity Delta (+ or -)</label>
                <input
                  id="input-adjust-delta"
                  type="number"
                  placeholder="0"
                  value={adjustDelta}
                  onFocus={e => e.target.select()}
                  onChange={e => {
                    let v = e.target.value;
                    v = v.replace(/^(-?)0+(?=\d)/, '$1');
                    setAdjustDelta(v === '' ? '' : v);
                  }}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
              </div>
              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex justify-between">
                  <span>Mandatory Reason / Notes</span>
                  <span className="text-red-400 font-normal">*Required</span>
                </label>
                <textarea
                  id="input-adjust-notes"
                  value={adjustNotes}
                  onChange={e => setAdjustNotes(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  rows={2}
                  placeholder="e.g. Audit correction, damaged item batch #902"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted rounded-xl hover:bg-theme-surface-hover font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-adjust"
                  type="submit"
                  className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] cursor-pointer"
                >
                  Save Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Stock Modal */}
      {isTransferOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-md w-full p-6 shadow-2xl relative h-fit my-auto">
            <h2 className="text-lg font-bold text-theme-primary mb-4">Transfer Inventory Stock</h2>
            <form onSubmit={handleSubmitTransfer} className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Product</label>
                <select
                  id="select-transfer-product"
                  value={transferProductId}
                  onChange={e => setTransferProductId(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Available: {p.currentStock}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">From Warehouse</label>
                  <select
                    id="select-transfer-from-wh"
                    value={transferFromWh}
                    onChange={e => setTransferFromWh(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  >
                    {warehouses.filter(w => w.isActive !== false).map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">To Warehouse</label>
                  <select
                    id="select-transfer-to-wh"
                    value={transferToWh}
                    onChange={e => setTransferToWh(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  >
                    {warehouses.filter(w => w.isActive !== false).map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Transfer Quantity</label>
                {(() => {
                  const destWh = warehouses.find(w => w.id === transferToWh);
                  const destCurrentStock = destWh
                    ? products
                        .filter(p => p.warehouseId === transferToWh)
                        .reduce((sum, p) => sum + (p.currentStock || 0), 0)
                    : 0;
                  const destRemaining = destWh && destWh.capacity ? destWh.capacity - destCurrentStock : 0;
                  const destWouldExceed = destWh && destWh.capacity > 0 && Number(transferQty || 0) > destRemaining;

                  return (
                    <>
                      <input
                        id="input-transfer-qty"
                        type="number"
                        min={1}
                        inputMode="numeric"
                        placeholder="1"
                        value={transferQty}
                        onFocus={e => e.target.select()}
                        onChange={e => {
                          let v = e.target.value;
                          v = v.replace(/^0+(?=\d)/, '');
                          setTransferQty(v === '' ? '' : v);
                        }}
                        className={`w-full bg-theme-bg border rounded-xl p-2.5 text-theme-primary focus:outline-none transition ${
                          destWouldExceed
                            ? 'border-rose-500 focus:border-rose-500'
                            : 'border-theme focus:border-[#76B900]'
                        }`}
                        required
                      />
                      {destWh && destWh.capacity > 0 && (
                        <p className={`text-[11px] mt-1 ${destWouldExceed ? 'text-rose-400 font-semibold' : 'text-theme-muted'}`}>
                          {destWouldExceed
                            ? `Exceeds destination capacity — only ${Math.max(0, destRemaining).toLocaleString()} units free in ${destWh.name}.`
                            : `${destRemaining.toLocaleString()} units available in ${destWh.name}.`}
                        </p>
                      )}
                    </>
                  );
                })()}
              </div>
              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex justify-between">
                  <span>Mandatory Notes / Authorization</span>
                  <span className="text-red-400 font-normal">*Required</span>
                </label>
                <textarea
                  id="input-transfer-notes"
                  value={transferNotes}
                  onChange={e => setTransferNotes(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  rows={2}
                  placeholder="Transfer authorization or manifest ID"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted rounded-xl hover:bg-theme-surface-hover font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-transfer"
                  type="submit"
                  className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] cursor-pointer"
                >
                  Record Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-lg w-full p-6 shadow-2xl relative h-fit my-auto">
            <h2 className="text-lg font-bold text-theme-primary mb-4">
              {editingProduct ? 'Edit Product Catalog' : 'Add New Catalog Product'}
            </h2>
            <form onSubmit={handleSubmitProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">SKU</label>
                  <input
                    type="text"
                    value={prodSku}
                    onChange={e => setProdSku(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Product Name</label>
                  <input
                    type="text"
                    value={prodName}
                    onChange={e => setProdName(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex justify-between">
                    <span>Category</span>
                    <span className="text-red-400 font-normal">*Required</span>
                  </label>
                  <select
                    value={isNewCategory ? '__ADD_NEW__' : prodCategory}
                    onChange={e => {
                      if (e.target.value === '__ADD_NEW__') {
                        setIsNewCategory(true);
                        setProdCategory('__ADD_NEW__');
                      } else {
                        setIsNewCategory(false);
                        setProdCategory(e.target.value);
                        setCustomCategory('');
                      }
                    }}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required={!isNewCategory}
                  >
                    <option value="">-- Select Category --</option>
                    {existingCategories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__ADD_NEW__">➕ Add New Category</option>
                  </select>
                  {isNewCategory && (
                    <input
                      type="text"
                      placeholder="Enter new category name..."
                      value={customCategory}
                      onChange={e => setCustomCategory(e.target.value)}
                      className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] mt-2"
                      required
                      autoFocus
                    />
                  )}
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Primary Warehouse</label>
                  <select
                    value={prodWhId}
                    onChange={e => setProdWhId(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {warehouses.filter(w => w.isActive !== false || w.id === prodWhId).map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name} {w.isActive === false ? '(Inactive)' : ''}
                      </option>
                    ))}
                    {warehouses.length === 0 && (
                      <option value="">Default Warehouse (Unassigned)</option>
                    )}
                  </select>
                </div>
              </div>

              {/* HSN/SAC Code and GST Rate */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold flex justify-between">
                    <span>HSN / SAC Code</span>
                    <span className="text-red-400 font-normal">*Required</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 8471, 9403, 6105"
                    value={prodHsn}
                    onChange={e => setProdHsn(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    GST Tax Rate
                  </label>
                  <select
                    value={prodGstRate}
                    onChange={e => setProdGstRate(Number(e.target.value))}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] font-mono font-bold"
                    required
                  >
                    <option value={0}>0% (Nil / Exempt)</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18% (Standard)</option>
                    <option value={28}>28% (Luxury / Higher)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Current Stock</label>
                  {(() => {
                    const wh = warehouses.find(w => w.id === prodWhId);
                    const whCap = wh ? (Number(wh.capacity) || 0) : 0;
                    const editingId = editingProduct ? (editingProduct.id || null) : null;
                    const others = wh
                      ? products
                          .filter(p => p.warehouseId === prodWhId && (editingId === null || p.id !== editingId))
                          .reduce((sum, p) => sum + (Number(p.currentStock) || 0), 0)
                      : 0;
                    const remaining = whCap ? Math.max(0, whCap - others) : 0;
                    const stockVal = prodStock === '' ? 0 : Number(prodStock || 0);
                    const wouldExceed = whCap > 0 && stockVal > remaining;

                    return (
                      <>
                        <input
                          type="number"
                          inputMode="numeric"
                          placeholder="0"
                          value={prodStock}
                          onFocus={e => e.target.select()}
                          onChange={e => {
                            let v = e.target.value;
                            v = v.replace(/^0+(?=\d)/, '');
                            setProdStock(v === '' ? '' : v);
                          }}
                          className={`w-full bg-theme-bg border rounded-xl p-2.5 text-theme-primary focus:outline-none transition ${
                            wouldExceed
                              ? 'border-rose-500 focus:border-rose-500'
                              : 'border-theme focus:border-[#76B900]'
                          }`}
                          required
                        />
                        {prodWhId && wh && whCap > 0 && (
                          <p className={`text-[11px] mt-1 ${wouldExceed ? 'text-rose-400 font-semibold' : 'text-theme-muted'}`}>
                            {wouldExceed
                              ? `Exceeds available capacity — only ${remaining.toLocaleString()} units free in ${wh.name}.`
                              : `${remaining.toLocaleString()} units available in ${wh.name}.`}
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Unit of Measure</label>
                  <select
                    value={prodUnit}
                    onChange={e => setProdUnit(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] font-semibold"
                    required
                  >
                    {UNIT_OPTIONS.map(unit => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Min Threshold</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={prodMinStock}
                    onFocus={e => e.target.select()}
                    onChange={e => {
                      let v = e.target.value;
                      v = v.replace(/^0+(?=\d)/, '');
                      setProdMinStock(v === '' ? '' : v);
                    }}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    Unit Price ({currSym})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={prodUnitPrice}
                    onFocus={e => e.target.select()}
                    onChange={e => {
                      let v = e.target.value;
                      v = v.replace(/^0+(?=\d)/, '');
                      setProdUnitPrice(v === '' ? '' : v);
                    }}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted rounded-xl hover:bg-theme-surface-hover font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] cursor-pointer"
                >
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
