import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { formatCurrency } from '../utils/formatCurrency';

const initialCompanyProfile = {
  businessName: 'Inflix Logistics Pvt Ltd',
  country: 'India',
  taxRegime: 'GST_INDIA',
  currencyCode: 'INR',
  currencySymbol: '₹',
  gstin: '24ABCDE1234F1Z5', // TODO: replace with Inflix's real registered GSTIN before production use
  taxRegistrationNumber: '24ABCDE1234F1Z5', // TODO: replace with Inflix's real registered GSTIN before production use
  defaultVatRate: 20,
  defaultSalesTaxRate: 8,
  state: 'Gujarat',
  address: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
  email: 'billing@inflix.com',
  phone: '+91 98765 43210',
  bankName: 'HDFC Bank',
  bankAccountNumber: '50200012345678',
  bankIfsc: 'HDFC0001234',
  defaultTermsOfDelivery: 'Door Delivery',
  defaultPaymentTerms: 'Net 30 Days',
  transportationNote: 'Transportation will be extra, as actual.',
  declarationText: 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
  thankYouNote: 'Thank you for doing business with us!',
  authorizedSignatoryLabel: 'Authorised Signatory',
};

const initialWarehouses = [
  { id: 'wh-1', name: 'Main Distribution Center', location: 'Ahmedabad, Gujarat', capacity: 50000, isActive: true },
  { id: 'wh-2', name: 'West Coast Hub', location: 'Mumbai, Maharashtra', capacity: 35000, isActive: true },
  { id: 'wh-3', name: 'Southern Logistics Hub', location: 'Bengaluru, Karnataka', capacity: 25000, isActive: true },
];

const initialSuppliers = [
  { id: 'sup-1', name: 'Global Tech Supplies', contactPerson: 'John Miller', email: 'john@globaltech.com', phone: '555-0192', rating: 98, isActive: true, gstin: '24AABCG1234F1Z9', state: 'Gujarat', country: 'India', address: 'Plot 45, GIDC Naroda, Ahmedabad, Gujarat - 382330' },
  { id: 'sup-2', name: 'Nordic Furniture Ltd', contactPerson: 'Elena Rostova', email: 'elena@nordic.com', phone: '555-0184', rating: 92, isActive: true, gstin: '27AABCN5678E1Z4', state: 'Maharashtra', country: 'India', address: '78 MIDC Industrial Area, Pune, Maharashtra - 411018' },
  { id: 'sup-3', name: 'Apex Electronics', contactPerson: 'David Vance', email: 'david@apexelectronics.com', phone: '555-0147', rating: 95, isActive: true, gstin: '29AABCA9012D1Z1', state: 'Karnataka', country: 'India', address: '12 Electronic City, Phase 1, Bengaluru, Karnataka - 560100' },
];

const initialCustomers = [
  { id: 'cust-1', name: 'Acme Corp', contactPerson: 'Wile E. Coyote', email: 'orders@acme.com', phone: '555-9000', totalOrders: 12, outstandingBalance: 2495.00, isActive: true, gstin: '24AAACC1234A1Z1', state: 'Gujarat', country: 'India', address: 'Commercial Tower A, CG Road, Ahmedabad, Gujarat - 380009' },
  { id: 'cust-2', name: 'Stark Enterprises', contactPerson: 'Pepper Potts', email: 'procurement@stark.com', phone: '555-3000', totalOrders: 8, outstandingBalance: 12500.00, isActive: true, gstin: '27AAACS5678B1Z2', state: 'Maharashtra', country: 'India', address: 'Stark Tower, Bandra Kurla Complex, Mumbai, Maharashtra - 400051' },
  { id: 'cust-3', name: 'Wayne Enterprises', contactPerson: 'Lucius Fox', email: 'tech@wayne.com', phone: '555-4000', totalOrders: 15, outstandingBalance: 0.00, isActive: true, gstin: '29AAACW9012C1Z3', state: 'Karnataka', country: 'India', address: 'Wayne Plaza, MG Road, Bengaluru, Karnataka - 560001' },
];

const initialProducts = [
  { id: 'prod-1', sku: 'SKU-1001', name: 'Ergonomic Office Chair', category: 'Furniture', currentStock: 120, minStock: 20, unitPrice: 199.99, warehouseId: 'wh-1', unit: 'pcs', supplierId: 'sup-2', isActive: true, hsnCode: '9403', gstRate: 18 },
  { id: 'prod-2', sku: 'SKU-1002', name: 'Wireless Mechanical Keyboard', category: 'Electronics', currentStock: 85, minStock: 15, unitPrice: 89.50, warehouseId: 'wh-1', unit: 'pcs', supplierId: 'sup-1', isActive: true, hsnCode: '8471', gstRate: 18 },
  { id: 'prod-3', sku: 'SKU-1003', name: 'UltraWide Monitor 34"', category: 'Electronics', currentStock: 14, minStock: 10, unitPrice: 499.00, warehouseId: 'wh-2', unit: 'pcs', supplierId: 'sup-3', isActive: true, hsnCode: '8528', gstRate: 18 },
  { id: 'prod-4', sku: 'SKU-1004', name: 'Standing Desk Converter', category: 'Furniture', currentStock: 45, minStock: 10, unitPrice: 249.99, warehouseId: 'wh-2', unit: 'pcs', supplierId: 'sup-2', isActive: true, hsnCode: '9403', gstRate: 18 },
  { id: 'prod-5', sku: 'SKU-1005', name: 'USB-C Docking Station', category: 'Electronics', currentStock: 8, minStock: 15, unitPrice: 129.00, warehouseId: 'wh-3', unit: 'pcs', supplierId: 'sup-1', isActive: true, hsnCode: '8473', gstRate: 18 },
  { id: 'prod-6', sku: 'SKU-1006', name: 'Organic Cotton Work Polo', category: 'Apparel', currentStock: 150, minStock: 30, unitPrice: 24.50, warehouseId: 'wh-1', unit: 'pcs', supplierId: 'sup-1', isActive: true, hsnCode: '6105', gstRate: 5 },
  { id: 'prod-7', sku: 'SKU-1007', name: 'Artisan Dark Roast Coffee (1kg)', category: 'Food & Beverage', currentStock: 60, minStock: 15, unitPrice: 18.00, warehouseId: 'wh-1', unit: 'kg', supplierId: 'sup-2', isActive: true, hsnCode: '0901', gstRate: 5 },
  { id: 'prod-8', sku: 'SKU-1008', name: 'Thermal POS Receipt Rolls (Pack of 50)', category: 'Stationery', currentStock: 200, minStock: 40, unitPrice: 32.00, warehouseId: 'wh-3', unit: 'pack', supplierId: 'sup-3', isActive: true, hsnCode: '4811', gstRate: 12 },
  { id: 'prod-9', sku: 'SKU-1009', name: 'Enterprise Graphic Workstation', category: 'Hardware', currentStock: 6, minStock: 2, unitPrice: 2499.00, warehouseId: 'wh-2', unit: 'pcs', supplierId: 'sup-3', isActive: true, hsnCode: '8471', gstRate: 28 },
];

const initialUsers = [
  { id: 'usr-1', name: 'Alex Morgan', email: 'alex.morgan@company.com', department: 'Operations', status: 'Active', lastActive: 'Just now' },
  { id: 'usr-2', name: 'Sarah Chen', email: 'sarah.chen@company.com', department: 'Inventory', status: 'Active', lastActive: '10 mins ago' },
  { id: 'usr-3', name: 'Michael Scott', email: 'michael.scott@company.com', department: 'Logistics', status: 'Active', lastActive: '2 hours ago' },
  { id: 'usr-4', name: 'Emily Watson', email: 'emily.watson@company.com', department: 'Finance', status: 'Active', lastActive: 'Yesterday' },
];

const initialTransactions = [
  { id: 'tx-101', productId: 'prod-1', type: 'Stock In', quantity: 50, destinationWarehouseId: 'wh-1', date: '2026-08-01T10:30:00Z', notes: 'Initial stock load', performedBy: 'Alex Morgan', referenceNumber: 'ADJ-1001' },
  { id: 'tx-102', productId: 'prod-3', type: 'Sale', quantity: 5, sourceWarehouseId: 'wh-2', date: '2026-08-03T14:15:00Z', notes: 'Sales Order SO-1001', performedBy: 'Sarah Chen', referenceNumber: 'SO-1001' },
];

const initialActivityLogs = [
  { id: 'log-1', action: 'System Init', details: 'System initialized with demo dataset', userId: 'usr-1', userName: 'Alex Morgan', timestamp: '2026-08-01T08:00:00Z' },
  { id: 'log-2', action: 'Stock In', details: 'Added 50 units to Ergonomic Office Chair', userId: 'usr-1', userName: 'Alex Morgan', timestamp: '2026-08-01T10:30:00Z' },
];

const initialSalesOrders = [
  {
    id: 'so-1',
    orderNumber: 'SO-1001',
    soNumber: 'SO-1001',
    customerName: 'Acme Corp',
    customerId: 'cust-1',
    items: [{ productId: 'prod-3', quantity: 5, unitPrice: 499.00, price: 499.00 }],
    status: 'Completed',
    priority: 'Normal',
    totalAmount: 2495.00,
    shippingAddress: 'Commercial Tower A, CG Road, Ahmedabad, Gujarat',
    expectedDeliveryDate: '2026-08-10',
    paymentTerms: 'Net 30 Days',
    paymentMethod: 'Bank Transfer',
    createdAt: '2026-08-03',
    orderDate: '2026-08-03'
  }
];

const initialPurchaseOrders = [
  {
    id: 'po-1',
    orderNumber: 'PO-2001',
    poNumber: 'PO-2001',
    supplierName: 'Global Tech Supplies',
    supplierId: 'sup-1',
    items: [{ productId: 'prod-5', quantity: 20, unitPrice: 95.00, price: 95.00 }],
    status: 'Ordered',
    priority: 'Normal',
    totalAmount: 1900.00,
    shippingAddress: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
    createdAt: '2026-08-05',
    orderDate: '2026-08-05',
    expectedDate: '2026-08-12',
    paymentTerms: 'Net 30 Days',
    paymentMethod: 'Bank Transfer'
  }
];

