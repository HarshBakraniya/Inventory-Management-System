import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
let currentMongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inflix';
const JWT_SECRET = process.env.JWT_SECRET || 'inflix-jwt-super-secret-key-2026';

app.use(cors());
app.use(express.json());

let isMongoConnected = false;

// ----------------------------------------------------
// Initial Seed / In-Memory Store
// ----------------------------------------------------
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('Password@123', 10);

const initialCompanyProfile = {
  businessName: 'Inflix Logistics Pvt Ltd',
  country: 'India',
  taxRegime: 'GST_INDIA',
  currencyCode: 'INR',
  currencySymbol: '₹',
  gstin: '24AAAAA0000A1Z5',
  taxRegistrationNumber: '24AAAAA0000A1Z5',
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
  { id: 'usr-1', name: 'Alex Morgan', email: 'alex.morgan@company.com', role: 'Admin', department: 'Operations', status: 'Active', passwordHash: DEFAULT_PASSWORD_HASH, lastActive: 'Just now' },
  { id: 'usr-2', name: 'Sarah Chen', email: 'sarah.chen@company.com', role: 'Manager', department: 'Inventory', status: 'Active', passwordHash: DEFAULT_PASSWORD_HASH, lastActive: '10 mins ago' },
  { id: 'usr-3', name: 'Michael Scott', email: 'michael.scott@company.com', role: 'Staff', department: 'Logistics', status: 'Active', passwordHash: DEFAULT_PASSWORD_HASH, lastActive: '2 hours ago' },
  { id: 'usr-4', name: 'Emily Watson', email: 'emily.watson@company.com', role: 'Viewer', department: 'Finance', status: 'Active', passwordHash: DEFAULT_PASSWORD_HASH, lastActive: 'Yesterday' },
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
      gstin: '24AAAAA0000A1Z5',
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
      gstin: '24AAAAA0000A1Z5',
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

const memoryStore = {
  companyProfile: { ...initialCompanyProfile },
  warehouses: JSON.parse(JSON.stringify(initialWarehouses)),
  suppliers: JSON.parse(JSON.stringify(initialSuppliers)),
  customers: JSON.parse(JSON.stringify(initialCustomers)),
  products: JSON.parse(JSON.stringify(initialProducts)),
  users: JSON.parse(JSON.stringify(initialUsers)),
  transactions: JSON.parse(JSON.stringify(initialTransactions)),
  activityLogs: JSON.parse(JSON.stringify(initialActivityLogs)),
  salesOrders: JSON.parse(JSON.stringify(initialSalesOrders)),
  purchaseOrders: JSON.parse(JSON.stringify(initialPurchaseOrders)),
  invoices: JSON.parse(JSON.stringify(initialInvoices)),
  proformaInvoices: JSON.parse(JSON.stringify(initialProformaInvoices)),
};

// ----------------------------------------------------
// Mongoose Models
// ----------------------------------------------------
const flexibleOptions = { strict: false, timestamps: true };

const CompanyProfileModel = mongoose.model('CompanyProfile', new mongoose.Schema({ id: String }, flexibleOptions));
const WarehouseModel = mongoose.model('Warehouse', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const SupplierModel = mongoose.model('Supplier', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const CustomerModel = mongoose.model('Customer', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const ProductModel = mongoose.model('Product', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const UserModel = mongoose.model('User', new mongoose.Schema({ id: { type: String, unique: true }, email: { type: String, unique: true } }, flexibleOptions));
const TransactionModel = mongoose.model('Transaction', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const ActivityLogModel = mongoose.model('ActivityLog', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const SalesOrderModel = mongoose.model('SalesOrder', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const PurchaseOrderModel = mongoose.model('PurchaseOrder', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const InvoiceModel = mongoose.model('Invoice', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));
const ProformaInvoiceModel = mongoose.model('ProformaInvoice', new mongoose.Schema({ id: { type: String, unique: true } }, flexibleOptions));

// ----------------------------------------------------
// Database Connection & Seeding
// ----------------------------------------------------
async function seedDatabaseIfEmpty() {
  try {
    const productCount = await ProductModel.countDocuments();
    if (productCount === 0) {
      console.log('[MongoDB] Seeding database with initial records...');
      await CompanyProfileModel.create({ id: 'company-main', ...initialCompanyProfile });
      await WarehouseModel.insertMany(initialWarehouses);
      await SupplierModel.insertMany(initialSuppliers);
      await CustomerModel.insertMany(initialCustomers);
      await ProductModel.insertMany(initialProducts);
      await UserModel.insertMany(initialUsers);
      await TransactionModel.insertMany(initialTransactions);
      await ActivityLogModel.insertMany(initialActivityLogs);
      await SalesOrderModel.insertMany(initialSalesOrders);
      await PurchaseOrderModel.insertMany(initialPurchaseOrders);
      await InvoiceModel.insertMany(initialInvoices);
      await ProformaInvoiceModel.insertMany(initialProformaInvoices);
      console.log('[MongoDB] Seeding complete.');
    }
  } catch (err) {
    console.error('[MongoDB] Error during seeding:', err.message);
  }
}

async function connectDB(uriToConnect = currentMongoUri) {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    await mongoose.connect(uriToConnect, {
      serverSelectionTimeoutMS: 5000,
    });
    isMongoConnected = true;
    currentMongoUri = uriToConnect;
    console.log(`[MongoDB] Connected to database: ${uriToConnect}`);
    await seedDatabaseIfEmpty();
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[MongoDB] Could not connect to MongoDB (${err.message}). Using resilient in-memory storage.`);
    return false;
  }
}

connectDB();

// ----------------------------------------------------
// Authentication Middleware (Strict JWT Check)
// ----------------------------------------------------
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid or expired session token. Please log in again.' });
    }
    req.user = user;
    next();
  });
}

// ----------------------------------------------------
// Database Control & Status Routes (Public)
// ----------------------------------------------------
app.get('/api/db-status', (req, res) => {
  const dbName = mongoose.connection?.name || (isMongoConnected ? 'inflix' : null);
  const host = mongoose.connection?.host || null;
  const sanitizedUri = currentMongoUri ? currentMongoUri.replace(/:([^:@]+)@/, ':****@') : null;
  res.json({
    connected: isMongoConnected,
    dbName: isMongoConnected ? (dbName || 'inflix') : null,
    host: isMongoConnected ? host : null,
    storage: isMongoConnected ? 'MongoDB' : 'In-Memory',
    uri: isMongoConnected ? sanitizedUri : null,
  });
});

app.post('/api/db/connect', async (req, res) => {
  const { uri } = req.body;
  if (!uri || !uri.trim()) {
    return res.status(400).json({ success: false, error: 'MongoDB connection URI is required' });
  }

  const success = await connectDB(uri.trim());
  if (success) {
    const dbName = mongoose.connection?.name || 'inflix';
    return res.json({
      success: true,
      connected: true,
      dbName,
      host: mongoose.connection?.host,
      message: `Connected successfully to MongoDB database "${dbName}"`,
    });
  } else {
    return res.status(500).json({
      success: false,
      connected: false,
      error: 'Failed to connect to MongoDB with the provided URI. Please check network and credentials.',
    });
  }
});

// ----------------------------------------------------
// Auth Routes (Public)
// ----------------------------------------------------
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  let user;
  if (isMongoConnected) {
    user = await UserModel.findOne({ email: new RegExp(`^${email.trim()}$`, 'i') });
  } else {
    user = memoryStore.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  }

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const isMatch = user.passwordHash
    ? await bcrypt.compare(password, user.passwordHash)
    : (password === 'Password@123' || password === 'password123' || password === 'admin123');

  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const userSafe = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    status: user.status,
  };

  const token = jwt.sign(userSafe, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: userSafe });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, department = 'Operations', role = 'Staff' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  if (isMongoConnected) {
    const existing = await UserModel.findOne({ email: new RegExp(`^${email.trim()}$`, 'i') });
    if (existing) {
      return res.status(409).json({ error: 'A user with this email address already exists' });
    }
  } else {
    const existing = memoryStore.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      return res.status(409).json({ error: 'A user with this email address already exists' });
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    status: 'Active',
    department,
    passwordHash,
    lastActive: 'Just now',
  };

  if (isMongoConnected) {
    await UserModel.create(newUser);
  } else {
    memoryStore.users.push(newUser);
  }

  const userSafe = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    department: newUser.department,
    status: newUser.status,
  };

  const token = jwt.sign(userSafe, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: userSafe });
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  let user;
  if (isMongoConnected) {
    user = await UserModel.findOne({ id: req.user.id });
  } else {
    user = memoryStore.users.find(u => u.id === req.user.id);
  }

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    status: user.status,
  });
});

// ----------------------------------------------------
// Users Routes (Protected)
// ----------------------------------------------------
app.get('/api/users', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await UserModel.find({}, { passwordHash: 0 });
    return res.json(list);
  }
  const safeList = memoryStore.users.map(({ passwordHash, ...rest }) => rest);
  res.json(safeList);
});

app.post('/api/users', authenticateToken, async (req, res) => {
  const { name, email, password, role = 'Staff', department = 'Operations', status = 'Active', id } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const passwordHash = password ? await bcrypt.hash(password, 10) : DEFAULT_PASSWORD_HASH;

  const newUser = {
    id: id || `usr-${Date.now()}`,
    name,
    email: email.trim().toLowerCase(),
    role,
    status,
    department,
    passwordHash,
    lastActive: 'Just now',
  };

  if (isMongoConnected) {
    const created = await UserModel.create(newUser);
    const { passwordHash: _, ...createdSafe } = created.toObject ? created.toObject() : created;
    return res.status(201).json(createdSafe);
  }
  memoryStore.users.push(newUser);
  const { passwordHash: _, ...userSafe } = newUser;
  res.status(201).json(userSafe);
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  if (updateData.password) {
    updateData.passwordHash = await bcrypt.hash(updateData.password, 10);
    delete updateData.password;
  }

  if (isMongoConnected) {
    const updated = await UserModel.findOneAndUpdate({ id }, updateData, { returnDocument: 'after' });
    if (!updated) return res.status(404).json({ error: 'User not found' });
    const { passwordHash: _, ...updatedSafe } = updated.toObject ? updated.toObject() : updated;
    return res.json(updatedSafe);
  }
  const idx = memoryStore.users.findIndex(u => u.id === id);
  if (idx !== -1) {
    memoryStore.users[idx] = { ...memoryStore.users[idx], ...updateData };
    const { passwordHash: _, ...userSafe } = memoryStore.users[idx];
    return res.json(userSafe);
  }
  res.status(404).json({ error: 'User not found' });
});

app.put('/api/users/:id/role', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (isMongoConnected) {
    const updated = await UserModel.findOneAndUpdate({ id }, { role }, { returnDocument: 'after' });
    if (!updated) return res.status(404).json({ error: 'User not found' });
    const { passwordHash: _, ...updatedSafe } = updated.toObject ? updated.toObject() : updated;
    return res.json(updatedSafe);
  }
  const idx = memoryStore.users.findIndex(u => u.id === id);
  if (idx !== -1) {
    memoryStore.users[idx].role = role;
    const { passwordHash: _, ...userSafe } = memoryStore.users[idx];
    return res.json(userSafe);
  }
  res.status(404).json({ error: 'User not found' });
});

// ----------------------------------------------------
// Company Profile Routes (Protected)
// ----------------------------------------------------
app.get('/api/company-profile', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const doc = await CompanyProfileModel.findOne();
    if (doc) return res.json(doc);
  }
  res.json(memoryStore.companyProfile);
});

app.put('/api/company-profile', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const updated = await CompanyProfileModel.findOneAndUpdate({}, req.body, { upsert: true, returnDocument: 'after' });
    return res.json(updated);
  }
  memoryStore.companyProfile = { ...memoryStore.companyProfile, ...req.body };
  res.json(memoryStore.companyProfile);
});

// ----------------------------------------------------
// Warehouse Routes (Protected)
// ----------------------------------------------------
app.get('/api/warehouses', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await WarehouseModel.find();
    return res.json(list);
  }
  res.json(memoryStore.warehouses);
});

app.post('/api/warehouses', authenticateToken, async (req, res) => {
  const newWh = { ...req.body, id: req.body.id || `wh-${Date.now()}`, isActive: req.body.isActive !== false };
  if (isMongoConnected) {
    const created = await WarehouseModel.create(newWh);
    return res.status(201).json(created);
  }
  memoryStore.warehouses.push(newWh);
  res.status(201).json(newWh);
});

app.put('/api/warehouses/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await WarehouseModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.warehouses.findIndex(w => w.id === id);
  if (idx !== -1) memoryStore.warehouses[idx] = { ...memoryStore.warehouses[idx], ...req.body };
  res.json(memoryStore.warehouses[idx]);
});

app.delete('/api/warehouses/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const inUse = await ProductModel.findOne({ warehouseId: id, isActive: { $ne: false } });
    if (inUse) {
      return res.status(400).json({ error: 'Cannot deactivate: products are still assigned to this warehouse.' });
    }
    const updated = await WarehouseModel.findOneAndUpdate({ id }, { isActive: false }, { returnDocument: 'after' });
    return res.json(updated);
  }
  const inUse = memoryStore.products.some(p => p.warehouseId === id && p.isActive !== false);
  if (inUse) {
    return res.status(400).json({ error: 'Cannot deactivate: products are still assigned to this warehouse.' });
  }
  const idx = memoryStore.warehouses.findIndex(w => w.id === id);
  if (idx !== -1) memoryStore.warehouses[idx].isActive = false;
  res.json(memoryStore.warehouses[idx]);
});

// ----------------------------------------------------
// Product Routes (Protected)
// ----------------------------------------------------
app.get('/api/products', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await ProductModel.find();
    return res.json(list);
  }
  res.json(memoryStore.products);
});

app.post('/api/products', authenticateToken, async (req, res) => {
  const newProd = {
    hsnCode: '8471',
    gstRate: 18,
    isActive: true,
    ...req.body,
    id: req.body.id || `prod-${Date.now()}`,
  };
  if (isMongoConnected) {
    const created = await ProductModel.create(newProd);
    return res.status(201).json(created);
  }
  memoryStore.products.push(newProd);
  res.status(201).json(newProd);
});

app.put('/api/products/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await ProductModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.products.findIndex(p => p.id === id);
  if (idx !== -1) memoryStore.products[idx] = { ...memoryStore.products[idx], ...req.body };
  res.json(memoryStore.products[idx]);
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await ProductModel.findOneAndUpdate({ id }, { isActive: false }, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.products.findIndex(p => p.id === id);
  if (idx !== -1) memoryStore.products[idx].isActive = false;
  res.json(memoryStore.products[idx]);
});

// ----------------------------------------------------
// Supplier Routes (Protected)
// ----------------------------------------------------
app.get('/api/suppliers', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await SupplierModel.find();
    return res.json(list);
  }
  res.json(memoryStore.suppliers);
});

app.post('/api/suppliers', authenticateToken, async (req, res) => {
  const newSup = {
    state: 'Gujarat',
    country: 'India',
    rating: 95,
    isActive: true,
    ...req.body,
    id: req.body.id || `sup-${Date.now()}`,
  };
  if (isMongoConnected) {
    const created = await SupplierModel.create(newSup);
    return res.status(201).json(created);
  }
  memoryStore.suppliers.push(newSup);
  res.status(201).json(newSup);
});

app.put('/api/suppliers/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await SupplierModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.suppliers.findIndex(s => s.id === id);
  if (idx !== -1) memoryStore.suppliers[idx] = { ...memoryStore.suppliers[idx], ...req.body };
  res.json(memoryStore.suppliers[idx]);
});

app.delete('/api/suppliers/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await SupplierModel.findOneAndUpdate({ id }, { isActive: false }, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.suppliers.findIndex(s => s.id === id);
  if (idx !== -1) memoryStore.suppliers[idx].isActive = false;
  res.json(memoryStore.suppliers[idx]);
});

// ----------------------------------------------------
// Customer Routes (Protected)
// ----------------------------------------------------
app.get('/api/customers', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await CustomerModel.find();
    return res.json(list);
  }
  res.json(memoryStore.customers);
});

app.post('/api/customers', authenticateToken, async (req, res) => {
  const newCust = {
    state: 'Gujarat',
    country: 'India',
    totalOrders: 0,
    outstandingBalance: 0,
    isActive: true,
    ...req.body,
    id: req.body.id || `cust-${Date.now()}`,
  };
  if (isMongoConnected) {
    const created = await CustomerModel.create(newCust);
    return res.status(201).json(created);
  }
  memoryStore.customers.push(newCust);
  res.status(201).json(newCust);
});

app.put('/api/customers/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await CustomerModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.customers.findIndex(c => c.id === id);
  if (idx !== -1) memoryStore.customers[idx] = { ...memoryStore.customers[idx], ...req.body };
  res.json(memoryStore.customers[idx]);
});

app.delete('/api/customers/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await CustomerModel.findOneAndUpdate({ id }, { isActive: false }, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.customers.findIndex(c => c.id === id);
  if (idx !== -1) memoryStore.customers[idx].isActive = false;
  res.json(memoryStore.customers[idx]);
});

// ----------------------------------------------------
// Sales & Purchase Order Routes (Protected)
// ----------------------------------------------------
app.get('/api/sales-orders', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await SalesOrderModel.find();
    return res.json(list);
  }
  res.json(memoryStore.salesOrders);
});

app.post('/api/sales-orders', authenticateToken, async (req, res) => {
  const order = { ...req.body, id: req.body.id || `so-${Date.now()}` };
  if (isMongoConnected) {
    const created = await SalesOrderModel.create(order);
    return res.status(201).json(created);
  }
  memoryStore.salesOrders.unshift(order);
  res.status(201).json(order);
});

app.put('/api/sales-orders/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await SalesOrderModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.salesOrders.findIndex(s => s.id === id);
  if (idx !== -1) memoryStore.salesOrders[idx] = { ...memoryStore.salesOrders[idx], ...req.body };
  res.json(memoryStore.salesOrders[idx]);
});

app.get('/api/purchase-orders', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await PurchaseOrderModel.find();
    return res.json(list);
  }
  res.json(memoryStore.purchaseOrders);
});

app.post('/api/purchase-orders', authenticateToken, async (req, res) => {
  const order = { ...req.body, id: req.body.id || `po-${Date.now()}` };
  if (isMongoConnected) {
    const created = await PurchaseOrderModel.create(order);
    return res.status(201).json(created);
  }
  memoryStore.purchaseOrders.unshift(order);
  res.status(201).json(order);
});

app.put('/api/purchase-orders/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await PurchaseOrderModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.purchaseOrders.findIndex(p => p.id === id);
  if (idx !== -1) memoryStore.purchaseOrders[idx] = { ...memoryStore.purchaseOrders[idx], ...req.body };
  res.json(memoryStore.purchaseOrders[idx]);
});

// ----------------------------------------------------
// Invoices & Proformas Routes (Protected)
// ----------------------------------------------------
app.get('/api/invoices', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await InvoiceModel.find();
    return res.json(list);
  }
  res.json(memoryStore.invoices);
});

app.post('/api/invoices', authenticateToken, async (req, res) => {
  const newInv = { ...req.body, id: req.body.id || `inv-${Date.now()}` };
  if (isMongoConnected) {
    const created = await InvoiceModel.create(newInv);
    return res.status(201).json(created);
  }
  memoryStore.invoices.unshift(newInv);
  res.status(201).json(newInv);
});

app.put('/api/invoices/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await InvoiceModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.invoices.findIndex((i) => i.id === id);
  if (idx !== -1) memoryStore.invoices[idx] = { ...memoryStore.invoices[idx], ...req.body };
  res.json(memoryStore.invoices[idx]);
});

app.delete('/api/invoices/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    await InvoiceModel.findOneAndDelete({ id });
    return res.json({ success: true });
  }
  memoryStore.invoices = memoryStore.invoices.filter(i => i.id !== id);
  res.json({ success: true });
});

app.get('/api/proformas', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await ProformaInvoiceModel.find();
    return res.json(list);
  }
  res.json(memoryStore.proformaInvoices);
});

app.post('/api/proformas', authenticateToken, async (req, res) => {
  const newPro = { ...req.body, id: req.body.id || `pi-${Date.now()}` };
  if (isMongoConnected) {
    const created = await ProformaInvoiceModel.create(newPro);
    return res.status(201).json(created);
  }
  memoryStore.proformaInvoices.unshift(newPro);
  res.status(201).json(newPro);
});

app.put('/api/proformas/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    const updated = await ProformaInvoiceModel.findOneAndUpdate({ id }, req.body, { returnDocument: 'after' });
    return res.json(updated);
  }
  const idx = memoryStore.proformaInvoices.findIndex((p) => p.id === id);
  if (idx !== -1) memoryStore.proformaInvoices[idx] = { ...memoryStore.proformaInvoices[idx], ...req.body };
  res.json(memoryStore.proformaInvoices[idx]);
});

app.delete('/api/proformas/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  if (isMongoConnected) {
    await ProformaInvoiceModel.findOneAndDelete({ id });
    return res.json({ success: true });
  }
  memoryStore.proformaInvoices = memoryStore.proformaInvoices.filter((p) => p.id !== id);
  res.json({ success: true });
});

// ----------------------------------------------------
// Transactions, Activity Logs (Protected)
// ----------------------------------------------------
app.get('/api/transactions', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await TransactionModel.find();
    return res.json(list);
  }
  res.json(memoryStore.transactions);
});

app.post('/api/transactions', authenticateToken, async (req, res) => {
  const newTx = { ...req.body, id: req.body.id || `tx-${Date.now()}` };
  if (isMongoConnected) {
    const created = await TransactionModel.create(newTx);
    return res.status(201).json(created);
  }
  memoryStore.transactions.unshift(newTx);
  res.status(201).json(newTx);
});

app.get('/api/logs', authenticateToken, async (req, res) => {
  if (isMongoConnected) {
    const list = await ActivityLogModel.find();
    return res.json(list);
  }
  res.json(memoryStore.activityLogs);
});

app.post('/api/logs', authenticateToken, async (req, res) => {
  const newLog = { ...req.body, id: req.body.id || `log-${Date.now()}` };
  if (isMongoConnected) {
    const created = await ActivityLogModel.create(newLog);
    return res.status(201).json(created);
  }
  memoryStore.activityLogs.unshift(newLog);
  res.status(201).json(newLog);
});

// ----------------------------------------------------
// Health Check (Public)
// ----------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Inflix Inventory Management System',
    storage: isMongoConnected ? 'MongoDB' : 'In-Memory',
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`[Inflix Server] Running on http://localhost:${PORT} (${isMongoConnected ? 'MongoDB' : 'In-Memory'})`);
});
