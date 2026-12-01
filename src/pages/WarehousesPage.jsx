import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import {
  Warehouse as WarehouseIcon,
  Plus,
  Search,
  MapPin,
  Edit2,
  Trash2,
  RotateCcw,
  Eye,
  EyeOff,
  Package,
  Boxes,
  Gauge,
  AlertCircle,
  AlertTriangle,
  X,
} from 'lucide-react';

const isValidWarehouseText = (value) => /[A-Za-z]/.test(value);

export const WarehousesPage = () => {
  const {
    warehouses,
    products,
    addWarehouse,
    updateWarehouse,
    deleteWarehouse,
    companyProfile,
    addToast,
  } = useInventory();

  const currentPlan = companyProfile?.plan;
  const maxWarehouses = currentPlan?.limits?.maxWarehouses ?? currentPlan?.maxWarehouses ?? null;
  const activeWarehouses = warehouses.filter(w => w.isActive !== false);
  const isWarehouseLimitReached = maxWarehouses !== null && activeWarehouses.length >= maxWarehouses;

  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState(25000);
  const [formError, setFormError] = useState('');

  const openAddModal = () => {
    setEditingWarehouse(null);
    setName('');
    setLocation('');
    setCapacity(25000);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (wh) => {
    setEditingWarehouse(wh);
    setName(wh.name);
    setLocation(wh.location);
    setCapacity(wh.capacity);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Warehouse name is required.');
      return;
    }
    if (!isValidWarehouseText(name)) {
      setFormError('Warehouse name must include letters, not just numbers/symbols.');
      addToast('Warehouse name must include letters, not just numbers/symbols.', 'error');
      return;
    }
    if (!location.trim()) {
      setFormError('Location is required.');
      return;
    }
    if (!isValidWarehouseText(location)) {
      setFormError('Location must include letters, not just numbers/symbols.');
      addToast('Location must include letters, not just numbers/symbols.', 'error');
      return;
    }
    const capNum = Number(capacity);
    if (!capNum || capNum <= 0) {
      setFormError('Capacity must be a positive number.');
      return;
    }

    if (editingWarehouse) {
      updateWarehouse(editingWarehouse.id, {
        name: name.trim(),
        location: location.trim(),
        capacity: capNum,
      });
      setIsModalOpen(false);
    } else {
      if (isWarehouseLimitReached) {
        setFormError(`Plan warehouse limit reached (${maxWarehouses}). Upgrade to Business or Enterprise to add more fulfillment hubs.`);
        return;
      }
      try {
        await addWarehouse({
          name: name.trim(),
          location: location.trim(),
          capacity: capNum,
        });
        setIsModalOpen(false);
      } catch (err) {
        setFormError(err.message || 'Failed to add warehouse');
      }
    }
  };

  const handleDeactivate = (wh) => {
    deleteWarehouse(wh.id);
  };

  const handleReactivate = (wh) => {
    if (isWarehouseLimitReached) {
        addToast(`Plan warehouse limit reached (${maxWarehouses}). Upgrade to Business or Enterprise to add more fulfillment hubs.`);
        return;
    } else {
    updateWarehouse(wh.id, { isActive: true });
    }
  };

  // Helper calculations
  const getWarehouseStock = (whId) => {
    return products
      .filter(p => p.warehouseId === whId && p.isActive !== false)
      .reduce((sum, p) => sum + (Number(p.currentStock) || 0), 0);
  };

  const getWarehouseProductsCount = (whId) => {
    return products.filter(p => p.warehouseId === whId && p.isActive !== false).length;
  };

  // Filtered warehouses
  const filteredWarehouses = warehouses.filter(wh => {
    if (!showInactive && wh.isActive === false) return false;
    if (showInactive && wh.isActive !== false) return false;
    const term = searchTerm.toLowerCase();
    return (
      wh.name.toLowerCase().includes(term) ||
      wh.location.toLowerCase().includes(term)
    );
  });

  // KPI Calculations
  const activeWarehousesList = warehouses.filter(w => w.isActive !== false);
  const totalActiveCapacity = activeWarehousesList.reduce((sum, w) => sum + (Number(w.capacity) || 0), 0);
  const totalStockStored = products
    .filter(p => p.isActive !== false)
    .reduce((sum, p) => sum + (Number(p.currentStock) || 0), 0);
  const overallUtilizationPct = totalActiveCapacity > 0
    ? Math.round((totalStockStored / totalActiveCapacity) * 100)
    : 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#76B900]/10 text-[#76B900] rounded-xl border border-[#76B900]/20">
              <WarehouseIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-theme-primary tracking-tight">
                  Warehouse Management
                </h1>
                {maxWarehouses !== null && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      isWarehouseLimitReached
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        : activeWarehouses.length / maxWarehouses >= 0.8
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-[#76B900]/10 text-[#76B900] border-[#76B900]/30'
                    }`}
                  >
                    Hubs: {activeWarehouses.length} / {maxWarehouses}
                    {isWarehouseLimitReached && <span className="font-bold underline ml-1">Limit Reached</span>}
                  </span>
                )}
              </div>
              <p className="text-xs text-theme-muted mt-0.5">
                Manage multi-location fulfillment hubs, physical capacities, and real-time inventory utilization
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            id="toggle-show-inactive-warehouses"
            onClick={() => setShowInactive(!showInactive)}
            className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              showInactive
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-theme-surface border-theme text-theme-muted hover:text-theme-primary'
            }`}
          >
            {showInactive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showInactive ? 'Showing Inactive' : 'Show Inactive'}</span>
          </button>

          <button
            id="btn-add-warehouse"
            onClick={openAddModal}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#76B900] hover:bg-[#68a300] text-black rounded-xl font-bold text-xs shadow-lg shadow-[#76B900]/20 transition transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Warehouse</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-theme-surface border border-theme rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-theme-muted">Active Facilities</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <WarehouseIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-theme-primary">
            {activeWarehousesList.length}
            {warehouses.length > activeWarehousesList.length && (
              <span className="text-xs font-normal text-theme-muted ml-2">
                (+{warehouses.length - activeWarehousesList.length} inactive)
              </span>
            )}
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Operational hubs in network</p>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-theme-muted">Total Network Capacity</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0 mt-2 text-2xl font-bold text-theme-primary [overflow-wrap:anywhere]">
            {totalActiveCapacity.toLocaleString()} <span className="text-xs font-normal text-theme-muted">units</span>
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Maximum combined storage volume</p>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-theme-muted">Total Stock Stored</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0 mt-2 text-2xl font-bold text-theme-primary [overflow-wrap:anywhere]">
            {totalStockStored.toLocaleString()} <span className="text-xs font-normal text-theme-muted">units</span>
          </div>
          <p className="text-[11px] text-theme-muted mt-1">Across all assigned active products</p>
        </div>

        <div className="bg-theme-surface border border-theme rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-theme-muted">Network Utilization</span>
            <div
              className={`p-2 rounded-lg ${
                overallUtilizationPct > 100
                  ? 'bg-rose-500/10 text-rose-400'
                  : 'bg-[#76B900]/10 text-[#76B900]'
              }`}
            >
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div
              className={`text-2xl font-bold ${
                overallUtilizationPct > 100 ? 'text-rose-400' : 'text-theme-primary'
              }`}
            >
              {overallUtilizationPct}%
            </div>
            {overallUtilizationPct > 100 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white">
                <AlertTriangle className="w-3 h-3 shrink-0" /> Over Capacity
              </span>
            )}
          </div>
          <div className="w-full bg-theme-bg rounded-full h-1.5 mt-2 overflow-hidden border border-theme">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overallUtilizationPct > 100
                  ? 'bg-rose-600'
                  : overallUtilizationPct > 85
                  ? 'bg-rose-500'
                  : overallUtilizationPct > 60
                  ? 'bg-amber-500'
                  : 'bg-[#76B900]'
              }`}
              style={{ width: `${Math.min(overallUtilizationPct, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-warehouses"
            type="text"
            placeholder="Search warehouses by name or location..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-theme-bg border border-theme rounded-xl text-xs text-theme-primary placeholder-theme-muted focus:outline-none focus:border-[#76B900] transition"
          />
        </div>
        <div className="text-xs text-theme-muted whitespace-nowrap font-medium">
          Showing {filteredWarehouses.length} of {warehouses.length} {warehouses.length === 1 ? 'warehouse' : 'warehouses'}
        </div>
      </div>

      {/* Warehouses Grid / Card List */}
      {filteredWarehouses.length === 0 ? (
        <div className="bg-theme-surface border border-theme rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-[#76B900]/10 text-[#76B900] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#76B900]/20">
            <WarehouseIcon className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-theme-primary">No Warehouses Found</h3>
          <p className="text-xs text-theme-muted mt-1 max-w-md mx-auto">
            {searchTerm
              ? `No warehouses matched "${searchTerm}". Try modifying your search term.`
              : 'There are no active warehouses. Click "Add Warehouse" above to configure your first facility.'}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 px-4 py-2 bg-theme-bg border border-theme rounded-xl text-xs font-semibold text-theme-primary hover:border-[#76B900] transition cursor-pointer"
            >
              Clear Search Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredWarehouses.map(wh => {
            const isInactive = wh.isActive === false;
            const storedStock = getWarehouseStock(wh.id);
            const productCount = getWarehouseProductsCount(wh.id);
            const utilization = wh.capacity > 0 ? (storedStock / wh.capacity) * 100 : 0;
            const utilizationFormatted = utilization < 1 && utilization > 0 ? utilization.toFixed(1) : Math.round(utilization);
            const isOverstocked = utilization > 100;
            const isHighUtilization = utilization > 85 && !isOverstocked;
            const isMediumUtilization = utilization > 60 && utilization <= 85;

            return (
              <div
                key={wh.id}
                id={`warehouse-card-${wh.id}`}
                className={`bg-theme-surface border rounded-2xl p-5 flex flex-col justify-between transition shadow-sm hover:shadow-md ${
                  isInactive
                    ? 'border-dashed border-theme opacity-75 bg-theme-bg/50'
                    : isOverstocked
                    ? 'border-rose-500/50 hover:border-rose-500'
                    : 'border-theme hover:border-theme-primary/30'
                }`}
              >
                {/* Top Details */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-bold text-base text-theme-primary">
                          {wh.name}
                        </h3>
                      </div>
                      <div className="flex items-center text-xs text-theme-muted space-x-1.5">
                        <MapPin className="w-3.5 h-3.5 text-theme-muted shrink-0" />
                        <span className="truncate">{wh.location}</span>
                      </div>
                    </div>
                    <div>
                      {isInactive ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Inactive
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Active</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metrics Box */}
                  <div className="bg-theme-bg/70 border border-theme rounded-xl p-3.5 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[11px] text-theme-muted block">Capacity</span>
                        <span className="font-bold text-theme-primary text-sm">
                          {wh.capacity.toLocaleString()} <span className="text-[11px] font-normal text-theme-muted">units</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-theme-muted block">Current Stock</span>
                        <span
                          className={`font-bold text-sm ${
                            isOverstocked ? 'text-rose-400' : 'text-theme-primary'
                          }`}
                        >
                          {storedStock.toLocaleString()} <span className="text-[11px] font-normal text-theme-muted">units</span>
                        </span>
                      </div>
                    </div>

                    {/* Utilization Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs items-center gap-2">
                        <span className="text-[11px] font-semibold text-theme-muted">Utilization</span>
                        <div className="flex items-center gap-1.5">
                          {isOverstocked && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white shadow-xs animate-pulse">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span>Overstocked by {(storedStock - wh.capacity).toLocaleString()} units</span>
                            </span>
                          )}
                          <span
                            className={`text-xs font-bold ${
                              isOverstocked
                                ? 'text-rose-400'
                                : isHighUtilization
                                ? 'text-amber-400'
                                : isMediumUtilization
                                ? 'text-amber-300'
                                : 'text-[#76B900]'
                            }`}
                          >
                            {utilizationFormatted}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-theme-surface rounded-full h-2 overflow-hidden border border-theme">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isOverstocked
                              ? 'bg-rose-600'
                              : isHighUtilization
                              ? 'bg-rose-500'
                              : isMediumUtilization
                              ? 'bg-amber-500'
                              : 'bg-[#76B900]'
                          }`}
                          style={{ width: `${Math.min(utilization, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[11px] text-theme-muted border-t border-theme/60">
                      <span className="flex items-center space-x-1">
                        <Package className="w-3-h-3 text-theme-muted" />
                        <span>Assigned SKUs:</span>
                      </span>
                      <span className="font-semibold text-theme-primary">
                        {productCount} {productCount === 1 ? 'product' : 'products'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-end space-x-2 pt-4 mt-2 border-t border-theme">
                  <button
                    id={`btn-edit-warehouse-${wh.id}`}
                    onClick={() => openEditModal(wh)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-theme-bg border border-theme text-theme-primary hover:border-[#76B900] transition cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {isInactive ? (
                    <button
                      id={`btn-reactivate-warehouse-${wh.id}`}
                      onClick={() => handleReactivate(wh)}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reactivate</span>
                    </button>
                  ) : (
                    <button
                      id={`btn-deactivate-warehouse-${wh.id}`}
                      onClick={() => handleDeactivate(wh)}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                      title="Deactivate warehouse"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Deactivate</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Warehouse Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            id="modal-warehouse-form"
            className="bg-theme-surface border border-theme rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-150"
          >
            <div className="flex items-center justify-between p-5 border-b border-theme bg-theme-bg/50">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-[#76B900]/10 text-[#76B900] rounded-xl border border-[#76B900]/20">
                  <WarehouseIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-theme-primary">
                    {editingWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}
                  </h3>
                  <p className="text-xs text-theme-muted">
                    {editingWarehouse ? `Update details for ${editingWarehouse.name}` : 'Create a new fulfillment facility'}
                  </p>
                </div>
              </div>
              <button
                id="btn-close-warehouse-modal"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-theme-muted hover:text-theme-primary rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-theme-muted mb-1 flex justify-between">
                  <span>Warehouse Name</span>
                  <span className="text-red-400">*Required</span>
                </label>
                <input
                  id="input-warehouse-name"
                  type="text"
                  placeholder="e.g. North Region Fulfillment Center"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl px-3.5 py-2.5 text-xs text-theme-primary placeholder-theme-muted focus:outline-none focus:border-[#76B900] transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-theme-muted mb-1 flex justify-between">
                  <span>Location / Address</span>
                  <span className="text-red-400">*Required</span>
                </label>
                <input
                  id="input-warehouse-location"
                  type="text"
                  placeholder="e.g. Surat, Gujarat"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full bg-theme-bg border border-theme rounded-xl px-3.5 py-2.5 text-xs text-theme-primary placeholder-theme-muted focus:outline-none focus:border-[#76B900] transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-theme-muted mb-1 flex justify-between">
                  <span>Total Storage Capacity (Units)</span>
                  <span className="text-red-400">*Required</span>
                </label>
                <input
                  id="input-warehouse-capacity"
                  type="number"
                  min={1}
                  placeholder="e.g. 50000"
                  value={capacity}
                  onChange={e => setCapacity(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-theme-bg border border-theme rounded-xl px-3.5 py-2.5 text-xs text-theme-primary placeholder-theme-muted focus:outline-none focus:border-[#76B900] transition"
                  required
                />
                <p className="text-[11px] text-theme-muted mt-1">
                  Used to calculate utilization percentage across all stored products.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-theme">
                <button
                  type="button"
                  id="btn-cancel-warehouse-modal"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-bg border border-theme text-theme-primary hover:border-theme-primary/40 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-warehouse"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#76B900] hover:bg-[#68a300] text-black shadow-lg shadow-[#76B900]/20 transition cursor-pointer"
                >
                  {editingWarehouse ? 'Update Warehouse' : 'Create Warehouse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