const initialInvoices = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV/2526/0001',
    type: 'Sales',
    relatedOrderId: 'so-1',
    taxRegime: 'GST_INDIA',
    currencySymbol: '₹',
    currencyCode: 'INR',
    ourDetails: {
      name: 'Inflix Logistics Pvt Ltd',
      gstin: '24ABCDE1234F1Z5', // TODO: replace with Inflix's real registered GSTIN before production use
      state: 'Gujarat',
      billingAddress: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      address: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      email: 'billing@inflix.com',
      phone: '+91 98765 43210',
    },
    otherPartyDetails: {
      name: 'Acme Corp',
      gstin: '24AAACC1234A1Z1',
      state: 'Gujarat',
      billingAddress: 'Commercial Tower A, CG Road, Ahmedabad, Gujarat',
      address: 'Commercial Tower A, CG Road, Ahmedabad, Gujarat',
      contactPerson: 'Wile E. Coyote',
      contactPhone: '555-9000',
    },
    supplierDetails: {
      name: 'Inflix Logistics Pvt Ltd',
      gstin: '24ABCDE1234F1Z5', // TODO: replace with Inflix's real registered GSTIN before production use
      state: 'Gujarat',
      billingAddress: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      address: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
    },
    buyerDetails: {
      name: 'Acme Corp',
      gstin: '24AAACC1234A1Z1',
      state: 'Gujarat',
      billingAddress: 'Commercial Tower A, CG Road, Ahmedabad, Gujarat',
      address: 'Commercial Tower A, CG Road, Ahmedabad, Gujarat',
    },
    placeOfSupply: 'Gujarat',
    isInterState: false,
    items: [
      {
        productId: 'prod-3',
        description: 'UltraWide Monitor 34"',
        hsnCode: '8528',
        quantity: 5,
        unitPrice: 499.00,
        taxableValue: 2495.00,
        gstRate: 18,
        cgstAmount: 224.55,
        sgstAmount: 224.55,
        igstAmount: 0,
        taxRate: 18,
        taxAmount: 449.10,
        lineTotal: 2944.10,
      },
    ],
    totalTaxableValue: 2495.00,
    totalCgst: 224.55,
    totalSgst: 224.55,
    totalIgst: 0,
    totalTax: 449.10,
    roundOff: -0.10,
    totalAmount: 2944.00,
    status: 'Outstanding',
    amountPaid: 0,
    issueDate: '2026-08-03',
    dueDate: '2026-08-17',
    termsOfDelivery: 'Door Delivery',
    paymentTerms: 'Net 30 Days',
    transportationNote: 'Transportation will be extra, as actual.',
    declarationText: 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
    thankYouNote: 'Thank you for doing business with us!',
    authorizedSignatoryLabel: 'Authorised Signatory',
    notes: 'Payment due in 14 days.',
  },
];

const initialProformaInvoices = [
  {
    id: 'pi-1',
    proformaNumber: 'PRO/2526/0001',
    invoiceNumber: 'PRO/2526/0001',
    type: 'Sales',
    relatedOrderId: 'so-1',
    taxRegime: 'GST_INDIA',
    currencySymbol: '₹',
    currencyCode: 'INR',
    ourDetails: {
      name: 'Inflix Logistics Pvt Ltd',
      gstin: '24AAAAA0000A1Z5',
      state: 'Gujarat',
      billingAddress: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      address: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      email: 'billing@inflix.com',
      phone: '+91 98765 43210',
    },
    otherPartyDetails: {
      name: 'Stark Enterprises',
      gstin: '27AAACS5678B1Z2',
      state: 'Maharashtra',
      billingAddress: 'Stark Tower, BKC, Mumbai, Maharashtra',
      address: 'Stark Tower, BKC, Mumbai, Maharashtra',
      contactPerson: 'Pepper Potts',
      contactPhone: '555-3000',
    },
    supplierDetails: {
      name: 'Inflix Logistics Pvt Ltd',
      gstin: '24AAAAA0000A1Z5',
      state: 'Gujarat',
      billingAddress: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      address: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
    },
    buyerDetails: {
      name: 'Stark Enterprises',
      gstin: '27AAACS5678B1Z2',
      state: 'Maharashtra',
      billingAddress: 'Stark Tower, BKC, Mumbai, Maharashtra',
      address: 'Stark Tower, BKC, Mumbai, Maharashtra',
    },
    placeOfSupply: 'Maharashtra',
    isInterState: true,
    items: [
      {
        productId: 'prod-1',
        description: 'Ergonomic Office Chair',
        hsnCode: '9403',
        quantity: 10,
        unitPrice: 199.99,
        taxableValue: 1999.90,
        gstRate: 18,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 359.98,
        taxRate: 18,
        taxAmount: 359.98,
        lineTotal: 2359.88,
      },
    ],
    totalTaxableValue: 1999.90,
    totalCgst: 0,
    totalSgst: 0,
    totalIgst: 359.98,
    totalTax: 359.98,
    roundOff: 0.12,
    totalAmount: 2360.00,
    status: 'Sent',
    issueDate: '2026-08-05',
    validUntil: '2026-08-20',
    termsOfDelivery: 'Door Delivery',
    paymentTerms: 'Net 30 Days',
    transportationNote: 'Transportation will be extra, as actual.',
    thankYouNote: 'Thank you for doing business with us!',
    notes: 'Quotation valid for 15 days. Contact sales for bulk customisation.',
  },
];

