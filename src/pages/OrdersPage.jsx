import React, { useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import {
  Plus,
  ShoppingCart,
  Truck,
  CheckCircle,
  Receipt,
  FileText,
  AlertCircle,
  Trash2,
  X,
  Calendar,
  MapPin,
  CreditCard,
  Percent,
  Clock,
  Tag,
  Info,
  UserPlus,
  Building,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  History,
  Package,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const DELIVERY_TERMS_OPTIONS = ['Door Delivery', 'Ex-Works', 'FOR Destination', 'Self Pickup'];
const PAYMENT_TERMS_OPTIONS = ['Net 30 Days', '50% Advance', 'Cash on Delivery', 'Against Delivery', 'Net 15 Days', 'Immediate'];
const SUPPLIER_TYPES = ['Manufacturer', 'Local / Direct Supplier', 'Authorized Distributor'];
const CUSTOMER_TYPES = ['Wholesale / B2B Customer', 'Regular / Account Customer'];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
];

// ===== Status rules: which status each status can move to =====
// An empty array [] means the status is final and the dropdown locks.
const SO_STATUSES = [
  { value: 'Draft', label: 'Draft' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Processing', label: 'Processing' },
  { value: 'Shipped', label: 'Shipped' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
];
const SO_TRANSITIONS = {
  Draft: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Shipped', 'Completed', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Completed'],
  Completed: [],
  Cancelled: [],
};

const PO_STATUSES = [
  { value: 'Draft', label: 'Draft' },
  { value: 'Ordered', label: 'Ordered' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'PartiallyReceived', label: 'Partially Received' },
  { value: 'Received', label: 'Received (Stock+)' },
  { value: 'Cancelled', label: 'Cancelled' },
];
const PO_TRANSITIONS = {
  Draft: ['Ordered', 'Cancelled'],
  Ordered: ['Confirmed', 'PartiallyReceived', 'Received', 'Cancelled'],
  Confirmed: ['PartiallyReceived', 'Received', 'Cancelled'],
  PartiallyReceived: ['Received'],
  Received: [],
  Cancelled: [],
};

const canTransition = (map, from, to) => (map[from] || []).includes(to);
const isTerminalStatus = (map, status) => Array.isArray(map[status]) && map[status].length === 0;

const generateLineId = (prefix = 'line') => `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

/**
 * Reusable Order History Panel for Customers and Suppliers
 */
const OrderHistoryPanel = ({
  partyName,
  partyId,
  type = 'purchase', // 'purchase' | 'sales'
  orders = [],
  products = [],
  currentItems = [],
  onUpdateItems,
  sym = '₹',
  code = 'INR',
  addToast,
  getStatusBadge,
}) => {
  const [isExpanded, setIsExpanded] = useState(orders.length <= 3);
  const [prevPartyId, setPrevPartyId] = useState(partyId);
  const [expandedOrderIds, setExpandedOrderIds] = useState(new Set());
  const [displayLimit, setDisplayLimit] = useState(5);

  if (partyId !== prevPartyId) {
    setPrevPartyId(partyId);
    setIsExpanded(orders.length <= 3);
    setExpandedOrderIds(new Set());
    setDisplayLimit(5);
  }

  const toggleOrderExpand = (orderId) => {
    setExpandedOrderIds(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const handleAddItemsFromOrder = (order) => {
    if (!order.items || order.items.length === 0) {
      if (addToast) addToast('This order has no items to add.', 'info');
      return;
    }

    let addedCount = 0;
    let bumpedCount = 0;
    const updatedItems = [...currentItems];
    const prefix = type === 'purchase' ? 'po-item' : 'so-item';

    order.items.forEach(orderItem => {
      const prod = products.find(p => p.id === orderItem.productId);
      if (!prod || prod.isActive === false) {
        const prodName = prod?.name || orderItem.productName || 'Product';
        if (addToast) addToast(`"${prodName}" is no longer active and was skipped.`, 'info');
        return;
      }

      const livePrice = prod.unitPrice ?? orderItem.unitPrice ?? 0;
      const existingIdx = updatedItems.findIndex(it => it.productId === prod.id);

      if (existingIdx >= 0) {
        // Bump quantity rather than adding duplicate row
        updatedItems[existingIdx] = {
          ...updatedItems[existingIdx],
          quantity: (updatedItems[existingIdx].quantity || 0) + (orderItem.quantity || 1),
        };
        bumpedCount++;
      } else {
        // If current items only has one unselected empty placeholder row
        if (
          updatedItems.length === 1 &&
          (!updatedItems[0].productId || updatedItems[0].productId === '')
        ) {
          updatedItems[0] = {
            id: generateLineId(prefix),
            productId: prod.id,
            quantity: orderItem.quantity || 1,
            unitPrice: livePrice,
          };
        } else {
          updatedItems.push({
            id: generateLineId(prefix),
            productId: prod.id,
            quantity: orderItem.quantity || 1,
            unitPrice: livePrice,
          });
        }
        addedCount++;
      }
    });

    if (addedCount > 0 || bumpedCount > 0) {
      onUpdateItems(updatedItems);
      const orderRef = order.orderNumber || order.poNumber || 'order';
      if (addToast) {
        addToast(`Added items from ${orderRef} (${addedCount} new, ${bumpedCount} updated)`, 'success');
      }
    }
  };

  const isPurchase = type === 'purchase';
  const typeLabel = isPurchase ? 'purchase order' : 'sales order';
  const typeLabelPlural = isPurchase ? 'purchase orders' : 'sales orders';

  return (
    <div className="bg-theme-surface/90 border border-theme rounded-xl overflow-hidden mt-3 text-xs">
      {/* Header / Toggle Row */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3.5 py-2.5 bg-theme-surface hover:bg-theme-surface-hover/80 flex items-center justify-between transition cursor-pointer text-left"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <History className="w-4 h-4 text-[#76B900]" />
          <span className="font-bold text-theme-primary">
            Order History with <span className="text-[#76B900]">{partyName}</span>
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">
            {orders.length} previous {orders.length === 1 ? typeLabel : typeLabelPlural}
          </span>
        </div>
        <div className="flex items-center gap-1 text-theme-muted hover:text-theme-primary ml-auto">
          <span className="text-[11px] font-medium">{isExpanded ? 'Collapse' : 'Expand'}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Collapsible Content */}
      {isExpanded && (
        <div className="p-3 border-t border-theme/60 space-y-2.5 bg-theme-bg/40">
          {orders.length === 0 ? (
            <p className="text-theme-muted text-[11px] italic py-1 px-1">
              No previous {typeLabelPlural} with this {isPurchase ? 'vendor' : 'customer'} yet.
            </p>
          ) : (
            <>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {orders.slice(0, displayLimit).map(order => {
                  const orderRef = order.orderNumber || order.poNumber || 'ORD-####';
                  const orderId = order.id || orderRef;
                  const isOrderExpanded = expandedOrderIds.has(orderId);
                  const itemsCount = order.items?.length || 0;
                  const dateStr = order.orderDate
                    ? new Date(order.orderDate).toLocaleDateString()
                    : 'Recent';

                  return (
                    <div
                      key={orderId}
                      className="bg-theme-surface border border-theme/80 rounded-xl p-2.5 space-y-2 hover:border-[#76B900]/40 transition"
                    >
                      {/* Compact Summary Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-theme-primary">{orderRef}</span>
                          <span className="text-theme-muted text-[11px]">·</span>
                          <span className="text-theme-muted text-[11px] flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-theme-muted" /> {dateStr}
                          </span>
                          <span className="text-theme-muted text-[11px]">·</span>
                          <span className="font-semibold text-theme-primary">
                            {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                          </span>
                          <span className="text-theme-muted text-[11px]">·</span>
                          <span className="font-bold text-[#76B900]">
                            {formatCurrency(order.totalAmount || 0, code, sym)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              getStatusBadge ? getStatusBadge(order.status) : 'bg-zinc-500/20 text-zinc-400'
                            }`}
                          >
                            {order.status || 'Confirmed'}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleAddItemsFromOrder(order)}
                            className="px-2.5 py-1 bg-[#76B900]/15 hover:bg-[#76B900] text-[#76B900] hover:text-black font-bold rounded-lg transition flex items-center gap-1 text-[11px] border border-[#76B900]/30 cursor-pointer shadow-xs"
                            title={`Re-add items from ${orderRef} to current order`}
                          >
                            <Plus className="w-3 h-3" /> Add items from this order
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleOrderExpand(orderId)}
                            className="p-1 hover:bg-theme-bg rounded-md text-theme-muted hover:text-theme-primary transition cursor-pointer"
                            title={isOrderExpanded ? 'Hide line items' : 'View line items'}
                          >
                            {isOrderExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Expanded Line Items Detail */}
                      {isOrderExpanded && (
                        <div className="pt-2 border-t border-theme/50 space-y-1.5 pl-1">
                          <span className="text-[10px] font-semibold text-theme-muted block">
                            Included Items ({itemsCount}):
                          </span>
                          <div className="space-y-1 bg-theme-bg/60 p-2 rounded-lg border border-theme/50">
                            {order.items?.map((it, itemIdx) => {
                              const prod = products.find(p => p.id === it.productId);
                              const isProdActive = prod && prod.isActive !== false;
                              const prodName = prod?.name || it.productName || `Product (${it.productId})`;
                              const historicalPrice = it.unitPrice ?? it.price ?? 0;
                              const livePrice = prod ? prod.unitPrice : historicalPrice;

                              return (
                                <div
                                  key={it.id || itemIdx}
                                  className="flex items-center justify-between text-[11px] py-0.5"
                                >
                                  <div className="flex items-center gap-1.5 truncate max-w-xs">
                                    <Package className="w-3 h-3 text-theme-muted shrink-0" />
                                    <span
                                      className={`font-medium truncate ${
                                        isProdActive ? 'text-theme-primary' : 'text-zinc-500 line-through'
                                      }`}
                                    >
                                      {prodName}
                                    </span>
                                    {!isProdActive && (
                                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                        Inactive
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-3 font-mono text-[11px] text-theme-muted shrink-0">
                                    <span>
                                      Qty: <strong className="text-theme-primary">{it.quantity}</strong>
                                    </span>
                                    <span>
                                      Unit:{' '}
                                      <strong className="text-theme-primary">
                                        {formatCurrency(livePrice, code, sym)}
                                      </strong>
                                      {prod && prod.unitPrice !== historicalPrice && (
                                        <span className="text-[10px] text-theme-muted ml-1 line-through">
                                          ({formatCurrency(historicalPrice, code, sym)})
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Show more if orders exceed display limit */}
              {orders.length > displayLimit && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setDisplayLimit(prev => prev + 5)}
                    className="text-[11px] font-bold text-[#76B900] hover:underline cursor-pointer"
                  >
                    Show more ({orders.length - displayLimit} remaining)...
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export const OrdersPage = ({ initialTab = 'sales', onNavigateToInvoices }) => {
  const {
    salesOrders,
    purchaseOrders,
    products,
    suppliers,
    customers,
    companyProfile,
    addSalesOrder,
    updateSalesOrderStatus,
    addPurchaseOrder,
    updatePurchaseOrderStatus,
    generateInvoiceFromOrder,
    generateProformaFromOrder,
    addCustomer,
    addToast,
  } = useInventory();

  const sym = companyProfile.currencySymbol || '₹';
  const code = companyProfile.currencyCode || 'INR';

  const activeProducts = products.filter(p => p.isActive !== false);

  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // ==========================================
  // Sales Order Modal State
  // ==========================================
  const [isSalesModalOpen, setIsSalesModalOpen] = useState(false);
  const [directoryCompanies, setDirectoryCompanies] = useState([]);
  const [soTradePartnerCompanyId, setSoTradePartnerCompanyId] = useState('');
  const [soCustomerId, setSoCustomerId] = useState('');
  const [soCustomerName, setSoCustomerName] = useState('');
  const [soGstin, setSoGstin] = useState('');
  const [soItems, setSoItems] = useState([]);
  const [soPriority, setSoPriority] = useState('Normal');
  const [soExpectedDeliveryDate, setSoExpectedDeliveryDate] = useState('');
  const [soShippingAddress, setSoShippingAddress] = useState('');
  const [soTermsOfDelivery, setSoTermsOfDelivery] = useState('Door Delivery');
  const [soPaymentTerms, setSoPaymentTerms] = useState('Net 30 Days');
  const [soPaymentMethod, setSoPaymentMethod] = useState('Bank Transfer');
  const [soDiscountPercent, setSoDiscountPercent] = useState('');
  const [soNotes, setSoNotes] = useState('');
  const [soError, setSoError] = useState(null);

  // ==========================================
  // Purchase Order Modal State
  // ==========================================
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [poTradePartnerCompanyId, setPoTradePartnerCompanyId] = useState('');
  const [poSupplierId, setPoSupplierId] = useState('');
  const [poSupplierName, setPoSupplierName] = useState('');
  const [poSupplierType, setPoSupplierType] = useState('Manufacturer');
  const [poGstin, setPoGstin] = useState('');
  const [poBankAccountNumber, setPoBankAccountNumber] = useState('');
  const [poBankName, setPoBankName] = useState('');
  const [poBankIfsc, setPoBankIfsc] = useState('');
  const [poItems, setPoItems] = useState([]);
  const [poPriority, setPoPriority] = useState('Normal');
  const [poExpectedDate, setPoExpectedDate] = useState('');
  const [poShippingAddress, setPoShippingAddress] = useState('');
  const [poTermsOfDelivery, setPoTermsOfDelivery] = useState('Door Delivery');
  const [poPaymentTerms, setPoPaymentTerms] = useState('Net 30 Days');
  const [poPaymentMethod, setPoPaymentMethod] = useState('Bank Transfer');
  const [poNotes, setPoNotes] = useState('');
  const [poError, setPoError] = useState(null);

  // PO: products for selected supplier; empty supplier id = custom → all products
  const poProductsForSupplier = activeProducts.filter((p) => {
    if (!poSupplierId) return true;
    return p.supplierId === poSupplierId;
  });

  useEffect(() => {
    const fetchDirectory = async () => {
      try {
        const token = localStorage.getItem('ims-token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch('/api/companies/directory', { headers });
        if (res.ok) {
          const data = await res.json();
          setDirectoryCompanies(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.warn('Failed to load company directory:', err);
      }
    };
    fetchDirectory();
  }, [isSalesModalOpen, isPurchaseModalOpen]);

  // Inline "+ Add New Customer" mini modal state
  const [isNewCustomerMiniModalOpen, setIsNewCustomerMiniModalOpen] = useState(false);
  const [miniCustName, setMiniCustName] = useState('');
  const [miniCustType, setMiniCustType] = useState('Regular / Account Customer');
  const [miniCustContact, setMiniCustContact] = useState('');
  const [miniCustEmail, setMiniCustEmail] = useState('');
  const [miniCustPhone, setMiniCustPhone] = useState('');
  const [miniCustAddress, setMiniCustAddress] = useState('');
  const [miniCustCountry, setMiniCustCountry] = useState('India');
  const [miniCustState, setMiniCustState] = useState('Gujarat');
  const [miniCustGstin, setMiniCustGstin] = useState('');
  const [miniCustTaxId, setMiniCustTaxId] = useState('');

  // Selected customer object for read-only preview
  const selectedCustomer = customers.find(c => c.id === soCustomerId || (soCustomerId === '' && c.name === soCustomerName));

  // Selected supplier object for read-only preview
  const selectedSupplier = suppliers.find(s => s.id === poSupplierId || (poSupplierId === '' && s.name === poSupplierName));

  // Customer's order history sorted most-recent-first
  const customerOrderHistory = salesOrders
    .filter(o => (o.customerId && o.customerId === soCustomerId) || (!o.customerId && soCustomerName && o.customerName === soCustomerName))
    .sort((a, b) => new Date(b.orderDate || b.createdAt || 0) - new Date(a.orderDate || a.createdAt || 0));

  // Supplier's order history sorted most-recent-first
  const supplierOrderHistory = purchaseOrders
    .filter(o => (o.supplierId && o.supplierId === poSupplierId) || (!o.supplierId && poSupplierName && o.supplierName === poSupplierName))
    .sort((a, b) => new Date(b.orderDate || b.createdAt || 0) - new Date(a.orderDate || a.createdAt || 0));

  // Calculate next week date formatted as YYYY-MM-DD
  const getDefaultFutureDate = (days = 7) => {
    return new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
  };

  // Open Sales Modal
  const handleOpenSalesModal = () => {
    setSoError(null);
    setSoTradePartnerCompanyId('');
    const defaultCust = customers[0];
    if (defaultCust) {
      setSoCustomerId(defaultCust.id);
      setSoCustomerName(defaultCust.name);
      setSoGstin(defaultCust.gstin || '');
      setSoShippingAddress(defaultCust.shippingAddress || defaultCust.address || '');
    } else {
      setSoCustomerId('');
      setSoCustomerName('Walk-in Customer');
      setSoGstin('');
      setSoShippingAddress('');
    }

    const firstProduct = activeProducts[0];
    setSoItems([
      {
        id: generateLineId('so-item'),
        productId: firstProduct ? firstProduct.id : '',
        quantity: 1,
        unitPrice: firstProduct ? firstProduct.unitPrice : 0,
      },
    ]);
    setSoPriority('Normal');
    setSoExpectedDeliveryDate(getDefaultFutureDate(7));
    setSoTermsOfDelivery(companyProfile.defaultTermsOfDelivery || 'Door Delivery');
    setSoPaymentTerms(companyProfile.defaultPaymentTerms || 'Net 30 Days');
    setSoPaymentMethod('Bank Transfer');
    setSoDiscountPercent('');
    setSoNotes('');
    setIsSalesModalOpen(true);
  };

  // Open Inline Add New Customer mini modal
  const handleOpenNewCustomerMiniModal = () => {
    setMiniCustName('');
    setMiniCustType('Regular / Account Customer');
    setMiniCustContact('');
    setMiniCustEmail('');
    setMiniCustPhone('');
    setMiniCustAddress('');
    setMiniCustCountry('India');
    setMiniCustState('Gujarat');
    setMiniCustGstin('');
    setMiniCustTaxId('');
    setIsNewCustomerMiniModalOpen(true);
  };

  // Save Inline Add New Customer
  const handleSaveMiniCustomer = async (e) => {
    e.preventDefault();
    if (!miniCustName.trim()) return;

    if (miniCustPhone.trim()) {
      const cleanedPhone = miniCustPhone.trim();
      if (cleanedPhone.length !== 10) {
        addToast('Phone number must be exactly 10 digits', 'error');
        return;
      }
      if (!/^[6-9]/.test(cleanedPhone)) {
        addToast('Phone number must start with 6, 7, 8, or 9', 'error');
        return;
      }
    }

    try {
      const created = await addCustomer({
        name: miniCustName.trim(),
        customerType: miniCustType,
        contactPerson: miniCustContact.trim() || undefined,
        email: miniCustEmail.trim() || undefined,
        phone: miniCustPhone.trim() || undefined,
        address: miniCustAddress.trim() || undefined,
        country: miniCustCountry,
        state: miniCustState.trim() || (miniCustCountry === 'India' ? 'Gujarat' : ''),
        gstin: miniCustCountry === 'India' ? (miniCustGstin.trim().toUpperCase() || undefined) : undefined,
        taxId: miniCustCountry !== 'India' ? (miniCustTaxId.trim() || undefined) : undefined,
      });

      if (created) {
        setSoCustomerId(created.id);
        setSoCustomerName(created.name);
        setSoGstin(created.gstin || '');
        setSoShippingAddress(created.address || '');
      }
      setIsNewCustomerMiniModalOpen(false);
    } catch (err) {
      console.error('Failed to create customer inline:', err);
    }
  };

  // Add line item to Sales Order form
  const handleAddSoItem = () => {
    const availableProd = activeProducts.find(p => !soItems.some(it => it.productId === p.id)) || activeProducts[0];
    setSoItems(prev => [
      ...prev,
      {
        id: generateLineId('so-item'),
        productId: availableProd ? availableProd.id : '',
        quantity: 1,
        unitPrice: availableProd ? availableProd.unitPrice : 0,
      },
    ]);
  };

  // Remove line item from Sales Order form
  const handleRemoveSoItem = (itemId) => {
    if (soItems.length <= 1) return;
    setSoItems(prev => prev.filter(it => it.id !== itemId));
  };

  // Update Sales Order Line Item
  const handleSoItemProductChange = (itemId, newProductId) => {
    const prod = activeProducts.find(p => p.id === newProductId);
    setSoItems(prev =>
      prev.map(item => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          productId: newProductId,
          unitPrice: prod ? prod.unitPrice : item.unitPrice,
        };
      })
    );
  };

  const handleSoItemQtyChange = (itemId, value) => {
    // Allow an empty field while typing; only accept whole numbers
    if (value !== '' && !/^\d+$/.test(value)) return;
    setSoItems(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, quantity: value === '' ? '' : parseInt(value, 10) } : item
      )
    );
  };

  const handleSoItemQtyBlur = (itemId) => {
    // When the field loses focus, an empty or 0 value becomes 1
    setSoItems(prev =>
      prev.map(item =>
        item.id === itemId && (!item.quantity || item.quantity < 1) ? { ...item, quantity: 1 } : item
      )
    );
  };

  const handleSoItemPriceChange = (itemId, unitPrice) => {
    setSoItems(prev =>
      prev.map(item => (item.id === itemId ? { ...item, unitPrice: Math.max(0, unitPrice || 0) } : item))
    );
  };

  // Sales Order Live Calculations
  const soSubtotal = soItems.reduce((acc, it) => acc + (it.quantity || 0) * (it.unitPrice || 0), 0);
  const numericSoDiscount = typeof soDiscountPercent === 'number' && soDiscountPercent > 0 ? soDiscountPercent : 0;
  const soDiscountAmount = (soSubtotal * numericSoDiscount) / 100;
  const soTotal = Math.max(0, Number((soSubtotal - soDiscountAmount).toFixed(2)));

  // Submit Sales Order
  const handleSubmitSalesOrder = (e) => {
    e.preventDefault();
    setSoError(null);

    if (!soCustomerName.trim()) {
      setSoError('Please select or specify a customer name.');
      return;
    }

    if (soItems.length === 0) {
      setSoError('At least one product line item is required.');
      return;
    }

    // Check each line item
    for (let i = 0; i < soItems.length; i++) {
      const item = soItems[i];
      if (!item.productId) {
        setSoError(`Row #${i + 1}: Please select a valid product.`);
        return;
      }
      if (item.quantity <= 0) {
        setSoError(`Row #${i + 1}: Quantity must be greater than zero.`);
        return;
      }
      if (item.unitPrice < 0) {
        setSoError(`Row #${i + 1}: Unit price cannot be negative.`);
        return;
      }
    }

    // Aggregate requested quantities per product to check overall stock sufficiency
    const requestedQuantities = {};
    for (const item of soItems) {
      requestedQuantities[item.productId] = (requestedQuantities[item.productId] || 0) + item.quantity;
    }

    for (const [productId, reqQty] of Object.entries(requestedQuantities)) {
      const product = activeProducts.find(p => p.id === productId);
      if (!product) {
        setSoError(`Product not found.`);
        return;
      }
      if (product.currentStock < reqQty) {
        setSoError(
          `Insufficient stock! "${product.name}" has only ${product.currentStock} units available in inventory, but ${reqQty} units are requested.`
        );
        return;
      }
    }

    const formattedItems = soItems.map(it => ({
      productId: it.productId,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      price: it.unitPrice,
    }));

    try {
      addSalesOrder({
        customerName: soCustomerName.trim(),
        customerId: soCustomerId || undefined,
        tradePartnerCompanyId: soTradePartnerCompanyId || undefined,
        gstin: soGstin.trim().toUpperCase() || undefined,
        customerType: selectedCustomer?.customerType || (soTradePartnerCompanyId ? 'Wholesale / B2B Customer' : 'Regular / Account Customer'),
        items: formattedItems,
        priority: soPriority,
        status: 'Confirmed',
        discountPercent: numericSoDiscount > 0 ? numericSoDiscount : undefined,
        shippingAddress: soShippingAddress.trim() || undefined,
        expectedDeliveryDate: soExpectedDeliveryDate || undefined,
        termsOfDelivery: soTermsOfDelivery.trim() || undefined,
        paymentTerms: soPaymentTerms.trim() || undefined,
        paymentMethod: soPaymentMethod,
        notes: soNotes.trim() || undefined,
      });
      setIsSalesModalOpen(false);
    } catch (err) {
      setSoError(err.message || 'Failed to create sales order');
    }
  };

  // ==========================================
  // Purchase Order Handlers
  // ==========================================
  const handleOpenPurchaseModal = () => {
    setPoError(null);
    setPoTradePartnerCompanyId('');
    const defaultSup = suppliers[0];
    if (defaultSup) {
      setPoSupplierId(defaultSup.id);
      setPoSupplierName(defaultSup.name);
      setPoSupplierType(defaultSup.supplierType || 'Manufacturer');
      setPoGstin(defaultSup.gstin || '');
      setPoBankAccountNumber(defaultSup.bankAccountNumber || '');
      setPoBankName(defaultSup.bankName || '');
      setPoBankIfsc(defaultSup.bankIfsc || '');
    } else {
      setPoSupplierId('');
      setPoSupplierName('Global Supplies Ltd');
      setPoSupplierType('Local / Direct Supplier');
      setPoGstin('');
      setPoBankAccountNumber('');
      setPoBankName('');
      setPoBankIfsc('');
    }

    const list = activeProducts.filter((p) => {
      if (!poSupplierId && !defaultSup) return true;
      const sid = defaultSup?.id || poSupplierId;
      if (!sid) return true;
      return p.supplierId === sid;
    });
    const firstProduct = list[0];

    setPoItems([
      {
        id: generateLineId('po-item'),
        productId: firstProduct ? firstProduct.id : '',
        quantity: 10,
        unitPrice: firstProduct ? firstProduct.unitPrice : 50,
      },
    ]);
    setPoPriority('Normal');
    setPoExpectedDate(getDefaultFutureDate(7));
    setPoShippingAddress(companyProfile.address || '');
    setPoTermsOfDelivery(companyProfile.defaultTermsOfDelivery || 'Door Delivery');
    setPoPaymentTerms(companyProfile.defaultPaymentTerms || 'Net 30 Days');
    setPoPaymentMethod('Bank Transfer');
    setPoNotes('');
    setIsPurchaseModalOpen(true);
  };

  const handleAddPoItem = () => {
    const availableProd =
      poProductsForSupplier.find((p) => !poItems.some((it) => it.productId === p.id)) ||
      poProductsForSupplier[0];
    setPoItems(prev => [
      ...prev,
      {
        id: generateLineId('po-item'),
        productId: availableProd ? availableProd.id : '',
        quantity: 10,
        unitPrice: availableProd ? availableProd.unitPrice : 50,
      },
    ]);
  };

  const handleRemovePoItem = (itemId) => {
    if (poItems.length <= 1) return;
    setPoItems(prev => prev.filter(it => it.id !== itemId));
  };

  const handlePoItemProductChange = (itemId, newProductId) => {
    const prod = poProductsForSupplier.find((p) => p.id === newProductId) || activeProducts.find((p) => p.id === newProductId);
    setPoItems(prev =>
      prev.map(item => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          productId: newProductId,
          unitPrice: prod ? prod.unitPrice : item.unitPrice,
        };
      })
    );
  };

  const handlePoItemQtyChange = (itemId, value) => {
    if (value !== '' && !/^\d+$/.test(value)) return;
    setPoItems(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, quantity: value === '' ? '' : parseInt(value, 10) } : item
      )
    );
  };

  const handlePoItemQtyBlur = (itemId) => {
    setPoItems(prev =>
      prev.map(item =>
        item.id === itemId && (!item.quantity || item.quantity < 1) ? { ...item, quantity: 1 } : item
      )
    );
  };

  const handlePoItemPriceChange = (itemId, unitPrice) => {
    setPoItems(prev =>
      prev.map(item => (item.id === itemId ? { ...item, unitPrice: Math.max(0, unitPrice || 0) } : item))
    );
  };

  // Purchase Order Live Calculations
  const poSubtotal = poItems.reduce((acc, it) => acc + (it.quantity || 0) * (it.unitPrice || 0), 0);
  const poTotal = Number(poSubtotal.toFixed(2));

  // Submit Purchase Order
  const handleSubmitPurchaseOrder = (e) => {
    e.preventDefault();
    setPoError(null);

    if (!poSupplierName.trim()) {
      setPoError('Please select or enter a valid supplier name.');
      return;
    }

    if (poItems.length === 0) {
      setPoError('At least one product line item is required.');
      return;
    }

    for (let i = 0; i < poItems.length; i++) {
      const item = poItems[i];
      if (!item.productId) {
        setPoError(`Row #${i + 1}: Please select a valid product.`);
        return;
      }
      if (item.quantity <= 0) {
        setPoError(`Row #${i + 1}: Quantity must be at least 1.`);
        return;
      }
      if (item.unitPrice < 0) {
        setPoError(`Row #${i + 1}: Unit price cannot be negative.`);
        return;
      }
    }

    const isBankApplicable = poSupplierType === 'Manufacturer' || poSupplierType === 'Authorized Distributor';
    if (isBankApplicable && poBankAccountNumber.trim()) {
      const cleanedAcc = poBankAccountNumber.trim();
      if (cleanedAcc.length < 9 || cleanedAcc.length > 18) {
        setPoError('Account number must be between 9 and 18 digits.');
        return;
      }
    }

    const formattedItems = poItems.map(it => ({
      productId: it.productId,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      price: it.unitPrice,
    }));

    try {
      addPurchaseOrder({
        supplierName: poSupplierName.trim(),
        supplierId: poSupplierId || undefined,
        tradePartnerCompanyId: poTradePartnerCompanyId || undefined,
        supplierType: poSupplierType,
        gstin: poGstin.trim().toUpperCase() || undefined,
        bankAccountNumber: poBankAccountNumber.trim() || undefined,
        bankName: poBankName.trim() || undefined,
        bankIfsc: poBankIfsc.trim().toUpperCase() || undefined,
        items: formattedItems,
        priority: poPriority,
        status: 'Ordered',
        shippingAddress: poShippingAddress.trim() || undefined,
        expectedDate: poExpectedDate || undefined,
        termsOfDelivery: poTermsOfDelivery.trim() || undefined,
        paymentTerms: poPaymentTerms.trim() || undefined,
        paymentMethod: poPaymentMethod,
        notes: poNotes.trim() || undefined,
      });
      setIsPurchaseModalOpen(false);
    } catch (err) {
      setPoError(err.message || 'Failed to create purchase order');
    }
  };

  // Status Badge Class Helper
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Draft':
        return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/40';
      case 'Confirmed':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
      case 'Processing':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'Shipped':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
      case 'Completed':
      case 'Received':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'Cancelled':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'PartiallyReceived':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'Ordered':
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
      default:
        return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/40';
    }
  };

  // Priority Badge Class Helper
  const getPriorityBadge = (priority) => {
    const p = priority || 'Normal';
    switch (p) {
      case 'Low':
        return 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30';
      case 'Normal':
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
      case 'High':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'Urgent':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/40 font-bold';
      default:
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    }
  };

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary">Orders Management</h1>
          <p className="text-xs text-theme-muted">
            Create multi-item customer sales orders and supplier purchase orders with full delivery & billing terms.
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'sales' ? (
            <button
              id="btn-create-sales-order"
              onClick={handleOpenSalesModal}
              className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl text-xs hover:bg-[#8ad100] transition flex items-center gap-2 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Sales Order
            </button>
          ) : (
            <button
              id="btn-create-purchase-order"
              onClick={handleOpenPurchaseModal}
              className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl text-xs hover:bg-[#8ad100] transition flex items-center gap-2 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Purchase Order
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-theme gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition font-bold text-xs cursor-pointer ${
            activeTab === 'sales'
              ? 'border-[#76B900] text-[#76B900]'
              : 'border-transparent text-theme-muted hover:text-theme-primary'
          }`}
        >
          <ShoppingCart className="w-4 h-4" /> Sales Orders ({salesOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('purchase')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition font-bold text-xs cursor-pointer ${
            activeTab === 'purchase'
              ? 'border-[#76B900] text-[#76B900]'
              : 'border-transparent text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Truck className="w-4 h-4" /> Purchase Orders ({purchaseOrders.length})
        </button>
      </div>

      {/* Content */}
      {activeTab === 'sales' ? (
        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Order #</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Line Items</th>
                  <th className="py-3.5 px-4">Delivery & Terms</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Billing Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme text-xs text-theme-primary">
                {salesOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-theme-muted">
                      No sales orders created yet. Click "Create Sales Order" to start.
                    </td>
                  </tr>
                ) : (
                  salesOrders.map(so => (
                    <tr key={so.id} className="hover:bg-theme-surface-hover transition">
                      <td className="py-3 px-4 font-mono font-bold text-[#76B900] whitespace-nowrap">
                        {so.orderNumber || so.soNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-theme-primary">{so.customerName}</div>
                        {so.shippingAddress && (
                          <div className="text-[10px] text-theme-muted line-clamp-1 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-2.5 h-2.5 shrink-0" />
                            {so.shippingAddress}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getPriorityBadge(
                            so.priority
                          )}`}
                        >
                          {so.priority || 'Normal'}
                        </span>
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="space-y-1">
                          {so.items.map((item, idx) => {
                            const p = products.find(prod => prod.id === item.productId);
                            const itemPrice = item.unitPrice || item.price || 0;
                            return (
                              <div key={idx} className="flex items-center justify-between gap-2 text-theme-muted">
                                <span className="font-medium text-theme-primary truncate max-w-[140px]">
                                  {p ? p.name : item.productId}
                                </span>
                                <span className="font-mono shrink-0 text-[11px]">
                                  {item.quantity} × {formatCurrency(itemPrice, code, sym)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-theme-muted text-[11px]">
                        {so.expectedDeliveryDate && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-theme-muted" />
                            <span>Due {so.expectedDeliveryDate}</span>
                          </div>
                        )}
                        {so.termsOfDelivery && (
                          <div className="text-[10px] text-[#76B900] font-medium mt-0.5 flex items-center gap-1">
                            <Truck className="w-2.5 h-2.5 shrink-0" />
                            <span>{so.termsOfDelivery}</span>
                          </div>
                        )}
                        {so.paymentTerms && (
                          <div className="text-[10px] text-theme-muted/80 mt-0.5">{so.paymentTerms}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-bold text-theme-primary">
                        <div>{formatCurrency(so.totalAmount, code, sym)}</div>
                        {so.discountPercent && so.discountPercent > 0 ? (
                          <span className="text-[10px] text-emerald-400 font-normal">
                            ({so.discountPercent}% off applied)
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border w-fit ${getStatusBadge(
                              so.status
                            )}`}
                          >
                            <CheckCircle className="w-2.5 h-2.5" /> {so.status}
                          </span>
                          <select
                            value={so.status}
                            disabled={isTerminalStatus(SO_TRANSITIONS, so.status)}
                            onChange={e => {
                              const next = e.target.value;
                              if (!canTransition(SO_TRANSITIONS, so.status, next)) {
                                addToast(`Cannot change status from ${so.status} to ${next}`, 'error');
                                return;
                              }
                              updateSalesOrderStatus(so.id, next);
                            }}
                            className="text-[10px] font-medium px-2 py-0.5 border border-theme rounded-md bg-theme-bg text-theme-primary focus:outline-none focus:border-[#76B900] w-fit disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {SO_STATUSES.map(s => (
                              <option
                                key={s.value}
                                value={s.value}
                                disabled={s.value !== so.status && !canTransition(SO_TRANSITIONS, so.status, s.value)}
                              >
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={async () => {
                            if (!companyProfile.businessName?.trim()) {
                              addToast('Please complete your Company Profile in Settings before generating invoices.', 'error');
                              return;
                            }
                            await generateProformaFromOrder(so.id);
                            if (onNavigateToInvoices) onNavigateToInvoices();
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-theme-surface-hover hover:bg-sky-500/20 hover:text-sky-400 border border-theme transition inline-flex items-center gap-1 text-theme-primary cursor-pointer"
                          title="Generate Proforma Invoice Quote"
                        >
                          <FileText className="w-3.5 h-3.5 text-sky-400" /> Proforma
                        </button>
                        <button
                          onClick={async () => {
                            if (!companyProfile.businessName?.trim()) {
                              addToast('Please complete your Company Profile in Settings before generating invoices.', 'error');
                              return;
                            }
                            await generateInvoiceFromOrder(so.id, 'Sales');
                            if (onNavigateToInvoices) onNavigateToInvoices();
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-theme-surface-hover hover:bg-[#76B900] hover:text-black border border-theme transition inline-flex items-center gap-1 text-theme-primary cursor-pointer"
                          title="Generate GST Tax Invoice"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#76B900]" /> Tax Invoice
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">PO #</th>
                  <th className="py-3.5 px-4">Supplier</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Line Items</th>
                  <th className="py-3.5 px-4">Expected Date & Terms</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme text-xs text-theme-primary">
                {purchaseOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-theme-muted">
                      No purchase orders created yet. Click "Create Purchase Order" to start.
                    </td>
                  </tr>
                ) : (
                  purchaseOrders.map(po => (
                    <tr key={po.id} className="hover:bg-theme-surface-hover transition">
                      <td className="py-3 px-4 font-mono font-bold text-[#76B900] whitespace-nowrap">
                        {po.orderNumber || po.poNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-theme-primary">{po.supplierName}</div>
                        {po.shippingAddress && (
                          <div className="text-[10px] text-theme-muted line-clamp-1 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-2.5 h-2.5 shrink-0" />
                            {po.shippingAddress}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getPriorityBadge(
                            po.priority
                          )}`}
                        >
                          {po.priority || 'Normal'}
                        </span>
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="space-y-1">
                          {po.items.map((item, idx) => {
                            const p = products.find(prod => prod.id === item.productId);
                            const itemPrice = item.unitPrice || item.price || 0;
                            return (
                              <div key={idx} className="flex items-center justify-between gap-2 text-theme-muted">
                                <span className="font-medium text-theme-primary truncate max-w-[140px]">
                                  {p ? p.name : item.productId}
                                </span>
                                <span className="font-mono shrink-0 text-[11px]">
                                  {item.quantity} × {formatCurrency(itemPrice, code, sym)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-theme-muted text-[11px]">
                        {po.expectedDate && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-theme-muted" />
                            <span>Expected {po.expectedDate}</span>
                          </div>
                        )}
                        {po.termsOfDelivery && (
                          <div className="text-[10px] text-[#76B900] font-medium mt-0.5 flex items-center gap-1">
                            <Truck className="w-2.5 h-2.5 shrink-0" />
                            <span>{po.termsOfDelivery}</span>
                          </div>
                        )}
                        {po.paymentTerms && (
                          <div className="text-[10px] text-theme-muted/80 mt-0.5">{po.paymentTerms}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-bold text-theme-primary">
                        {formatCurrency(po.totalAmount, code, sym)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border w-fit ${getStatusBadge(
                              po.status
                            )}`}
                          >
                            {po.status}
                          </span>
                          <select
                            value={po.status}
                            disabled={isTerminalStatus(PO_TRANSITIONS, po.status)}
                            onChange={e => {
                              const next = e.target.value;
                              if (!canTransition(PO_TRANSITIONS, po.status, next)) {
                                addToast(`Cannot change status from ${po.status} to ${next}`, 'error');
                                return;
                              }
                              updatePurchaseOrderStatus(po.id, next);
                            }}
                            className="text-[10px] font-medium px-2 py-0.5 border border-theme rounded-md bg-theme-bg text-theme-primary focus:outline-none focus:border-[#76B900] w-fit disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {PO_STATUSES.map(s => (
                              <option
                                key={s.value}
                                value={s.value}
                                disabled={s.value !== po.status && !canTransition(PO_TRANSITIONS, po.status, s.value)}
                              >
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={async () => {
                            if (!companyProfile.businessName?.trim()) {
                              addToast('Please complete your Company Profile in Settings before generating bills.', 'error');
                              return;
                            }
                            await generateInvoiceFromOrder(po.id, 'Purchase');
                            if (onNavigateToInvoices) onNavigateToInvoices();
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-theme-surface-hover hover:bg-[#76B900] hover:text-black border border-theme transition inline-flex items-center gap-1 text-theme-primary cursor-pointer"
                          title="Generate Purchase Bill"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#76B900]" /> Generate Bill
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MULTI-ITEM SALES ORDER CREATION MODAL */}
      {/* ========================================================================= */}
      {isSalesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-5 relative h-fit my-auto flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#76B900]/15 text-[#76B900] rounded-xl">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-theme-primary">Create Sales Order</h2>
                  <p className="text-[11px] text-theme-muted">
                    Build a multi-item sales order, adjust rates & discounts, and record terms.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSalesModalOpen(false)}
                className="p-1.5 text-theme-muted hover:text-theme-primary hover:bg-theme-surface-hover rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Banner */}
            {soError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-xl text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                <div>
                  <div className="font-bold">Order Validation Error</div>
                  <div className="text-[11px] opacity-90">{soError}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitSalesOrder} className="space-y-5 overflow-y-auto pr-1 flex-1 text-xs">
              {/* Section 1: Customer Selection & Details */}
              <div className="bg-theme-bg/60 p-4 border border-theme rounded-xl space-y-3">
                <div className="font-bold text-theme-primary text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-[#76B900]" /> 1. Customer Information
                  </span>
                  {selectedCustomer && (
                    <span className="text-[10px] text-theme-muted font-normal">
                      Balance: {formatCurrency(selectedCustomer.outstandingBalance || 0, code, sym)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-theme-muted font-semibold">Select Customer</label>
                      <button
                        type="button"
                        onClick={handleOpenNewCustomerMiniModal}
                        className="text-[11px] font-bold text-[#76B900] hover:text-[#8ad100] flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add New Customer
                      </button>
                    </div>
                    <select
                      value={soTradePartnerCompanyId ? `dir_${soTradePartnerCompanyId}` : soCustomerId}
                      onChange={e => {
                        const newId = e.target.value;
                        if (newId === '__ADD_NEW_CUSTOMER__') {
                          handleOpenNewCustomerMiniModal();
                          return;
                        }
                        if (newId.startsWith('dir_')) {
                          const dirId = newId.replace('dir_', '');
                          const partner = directoryCompanies.find(d => d.id === dirId);
                          setSoCustomerId('');
                          setSoTradePartnerCompanyId(dirId);
                          if (partner) {
                            setSoCustomerName(partner.businessName);
                            setSoGstin(partner.gstin || '');
                            setSoShippingAddress(partner.address || '');
                          }
                          return;
                        }
                        setSoTradePartnerCompanyId('');
                        setSoCustomerId(newId);
                        const cust = customers.find(c => c.id === newId);
                        if (cust) {
                          setSoCustomerName(cust.name);
                          setSoGstin(cust.gstin || '');
                          if (cust.shippingAddress || cust.address) {
                            setSoShippingAddress(cust.shippingAddress || cust.address || '');
                          }
                        } else {
                          setSoGstin('');
                        }
                      }}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      <option value="__ADD_NEW_CUSTOMER__" className="text-[#76B900] font-bold">
                        ➕ + Add New Customer
                      </option>
                      <optgroup label="Saved Customers">
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.state || 'Gujarat'})
                          </option>
                        ))}
                        <option value="">-- Custom / Walk-in Customer --</option>
                      </optgroup>
                      {directoryCompanies.length > 0 && (
                        <optgroup label="Inflix Network (Registered Companies)">
                          {directoryCompanies.map(comp => (
                            <option key={comp.id} value={`dir_${comp.id}`}>
                              🏢 {comp.businessName} {comp.gstin ? `(${comp.gstin})` : ''}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    {soTradePartnerCompanyId && (
                      <div className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">
                        <Building className="w-3 h-3 shrink-0" />
                        <span>Inflix Verified Network Partner • Real-time legal auto-fill enabled</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Customer Name</label>
                    <input
                      type="text"
                      value={soCustomerName}
                      onChange={e => setSoCustomerName(e.target.value)}
                      placeholder="Enter customer name..."
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                      required
                    />
                  </div>
                </div>

                {/* GSTIN and Customer Type row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                      <span>GSTIN / Tax ID</span>
                      <span className="text-[10px] text-theme-muted font-normal">Editable for this order</span>
                    </label>
                    <input
                      type="text"
                      value={soGstin}
                      onChange={e => setSoGstin(e.target.value.toUpperCase())}
                      placeholder="e.g. 24AAAAA0000A1Z5"
                      maxLength={15}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Customer Type</label>
                    <div className="h-[42px] flex items-center px-3 bg-theme-surface border border-theme rounded-xl">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        (selectedCustomer?.customerType === 'Wholesale / B2B Customer')
                          ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                          : 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                      }`}>
                        {selectedCustomer?.customerType || 'Regular / Account Customer'}
                      </span>
                      {selectedCustomer?.state && (
                        <span className="ml-auto text-[11px] text-theme-muted">
                          State: {selectedCustomer.state}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer extra contact preview */}
                {selectedCustomer && (selectedCustomer.address || selectedCustomer.email) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {selectedCustomer.address && (
                      <div className="text-[11px] text-theme-muted flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#76B900] shrink-0" />
                        <span className="truncate max-w-sm" title={selectedCustomer.address}>{selectedCustomer.address}</span>
                      </div>
                    )}
                    {selectedCustomer.email && (
                      <span className="text-[11px] text-theme-muted ml-auto font-mono">{selectedCustomer.email}</span>
                    )}
                  </div>
                )}

                {/* Customer Order History */}
                {selectedCustomer && soCustomerId && (
                  <OrderHistoryPanel
                    partyName={selectedCustomer.name}
                    partyId={selectedCustomer.id}
                    type="sales"
                    orders={customerOrderHistory}
                    products={products}
                    currentItems={soItems}
                    onUpdateItems={setSoItems}
                    sym={sym}
                    code={code}
                    addToast={addToast}
                    getStatusBadge={getStatusBadge}
                  />
                )}
              </div>

              {/* Section 2: Repeatable Multi-Line Items */}
              <div className="bg-theme-bg/60 p-4 border border-theme rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-theme-primary text-xs">2. Order Line Items</span>
                  <span className="text-[11px] text-theme-muted font-mono">{soItems.length} row(s)</span>
                </div>

                <div className="space-y-2.5">
                  {soItems.map((item, idx) => {
                    const lineTotal = (item.quantity || 0) * (item.unitPrice || 0);
                    const prod = activeProducts.find(p => p.id === item.productId);

                    return (
                      <div
                        key={item.id}
                        className="bg-theme-surface border border-theme rounded-xl p-3 grid grid-cols-12 gap-2.5 items-center hover:border-theme-muted/50 transition"
                      >
                        {/* Product Selection */}
                        <div className="col-span-12 sm:col-span-5">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">
                            Product #{idx + 1}
                          </label>
                          <select
                            value={item.productId}
                            onChange={e => handleSoItemProductChange(item.id, e.target.value)}
                            className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900] text-xs font-medium"
                            required
                          >
                            {poProductsForSupplier.length === 0 ? (
                              <option value="">No products for this supplier</option>
                            ) : (
                              poProductsForSupplier.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (Stock: {p.currentStock} {p.unit || 'pcs'})
                                </option>
                              ))
                            )}
                            {poSupplierId && poProductsForSupplier.length === 0 && (
                              <p className="text-[11px] text-amber-400 mt-1">
                                No products linked to this supplier. Set supplier on the product in Inventory, or choose Custom / Direct Supplier.
                              </p>
                            )}
                          </select>
                        </div>

                        {/* Quantity */}
                        <div className="col-span-4 sm:col-span-2">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">
                            Qty {prod ? `(Max ${prod.currentStock})` : ''}
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={e => handleSoItemQtyChange(item.id, e.target.value)}
                            onBlur={() => handleSoItemQtyBlur(item.id)}
                            className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900] text-xs font-mono font-bold text-center"
                            required
                          />
                        </div>

                        {/* Unit Price */}
                        <div className="col-span-4 sm:col-span-2">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">
                            Unit Price ({sym})
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={item.unitPrice}
                            onChange={e => handleSoItemPriceChange(item.id, parseFloat(e.target.value))}
                            className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900] text-xs font-mono"
                            required
                          />
                        </div>

                        {/* Line Total */}
                        <div className="col-span-3 sm:col-span-2">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">Line Total</label>
                          <div className="p-2 bg-theme-bg/80 border border-theme/60 rounded-lg text-xs font-mono font-bold text-theme-primary truncate">
                            {formatCurrency(lineTotal, code, sym)}
                          </div>
                        </div>

                        {/* Remove Row Button */}
                        <div className="col-span-1 flex items-end justify-center pb-0.5">
                          <button
                            type="button"
                            onClick={() => handleRemoveSoItem(item.id)}
                            disabled={soItems.length <= 1}
                            title={soItems.length <= 1 ? 'At least one item is required' : 'Remove row'}
                            className={`p-2 rounded-lg transition ${
                              soItems.length <= 1
                                ? 'text-theme-muted/30 cursor-not-allowed'
                                : 'text-rose-400 hover:bg-rose-500/20 cursor-pointer'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Row & Running Subtotal bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddSoItem}
                    className="px-3.5 py-2 bg-theme-surface hover:bg-[#76B900]/20 hover:text-[#76B900] border border-theme rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Line Item
                  </button>

                  <div className="text-right text-xs font-medium text-theme-muted">
                    Subtotal ({soItems.length} items):{' '}
                    <span className="font-mono font-bold text-theme-primary text-sm">
                      {formatCurrency(soSubtotal, code, sym)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 3: Order Details, Terms & Priority */}
              <div className="bg-theme-bg/60 p-4 border border-theme rounded-xl space-y-3">
                <span className="font-bold text-theme-primary text-xs">3. Delivery & Payment Terms</span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Priority</label>
                    <select
                      value={soPriority}
                      onChange={e => setSoPriority(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      <option value="Low">Low</option>
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Expected Delivery Date</label>
                    <input
                      type="date"
                      value={soExpectedDeliveryDate}
                      onChange={e => setSoExpectedDeliveryDate(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Discount % (Optional)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        placeholder="0"
                        value={soDiscountPercent}
                        onChange={e => setSoDiscountPercent(e.target.value === '' ? '' : parseFloat(e.target.value))}
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary pr-8 focus:outline-none focus:border-[#76B900]"
                      />
                      <Percent className="w-3.5 h-3.5 text-theme-muted absolute right-3 top-3.5 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Terms of Delivery</label>
                    <select
                      value={DELIVERY_TERMS_OPTIONS.includes(soTermsOfDelivery) ? soTermsOfDelivery : '__CUSTOM__'}
                      onChange={e => {
                        if (e.target.value !== '__CUSTOM__') {
                          setSoTermsOfDelivery(e.target.value);
                        } else {
                          setSoTermsOfDelivery('');
                        }
                      }}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {DELIVERY_TERMS_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="__CUSTOM__">Custom Delivery Terms...</option>
                    </select>
                    {!DELIVERY_TERMS_OPTIONS.includes(soTermsOfDelivery) && (
                      <input
                        type="text"
                        value={soTermsOfDelivery}
                        onChange={e => setSoTermsOfDelivery(e.target.value)}
                        placeholder="Enter custom delivery terms..."
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] mt-2"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Payment Terms</label>
                    <select
                      value={PAYMENT_TERMS_OPTIONS.includes(soPaymentTerms) ? soPaymentTerms : '__CUSTOM__'}
                      onChange={e => {
                        if (e.target.value !== '__CUSTOM__') {
                          setSoPaymentTerms(e.target.value);
                        } else {
                          setSoPaymentTerms('');
                        }
                      }}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {PAYMENT_TERMS_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="__CUSTOM__">Custom Payment Terms...</option>
                    </select>
                    {!PAYMENT_TERMS_OPTIONS.includes(soPaymentTerms) && (
                      <input
                        type="text"
                        value={soPaymentTerms}
                        onChange={e => setSoPaymentTerms(e.target.value)}
                        placeholder="Enter custom payment terms..."
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] mt-2"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Payment Method</label>
                    <select
                      value={soPaymentMethod}
                      onChange={e => setSoPaymentMethod(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="UPI">UPI</option>
                      <option value="Credit">Credit (30 Days)</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Shipping Address</label>
                    <textarea
                      rows={2}
                      value={soShippingAddress}
                      onChange={e => setSoShippingAddress(e.target.value)}
                      placeholder="Delivery site or warehouse address..."
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2 text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Order Remarks / Notes</label>
                    <textarea
                      rows={2}
                      value={soNotes}
                      onChange={e => setSoNotes(e.target.value)}
                      placeholder="Special packaging or dispatch instructions..."
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2 text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Summary Panel */}
              <div className="bg-theme-bg p-4 border border-theme rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-theme-muted flex items-center gap-4">
                    <span>
                      Items Subtotal:{' '}
                      <strong className="font-mono text-theme-primary">{formatCurrency(soSubtotal, code, sym)}</strong>
                    </span>
                    {numericSoDiscount > 0 && (
                      <span>
                        Discount ({numericSoDiscount}%):{' '}
                        <strong className="font-mono text-emerald-400">
                          -{formatCurrency(soDiscountAmount, code, sym)}
                        </strong>
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-theme-primary">
                    Total Order Value:{' '}
                    <span className="text-base text-[#76B900] font-mono font-black">
                      {formatCurrency(soTotal, code, sym)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsSalesModalOpen(false)}
                    className="px-4 py-2.5 border border-theme text-theme-muted hover:text-theme-primary rounded-xl hover:bg-theme-surface-hover font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] transition flex items-center gap-2 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" /> Confirm & Deduct Stock
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MULTI-ITEM PURCHASE ORDER CREATION MODAL */}
      {/* ========================================================================= */}
      {isPurchaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-5 relative h-fit my-auto flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#76B900]/15 text-[#76B900] rounded-xl">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-theme-primary">Create Purchase Order</h2>
                  <p className="text-[11px] text-theme-muted">
                    Issue an official PO to a vendor with multi-product line items and shipment terms.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPurchaseModalOpen(false)}
                className="p-1.5 text-theme-muted hover:text-theme-primary hover:bg-theme-surface-hover rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Banner */}
            {poError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-xl text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                <div>
                  <div className="font-bold">PO Validation Error</div>
                  <div className="text-[11px] opacity-90">{poError}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitPurchaseOrder} className="space-y-5 overflow-y-auto pr-1 flex-1 text-xs">
              {/* Section 1: Supplier Selection */}
              <div className="bg-theme-bg/60 p-4 border border-theme rounded-xl space-y-3">
                <div className="font-bold text-theme-primary text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#76B900]" /> 1. Supplier & Vendor Selection
                  </span>
                  {selectedSupplier && (
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      Supplier Rating: {selectedSupplier.rating || 95}%
                    </span>
                  )}
                </div>

                {/* 3-field inline group: Select Vendor | Vendor Type | Supplier Name */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Select Vendor</label>
                    <select
                      value={poTradePartnerCompanyId ? `dir_${poTradePartnerCompanyId}` : poSupplierId}
                      onChange={e => {
                        const newId = e.target.value;
                        if (newId.startsWith('dir_')) {
                          const dirId = newId.replace('dir_', '');
                          const partner = directoryCompanies.find(d => d.id === dirId);
                          setPoSupplierId('');
                          setPoTradePartnerCompanyId(dirId);
                          if (partner) {
                            setPoSupplierName(partner.businessName);
                            setPoSupplierType('Authorized Distributor');
                            setPoGstin(partner.gstin || '');
                            setPoShippingAddress(companyProfile.address || partner.address || '');
                          }
                          return;
                        }
                        setPoTradePartnerCompanyId('');
                        setPoSupplierId(newId);
                        const sup = suppliers.find(s => s.id === newId);
                        if (sup) {
                          setPoSupplierName(sup.name);
                          setPoSupplierType(sup.supplierType || 'Manufacturer');
                          setPoGstin(sup.gstin || '');
                          setPoBankAccountNumber(sup.bankAccountNumber || '');
                          setPoBankName(sup.bankName || '');
                          setPoBankIfsc(sup.bankIfsc || '');
                        } else {
                          setPoGstin('');
                          setPoSupplierType('Local / Direct Supplier');
                          setPoBankAccountNumber('');
                          setPoBankName('');
                          setPoBankIfsc('');
                        }
                        const allowed = !newId
                          ? activeProducts
                          : activeProducts.filter((p) => p.supplierId === newId);
                        const first = allowed[0];
                        setPoItems([
                          {
                            id: generateLineId('po-item'),
                            productId: first ? first.id : '',
                            quantity: 10,
                            unitPrice: first ? first.unitPrice : 0,
                          },
                        ]);
                      }
                      }
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      <optgroup label="Saved Suppliers">
                        {suppliers.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.state || 'Gujarat'})
                          </option>
                        ))}
                        <option value="">-- Custom / Direct Supplier --</option>
                      </optgroup>
                      {directoryCompanies.length > 0 && (
                        <optgroup label="Inflix Network (Registered Companies)">
                          {directoryCompanies.map(comp => (
                            <option key={comp.id} value={`dir_${comp.id}`}>
                              🏢 {comp.businessName} {comp.gstin ? `(${comp.gstin})` : ''}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    {poTradePartnerCompanyId && (
                      <div className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">
                        <Building className="w-3 h-3 shrink-0" />
                        <span>Inflix Verified Network Partner • Real-time legal auto-fill enabled</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Vendor Type</label>
                    <select
                      value={poSupplierType}
                      onChange={e => setPoSupplierType(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {SUPPLIER_TYPES.map(t => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Supplier Name</label>
                    <input
                      type="text"
                      value={poSupplierName}
                      onChange={e => setPoSupplierName(e.target.value)}
                      placeholder="Enter supplier company name..."
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                      required
                    />
                  </div>
                </div>

                {/* GSTIN & Origin / Contact info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                      <span>GSTIN / Tax ID</span>
                      <span className="text-[10px] text-theme-muted font-normal">Vendor Tax Number</span>
                    </label>
                    <input
                      type="text"
                      value={poGstin}
                      onChange={e => setPoGstin(e.target.value.toUpperCase())}
                      placeholder="e.g. 24AABCG1234F1Z9"
                      maxLength={15}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  {selectedSupplier && (
                    <div className="flex flex-col justify-end">
                      <div className="px-3 py-2 bg-theme-surface border border-theme rounded-xl text-[11px] text-theme-muted flex items-center justify-between">
                        <span><strong className="text-theme-primary">Origin:</strong> {selectedSupplier.state || companyProfile.state}</span>
                        {selectedSupplier.contactPerson && (
                          <span><strong className="text-theme-primary">Contact:</strong> {selectedSupplier.contactPerson}</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Conditional Bank Details for Manufacturer & Authorized Distributor */}
                {(poSupplierType === 'Manufacturer' || poSupplierType === 'Authorized Distributor') && (
                  <div className="p-3 bg-theme-surface border border-theme rounded-xl space-y-2.5 mt-2">
                    <span className="font-bold text-theme-primary text-xs flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#76B900]" /> Vendor Bank Details (For Invoice / Remittance)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-theme-muted mb-1 font-semibold">Bank Name</label>
                        <input
                          type="text"
                          value={poBankName}
                          onKeyDown={e => {
                            if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                            if (e.ctrlKey || e.metaKey) return;
                            if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                          }}
                          onChange={e => setPoBankName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                          onPaste={e => {
                            e.preventDefault();
                            const clean = (e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, '');
                            setPoBankName(clean);
                          }}
                          placeholder="e.g. HDFC Bank"
                          className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900]"
                        />
                      </div>
                      <div>
                        <label className="block text-theme-muted mb-1 font-semibold">Account Number</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={poBankAccountNumber}
                          onKeyDown={e => {
                            if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                            if (e.ctrlKey || e.metaKey) return;
                            if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                          }}
                          onChange={e => setPoBankAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 18))}
                          onPaste={e => {
                            e.preventDefault();
                            const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 18);
                            setPoBankAccountNumber(digits);
                          }}
                          placeholder="e.g. 50200012345678"
                          className="w-full bg-theme-bg border border-theme rounded-lg p-2 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                        />
                      </div>
                      <div>
                        <label className="block text-theme-muted mb-1 font-semibold">IFSC Code</label>
                        <input
                          type="text"
                          value={poBankIfsc}
                          onChange={e => setPoBankIfsc(e.target.value.toUpperCase())}
                          placeholder="e.g. HDFC0001234"
                          className="w-full bg-theme-bg border border-theme rounded-lg p-2 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Vendor Order History */}
                {selectedSupplier && poSupplierId && (
                  <OrderHistoryPanel
                    partyName={selectedSupplier.name}
                    partyId={selectedSupplier.id}
                    type="purchase"
                    orders={supplierOrderHistory}
                    products={products}
                    currentItems={poItems}
                    onUpdateItems={setPoItems}
                    sym={sym}
                    code={code}
                    addToast={addToast}
                    getStatusBadge={getStatusBadge}
                  />
                )}
              </div>

              {/* Section 2: Repeatable Line Items */}
              <div className="bg-theme-bg/60 p-4 border border-theme rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-theme-primary text-xs">2. Products & Procurement Quantities</span>
                  <span className="text-[11px] text-theme-muted font-mono">{poItems.length} line item(s)</span>
                </div>

                <div className="space-y-2.5">
                  {poItems.map((item, idx) => {
                    const lineTotal = (item.quantity || 0) * (item.unitPrice || 0);

                    return (
                      <div
                        key={item.id}
                        className="bg-theme-surface border border-theme rounded-xl p-3 grid grid-cols-12 gap-2.5 items-center hover:border-theme-muted/50 transition"
                      >
                        {/* Product */}
                        <div className="col-span-12 sm:col-span-5">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">
                            Product #{idx + 1}
                          </label>
                          <select
                            value={item.productId}
                            onChange={e => handlePoItemProductChange(item.id, e.target.value)}
                            className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900] text-xs font-medium"
                            required
                          >
                            {activeProducts.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} (Current Stock: {p.currentStock} {p.unit || 'pcs'})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Qty */}
                        <div className="col-span-4 sm:col-span-2">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">Order Qty</label>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={e => handlePoItemQtyChange(item.id, e.target.value)}
                            onBlur={() => handlePoItemQtyBlur(item.id)}
                            className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900] text-xs font-mono font-bold text-center"
                            required
                          />
                        </div>

                        {/* Unit Price */}
                        <div className="col-span-4 sm:col-span-2">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">
                            Est. Cost ({sym})
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={item.unitPrice}
                            onChange={e => handlePoItemPriceChange(item.id, parseFloat(e.target.value))}
                            className="w-full bg-theme-bg border border-theme rounded-lg p-2 text-theme-primary focus:outline-none focus:border-[#76B900] text-xs font-mono"
                            required
                          />
                        </div>

                        {/* Line Total */}
                        <div className="col-span-3 sm:col-span-2">
                          <label className="block text-[10px] text-theme-muted mb-1 font-semibold">Line Amount</label>
                          <div className="p-2 bg-theme-bg/80 border border-theme/60 rounded-lg text-xs font-mono font-bold text-theme-primary truncate">
                            {formatCurrency(lineTotal, code, sym)}
                          </div>
                        </div>

                        {/* Remove */}
                        <div className="col-span-1 flex items-end justify-center pb-0.5">
                          <button
                            type="button"
                            onClick={() => handleRemovePoItem(item.id)}
                            disabled={poItems.length <= 1}
                            title={poItems.length <= 1 ? 'At least one item is required' : 'Remove row'}
                            className={`p-2 rounded-lg transition ${
                              poItems.length <= 1
                                ? 'text-theme-muted/30 cursor-not-allowed'
                                : 'text-rose-400 hover:bg-rose-500/20 cursor-pointer'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Row Button & Subtotal */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddPoItem}
                    className="px-3.5 py-2 bg-theme-surface hover:bg-[#76B900]/20 hover:text-[#76B900] border border-theme rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Line Item
                  </button>

                  <div className="text-right text-xs font-medium text-theme-muted">
                    Total Estimated Cost:{' '}
                    <span className="font-mono font-bold text-theme-primary text-sm">
                      {formatCurrency(poTotal, code, sym)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 3: Priority & Terms */}
              <div className="bg-theme-bg/60 p-4 border border-theme rounded-xl space-y-3">
                <span className="font-bold text-theme-primary text-xs">3. Procurement & Dispatch Terms</span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Priority</label>
                    <select
                      value={poPriority}
                      onChange={e => setPoPriority(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      <option value="Low">Low</option>
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Expected Arrival Date</label>
                    <input
                      type="date"
                      value={poExpectedDate}
                      onChange={e => setPoExpectedDate(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    />
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Payment Method</label>
                    <select
                      value={poPaymentMethod}
                      onChange={e => setPoPaymentMethod(e.target.value)}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                      <option value="UPI">UPI</option>
                      <option value="Credit">Credit Account</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Terms of Delivery</label>
                    <select
                      value={DELIVERY_TERMS_OPTIONS.includes(poTermsOfDelivery) ? poTermsOfDelivery : '__CUSTOM__'}
                      onChange={e => {
                        if (e.target.value !== '__CUSTOM__') {
                          setPoTermsOfDelivery(e.target.value);
                        } else {
                          setPoTermsOfDelivery('');
                        }
                      }}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {DELIVERY_TERMS_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="__CUSTOM__">Custom Delivery Terms...</option>
                    </select>
                    {!DELIVERY_TERMS_OPTIONS.includes(poTermsOfDelivery) && (
                      <input
                        type="text"
                        value={poTermsOfDelivery}
                        onChange={e => setPoTermsOfDelivery(e.target.value)}
                        placeholder="Enter custom delivery terms..."
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] mt-2"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-theme-muted mb-1 font-semibold">Vendor Payment Terms</label>
                    <select
                      value={PAYMENT_TERMS_OPTIONS.includes(poPaymentTerms) ? poPaymentTerms : '__CUSTOM__'}
                      onChange={e => {
                        if (e.target.value !== '__CUSTOM__') {
                          setPoPaymentTerms(e.target.value);
                        } else {
                          setPoPaymentTerms('');
                        }
                      }}
                      className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {PAYMENT_TERMS_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="__CUSTOM__">Custom Payment Terms...</option>
                    </select>
                    {!PAYMENT_TERMS_OPTIONS.includes(poPaymentTerms) && (
                      <input
                        type="text"
                        value={poPaymentTerms}
                        onChange={e => setPoPaymentTerms(e.target.value)}
                        placeholder="Enter custom payment terms..."
                        className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] mt-2"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Receiving Warehouse / Address</label>
                  <input
                    type="text"
                    value={poShippingAddress}
                    onChange={e => setPoShippingAddress(e.target.value)}
                    placeholder="Destination warehouse or hub..."
                    className="w-full bg-theme-surface border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">PO Notes / Vendor Instructions</label>
                  <textarea
                    rows={2}
                    value={poNotes}
                    onChange={e => setPoNotes(e.target.value)}
                    placeholder="Attach QA requirements, delivery slot or packaging specifications..."
                    className="w-full bg-theme-surface border border-theme rounded-xl p-2 text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                  />
                </div>
              </div>

              {/* Section 4: Summary & Submit */}
              <div className="bg-theme-bg p-4 border border-theme rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-theme-muted">
                    Total Order Value ({poItems.length} line items):
                  </div>
                  <div className="text-base text-[#76B900] font-mono font-black">
                    {formatCurrency(poTotal, code, sym)}
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsPurchaseModalOpen(false)}
                    className="px-4 py-2.5 border border-theme text-theme-muted hover:text-theme-primary rounded-xl hover:bg-theme-surface-hover font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] transition flex items-center gap-2 shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
                  >
                    <Truck className="w-4 h-4" /> Issue Purchase Order
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* INLINE ADD NEW CUSTOMER MINI MODAL */}
      {/* ========================================================================= */}
      {isNewCustomerMiniModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-xs flex justify-center overflow-y-auto py-8 px-4">
          <div className="bg-theme-surface border border-theme rounded-2xl max-w-lg w-full p-6 shadow-2xl relative h-fit my-auto space-y-4">
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#76B900]/15 text-[#76B900] rounded-lg">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-theme-primary">Add New Customer</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewCustomerMiniModalOpen(false)}
                className="p-1 text-theme-muted hover:text-theme-primary rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMiniCustomer} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">
                    Customer Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={miniCustName}
                    onChange={e => setMiniCustName(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Customer Type</label>
                  <select
                    value={miniCustType}
                    onChange={e => setMiniCustType(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {CUSTOMER_TYPES.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Contact Person</label>
                  <input
                    type="text"
                    value={miniCustContact}
                    onChange={e => setMiniCustContact(e.target.value)}
                    placeholder="e.g. Wile E. Coyote"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Phone</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={miniCustPhone}
                    onKeyDown={e => {
                      if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                      if (e.ctrlKey || e.metaKey) return;
                      if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                    }}
                    onChange={e => setMiniCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    onPaste={e => {
                      e.preventDefault();
                      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 10);
                      setMiniCustPhone(digits);
                    }}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Email</label>
                <input
                  type="email"
                  value={miniCustEmail}
                  onChange={e => setMiniCustEmail(e.target.value)}
                  placeholder="orders@acme.com"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Address</label>
                <textarea
                  rows={2}
                  value={miniCustAddress}
                  onChange={e => setMiniCustAddress(e.target.value)}
                  placeholder="Full delivery / billing address..."
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Country</label>
                  <div className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary flex items-center justify-between font-medium">
                    <span>India</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">India Only</span>
                  </div>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">State / UT</label>
                  <select
                    value={miniCustState}
                    onChange={e => setMiniCustState(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    {INDIAN_STATES.map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold flex items-center justify-between">
                  <span>GSTIN</span>
                  <span className="text-[10px] text-theme-muted font-normal">15-char Tax Number</span>
                </label>
                <input
                  type="text"
                  value={miniCustGstin}
                  onChange={e => setMiniCustGstin(e.target.value.toUpperCase())}
                  maxLength={15}
                  placeholder="e.g. 24AAAAA0000A1Z5"
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 font-mono text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-theme">
                <button
                  type="button"
                  onClick={() => setIsNewCustomerMiniModalOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted rounded-xl hover:bg-theme-surface-hover font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#76B900] text-black font-bold rounded-xl hover:bg-[#8ad100] cursor-pointer shadow-md"
                >
                  Save & Select Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
