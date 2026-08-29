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
} from 'lucide-react';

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
  const [adjustDelta, setAdjustDelta] = useState(0);
  const [adjustNotes, setAdjustNotes] = useState('');

  // Transfer Stock Modal State
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferProductId, setTransferProductId] = useState('');
  const [transferFromWh, setTransferFromWh] = useState('');
  const [transferToWh, setTransferToWh] = useState('');
  const [transferQty, setTransferQty] = useState(1);
  const [transferNotes, setTransferNotes] = useState('');

  // Add/Edit Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodSku, setProdSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodWhId, setProdWhId] = useState('');
  const [prodStock, setProdStock] = useState(0);
  const [prodMinStock, setProdMinStock] = useState(10);
  const [prodUnitPrice, setProdUnitPrice] = useState(0);
  const [prodHsn, setProdHsn] = useState('');
  const [prodGstRate, setProdGstRate] = useState(18);

  // Derive categories list
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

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
    setAdjustDelta(0);
    setAdjustNotes('');
    setIsAdjustOpen(true);
  };

  const handleSubmitAdjust = (e) => {
    e.preventDefault();
    if (!adjustNotes.trim()) {
      alert('Mandatory justification note required for audited stock adjustments.');
      return;
    }
    adjustStock(adjustProductId, adjustDelta, adjustType, adjustNotes);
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
    setTransferQty(1);
    setTransferNotes('');
    setIsTransferOpen(true);
  };

  const handleSubmitTransfer = (e) => {
    e.preventDefault();
    if (transferFromWh === transferToWh) {
      alert('Source and destination warehouses must be different.');
      return;
    }
    if (!transferNotes.trim()) {
      alert('Mandatory transfer note required.');
      return;
    }
    transferStock(transferProductId, transferFromWh, transferToWh, transferQty, transferNotes);
    setIsTransferOpen(false);
  };

  // Open Product Modal (Add/Edit)
  const handleOpenProductModal = (prod) => {
    if (prod) {
      setEditingProduct(prod);
      setProdSku(prod.sku);
      setProdName(prod.name);
      setProdCategory(prod.category);
      setProdWhId(prod.warehouseId);
      setProdStock(prod.currentStock);
      setProdMinStock(prod.minStock);
      setProdUnitPrice(prod.unitPrice);
      setProdHsn(prod.hsnCode || '');
      setProdGstRate(prod.gstRate ?? 18);
    } else {
      setEditingProduct(null);
      setProdSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
      setProdName('');
      setProdCategory('Electronics');
      const activeWhs = warehouses.filter(w => w.isActive !== false);
      setProdWhId(activeWhs[0]?.id || 'wh-1');
      setProdStock(50);
      setProdMinStock(10);
      setProdUnitPrice(100);
      setProdHsn(''); // Force explicit entry — no silent pre-filled value
      setProdGstRate(18); // Default dropdown selection
    }
    setIsProductModalOpen(true);
  };

  const handleSubmitProduct = (e) => {
    e.preventDefault();
    if (!prodHsn.trim()) {
      alert('HSN/SAC Code is required for tax and invoicing compliance.');
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        sku: prodSku.trim(),
        name: prodName.trim(),
        category: prodCategory.trim(),
        warehouseId: prodWhId,
        currentStock: prodStock,
        minStock: prodMinStock,
        unitPrice: prodUnitPrice,
        hsnCode: prodHsn.trim(),
        gstRate: prodGstRate,
      });
    } else {
      addProduct({
        sku: prodSku.trim(),
        name: prodName.trim(),
        category: prodCategory.trim(),
        warehouseId: prodWhId,
        currentStock: prodStock,
        minStock: prodMinStock,
        maxStock: prodMinStock * 5,
        unitPrice: prodUnitPrice,
        unit: 'pcs',
        isActive: true,
        hsnCode: prodHsn.trim(),
        gstRate: prodGstRate,
      });
    }
    setIsProductModalOpen(false);
  };

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary">Inventory Management</h1>
          <p className="text-xs text-theme-muted">Track stock levels, configure tax/HSN codes, and perform audited adjustments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
                  value={adjustDelta}
                  onChange={e => setAdjustDelta(Number(e.target.value))}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  placeholder="e.g. 10 or -5"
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
                <input
                  id="input-transfer-qty"
                  type="number"
                  min={1}
                  value={transferQty}
                  onChange={e => setTransferQty(Number(e.target.value))}
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  required
                />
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
                  <label className="block text-theme-muted mb-1 font-semibold">Category</label>
                  <input
                    type="text"
                    value={prodCategory}
                    onChange={e => setProdCategory(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Current Stock</label>
                  <input
                    type="number"
                    value={prodStock}
                    onChange={e => setProdStock(Number(e.target.value))}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Min Threshold</label>
                  <input
                    type="number"
                    value={prodMinStock}
                    onChange={e => setProdMinStock(Number(e.target.value))}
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
                    value={prodUnitPrice}
                    onChange={e => setProdUnitPrice(Number(e.target.value))}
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