const getAuthHeaders = () => {
  const token = localStorage.getItem('ims-token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const InventoryContext = createContext(undefined);

const defaultBlankCompanyProfile = {
  businessName: 'Inflix Logistics Pvt Ltd',
  country: 'India',
  taxRegime: 'GST_INDIA',
  currencyCode: 'INR',
  currencySymbol: '₹',
  gstin: '24ABCDE1234F1Z5', // TODO: replace with Inflix's real registered GSTIN before production use
  taxRegistrationNumber: '24ABCDE1234F1Z5', // TODO: replace with Inflix's real registered GSTIN before production use
  defaultVatRate: 20,
  defaultSalesTaxRate: 8,
  state: 'Gujarat',
  address: '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
  email: 'billing@inflix.com',
  phone: '+91 98765 43210',
  bankName: 'HDFC Bank',
  bankAccountNumber: '50200012345678',
  bankIfsc: 'HDFC0001234',
  defaultTermsOfDelivery: 'Door Delivery',
  defaultPaymentTerms: 'Net 30 Days',
  transportationNote: 'Transportation will be extra, as actual.',
  declarationText: 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
  thankYouNote: 'Thank you for doing business with us!',
  authorizedSignatoryLabel: 'Authorised Signatory',
};

export const InventoryProvider = ({ children }) => {
  const [companyProfile, setCompanyProfile] = useState(defaultBlankCompanyProfile);
  const [companyProfileLoaded, setCompanyProfileLoaded] = useState(false);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    const token = localStorage.getItem('ims-token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [logs, setLogs] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [dbStatus, setDbStatus] = useState({
    connected: false,
    dbName: null,
    host: null,
    storage: 'In-Memory',
    uri: null,
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem('ims-token');
    return Boolean(token && localStorage.getItem('ims-auth') === 'true');
  });

  const [invoices, setInvoices] = useState([]);
  const [proformaInvoices, setProformaInvoices] = useState([]);

  // Stable refs — prevent infinite hydrate loops (no dependency on currentUser identity)
  const currentUserRef = useRef(currentUser);
  const logoutRef = useRef(null);
  const fetchCompanyProfileRef = useRef(null);
  const hydrateLockRef = useRef(false);
  const lastHydrateAtRef = useRef(0);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const logout = useCallback(async (isSuspended = false, suppressToast = false) => {
    const token = localStorage.getItem('ims-token');
    if (!token && !isSuspended) return;
    const userSnapshot = currentUserRef.current;
    if (token && !isSuspended) {
      try {
        fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            userId: userSnapshot?.id,
            userName: userSnapshot?.name,
            companyId: userSnapshot?.companyId,
          }),
        }).catch(() => {});
      } catch (_) {}
    }

    hydrateLockRef.current = false;
    lastHydrateAtRef.current = 0;
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCompanyProfile(defaultBlankCompanyProfile);
    setProducts([]);
    setWarehouses([]);
    setSuppliers([]);
    setCustomers([]);
    setSalesOrders([]);
    setPurchaseOrders([]);
    setInvoices([]);
    setProformaInvoices([]);
    setTransactions([]);
    setLogs([]);
    setUsers([]);
    localStorage.removeItem('ims-auth');
    localStorage.removeItem('ims-token');
    localStorage.removeItem('ims-company-profile');
    localStorage.removeItem('ims-warehouses');
    localStorage.removeItem('ims-invoices');
    localStorage.removeItem('ims-proforma-invoices');
    sessionStorage.removeItem('profileReminderDismissed');
    if (!suppressToast) {
      if (isSuspended) {
        addToast('Your organization account has been suspended by system administrator. Access revoked.', 'error');
      } else {
        addToast('Logged out of Inflix', 'info');
      }
    }
  }, [addToast]);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  // Dedicated fetch for live company profile & plan details
  const fetchCompanyProfile = useCallback(async () => {
    const token = localStorage.getItem('ims-token');
    if (!token) return;
    try {
      const res = await fetch('/api/company-profile', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (res.status === 403) {
        const data = await res.json().catch(() => ({}));
        const activeToken = localStorage.getItem('ims-token');

        if (data.suspended === true && activeToken === token) {
          logoutRef.current?.(true);
        }

        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data) setCompanyProfile(data);
      }
    } catch (err) {
      console.error('Error fetching company profile:', err);
    }
  }, []);

  useEffect(() => {
    fetchCompanyProfileRef.current = fetchCompanyProfile;
  }, [fetchCompanyProfile]);

  // load company data
  const loadCompanyProfile = useCallback(async () => {
    setCompanyProfileLoaded(false);

    try {
      await fetchCompanyProfile();
    } finally {
      setCompanyProfileLoaded(true);
    }
  }, [fetchCompanyProfile]);

  // Hydrate all data from backend API (ONCE per session — no SSE)
  const fetchInitialData = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force) {
      if (hydrateLockRef.current) {
        console.log('[Inflix] hydrate skipped — already completed this session');
        return;
      }
      if (now - lastHydrateAtRef.current < 3000) {
        console.log('[Inflix] hydrate skipped — rate limit');
        return;
      }
    }
    hydrateLockRef.current = true;
    lastHydrateAtRef.current = now;

    try {
      const headers = { ...getAuthHeaders(), 'Cache-Control': 'no-cache' };

      try {
        const res = await fetch('/api/db-status', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data) setDbStatus(data);
        }
      } catch (err) {
        console.error('[Inflix] db-status failed — is backend running? (npm run server)', err);
      }

      const token = localStorage.getItem('ims-token');
      if (!token) return;

      try {
        const res = await fetch('/api/auth/me', { headers, cache: 'no-store' });
        if (res.status === 403) {
          const data = await res.json().catch(() => ({}));
          const activeToken = localStorage.getItem('ims-token');

          if (data.suspended === true && activeToken === token) {
            logoutRef.current?.(true);
          }

          return;
        }
        if (res.status === 401) {
          logoutRef.current?.(false);
          return;
        }
        if (res.ok) {
          const user = await res.json();
          if (user) {
            setCurrentUser(prev => {
              if (
                prev &&
                prev.id === user.id &&
                prev.email === user.email &&
                prev.companyId === user.companyId &&
                prev.name === user.name
              ) {
                return prev;
              }
              return user;
            });
            setIsAuthenticated(true);
            localStorage.setItem('ims-auth', 'true');
          }
        }
      } catch (_) {}

      await loadCompanyProfile();
      await fetchCompanyProfileRef.current?.();

      const load = async (url, setter) => {
        try {
          const res = await fetch(url, { headers, cache: 'no-store' });
          if (!res.ok) return;
          const data = await res.json();
          if (Array.isArray(data)) setter(data);
        } catch (_) {}
      };

      await Promise.all([
        load('/api/products', setProducts),
        load('/api/warehouses', setWarehouses),
        load('/api/suppliers', setSuppliers),
        load('/api/customers', setCustomers),
        load('/api/users', setUsers),
        load('/api/sales-orders', setSalesOrders),
        load('/api/purchase-orders', setPurchaseOrders),
        load('/api/invoices', setInvoices),
        load('/api/proformas', setProformaInvoices),
        load('/api/transactions', setTransactions),
        load('/api/logs', setLogs),
      ]);
    } catch (err) {
      console.error('Error hydrating data from API:', err);
    } finally {
      hydrateLockRef.current = true;
    }
  }, [loadCompanyProfile]);

  // Mount once: load data. No EventSource / SSE.
  useEffect(() => {
    fetchInitialData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // SSE REMOVED — support & admin work via normal REST when user opens those pages.
  // Future enhancement: optional real-time notifications (SSE) for suspend / support-reply only.


  // Connect to MongoDB function for UI
  const connectMongo = async (uri) => {
    try {
      const res = await fetch('/api/db/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uri }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      setDbStatus({
        connected: true,
        dbName: data.dbName,
        host: data.host,
        storage: 'MongoDB',
        uri: uri.replace(/:([^:@]+)@/, ':****@'),
      });
      addToast(`Connected to MongoDB database "${data.dbName}"`, 'success');
      hydrateLockRef.current = false;
      lastHydrateAtRef.current = 0;
      await fetchInitialData(true);
      return data;
    } catch (err) {
      console.error('MongoDB connect error:', err);
      addToast(`Failed to connect to MongoDB: ${err.message}`, 'error');
      throw err;
    }
  };

  const logActivity = (action, details, actor = null) => {
    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      action,
      details,
      userId: currentUser?.id || 'system',
      userName: currentUser?.name || 'System',
      timestamp: new Date().toISOString(),
    };
    setLogs(prev => [newLog, ...prev]);
    fetch('/api/logs', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newLog),
    }).catch(() => {});
  };

  const addTransaction = (txData) => {
    const newTx = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: new Date().toISOString(),
      performedBy: currentUser?.name || 'Alex Morgan',
    };
    setTransactions(prev => [newTx, ...prev]);
    fetch('/api/transactions', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newTx),
    }).catch(() => {});
  };

  const login = async (email, password) => {
    if (!email || !password) {
      addToast('Please enter both email and password', 'error');
      return { success: false, error: 'Email and password are required' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data.error || 'Invalid email or password';
        addToast(errMsg, 'error');
        return { success: false, error: errMsg };
      }

      if (data.isSuperAdmin) {
        localStorage.setItem('superAdminToken', data.token);
        localStorage.setItem('inflix-superadmin-token', data.token);
        localStorage.removeItem('ims-token');
        localStorage.removeItem('ims-auth');
        setIsAuthenticated(false);
        addToast('Super Admin authenticated successfully', 'success');
        return { success: true, isSuperAdmin: true, user: data.superAdmin || data.user };
      }

      localStorage.removeItem('superAdminToken');
      localStorage.removeItem('inflix-superadmin-token');
      if (data.token) {
        localStorage.setItem('ims-token', data.token);
      }
      localStorage.setItem('ims-auth', 'true');
      if (data.user) {
        setCurrentUser(data.user);
        setUsers(prev => prev.some(u => u.id === data.user.id) ? prev : [...prev, data.user]);
      }
      setIsAuthenticated(true);
      addToast('Logged in successfully', 'success');
      logActivity('User Login', `User logged in: ${data.user?.email || email}`);
      hydrateLockRef.current = false;
      lastHydrateAtRef.current = 0;
      await fetchInitialData(true);
      return { success: true, isSuperAdmin: false, user: data.user };
    } catch (e) {
      const errMsg = 'Network error or server unreachable';
      addToast(errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  const register = async (name, email, password, department = 'Operations', planId = 'plan-starter', companyName = '', contactNumber = '') => {
    if (!name || !email || !password) {
      addToast('Please fill in all required fields', 'error');
      return { success: false, error: 'All fields are required' };
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          department,
          planId,
          companyName: companyName ? companyName.trim() : undefined,
          contactNumber: contactNumber ? contactNumber.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data.error || 'Registration failed';
        addToast(errMsg, 'error');
        return { success: false, error: errMsg };
      }

      if (data.token) {
        localStorage.setItem('ims-token', data.token);
      }
      localStorage.setItem('ims-auth', 'true');
      if (data.user) {
        setCurrentUser(data.user);
        setUsers(prev => prev.some(u => u.id === data.user.id) ? prev : [...prev, data.user]);
      }
      setIsAuthenticated(true);
      addToast(`Account created for ${data.user?.name || name}`, 'success');
      logActivity('User Register', `Registered user ${name} (${email}) with plan ${planId}`, data.user || { name });
      hydrateLockRef.current = false;
      lastHydrateAtRef.current = 0;
      await fetchInitialData(true);
      return { success: true, user: data.user };
    } catch (err) {
      console.error('Registration failed:', err);
      const errMsg = 'Network error during registration';
      addToast(errMsg, 'error');
      return { success: false, error: errMsg };
    }
  };

  const selectPlan = async (planId, billingCycle = 'monthly') => {
    try {
      const res = await fetch('/api/company/select-plan', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ planId, billingCycle }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errMsg = data.error || 'Failed to update plan';
        addToast(errMsg, 'error');
        return { success: false, error: errMsg };
      }

      await fetchCompanyProfile();
      addToast(data.message || `You're now on the ${planId} plan`, 'success');
      return { success: true, company: data.company };
    } catch (err) {
      addToast('Network error updating subscription plan', 'error');
      return { success: false, error: err.message };
    }
  };
  
  const updateCompanyProfile = async (updated) => {
    const prevProfile = { ...companyProfile };
    setCompanyProfile(prev => ({ ...prev, ...updated }));
    addToast('Company GST Profile updated', 'success');
    logActivity('Update Company Profile', 'Updated company & GST billing configuration');

    try {
      const res = await fetch('/api/company-profile', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update company profile on backend:', err);
      setCompanyProfile(prevProfile);
      addToast('Error: Failed to save company profile to server. Rolled back.', 'error');
    }
  };

  const updateProfile = async (updatedData) => {
    const previousUser = { ...currentUser };
    const previousUsers = [...users];
    setCurrentUser(prev => ({ ...prev, ...updatedData }));
    setUsers(prev => prev.map(u => (u.id === currentUser?.id ? { ...u, ...updatedData } : u)));
    addToast('Profile updated successfully', 'success');
    logActivity('Update Profile', `Updated profile information for ${updatedData.name}`);

    try {
      const res = await fetch(`/api/users/${currentUser?.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to persist profile update to backend:', err);
      setCurrentUser(previousUser);
      setUsers(previousUsers);
      addToast('Error: Failed to save profile updates on server. Rolled back.', 'error');
    }
  };

  const addWarehouse = async (data) => {
    const newWarehouse = { ...data, id: `wh-${Date.now()}`, isActive: true };
    const prevWarehouses = [...warehouses];
    setWarehouses(prev => [...prev, newWarehouse]);

    try {
      const res = await fetch('/api/warehouses', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newWarehouse),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded ${res.status}`);
      }
      addToast(`Warehouse "${newWarehouse.name}" added`, 'success');
      logActivity('Add Warehouse', `Added warehouse ${newWarehouse.name} (${newWarehouse.location})`);
      return newWarehouse;
    } catch (err) {
      console.error('Failed to persist warehouse to backend:', err);
      setWarehouses(prevWarehouses);
      addToast(err.message || 'Error: Failed to save warehouse to server. Rolled back.', 'error');
      throw err;
    }
  };

  const addUser = async (userData) => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData),
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(resData.error || `Failed to create user account (Status: ${res.status})`);
      }
      setUsers(prev => [...prev, resData]);
      addToast(`User "${resData.name}" added successfully`, 'success');
      logActivity('Add User', `Created user account for ${resData.name} (${resData.email})`);
      return resData;
    } catch (err) {
      console.error('Failed to create user:', err);
      addToast(err.message || 'Error creating user account.', 'error');
      throw err;
    }
  };

  const deleteUser = async (userId) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(resData.error || 'Failed to delete user');
      }
      setUsers(prev => prev.filter(user => user.id !== userId));
      addToast('User deleted successfully', 'success');
      logActivity('Delete User', `Deleted user account with ID ${userId}`);
      return true;
    } catch (err) {
      console.error('Failed to delete user:', err);
      addToast(err.message || 'Error deleting user.', 'error');
      throw err;
    }
  };

  const updateWarehouse = async (id, data) => {
    const prevWarehouses = [...warehouses];
    setWarehouses(prev => prev.map(w => (w.id === id ? { ...w, ...data } : w)));
    addToast('Warehouse updated', 'success');
    logActivity('Update Warehouse', `Updated warehouse ${id}`);

    try {
      const res = await fetch(`/api/warehouses/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update warehouse on backend:', err);
      setWarehouses(prevWarehouses);
      addToast('Error: Failed to update warehouse on server. Rolled back.', 'error');
    }
  };

  const deleteWarehouse = async (id) => {
    const inUse = products.some(p => p.warehouseId === id && p.isActive !== false);
    if (inUse) {
      addToast('Cannot deactivate: products are still assigned to this warehouse. Reassign them first.', 'error');
      return;
    }
    const prevWarehouses = [...warehouses];
    setWarehouses(prev => prev.map(w => (w.id === id ? { ...w, isActive: false } : w)));
    addToast('Warehouse deactivated', 'success');
    logActivity('Deactivate Warehouse', `Deactivated warehouse ${id}`);

    try {
      const res = await fetch(`/api/warehouses/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded ${res.status}`);
      }
    } catch (err) {
      console.error('Failed to deactivate warehouse on backend:', err);
      setWarehouses(prevWarehouses);
      addToast(`Error: ${err.message}. Rolled back.`, 'error');
    }
  };

  const addProduct = async (productData) => {
    const newProduct = {
      hsnCode: '8471',
      gstRate: 18,
      unit: 'pcs',
      ...productData,
      id: `prod-${Date.now()}`,
      isActive: true,
    };
    const prevProducts = [...products];
    setProducts(prev => [...prev, newProduct]);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newProduct),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded ${res.status}`);
      }
      addToast(`Product "${newProduct.name}" added`, 'success');
      logActivity('Add Product', `Added product ${newProduct.name} (${newProduct.sku})`);
      return newProduct;
    } catch (err) {
      console.error('Failed to persist product to backend:', err);
      setProducts(prevProducts);
      addToast(err.message || 'Error: Failed to save product to server. Rolled back.', 'error');
      throw err;
    }
  };

  const updateProduct = async (id, productData) => {
    const prevProducts = [...products];
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...productData } : p)));
    const product = products.find(p => p.id === id);
    addToast(`Product updated`, 'success');
    logActivity('Update Product', `Updated product ${product ? product.name : id}`);

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update product on backend:', err);
      setProducts(prevProducts);
      addToast('Error: Failed to update product on server. Rolled back.', 'error');
    }
  };

  const deleteProduct = async (id) => {
    const prevProducts = [...products];
    const product = products.find(p => p.id === id);
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, isActive: false } : p)));
    addToast(`Product "${product?.name || id}" deactivated`, 'info');
    logActivity('Deactivate Product', `Deactivated product ${product ? product.name : id}`);

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to deactivate product on backend:', err);
      setProducts(prevProducts);
      addToast('Error: Failed to deactivate product on server. Rolled back.', 'error');
    }
  };

  const addSupplier = async (supplierData) => {
    const newSupplier = {
      state: 'Gujarat',
      country: 'India',
      supplierType: 'Manufacturer',
      ...supplierData,
      id: `sup-${Date.now()}`,
      isActive: true,
      rating: 95,
    };
    const prevSuppliers = [...suppliers];
    setSuppliers(prev => [...prev, newSupplier]);
    addToast(`Supplier "${newSupplier.name}" added`, 'success');
    logActivity('Add Supplier', `Added supplier ${newSupplier.name}`);

    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newSupplier),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to persist supplier to backend:', err);
      setSuppliers(prevSuppliers);
      addToast('Error: Failed to save supplier to server. Rolled back.', 'error');
    }
    return newSupplier;
  };

  const updateSupplier = async (id, supplierData) => {
    const prevSuppliers = [...suppliers];
    setSuppliers(prev => prev.map(s => (s.id === id ? { ...s, ...supplierData } : s)));
    addToast(`Supplier updated`, 'success');

    try {
      const res = await fetch(`/api/suppliers/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(supplierData),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update supplier on backend:', err);
      setSuppliers(prevSuppliers);
      addToast('Error: Failed to update supplier on server. Rolled back.', 'error');
    }
  };

  const deleteSupplier = async (id) => {
    const prevSuppliers = [...suppliers];
    const sup = suppliers.find(s => s.id === id);
    setSuppliers(prev => prev.map(s => (s.id === id ? { ...s, isActive: false } : s)));
    addToast(`Supplier "${sup?.name || id}" deactivated`, 'info');

    try {
      const res = await fetch(`/api/suppliers/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to deactivate supplier on backend:', err);
      setSuppliers(prevSuppliers);
      addToast('Error: Failed to deactivate supplier on server. Rolled back.', 'error');
    }
  };

  const addCustomer = async (customerData) => {
    const newCustomer = {
      state: 'Gujarat',
      country: 'India',
      customerType: 'Regular / Account Customer',
      totalOrders: 0,
      outstandingBalance: 0,
      isActive: true,
      ...customerData,
      id: `cust-${Date.now()}`,
    };
    const prevCustomers = [...customers];
    setCustomers(prev => [...prev, newCustomer]);
    addToast(`Customer "${newCustomer.name}" added`, 'success');
    logActivity('Add Customer', `Added customer ${newCustomer.name}`);

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newCustomer),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to persist customer to backend:', err);
      setCustomers(prevCustomers);
      addToast('Error: Failed to save customer to server. Rolled back.', 'error');
    }
    return newCustomer;
  };

  const updateCustomer = async (id, customerData) => {
    const prevCustomers = [...customers];
    setCustomers(prev => prev.map(c => (c.id === id ? { ...c, ...customerData } : c)));
    addToast(`Customer updated`, 'success');

    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(customerData),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update customer on backend:', err);
      setCustomers(prevCustomers);
      addToast('Error: Failed to update customer on server. Rolled back.', 'error');
    }
  };

  const deleteCustomer = async (id) => {
    const prevCustomers = [...customers];
    const cust = customers.find(c => c.id === id);
    setCustomers(prev => prev.map(c => (c.id === id ? { ...c, isActive: false } : c)));
    addToast(`Customer "${cust?.name || id}" deactivated`, 'info');

    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to deactivate customer on backend:', err);
      setCustomers(prevCustomers);
      addToast('Error: Failed to deactivate customer on server. Rolled back.', 'error');
    }
  };

  const generateInvoiceFromOrder = async (orderId, orderType, dueInDays = 14) => {
    const existing = invoices.find(
      (i) => i.relatedOrderId === orderId && i.type === orderType
    );
    if (existing) {
      addToast(
        `${orderType === 'Purchase' ? 'Bill' : 'Invoice'} ${existing.invoiceNumber} already exists for this order`,
        'info'
      );
      return existing;
    }

    // Prefer SO → Proforma → Convert path for Sales
    if (orderType === 'Sales') {
      const openProforma = proformaInvoices.find(
        (p) =>
          p.relatedOrderId === orderId &&
          p.status !== 'Converted' &&
          p.status !== 'Cancelled'
      );
      if (openProforma) {
        addToast(
          'A proforma already exists for this order. Convert it to a tax invoice instead of creating another invoice.',
          'error'
        );
        return null;
      }
    }

    const nextSeq = invoices.filter(i => i.type === orderType).length + 1;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const startYear = month >= 4 ? year : year - 1;
    const endYear = startYear + 1;
    const fyStr = `${String(startYear).slice(-2)}${String(endYear).slice(-2)}`;
    const prefix = orderType === 'Purchase' ? 'BILL' : 'INV';
    const invoiceNumber = `${prefix}/${fyStr}/${String(nextSeq).padStart(4, '0')}`;

    let ourDetails;
    let otherPartyDetails;
    let supplierDetails;
    let buyerDetails;
    let orderItems = [];
    let sourceOrder = null;

    ourDetails = {
      name: companyProfile.businessName || 'Inflix Logistics Pvt Ltd',
      gstin: companyProfile.gstin || companyProfile.taxRegistrationNumber || '24ABCDE1234F1Z5',
      taxId: companyProfile.gstin || companyProfile.taxRegistrationNumber || '24ABCDE1234F1Z5',
      state: companyProfile.state || 'Gujarat',
      billingAddress: companyProfile.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      address: companyProfile.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      email: companyProfile.email || 'billing@inflix.com',
      phone: companyProfile.phone || '+91 98765 43210',
      bankName: companyProfile.bankName || 'HDFC Bank',
      bankAccountNumber: companyProfile.bankAccountNumber || '50200012345678',
      bankIfsc: companyProfile.bankIfsc || 'HDFC0001234',
      pan: companyProfile.pan || 'ABCDE1234F',
    };

    if (orderType === 'Sales') {
      const order = salesOrders.find(o => o.id === orderId);
      if (!order) throw new Error('Sales order not found');
      sourceOrder = order;
      orderItems = order.items;
      const customer = customers.find(c => c.id === order.customerId || c.name === order.customerName);
      
      const orderGstin = (order.gstin || '').trim();
      const customerGstin = (customer?.gstin || '').trim();
      const resolvedGstin = orderGstin || customerGstin || '';

      const orderShippingAddress = (order.shippingAddress || '').trim();
      const customerShippingAddress = (customer?.shippingAddress || '').trim();
      const customerBillingAddress = (customer?.address || '').trim();
      const resolvedShippingAddress = orderShippingAddress || customerShippingAddress || customerBillingAddress || '';

      otherPartyDetails = {
        name: order.customerName || customer?.name || 'Walk-in Customer',
        gstin: resolvedGstin,
        customerType: order.customerType || customer?.customerType || 'Regular / Account Customer',
        taxId: resolvedGstin || customer?.taxId || '',
        country: customer?.country || 'India',
        state: customer?.state || companyProfile.state || 'Gujarat',
        billingAddress: customerBillingAddress || resolvedShippingAddress || '',
        address: customerBillingAddress || resolvedShippingAddress || '',
        shippingAddress: resolvedShippingAddress,
        contactPerson: customer?.contactPerson,
        contactPhone: customer?.phone,
        contactEmail: customer?.email,
      };

      supplierDetails = { ...ourDetails };
      buyerDetails = { ...otherPartyDetails };
    } else {
      const order = purchaseOrders.find(o => o.id === orderId);
      if (!order) throw new Error('Purchase order not found');
      sourceOrder = order;
      orderItems = order.items;
      const supplier = suppliers.find(s => s.id === order.supplierId || s.name === order.supplierName);
      
      const orderGstin = (order.gstin || '').trim();
      const supplierGstin = (supplier?.gstin || '').trim();
      const resolvedGstin = orderGstin || supplierGstin || '';

      const orderAddress = (order.shippingAddress || '').trim();
      const supplierAddress = (supplier?.address || '').trim();
      const resolvedAddress = supplierAddress || orderAddress || '';

      otherPartyDetails = {
        name: order.supplierName || supplier?.name || 'Direct Supplier',
        gstin: resolvedGstin,
        supplierType: order.supplierType || supplier?.supplierType || 'Manufacturer',
        bankAccountNumber: order.bankAccountNumber || supplier?.bankAccountNumber || '',
        bankName: order.bankName || supplier?.bankName || '',
        bankIfsc: order.bankIfsc || supplier?.bankIfsc || '',
        taxId: resolvedGstin || supplier?.taxId || '',
        country: supplier?.country || 'India',
        state: supplier?.state || companyProfile.state || 'Gujarat',
        billingAddress: resolvedAddress,
        address: resolvedAddress,
        shippingAddress: resolvedAddress,
        contactPerson: supplier?.contactPerson,
        contactPhone: supplier?.phone,
        contactEmail: supplier?.email,
      };

      supplierDetails = { ...otherPartyDetails };
      buyerDetails = { ...ourDetails };
    }

    if (sourceOrder?.tradePartnerCompanyId) {
      try {
        const partnerRes = await fetch(`/api/companies/${sourceOrder.tradePartnerCompanyId}/trade-profile`, {
          headers: getAuthHeaders(),
        });
        if (partnerRes.ok) {
          const partnerProfile = await partnerRes.json();
          if (partnerProfile) {
            if (partnerProfile.businessName) otherPartyDetails.name = partnerProfile.businessName;
            if (partnerProfile.gstin) {
              otherPartyDetails.gstin = partnerProfile.gstin;
              otherPartyDetails.taxId = partnerProfile.gstin;
            }
            if (partnerProfile.address) {
              otherPartyDetails.address = partnerProfile.address;
              otherPartyDetails.billingAddress = partnerProfile.address;
              otherPartyDetails.shippingAddress = partnerProfile.address;
            }
            if (partnerProfile.state) otherPartyDetails.state = partnerProfile.state;
            if (partnerProfile.phone) otherPartyDetails.contactPhone = partnerProfile.phone;
            if (partnerProfile.email) otherPartyDetails.contactEmail = partnerProfile.email;
          }
        }
      } catch (err) {
        console.warn('Could not refresh trade partner profile:', err);
      }

      if (orderType === 'Sales') {
        buyerDetails = { ...otherPartyDetails };
      } else {
        supplierDetails = { ...otherPartyDetails };
      }
    }

    const placeOfSupply = (orderType === 'Sales' ? otherPartyDetails.state : ourDetails.state) || companyProfile.state;
    const supplierState = orderType === 'Sales' ? ourDetails.state : otherPartyDetails.state;
    const isInterState = (supplierState || '').trim().toLowerCase() !== placeOfSupply.trim().toLowerCase();
    const regime = companyProfile.taxRegime || 'GST_INDIA';

    let totalTaxableValue = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let totalTax = 0;

    const items = orderItems.map(item => {
      const prod = products.find(p => p.id === item.productId);
      const description = prod?.name || `Product (${item.productId})`;
      const hsnCode = prod?.hsnCode || '8471';
      const gstRate = prod?.gstRate ?? 18;
      const taxableValue = Number(((item.quantity || 0) * (item.unitPrice || item.price || 0)).toFixed(2));

      let cgstAmount = 0;
      let sgstAmount = 0;
      let igstAmount = 0;
      let itemTaxRate = 0;
      let itemTaxAmount = 0;

      if (regime === 'GST_INDIA') {
        itemTaxRate = gstRate;
        if (isInterState) {
          igstAmount = Number((taxableValue * (gstRate / 100)).toFixed(2));
          itemTaxAmount = igstAmount;
        } else {
          cgstAmount = Number((taxableValue * (gstRate / 200)).toFixed(2));
          sgstAmount = Number((taxableValue * (gstRate / 200)).toFixed(2));
          itemTaxAmount = Number((cgstAmount + sgstAmount).toFixed(2));
        }
      } else if (regime === 'VAT') {
        itemTaxRate = prod?.taxRate ?? companyProfile.defaultVatRate ?? 20;
        itemTaxAmount = Number((taxableValue * (itemTaxRate / 100)).toFixed(2));
      } else if (regime === 'SALES_TAX') {
        itemTaxRate = prod?.taxRate ?? companyProfile.defaultSalesTaxRate ?? 8;
        itemTaxAmount = Number((taxableValue * (itemTaxRate / 100)).toFixed(2));
      } else {
        itemTaxRate = 0;
        itemTaxAmount = 0;
      }

      const lineTotal = Number((taxableValue + itemTaxAmount).toFixed(2));
      totalTaxableValue += taxableValue;
      totalCgst += cgstAmount;
      totalSgst += sgstAmount;
      totalIgst += igstAmount;
      totalTax += itemTaxAmount;

      return {
        productId: item.productId,
        description,
        hsnCode,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxableValue,
        gstRate: regime === 'GST_INDIA' ? gstRate : undefined,
        cgstAmount,
        sgstAmount,
        igstAmount,
        taxRate: itemTaxRate,
        taxAmount: itemTaxAmount,
        lineTotal,
      };
    });

    const rawTotal = totalTaxableValue + totalTax;
    const roundedTotal = Math.round(rawTotal);
    const roundOff = Number((roundedTotal - rawTotal).toFixed(2));

    const issueDateStr = new Date().toISOString().split('T')[0];
    const dueDateStr = new Date(Date.now() + dueInDays * 86400000).toISOString().split('T')[0];

    const newInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      type: orderType,
      relatedOrderId: orderId,
      taxRegime: regime,
      currencySymbol: companyProfile.currencySymbol || '₹',
      currencyCode: companyProfile.currencyCode || 'INR',
      ourDetails,
      otherPartyDetails,
      supplierDetails,
      buyerDetails,
      placeOfSupply,
      isInterState,
      items,
      totalTaxableValue: Number(totalTaxableValue.toFixed(2)),
      totalCgst: Number(totalCgst.toFixed(2)),
      totalSgst: Number(totalSgst.toFixed(2)),
      totalIgst: Number(totalIgst.toFixed(2)),
      totalTax: Number(totalTax.toFixed(2)),
      roundOff,
      totalAmount: roundedTotal,
      status: 'Outstanding',
      amountPaid: 0,
      issueDate: issueDateStr,
      dueDate: dueDateStr,
      termsOfDelivery: sourceOrder?.termsOfDelivery || companyProfile.defaultTermsOfDelivery || 'Door Delivery',
      paymentTerms: sourceOrder?.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days',
      transportationNote: companyProfile.transportationNote || 'Transportation will be extra, as actual.',
      declarationText: companyProfile.declarationText || 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
      thankYouNote: companyProfile.thankYouNote || 'Thank you for doing business with us!',
      authorizedSignatoryLabel: companyProfile.authorizedSignatoryLabel || 'Authorised Signatory',
      notes: `${orderType === 'Sales' ? 'Tax Invoice' : 'Purchase Bill'} generated for ${orderType} Order. Payment due in ${dueInDays} days.`,
    };

    setInvoices(prev => [newInvoice, ...prev]);
    addToast(`${orderType === 'Sales' ? 'Invoice' : 'Bill'} ${invoiceNumber} created successfully`, 'success');
    logActivity('Generate Document', `Generated ${orderType === 'Sales' ? 'Invoice' : 'Bill'} ${invoiceNumber} for ${orderType} Order ${orderId}`);

    fetch('/api/invoices', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newInvoice),
    }).catch(err => {
      console.error('Failed to save invoice to backend:', err);
      addToast('Warning: invoice could not be saved to backend.', 'error');
    });

    return newInvoice;
  };

  const generateProformaFromOrder = async (orderId, orderType = 'Sales', validForDays = 15) => {

    // Only one active proforma per order
    const existingProforma = proformaInvoices.find(
      (p) =>
        p.relatedOrderId === orderId &&
        (p.type || 'Sales') === orderType &&
        p.status !== 'Cancelled'
    );

    if (existingProforma) {
      if (existingProforma.status === 'Converted') {
        addToast(
          `Proforma ${existingProforma.proformaNumber || existingProforma.invoiceNumber} was already converted. Use the tax invoice instead.`,
          'info'
        );
      } else {
        addToast(
          `Proforma ${existingProforma.proformaNumber || existingProforma.invoiceNumber} already exists for this order.`,
          'info'
        );
      }
      return existingProforma;
    }

    const nextSeq = proformaInvoices.length + 1;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const startYear = month >= 4 ? year : year - 1;
    const endYear = startYear + 1;
    const fyStr = `${String(startYear).slice(-2)}${String(endYear).slice(-2)}`;
    const proformaNumber = `PRO/${fyStr}/${String(nextSeq).padStart(4, '0')}`;

    let ourDetails;
    let otherPartyDetails;
    let supplierDetails;
    let buyerDetails;
    let orderItems = [];
    let sourceOrder = null;

    ourDetails = {
      name: companyProfile.businessName || 'Inflix Logistics Pvt Ltd',
      gstin: companyProfile.gstin || companyProfile.taxRegistrationNumber || '24ABCDE1234F1Z5',
      taxId: companyProfile.gstin || companyProfile.taxRegistrationNumber || '24ABCDE1234F1Z5',
      state: companyProfile.state || 'Gujarat',
      billingAddress: companyProfile.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      address: companyProfile.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015',
      email: companyProfile.email || 'billing@inflix.com',
      phone: companyProfile.phone || '+91 98765 43210',
      bankName: companyProfile.bankName || 'HDFC Bank',
      bankAccountNumber: companyProfile.bankAccountNumber || '50200012345678',
      bankIfsc: companyProfile.bankIfsc || 'HDFC0001234',
      pan: companyProfile.pan || 'ABCDE1234F',
    };

    if (orderType === 'Sales') {
      const order = salesOrders.find(o => o.id === orderId);
      if (!order) throw new Error('Sales order not found');
      sourceOrder = order;
      orderItems = order.items;
      const customer = customers.find(c => c.id === order.customerId || c.name === order.customerName);
      
      const orderGstin = (order.gstin || '').trim();
      const customerGstin = (customer?.gstin || '').trim();
      const resolvedGstin = orderGstin || customerGstin || '';

      const orderShippingAddress = (order.shippingAddress || '').trim();
      const customerShippingAddress = (customer?.shippingAddress || '').trim();
      const customerBillingAddress = (customer?.address || '').trim();
      const resolvedShippingAddress = orderShippingAddress || customerShippingAddress || customerBillingAddress || '';

      otherPartyDetails = {
        name: order.customerName || customer?.name || 'Walk-in Customer',
        gstin: resolvedGstin,
        customerType: order.customerType || customer?.customerType || 'Regular / Account Customer',
        taxId: resolvedGstin || customer?.taxId || '',
        country: customer?.country || 'India',
        state: customer?.state || companyProfile.state || 'Gujarat',
        billingAddress: customerBillingAddress || resolvedShippingAddress || '',
        address: customerBillingAddress || resolvedShippingAddress || '',
        shippingAddress: resolvedShippingAddress,
        contactPerson: customer?.contactPerson,
        contactPhone: customer?.phone,
        contactEmail: customer?.email,
      };

      supplierDetails = { ...ourDetails };
      buyerDetails = { ...otherPartyDetails };
    } else {
      const order = purchaseOrders.find(o => o.id === orderId);
      if (!order) throw new Error('Purchase order not found');
      sourceOrder = order;
      orderItems = order.items;
      const supplier = suppliers.find(s => s.id === order.supplierId || s.name === order.supplierName);
      
      const orderGstin = (order.gstin || '').trim();
      const supplierGstin = (supplier?.gstin || '').trim();
      const resolvedGstin = orderGstin || supplierGstin || '';

      const orderAddress = (order.shippingAddress || '').trim();
      const supplierAddress = (supplier?.address || '').trim();
      const resolvedAddress = supplierAddress || orderAddress || '';

      otherPartyDetails = {
        name: order.supplierName || supplier?.name || 'Direct Supplier',
        gstin: resolvedGstin,
        supplierType: order.supplierType || supplier?.supplierType || 'Manufacturer',
        bankAccountNumber: order.bankAccountNumber || supplier?.bankAccountNumber || '',
        bankName: order.bankName || supplier?.bankName || '',
        bankIfsc: order.bankIfsc || supplier?.bankIfsc || '',
        taxId: resolvedGstin || supplier?.taxId || '',
        country: supplier?.country || 'India',
        state: supplier?.state || companyProfile.state || 'Gujarat',
        billingAddress: resolvedAddress,
        address: resolvedAddress,
        shippingAddress: resolvedAddress,
        contactPerson: supplier?.contactPerson,
        contactPhone: supplier?.phone,
        contactEmail: supplier?.email,
      };

      supplierDetails = { ...otherPartyDetails };
      buyerDetails = { ...ourDetails };
    }

    if (sourceOrder?.tradePartnerCompanyId) {
      try {
        const partnerRes = await fetch(`/api/companies/${sourceOrder.tradePartnerCompanyId}/trade-profile`, {
          headers: getAuthHeaders(),
        });
        if (partnerRes.ok) {
          const partnerProfile = await partnerRes.json();
          if (partnerProfile) {
            if (partnerProfile.businessName) otherPartyDetails.name = partnerProfile.businessName;
            if (partnerProfile.gstin) {
              otherPartyDetails.gstin = partnerProfile.gstin;
              otherPartyDetails.taxId = partnerProfile.gstin;
            }
            if (partnerProfile.address) {
              otherPartyDetails.address = partnerProfile.address;
              otherPartyDetails.billingAddress = partnerProfile.address;
              otherPartyDetails.shippingAddress = partnerProfile.address;
            }
            if (partnerProfile.state) otherPartyDetails.state = partnerProfile.state;
            if (partnerProfile.phone) otherPartyDetails.contactPhone = partnerProfile.phone;
            if (partnerProfile.email) otherPartyDetails.contactEmail = partnerProfile.email;
          }
        }
      } catch (err) {
        console.warn('Could not refresh trade partner profile:', err);
      }

      if (orderType === 'Sales') {
        buyerDetails = { ...otherPartyDetails };
      } else {
        supplierDetails = { ...otherPartyDetails };
      }
    }

    const placeOfSupply = (orderType === 'Sales' ? otherPartyDetails.state : ourDetails.state) || companyProfile.state;
    const supplierState = orderType === 'Sales' ? ourDetails.state : otherPartyDetails.state;
    const isInterState = (supplierState || '').trim().toLowerCase() !== placeOfSupply.trim().toLowerCase();
    const regime = companyProfile.taxRegime || 'GST_INDIA';

    let totalTaxableValue = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let totalTax = 0;

    const items = orderItems.map(item => {
      const prod = products.find(p => p.id === item.productId);
      const taxableValue = item.quantity * item.unitPrice;
      const gstRate = prod?.gstRate ?? 18;
      const hsnCode = prod?.hsnCode ?? '8471';
      const description = prod?.name || 'Product Item';

      let cgstAmount = 0;
      let sgstAmount = 0;
      let igstAmount = 0;
      let itemTaxRate = 0;
      let itemTaxAmount = 0;

      if (regime === 'GST_INDIA') {
        itemTaxRate = gstRate;
        if (isInterState) {
          igstAmount = Number((taxableValue * (gstRate / 100)).toFixed(2));
          itemTaxAmount = igstAmount;
        } else {
          cgstAmount = Number((taxableValue * (gstRate / 200)).toFixed(2));
          sgstAmount = Number((taxableValue * (gstRate / 200)).toFixed(2));
          itemTaxAmount = cgstAmount + sgstAmount;
        }
      } else if (regime === 'VAT') {
        itemTaxRate = prod?.taxRate ?? companyProfile.defaultVatRate ?? 20;
        itemTaxAmount = Number((taxableValue * (itemTaxRate / 100)).toFixed(2));
      } else if (regime === 'SALES_TAX') {
        itemTaxRate = prod?.taxRate ?? companyProfile.defaultSalesTaxRate ?? 8;
        itemTaxAmount = Number((taxableValue * (itemTaxRate / 100)).toFixed(2));
      } else {
        itemTaxRate = 0;
        itemTaxAmount = 0;
      }

      const lineTotal = Number((taxableValue + itemTaxAmount).toFixed(2));
      totalTaxableValue += taxableValue;
      totalCgst += cgstAmount;
      totalSgst += sgstAmount;
      totalIgst += igstAmount;
      totalTax += itemTaxAmount;

      return {
        productId: item.productId,
        description,
        hsnCode,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxableValue,
        gstRate: regime === 'GST_INDIA' ? gstRate : undefined,
        cgstAmount,
        sgstAmount,
        igstAmount,
        taxRate: itemTaxRate,
        taxAmount: itemTaxAmount,
        lineTotal,
      };
    });

    const rawTotal = totalTaxableValue + totalTax;
    const roundedTotal = Math.round(rawTotal);
    const roundOff = Number((roundedTotal - rawTotal).toFixed(2));

    const issueDateStr = new Date().toISOString().split('T')[0];
    const validUntilStr = new Date(Date.now() + validForDays * 86400000).toISOString().split('T')[0];

    const newProforma = {
      id: `proforma-${Date.now()}`,
      proformaNumber,
      invoiceNumber: proformaNumber,
      type: orderType,
      relatedOrderId: orderId,
      taxRegime: regime,
      currencySymbol: companyProfile.currencySymbol || '₹',
      currencyCode: companyProfile.currencyCode || 'INR',
      ourDetails,
      otherPartyDetails,
      supplierDetails,
      buyerDetails,
      placeOfSupply,
      isInterState,
      items,
      totalTaxableValue: Number(totalTaxableValue.toFixed(2)),
      totalCgst: Number(totalCgst.toFixed(2)),
      totalSgst: Number(totalSgst.toFixed(2)),
      totalIgst: Number(totalIgst.toFixed(2)),
      totalTax: Number(totalTax.toFixed(2)),
      roundOff,
      totalAmount: roundedTotal,
      status: 'Sent',
      issueDate: issueDateStr,
      validUntil: validUntilStr,
      termsOfDelivery: sourceOrder?.termsOfDelivery || companyProfile.defaultTermsOfDelivery || 'Door Delivery',
      paymentTerms: sourceOrder?.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days',
      transportationNote: companyProfile.transportationNote || 'Transportation will be extra, as actual.',
      thankYouNote: companyProfile.thankYouNote || 'Thank you for doing business with us!',
      notes: `Commercial quote valid for ${validForDays} days from issue.`,
    };

    setProformaInvoices(prev => [newProforma, ...prev]);
    addToast(`Proforma Invoice ${proformaNumber} created`, 'success');
    logActivity('Generate Proforma', `Generated Proforma ${proformaNumber} for ${orderType} Order ${orderId}`);

    fetch('/api/proformas', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newProforma),
    }).catch(err => {
      console.error('Failed to save proforma to backend:', err);
      addToast('Warning: proforma could not be saved to backend.', 'error');
    });

    return newProforma;
  };

   const convertProformaToInvoice = async (proformaId, dueInDays = 14) => {
    const proforma = proformaInvoices.find((p) => p.id === proformaId);
    if (!proforma) {
      addToast('Proforma invoice not found', 'error');
      throw new Error('Proforma invoice not found');
    }

    if (proforma.status === 'Converted') {
      addToast('This proforma was already converted', 'error');
      return null;
    }

    const existingInv = invoices.find(
      (i) =>
        i.type === (proforma.type || 'Sales') &&
        (i.relatedOrderId === proforma.relatedOrderId || i.proformaId === proforma.id)
    );
    if (existingInv) {
      addToast(
        `Tax invoice ${existingInv.invoiceNumber} already exists. Cannot convert again.`,
        'error'
      );
      return null;
    }

    const orderType = proforma.type || 'Sales';

    // --- Stock out ONCE (Sales only) ---
    if (orderType === 'Sales' && Array.isArray(proforma.items)) {
      const qtyByProduct = {};
      for (const it of proforma.items) {
        if (!it.productId) continue;
        qtyByProduct[it.productId] =
          (qtyByProduct[it.productId] || 0) + (Number(it.quantity) || 0);
      }

      for (const [productId, qty] of Object.entries(qtyByProduct)) {
        const product = products.find((p) => p.id === productId);
        if (!product) {
          addToast('Cannot convert: a product on this proforma is missing', 'error');
          return null;
        }
        if ((Number(product.currentStock) || 0) < qty) {
          addToast(
            `Insufficient stock for ${product.name}: need ${qty}, have ${product.currentStock}`,
            'error'
          );
          return null;
        }
      }

      setProducts((prev) =>
        prev.map((p) => {
          const q = qtyByProduct[p.id];
          if (!q) return p;
          return { ...p, currentStock: (Number(p.currentStock) || 0) - q };
        })
      );
    }

    const nextSeq = invoices.filter((i) => i.type === orderType).length + 1;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const startYear = month >= 4 ? year : year - 1;
    const endYear = startYear + 1;
    const fyStr = `${String(startYear).slice(-2)}${String(endYear).slice(-2)}`;
    const prefix = orderType === 'Purchase' ? 'BILL' : 'INV';
    const invoiceNumber = `${prefix}/${fyStr}/${String(nextSeq).padStart(4, '0')}`;

    const issueDateStr = new Date().toISOString().split('T')[0];
    const dueDateStr = new Date(Date.now() + dueInDays * 86400000)
      .toISOString()
      .split('T')[0];

    const sourceOrder =
      orderType === 'Sales'
        ? salesOrders.find((o) => o.id === proforma.relatedOrderId)
        : purchaseOrders.find((o) => o.id === proforma.relatedOrderId);

    const otherPartyDetails = {
      ...(proforma.otherPartyDetails
        ? { ...proforma.otherPartyDetails }
        : {
            ...(orderType === 'Sales'
              ? proforma.buyerDetails || {}
              : proforma.supplierDetails || {}),
          }),
    };

    if (!otherPartyDetails.name) {
      otherPartyDetails.name =
        sourceOrder?.customerName ||
        sourceOrder?.supplierName ||
        (orderType === 'Sales' ? 'Customer' : 'Supplier');
    }

    const resolvedGstin = (otherPartyDetails.gstin || sourceOrder?.gstin || '').trim();
    if (resolvedGstin) {
      otherPartyDetails.gstin = resolvedGstin;
      otherPartyDetails.taxId = resolvedGstin;
    }
    if (sourceOrder?.shippingAddress && !otherPartyDetails.shippingAddress) {
      otherPartyDetails.shippingAddress = sourceOrder.shippingAddress;
    }

    const ourDetails = proforma.ourDetails || {
      name: companyProfile.businessName || 'Company',
      address: companyProfile.address,
      phone: companyProfile.phone,
      email: companyProfile.email,
      gstin: companyProfile.gstin,
      pan: companyProfile.pan,
      state: companyProfile.state,
    };

    const supplierDetails =
      orderType === 'Sales'
        ? { ...(proforma.supplierDetails || ourDetails) }
        : { ...otherPartyDetails };
    const buyerDetails =
      orderType === 'Sales'
        ? { ...otherPartyDetails }
        : { ...(proforma.buyerDetails || ourDetails) };

    // Guarantee name for invoice UI
    if (!buyerDetails.name) buyerDetails.name = otherPartyDetails.name || 'Customer';
    if (!supplierDetails.name) supplierDetails.name = ourDetails.name || 'Supplier';

    const newInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      type: orderType,
      relatedOrderId: proforma.relatedOrderId,
      proformaId: proforma.id,
      taxRegime: proforma.taxRegime,
      currencySymbol: proforma.currencySymbol || companyProfile.currencySymbol || '₹',
      currencyCode: proforma.currencyCode || companyProfile.currencyCode || 'INR',
      ourDetails: proforma.ourDetails ? { ...proforma.ourDetails } : ourDetails,
      otherPartyDetails,
      supplierDetails,
      buyerDetails,
      placeOfSupply: proforma.placeOfSupply,
      isInterState: proforma.isInterState,
      items: (proforma.items || []).map((it) => ({ ...it })),
      totalTaxableValue: proforma.totalTaxableValue,
      totalCgst: proforma.totalCgst,
      totalSgst: proforma.totalSgst,
      totalIgst: proforma.totalIgst,
      totalTax: proforma.totalTax,
      roundOff: proforma.roundOff,
      totalAmount: proforma.totalAmount,
      status: 'Outstanding',
      amountPaid: 0,
      issueDate: issueDateStr,
      dueDate: dueDateStr,
      termsOfDelivery:
        proforma.termsOfDelivery ||
        companyProfile.defaultTermsOfDelivery ||
        'Door Delivery',
      paymentTerms:
        proforma.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days',
      transportationNote:
        proforma.transportationNote ||
        companyProfile.transportationNote ||
        'Transportation will be extra, as actual.',
      declarationText:
        companyProfile.declarationText ||
        'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
      thankYouNote:
        proforma.thankYouNote ||
        companyProfile.thankYouNote ||
        'Thank you for doing business with us!',
      authorizedSignatoryLabel:
        companyProfile.authorizedSignatoryLabel || 'Authorised Signatory',
      notes: `Converted from Proforma Invoice ${proforma.proformaNumber || proforma.invoiceNumber}.`,
    };

    setProformaInvoices((prev) =>
      prev.map((p) =>
        p.id === proformaId
          ? {
              ...p,
              status: 'Converted',
              convertedToInvoiceId: newInvoice.id,
              convertedAt: new Date().toISOString(),
            }
          : p
      )
    );

    setInvoices((prev) => [newInvoice, ...prev]);
    addToast(
      `Converted ${proforma.proformaNumber || proforma.invoiceNumber} to ${
        orderType === 'Purchase' ? 'Bill' : 'Tax Invoice'
      } ${invoiceNumber}`,
      'success'
    );
    logActivity(
      'Convert Proforma',
      `Converted Proforma ${proforma.proformaNumber || proforma.invoiceNumber} to ${invoiceNumber}`
    );

    try {
      await fetch('/api/invoices', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newInvoice),
      });

      await fetch(`/api/proformas/${proformaId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: 'Converted',
          linkedTaxDocumentId: newInvoice.id,
          convertedToInvoiceId: newInvoice.id,
          convertedAt: new Date().toISOString(),
        }),
      });

      // Optional: persist product stock to API for each changed product
    } catch (err) {
      console.error('Failed to persist converted invoice:', err);
      addToast('Warning: converted invoice may not have saved to server.', 'error');
    }

    return newInvoice;
  };

  const convertProformaToTaxInvoice = (proformaId, dueInDays = 14) => {
    return convertProformaToInvoice(proformaId, dueInDays);
  };

  const updateProformaStatus = async (proformaId, status) => {
    const prevProformas = [...proformaInvoices];
    setProformaInvoices(prev =>
      prev.map(p => (p.id === proformaId ? { ...p, status } : p))
    );
    addToast(`Proforma status updated to ${status}`, 'info');
    logActivity('Update Proforma Status', `Updated Proforma ${proformaId} status to ${status}`);

    try {
      const res = await fetch(`/api/proformas/${proformaId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update proforma status on backend:', err);
      setProformaInvoices(prevProformas);
      addToast('Error: Failed to update proforma status on server. Rolled back.', 'error');
    }
  };

  const deleteProformaInvoice = async (proformaId) => {
    const prevProformas = [...proformaInvoices];
    setProformaInvoices(prev => prev.filter(p => p.id !== proformaId));
    addToast('Proforma invoice removed', 'info');
    logActivity('Delete Proforma', `Deleted Proforma ${proformaId}`);

    try {
      const res = await fetch(`/api/proformas/${proformaId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to delete proforma on backend:', err);
      setProformaInvoices(prevProformas);
      addToast('Error: Failed to delete proforma on server. Rolled back.', 'error');
    }
  };

  const recordPayment = async (invoiceId, amount) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) {
      addToast('Invoice not found', 'error');
      return;
    }

    if (inv.status === 'Paid') {
      addToast('This invoice is already fully paid', 'error');
      return;
    }

    const payRaw = Number(amount);
    if (!payRaw || payRaw <= 0 || Number.isNaN(payRaw)) {
      addToast('Enter a valid payment amount greater than zero', 'error');
      return;
    }

    const total = Number(inv.totalAmount) || 0;
    const alreadyPaid = Number(inv.amountPaid) || 0;
    const balanceDue = Math.max(0, total - alreadyPaid);

    if (balanceDue <= 0) {
      addToast('Nothing left to pay on this invoice', 'error');
      return;
    }

    // Never overpay — clamp to remaining balance
    const applied = Math.min(payRaw, balanceDue);
    const newPaid = alreadyPaid + applied;
    const newStatus = newPaid >= total ? 'Paid' : 'Partially Paid';

    const updatedInvoice = {
      ...inv,
      amountPaid: newPaid,
      status: newStatus,
      lastPaymentAt: new Date().toISOString(),
      lastPaymentAmount: applied,
    };

    const prevInvoices = [...invoices];
    const prevCustomers = [...customers];

    // Optimistic UI update
    setInvoices((prev) =>
      prev.map((i) => (i.id === invoiceId ? updatedInvoice : i))
    );

    // Sales invoice: reduce customer outstanding by amount actually applied
    if (inv.type === 'Sales' && inv.customerId) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== inv.customerId) return c;
          const currentOutstanding = Number(c.outstandingBalance) || 0;
          return {
            ...c,
            outstandingBalance: Math.max(0, currentOutstanding - applied),
          };
        })
      );
    }

    const sym = companyProfile.currencySymbol || '₹';
    logActivity(
      'Payment Recorded',
      `Recorded ${formatCurrency(applied, companyProfile.currencyCode, companyProfile.currencySymbol)} on ${inv.invoiceNumber || invoiceId} → ${newStatus}`
    );
    addToast(
      newStatus === 'Paid'
        ? `Invoice fully paid (${sym}${applied.toLocaleString()})`
        : `Payment of ${sym}${applied.toLocaleString()} recorded (${newStatus})`,
      'success'
    );

    try {
      const res = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedInvoice),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);

      // Persist customer outstanding when possible
      if (inv.type === 'Sales' && inv.customerId) {
        const cust = (prevCustomers.find((c) => c.id === inv.customerId)
          ? {
              ...prevCustomers.find((c) => c.id === inv.customerId),
              outstandingBalance: Math.max(
                0,
                (Number(prevCustomers.find((c) => c.id === inv.customerId)?.outstandingBalance) || 0) - applied
              ),
            }
          : null);
        if (cust) {
          await fetch(`/api/customers/${inv.customerId}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ outstandingBalance: cust.outstandingBalance }),
          }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('Failed to save payment:', err);
      setInvoices(prevInvoices);
      setCustomers(prevCustomers);
      addToast('Error: Payment could not be saved. Changes rolled back.', 'error');
    }
  };

  const adjustStock = async (productId, quantityDelta, type, notes) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    if (!notes || !notes.trim()) {
      addToast('A reason/note is required for every stock adjustment', 'error');
      return;
    }

    const prevProducts = [...products];
    const newStock = product.currentStock + quantityDelta;
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, currentStock: newStock } : p))
    );

    let sourceWarehouseId;
    let destinationWarehouseId;

    if (quantityDelta > 0 || type === 'Stock In') {
      destinationWarehouseId = product.warehouseId;
    } else {
      sourceWarehouseId = product.warehouseId;
    }

    addTransaction({
      productId,
      type,
      quantity: Math.abs(quantityDelta),
      sourceWarehouseId,
      destinationWarehouseId,
      notes,
      referenceNumber: `ADJ-${Date.now()}`,
    });

    addToast(`Stock ${quantityDelta > 0 ? 'increased' : 'decreased'} for "${product.name}"`, 'success');
    logActivity('Stock Adjustment', `Adjusted stock for ${product.name} by ${quantityDelta} units (${type}) — ${notes}`);

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ currentStock: newStock }),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to persist stock adjustment to backend:', err);
      setProducts(prevProducts);
      addToast('Error: Failed to save stock adjustment on server. Rolled back.', 'error');
    }
  };

  const transferStock = async (productId, fromWarehouseId, toWarehouseId, quantity, notes) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    if (!notes || !notes.trim()) {
      addToast('A reason/note is required for every warehouse transfer', 'error');
      return;
    }
    if (!fromWarehouseId || !toWarehouseId) {
      addToast('Select both source and destination warehouses', 'error');
      return;
    }
    if (fromWarehouseId === toWarehouseId) {
      addToast('Source and destination warehouse must be different', 'error');
      return;
    }
    if (product.warehouseId && product.warehouseId !== fromWarehouseId) {
      addToast('Product is not stored in the selected source warehouse', 'error');
      return;
    }

    const destWh = warehouses.find(w => w.id === toWarehouseId);
    if (destWh && destWh.capacity > 0) {
      const destWhCurrentStock = products
        .filter(p => p.warehouseId === toWarehouseId && p.id !== productId)
        .reduce((sum, p) => sum + (p.currentStock || 0), 0);
      const prospectiveDestTotal = destWhCurrentStock + Number(quantity || product.currentStock || 0);

      if (prospectiveDestTotal > destWh.capacity) {
        const remainingDestCapacity = Math.max(0, destWh.capacity - destWhCurrentStock);
        addToast(
          `Cannot transfer: this would put destination warehouse "${destWh.name}" at ${prospectiveDestTotal.toLocaleString()} units, exceeding its ${destWh.capacity.toLocaleString()}-unit capacity. Only ${remainingDestCapacity.toLocaleString()} units of capacity remain.`,
          'error'
        );
        return;
      }
    }
    if (destWh && destWh.capacity > 0) {
      const destOther = products
        .filter(p => p.warehouseId === toWarehouseId && p.id !== productId)
        .reduce((sum, p) => sum + (p.currentStock || 0), 0);
      if (destOther + qty > destWh.capacity) {
        addToast(
          `Cannot transfer: exceeds capacity of "${destWh.name}"`,
          'error'
        );
        return;
      }
    }
    const prevProducts = [...products];
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, warehouseId: toWarehouseId } : p))
    );

    addTransaction({
      productId,
      type: 'Warehouse Transfer',
      quantity,
      sourceWarehouseId: fromWarehouseId,
      destinationWarehouseId: toWarehouseId,
      notes,
      referenceNumber: `TRF-${Date.now()}`,
    });

    addToast(`Transferred ${quantity} units of "${product.name}"`, 'success');
    logActivity(
      'Warehouse Transfer',
      `Transferred ${quantity} units of ${product.name} from ${fromWarehouseId} to ${toWarehouseId}`
    );

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ warehouseId: toWarehouseId }),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to persist warehouse transfer to backend:', err);
      setProducts(prevProducts);
      addToast('Error: Failed to save warehouse transfer on server. Rolled back.', 'error');
    }
  };

    const addSalesOrder = async (orderData) => {
      const requestedQuantities = {};
      for (const item of orderData.items || []) {
        if (!item.productId) continue;
        requestedQuantities[item.productId] =
          (requestedQuantities[item.productId] || 0) + (Number(item.quantity) || 0);
      }

      // Soft warning only — stock leaves when Proforma is converted to Tax Invoice
      for (const [productId, reqQty] of Object.entries(requestedQuantities)) {
        const product = products.find((p) => p.id === productId);
        if (!product) {
          addToast('One or more products are missing', 'error');
          throw new Error(`Product not found: ${productId}`);
        }
        if ((Number(product.currentStock) || 0) < reqQty) {
          addToast(
            `Warning: ${product.name} has only ${product.currentStock} in stock (order asks ${reqQty}). Stock is deducted when the proforma is converted.`,
            'info'
          );
        }
      }

      const newOrderNumber = `SO-2026-${String(salesOrders.length + 1).padStart(3, '0')}`;
      const subtotal = (orderData.items || []).reduce(
        (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice ?? item.price) || 0),
        0
      );
      const discountAmount = orderData.discountPercent
        ? (subtotal * Number(orderData.discountPercent)) / 100
        : 0;
      const totalAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

      const newOrder = {
        id: `so-${Date.now()}`,
        orderNumber: newOrderNumber,
        soNumber: newOrderNumber,
        customerName: orderData.customerName,
        customerId: orderData.customerId,
        gstin: orderData.gstin,
        customerType: orderData.customerType,
        items: (orderData.items || []).map((item) => ({
          ...item,
          unitPrice: item.unitPrice ?? item.price ?? 0,
          price: item.unitPrice ?? item.price ?? 0,
        })),
        status: orderData.status || 'Confirmed',
        priority: orderData.priority || 'Normal',
        totalAmount,
        discountPercent: orderData.discountPercent,
        shippingAddress: orderData.shippingAddress,
        expectedDeliveryDate:
          orderData.expectedDeliveryDate ||
          new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        termsOfDelivery:
          orderData.termsOfDelivery ||
          companyProfile.defaultTermsOfDelivery ||
          'Door Delivery',
        paymentTerms:
          orderData.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days',
        paymentMethod: orderData.paymentMethod || 'Bank Transfer',
        notes: orderData.notes,
        tradePartnerCompanyId: orderData.tradePartnerCompanyId,
        createdAt: new Date().toISOString().split('T')[0],
        orderDate: new Date().toISOString().split('T')[0],
      };

      const prevSalesOrders = [...salesOrders];
      const prevCustomers = [...customers];

      setSalesOrders((prev) => [newOrder, ...prev]);

      if (orderData.customerId) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === orderData.customerId
              ? {
                  ...c,
                  totalOrders: (c.totalOrders || 0) + 1,
                  outstandingBalance: (Number(c.outstandingBalance) || 0) + totalAmount,
                }
              : c
          )
        );
      }

      // NO setProducts / stock decrease here

      addToast(`Sales Order ${newOrderNumber} created`, 'success');
      logActivity('Create Sales Order', `Created ${newOrderNumber} for ${newOrder.customerName}`);

      try {
        const res = await fetch('/api/sales-orders', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(newOrder),
        });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
      } catch (err) {
        console.error('Failed to save sales order:', err);
        // keep optimistic UI; only roll back if you prefer strict mode
        addToast('Warning: sales order may not have saved to server', 'error');
      }

      return newOrder;
    };

  const updateSalesOrderStatus = async (orderId, newStatus) => {
    const prevSalesOrders = [...salesOrders];
    setSalesOrders(prev => prev.map(so => (so.id === orderId ? { ...so, status: newStatus } : so)));
    addToast(`Sales Order status updated to ${newStatus}`, 'info');
    logActivity('Update Sales Order Status', `Updated SO ${orderId} status to ${newStatus}`);

    try {
      const res = await fetch(`/api/sales-orders/${orderId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update sales order status on backend:', err);
      setSalesOrders(prevSalesOrders);
      addToast('Error: Failed to update sales order status on server. Rolled back.', 'error');
    }
  };

  const recomputeSupplierRating = (supplierId, currentPOs) => {
    const supplierPOs = currentPOs.filter(po => po.supplierId === supplierId || po.supplierName === supplierId);
    if (supplierPOs.length === 0) return;
    const receivedPOs = supplierPOs.filter(po => po.status === 'Received');
    const rating = Math.min(100, Math.round((receivedPOs.length / supplierPOs.length) * 100));
    setSuppliers(prev => prev.map(s => (s.id === supplierId || s.name === supplierId ? { ...s, rating } : s)));
  };

  const updatePurchaseOrderStatus = async (orderId, newStatus) => {
    const order = purchaseOrders.find(po => po.id === orderId);
    if (!order) return;

    const previousStatus = order.status;
    const prevPOs = [...purchaseOrders];
    const prevProducts = [...products];

    setPurchaseOrders(prev => {
      const updatedPOs = prev.map(po => (po.id === orderId ? { ...po, status: newStatus } : po));
      if (order.supplierId) {
        setTimeout(() => recomputeSupplierRating(order.supplierId, updatedPOs), 0);
      }
      return updatedPOs;
    });

    if (newStatus === 'Received' && previousStatus !== 'Received') {
      const txsToCreate = [];

      setProducts(prevProducts => {
        return prevProducts.map(product => {
          const itemsForProduct = order.items.filter(item => item.productId === product.id);
          if (itemsForProduct.length === 0) return product;
          const totalQty = itemsForProduct.reduce((sum, item) => sum + item.quantity, 0);
          return { ...product, currentStock: product.currentStock + totalQty };
        });
      });

      for (const item of order.items) {
        const product = products.find(p => p.id === item.productId);
        txsToCreate.push({
          productId: item.productId,
          type: 'Purchase',
          quantity: item.quantity,
          destinationWarehouseId: product?.warehouseId,
          notes: `Received Purchase Order ${order.orderNumber}`,
          referenceNumber: order.orderNumber,
        });
      }

      txsToCreate.forEach(tx => addTransaction(tx));
      addToast(`Purchase Order ${order.orderNumber} marked as Received`, 'success');
      logActivity('Purchase Order Received', `Marked PO ${order.orderNumber} as Received`);
    } else {
      addToast(`Updated PO ${order.orderNumber} status to ${newStatus}`, 'info');
      logActivity('Purchase Order Updated', `Updated PO ${order.orderNumber} status to ${newStatus}`);
    }

    try {
      const res = await fetch(`/api/purchase-orders/${orderId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to update purchase order status on backend:', err);
      setPurchaseOrders(prevPOs);
      setProducts(prevProducts);
      addToast('Error: Failed to update purchase order status on server. Rolled back.', 'error');
    }
  };

  const addPurchaseOrder = async (orderData) => {
    const newOrderNumber = `PO-2026-${String(purchaseOrders.length + 1).padStart(3, '0')}`;
    const totalAmount = orderData.items.reduce((sum, item) => sum + item.quantity * (item.unitPrice || item.price || 0), 0);

    const newOrder = {
      id: `po-${Date.now()}`,
      orderNumber: newOrderNumber,
      poNumber: newOrderNumber,
      supplierName: orderData.supplierName,
      supplierId: orderData.supplierId,
      gstin: orderData.gstin,
      supplierType: orderData.supplierType,
      bankAccountNumber: orderData.bankAccountNumber,
      bankName: orderData.bankName,
      bankIfsc: orderData.bankIfsc,
      items: orderData.items.map(item => ({ ...item, unitPrice: item.unitPrice || item.price || 0, price: item.unitPrice || item.price || 0 })),
      status: orderData.status || 'Ordered',
      priority: orderData.priority || 'Normal',
      totalAmount,
      shippingAddress: orderData.shippingAddress || companyProfile.address,
      expectedDate: orderData.expectedDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      termsOfDelivery: orderData.termsOfDelivery || companyProfile.defaultTermsOfDelivery || 'Door Delivery',
      paymentTerms: orderData.paymentTerms || companyProfile.defaultPaymentTerms || 'Net 30 Days',
      paymentMethod: orderData.paymentMethod || 'Bank Transfer',
      notes: orderData.notes,
      createdAt: new Date().toISOString().split('T')[0],
      orderDate: new Date().toISOString().split('T')[0],
    };

    const prevPOs = [...purchaseOrders];
    setPurchaseOrders(prev => [newOrder, ...prev]);
    addToast(`Purchase Order "${newOrderNumber}" created`, 'success');
    logActivity('Create Purchase Order', `Created PO ${newOrderNumber} from ${orderData.supplierName}`);

    try {
      const res = await fetch('/api/purchase-orders', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newOrder),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
    } catch (err) {
      console.error('Failed to persist purchase order to backend:', err);
      setPurchaseOrders(prevPOs);
      addToast('Error: Failed to save purchase order on server. Rolled back.', 'error');
    }
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        warehouses,
        suppliers,
        customers,
        transactions,
        salesOrders,
        purchaseOrders,
        users,
        currentUser,
        logs,
        toasts,
        companyProfile,
        companyProfileLoaded,
        invoices,
        proformaInvoices,
        dbStatus,
        connectMongo,
        fetchInitialData,
        fetchCompanyProfile,
        isAuthenticated,
        login,
        register,
        logout,
        updateCompanyProfile,
        generateInvoiceFromOrder,
        generateProformaFromOrder,
        convertProformaToInvoice,
        convertProformaToTaxInvoice,
        updateProformaStatus,
        deleteProformaInvoice,
        recordPayment,
        addToast,
        removeToast,
        adjustStock,
        transferStock,
        updateProfile,
        selectPlan,
        addSalesOrder,
        updateSalesOrderStatus,
        updatePurchaseOrderStatus,
        addPurchaseOrder,
        addTransaction,
        logActivity,
        addWarehouse,
        updateWarehouse,
        deleteWarehouse,
        addUser,
        deleteUser,
        addProduct,
        updateProduct,
        deleteProduct,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addCustomer,
        updateCustomer,
        deleteCustomer,
      }}
    >
      {children}

      {/* Render Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3 rounded-lg text-xs font-semibold shadow-lg border backdrop-blur-md transition flex items-center justify-between ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-800'
                : toast.type === 'error'
                ? 'bg-red-950/90 text-red-300 border-red-800'
                : 'bg-slate-900/90 text-slate-200 border-slate-700'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-3 text-slate-400 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
