import React, { useState, useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { formatCurrency } from '../utils/formatCurrency';
import {
  FileSpreadsheet,
  Search,
  Calendar,
  Package,
  ShoppingCart,
  Receipt,
  Clock,
  ArrowDownLeft,
  Building,
  TrendingUp,
  Scale,
  PieChart as PieIcon,
  Layers,
  ShieldCheck,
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
  Treemap,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

const isWithinDateRange = (dateStr, range = 'all') => {
  if (!dateStr || range === 'all') return true;
  const itemDate = new Date(dateStr);
  if (isNaN(itemDate.getTime())) return true;
  const now = new Date();

  if (range === '7days') {
    const cutoff = new Date();
    cutoff.setDate(now.getDate() - 7);
    return itemDate >= cutoff;
  }
  if (range === '30days') {
    const cutoff = new Date();
    cutoff.setDate(now.getDate() - 30);
    return itemDate >= cutoff;
  }
  if (range === '90days') {
    const cutoff = new Date();
    cutoff.setDate(now.getDate() - 90);
    return itemDate >= cutoff;
  }
  if (range === 'thisYear') {
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    return itemDate >= startOfYear;
  }
  return true;
};

export const ReportsPage = () => {
  const {
    products,
    warehouses,
    salesOrders,
    purchaseOrders,
    invoices,
    suppliers,
    companyProfile,
  } = useInventory();

  const [activeTab, setActiveTab] = useState('inventory');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWarehouseFilter, setSelectedWarehouseFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState('all');

  const currCode = companyProfile.currencyCode || 'INR';
  const currSym = companyProfile.currencySymbol || '₹';
  const isGst = (companyProfile.taxRegime || 'GST_INDIA') === 'GST_INDIA';

  // Custom Reusable Chart Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-theme-surface border border-theme p-3 rounded-xl shadow-2xl text-xs font-mono z-50 min-w-[140px] pointer-events-none">
          {label && <div className="font-bold text-theme-primary mb-1 pb-1 border-b border-theme/40">{label}</div>}
          {payload.map((entry, index) => {
            const val = entry.value;
            const name = entry.name || entry.dataKey || '';
            const displayColor = entry.color || entry.fill || entry.stroke || '#76B900';
            const isScore = entry.unit === '%' || name.includes('Rating') || name.includes('Volume') || name.includes('Score') || name.includes('Fulfillment');

            return (
              <div key={`item-${index}`} className="flex items-center justify-between gap-3 py-0.5" style={{ color: displayColor }}>
                <span className="truncate max-w-[140px] font-medium">{name}:</span>
                <span className="font-bold">
                  {typeof val === 'number'
                    ? isScore
                      ? `${val}%`
                      : formatCurrency(val, currCode, currSym)
                    : val}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  // Custom Treemap Content Renderer
  const CustomizedTreemapContent = (props) => {
    const { x = 0, y = 0, width = 0, height = 0, index = 0, name = '', value = 0 } = props;
    if (width <= 0 || height <= 0) return null;
    const colors = ['#76B900', '#38bdf8', '#f59e0b', '#a78bfa', '#f472b6', '#10b981', '#6366f1', '#fb923c'];
    const bg = colors[index % colors.length];

    return (
      <g>
        <rect
          x={x + 1}
          y={y + 1}
          width={Math.max(0, width - 2)}
          height={Math.max(0, height - 2)}
          style={{
            fill: bg,
            fillOpacity: 0.85,
            stroke: 'rgba(255, 255, 255, 0.15)',
            strokeWidth: 1.5,
            rx: 6,
            ry: 6,
          }}
        />
        {width > 55 && height > 30 && (
          <text
            x={x + 7}
            y={y + 18}
            fill="#ffffff"
            fontSize={11}
            fontWeight="bold"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}
          >
            {name.length > Math.floor(width / 7.5) ? `${name.substring(0, Math.max(3, Math.floor(width / 7.5) - 2))}…` : name}
          </text>
        )}
        {width > 70 && height > 45 && (
          <text
            x={x + 7}
            y={y + 34}
            fill="rgba(255, 255, 255, 0.9)"
            fontSize={10}
            fontFamily="monospace"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}
          >
            {formatCurrency(value, currCode, currSym)}
          </text>
        )}
      </g>
    );
  };

  // ==========================================
  // 1. INVENTORY REPORT DATA & CHARTS
  // ==========================================
  const inventoryReportData = useMemo(() => {
    return products
      .filter(p => p.isActive !== false)
      .filter(p => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesWh = selectedWarehouseFilter === 'all' || p.warehouseId === selectedWarehouseFilter;
        return matchesSearch && matchesWh;
      })
      .map(p => {
        const wh = warehouses.find(w => w.id === p.warehouseId);
        const valuation = p.currentStock * p.unitPrice;
        const status =
          p.currentStock === 0
            ? 'Out of Stock'
            : p.currentStock <= p.minStock
            ? 'Low Stock'
            : 'Optimal';
        return {
          id: p.id,
          sku: p.sku,
          name: p.name,
          category: p.category,
          warehouseName: wh ? wh.name : 'Unassigned',
          currentStock: p.currentStock,
          minStock: p.minStock,
          unit: p.unit || 'units',
          unitPrice: p.unitPrice,
          valuation,
          status,
          hsn: p.hsnCode,
        };
      });
  }, [products, warehouses, searchTerm, selectedWarehouseFilter]);

  // Chart 1A: Donut/Pie Chart of Category Share
  const inventoryCategoryDonutData = useMemo(() => {
    const categoryMap = {};
    inventoryReportData.forEach(item => {
      categoryMap[item.category] = (categoryMap[item.category] || 0) + item.valuation;
    });
    const palette = ['#76B900', '#38bdf8', '#f59e0b', '#a78bfa', '#f472b6', '#10b981', '#6366f1'];
    return Object.entries(categoryMap)
      .map(([name, value], idx) => ({
        name,
        value: Math.round(value),
        color: palette[idx % palette.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [inventoryReportData]);

  // Chart 1B: Treemap of SKU-level stock value
  const inventoryTreemapData = useMemo(() => {
    const items = inventoryReportData
      .filter(item => item.valuation > 0)
      .map(item => ({
        name: `${item.name} (${item.sku})`,
        value: Math.round(item.valuation),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 16);

    return items.length > 0 ? items : [{ name: 'No Stock Value', value: 0 }];
  }, [inventoryReportData]);

  // ==========================================
  // 2. SALES REPORT DATA & CHARTS
  // ==========================================
  const salesReportData = useMemo(() => {
    return salesOrders
      .filter(so => {
        const matchesSearch =
          so.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          so.customerName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = isWithinDateRange(so.orderDate || so.createdAt, dateRangeFilter);
        return matchesSearch && matchesDate;
      })
      .map(so => {
        const matchedInvoice = invoices.find(i => i.relatedOrderId === so.id && i.type === 'Sales');
        return {
          id: so.id,
          orderNumber: so.orderNumber,
          customerName: so.customerName,
          itemCount: so.items.reduce((sum, item) => sum + item.quantity, 0),
          totalAmount: so.totalAmount,
          orderStatus: so.status,
          orderDate: so.orderDate || so.createdAt,
          invoiceNumber: matchedInvoice ? matchedInvoice.invoiceNumber : 'Unbilled',
          paymentStatus: matchedInvoice ? matchedInvoice.status : 'Pending Invoice',
          paidAmount: matchedInvoice ? matchedInvoice.amountPaid : 0,
        };
      });
  }, [salesOrders, invoices, searchTerm, dateRangeFilter]);

  // Chart 2A: AreaChart of Sales Revenue Timeline
  const salesTimelineData = useMemo(() => {
    const dateMap = {};
    const sorted = [...salesReportData].sort(
      (a, b) => new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime()
    );

    sorted.forEach(item => {
      const rawDate = item.orderDate ? new Date(item.orderDate) : new Date();
      const dateLabel = !isNaN(rawDate.getTime())
        ? rawDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : 'Unknown';
      dateMap[dateLabel] = (dateMap[dateLabel] || 0) + item.totalAmount;
    });

    const result = Object.entries(dateMap).map(([date, revenue]) => ({
      date,
      revenue: Math.round(revenue),
    }));

    return result.length > 0 ? result : [{ date: 'No Orders', revenue: 0 }];
  }, [salesReportData]);

  // Chart 2B: Donut Chart of Top 5 Customers & Others Share
  const salesCustomerDonutData = useMemo(() => {
    const customerMap = {};
    salesReportData.forEach(item => {
      customerMap[item.customerName] = (customerMap[item.customerName] || 0) + item.totalAmount;
    });

    const sorted = Object.entries(customerMap)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value);

    const top5 = sorted.slice(0, 5);
    const othersTotal = sorted.slice(5).reduce((sum, item) => sum + item.value, 0);
    const palette = ['#76B900', '#38bdf8', '#f59e0b', '#a78bfa', '#f472b6'];

    const result = top5.map((item, idx) => ({
      ...item,
      color: palette[idx % palette.length],
    }));

    if (othersTotal > 0) {
      result.push({
        name: 'Other Accounts',
        value: othersTotal,
        color: '#94a3b8',
      });
    }

    return result.length > 0 ? result : [{ name: 'No Orders', value: 0, color: '#94a3b8' }];
  }, [salesReportData]);

  // ==========================================
  // 3. PURCHASE REPORT DATA & CHARTS
  // ==========================================
  const purchaseReportData = useMemo(() => {
    return purchaseOrders
      .filter(po => {
        const matchesSearch =
          po.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          po.supplierName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = isWithinDateRange(po.orderDate || po.createdAt, dateRangeFilter);
        return matchesSearch && matchesDate;
      })
      .map(po => {
        const matchedInvoice = invoices.find(i => i.relatedOrderId === po.id && i.type === 'Purchase');
        return {
          id: po.id,
          orderNumber: po.orderNumber,
          supplierName: po.supplierName,
          itemCount: po.items.reduce((sum, item) => sum + item.quantity, 0),
          totalAmount: po.totalAmount,
          status: po.status,
          orderDate: po.orderDate || po.createdAt,
          billNumber: matchedInvoice ? matchedInvoice.invoiceNumber : 'Pending Bill',
          billStatus: matchedInvoice ? matchedInvoice.status : 'Unsettled',
        };
      });
  }, [purchaseOrders, invoices, searchTerm, dateRangeFilter]);

  // Chart 3A: AreaChart of Purchase Spend Timeline
  const purchaseTimelineData = useMemo(() => {
    const dateMap = {};
    const sorted = [...purchaseReportData].sort(
      (a, b) => new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime()
    );

    sorted.forEach(item => {
      const rawDate = item.orderDate ? new Date(item.orderDate) : new Date();
      const dateLabel = !isNaN(rawDate.getTime())
        ? rawDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : 'Unknown';
      dateMap[dateLabel] = (dateMap[dateLabel] || 0) + item.totalAmount;
    });

    const result = Object.entries(dateMap).map(([date, spend]) => ({
      date,
      spend: Math.round(spend),
    }));

    return result.length > 0 ? result : [{ date: 'No Purchases', spend: 0 }];
  }, [purchaseReportData]);

  // Chart 3B: RadarChart Scorecard of Top Suppliers
  const supplierRadarData = useMemo(() => {
    const supplierStats = {};

    purchaseReportData.forEach(po => {
      if (!supplierStats[po.supplierName]) {
        const supObj = suppliers.find(s => s.name.toLowerCase() === po.supplierName.toLowerCase());
        supplierStats[po.supplierName] = {
          totalSpend: 0,
          orderCount: 0,
          receivedCount: 0,
          rating: supObj?.rating || 4.5,
        };
      }
      supplierStats[po.supplierName].totalSpend += po.totalAmount;
      supplierStats[po.supplierName].orderCount += 1;
      if (po.status === 'Received') {
        supplierStats[po.supplierName].receivedCount += 1;
      }
    });

    const topSuppliers = Object.entries(supplierStats)
      .sort((a, b) => b[1].totalSpend - a[1].totalSpend)
      .slice(0, 4);

    if (topSuppliers.length === 0) {
      return { data: [], topNames: [] };
    }

    const maxSpend = Math.max(...topSuppliers.map(s => s[1].totalSpend), 1);
    const maxCount = Math.max(...topSuppliers.map(s => s[1].orderCount), 1);
    const maxAOV = Math.max(...topSuppliers.map(s => s[1].totalSpend / s[1].orderCount), 1);

    const topNames = topSuppliers.map(s => s[0]);

    const metrics = [
      { subject: 'Total Spend', fullMark: 100 },
      { subject: 'On-Time Rating', fullMark: 100 },
      { subject: 'Order Volume', fullMark: 100 },
      { subject: 'Avg Order Value', fullMark: 100 },
      { subject: 'Fulfillment %', fullMark: 100 },
    ];

    const radarRows = metrics.map(m => {
      const row = { subject: m.subject, fullMark: 100 };
      topSuppliers.forEach(([name, stats]) => {
        if (m.subject === 'Total Spend') {
          row[name] = Math.round((stats.totalSpend / maxSpend) * 100);
        } else if (m.subject === 'On-Time Rating') {
          row[name] = Math.min(100, Math.round((stats.rating / 5) * 100));
        } else if (m.subject === 'Order Volume') {
          row[name] = Math.round((stats.orderCount / maxCount) * 100);
        } else if (m.subject === 'Avg Order Value') {
          const aov = stats.totalSpend / stats.orderCount;
          row[name] = Math.round((aov / maxAOV) * 100);
        } else if (m.subject === 'Fulfillment %') {
          row[name] = Math.round((stats.receivedCount / Math.max(1, stats.orderCount)) * 100);
        }
      });
      return row;
    });

    return { data: radarRows, topNames };
  }, [purchaseReportData, suppliers]);

  // ==========================================
  // 4. TAX & COMPLIANCE DATA & COMPOSED CHART
  // ==========================================
  const filteredTaxInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const party = inv.type === 'Sales' ? inv.buyerDetails : inv.supplierDetails;
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        party.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDate = isWithinDateRange(inv.issueDate, dateRangeFilter);
      return matchesSearch && matchesDate;
    });
  }, [invoices, searchTerm, dateRangeFilter]);

  const salesInvoices = filteredTaxInvoices.filter(i => i.type === 'Sales');
  const purchaseInvoices = filteredTaxInvoices.filter(i => i.type === 'Purchase');

  const totalOutputTaxable = salesInvoices.reduce((sum, i) => sum + i.totalTaxableValue, 0);
  const totalOutputTax = salesInvoices.reduce(
    (sum, i) => sum + (i.totalTax !== undefined ? i.totalTax : (i.totalCgst || 0) + (i.totalSgst || 0) + (i.totalIgst || 0)),
    0
  );

  const totalInputTaxable = purchaseInvoices.reduce((sum, i) => sum + i.totalTaxableValue, 0);
  const totalInputTax = purchaseInvoices.reduce(
    (sum, i) => sum + (i.totalTax !== undefined ? i.totalTax : (i.totalCgst || 0) + (i.totalSgst || 0) + (i.totalIgst || 0)),
    0
  );

  const netTaxLiability = totalOutputTax - totalInputTax;

  // Chart 4: ComposedChart (Output Bar + Input Bar + Net Payable Line)
  const monthlyTaxData = useMemo(() => {
    const monthMap = {};

    filteredTaxInvoices.forEach(inv => {
      const dateObj = inv.issueDate ? new Date(inv.issueDate) : new Date();
      const monthLabel = !isNaN(dateObj.getTime())
        ? dateObj.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
        : 'Current';
      const sortKey = !isNaN(dateObj.getTime()) ? dateObj.getFullYear() * 100 + dateObj.getMonth() : 0;

      if (!monthMap[monthLabel]) {
        monthMap[monthLabel] = {
          month: monthLabel,
          outputTax: 0,
          inputTax: 0,
          netPayable: 0,
          sortKey,
        };
      }

      const totTax =
        inv.totalTax !== undefined
          ? inv.totalTax
          : (inv.totalCgst || 0) + (inv.totalSgst || 0) + (inv.totalIgst || 0);

      if (inv.type === 'Sales') {
        monthMap[monthLabel].outputTax += totTax;
      } else {
        monthMap[monthLabel].inputTax += totTax;
      }
    });

    const list = Object.values(monthMap)
      .sort((a, b) => a.sortKey - b.sortKey)
      .map(item => ({
        month: item.month,
        outputTax: Math.round(item.outputTax),
        inputTax: Math.round(item.inputTax),
        netPayable: Math.round(item.outputTax - item.inputTax),
      }));

    return list.length > 0
      ? list
      : [
          {
            month: 'Current Period',
            outputTax: Math.round(totalOutputTax),
            inputTax: Math.round(totalInputTax),
            netPayable: Math.round(netTaxLiability),
          },
        ];
  }, [filteredTaxInvoices, totalOutputTax, totalInputTax, netTaxLiability]);

  // ==========================================
  // 5. AGING & RECEIVABLES/PAYABLES DATA & CHARTS
  // ==========================================
  const agingData = useMemo(() => {
    return invoices
      .filter(i => i.status !== 'Paid')
      .filter(i => {
        const party = i.type === 'Sales' ? i.buyerDetails : i.supplierDetails;
        const matchesSearch =
          i.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          party.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = isWithinDateRange(i.issueDate, dateRangeFilter);
        return matchesSearch && matchesDate;
      })
      .map(i => {
        const party = i.type === 'Sales' ? i.buyerDetails : i.supplierDetails;
        const today = new Date();
        const issue = new Date(i.issueDate);
        const diffDays = Math.max(0, Math.floor((today.getTime() - issue.getTime()) / (1000 * 60 * 60 * 24)));
        const balanceDue = i.totalAmount - i.amountPaid;

        let bucketKey = '0-30';
        let bucket = '0-30 Days';
        if (diffDays > 90) {
          bucket = '90+ Days (Critical)';
          bucketKey = '90+';
        } else if (diffDays > 60) {
          bucket = '61-90 Days';
          bucketKey = '61-90';
        } else if (diffDays > 30) {
          bucket = '31-60 Days';
          bucketKey = '31-60';
        }

        return {
          id: i.id,
          invoiceNumber: i.invoiceNumber,
          type: i.type,
          partyName: party.name,
          contact: party.phone || party.email || 'N/A',
          issueDate: i.issueDate,
          dueDate: i.dueDate,
          diffDays,
          bucket,
          bucketKey,
          totalAmount: i.totalAmount,
          amountPaid: i.amountPaid,
          balanceDue,
        };
      });
  }, [invoices, searchTerm, dateRangeFilter]);

  // Chart 5A: Stacked BarChart for aging buckets
  const agingChartData = useMemo(() => {
    const buckets = [
      { key: '0-30', name: '0-30 Days', receivables: 0, payables: 0 },
      { key: '31-60', name: '31-60 Days', receivables: 0, payables: 0 },
      { key: '61-90', name: '61-90 Days', receivables: 0, payables: 0 },
      { key: '90+', name: '90+ Days', receivables: 0, payables: 0 },
    ];

    agingData.forEach(item => {
      const bucketObj = buckets.find(b => b.key === item.bucketKey);
      if (bucketObj) {
        if (item.type === 'Sales') {
          bucketObj.receivables += item.balanceDue;
        } else {
          bucketObj.payables += item.balanceDue;
        }
      }
    });

    return buckets.map(b => ({
      name: b.name,
      receivables: Math.round(b.receivables),
      payables: Math.round(b.payables),
    }));
  }, [agingData]);

  // Chart 5B: Donut Chart of Receivables vs Payables Split
  const agingSplitDonutData = useMemo(() => {
    const totRec = agingChartData.reduce((sum, b) => sum + b.receivables, 0);
    const totPay = agingChartData.reduce((sum, b) => sum + b.payables, 0);
    return [
      { name: 'Receivables (Sales)', value: totRec, color: '#76B900' },
      { name: 'Payables (Purchases)', value: totPay, color: '#38bdf8' },
    ];
  }, [agingChartData]);

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-[#76B900]" /> Reports & Operational Analytics
          </h1>
          <p className="text-xs text-theme-muted">
            Audits across stock valuations, sales margins, procurement, tax credits, and aging.
          </p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex flex-wrap gap-2 border-b border-theme pb-3 text-xs font-bold">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'inventory'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Package className="w-4 h-4" /> Inventory Valuation & Stock
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'sales'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <ShoppingCart className="w-4 h-4" /> Sales Order Summary
        </button>

        <button
          onClick={() => setActiveTab('purchase')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'purchase'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <ArrowDownLeft className="w-4 h-4" /> Procurement & Purchases
        </button>

        <button
          onClick={() => setActiveTab('tax')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'tax'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Receipt className="w-4 h-4" /> Tax & Input Credit Summary
        </button>

        <button
          onClick={() => setActiveTab('aging')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'aging'
              ? 'bg-[#76B900] text-black shadow-md'
              : 'bg-theme-surface border border-theme text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Clock className="w-4 h-4" /> Aging & Receivables / Payables
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
          <input
            type="text"
            placeholder="Search report entries..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-theme-surface border border-theme rounded-xl pl-9 pr-3 py-1.5 text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeTab === 'inventory' && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-theme-muted font-medium">Warehouse:</span>
              <select
                value={selectedWarehouseFilter}
                onChange={e => setSelectedWarehouseFilter(e.target.value)}
                className="bg-theme-surface border border-theme rounded-xl px-3 py-1.5 text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
              >
                <option value="all">All Warehouses</option>
                {warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name} {w.isActive === false ? '(Inactive)' : ''}</option>
                ))}
              </select>
            </div>
          )}

          {activeTab !== 'inventory' && (
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-3.5 h-3.5 text-theme-muted" />
              <span className="text-theme-muted font-medium">Date Range:</span>
              <select
                value={dateRangeFilter}
                onChange={e => setDateRangeFilter(e.target.value)}
                className="bg-theme-surface border border-theme rounded-xl px-3 py-1.5 text-xs text-theme-primary focus:outline-none focus:border-[#76B900]"
              >
                <option value="all">All Time</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
                <option value="thisYear">This Year</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* 1. INVENTORY REPORT TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
            {/* Charts Container: Donut + Treemap */}
            <div className="p-5 border-b border-theme space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 1A: Donut Chart (Category Share of Stock Value) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PieIcon className="w-4 h-4 text-[#76B900]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Category Share of Valuation
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Total:{' '}
                      <span className="font-bold text-emerald-400">
                        {formatCurrency(
                          inventoryReportData.reduce((sum, item) => sum + item.valuation, 0),
                          currCode,
                          currSym
                        )}
                      </span>
                    </span>
                  </div>
                  <div className="h-60 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={inventoryCategoryDonutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {inventoryCategoryDonutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 1B: Treemap (SKU-Level Stock Value Blocks) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#38bdf8]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        SKU Valuation Treemap
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Top {inventoryTreemapData.length} items by value
                    </span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <Treemap
                        data={inventoryTreemapData}
                        dataKey="value"
                        content={<CustomizedTreemapContent />}
                      >
                        <Tooltip content={<CustomTooltip />} />
                      </Treemap>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">SKU / Code</th>
                    <th className="py-3.5 px-4">Product Name</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Warehouse</th>
                    <th className="py-3.5 px-4 text-center">Stock</th>
                    <th className="py-3.5 px-4 text-center">Safety Min</th>
                    <th className="py-3.5 px-4 text-right">Unit Price</th>
                    <th className="py-3.5 px-4 text-right">Valuation</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme text-xs text-theme-primary">
                  {inventoryReportData.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-theme-muted">
                        No inventory data matching filters.
                      </td>
                    </tr>
                  ) : (
                    inventoryReportData.map(item => (
                      <tr key={item.id} className="hover:bg-theme-surface-hover/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-[#76B900]">{item.sku}</td>
                        <td className="py-3 px-4 font-bold">{item.name}</td>
                        <td className="py-3 px-4 text-theme-muted">{item.category}</td>
                        <td className="py-3 px-4">{item.warehouseName}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{item.currentStock}</td>
                        <td className="py-3 px-4 text-center font-mono text-theme-muted">{item.minStock}</td>
                        <td className="py-3 px-4 text-right font-mono">
                          {formatCurrency(item.unitPrice, currCode, currSym)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                          {formatCurrency(item.valuation, currCode, currSym)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.status === 'Optimal'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : item.status === 'Low Stock'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. SALES REPORT TAB */}
      {activeTab === 'sales' && (
        <div className="space-y-4">
          <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
            {/* Charts Container: AreaChart + Donut Chart */}
            <div className="p-5 border-b border-theme space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 2A: AreaChart of Sales Revenue */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#76B900]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Sales Revenue Timeline
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Total:{' '}
                      <span className="font-bold text-emerald-400">
                        {formatCurrency(
                          salesReportData.reduce((sum, item) => sum + item.totalAmount, 0),
                          currCode,
                          currSym
                        )}
                      </span>
                    </span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={salesTimelineData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="salesReportGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#76B900" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#76B900" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                        <YAxis
                          stroke="#94a3b8"
                          fontSize={10}
                          tickFormatter={val => `${currSym}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          name="Sales Revenue"
                          stroke="#76B900"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#salesReportGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2B: Donut Chart of Top 5 Customers + Others */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PieIcon className="w-4 h-4 text-[#76B900]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Customer Revenue Distribution
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Top 5 + Others
                    </span>
                  </div>
                  <div className="h-60 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={salesCustomerDonutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {salesCustomerDonutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">Order #</th>
                    <th className="py-3.5 px-4">Customer Name</th>
                    <th className="py-3.5 px-4">Order Date</th>
                    <th className="py-3.5 px-4 text-center">Items Qty</th>
                    <th className="py-3.5 px-4 text-right">Order Amount</th>
                    <th className="py-3.5 px-4">Order Status</th>
                    <th className="py-3.5 px-4">Invoice #</th>
                    <th className="py-3.5 px-4">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme text-xs text-theme-primary">
                  {salesReportData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-theme-muted">
                        No sales records matching criteria.
                      </td>
                    </tr>
                  ) : (
                    salesReportData.map(item => (
                      <tr key={item.id} className="hover:bg-theme-surface-hover/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-[#76B900]">{item.orderNumber}</td>
                        <td className="py-3 px-4 font-bold">{item.customerName}</td>
                        <td className="py-3 px-4 text-theme-muted font-mono">{item.orderDate}</td>
                        <td className="py-3 px-4 text-center font-mono">{item.itemCount}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-theme-primary">
                          {formatCurrency(item.totalAmount, currCode, currSym)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.orderStatus === 'Completed'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : item.orderStatus === 'Pending'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {item.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-theme-muted">{item.invoiceNumber}</td>
                        <td className="py-3 px-4 font-bold text-theme-primary">{item.paymentStatus}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. PROCUREMENT & PURCHASES TAB */}
      {activeTab === 'purchase' && (
        <div className="space-y-4">
          <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
            {/* Charts Container: AreaChart + RadarChart */}
            <div className="p-5 border-b border-theme space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 3A: AreaChart of Procurement Spend */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#38bdf8]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Procurement Spend Timeline
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Total:{' '}
                      <span className="font-bold text-sky-400">
                        {formatCurrency(
                          purchaseReportData.reduce((sum, item) => sum + item.totalAmount, 0),
                          currCode,
                          currSym
                        )}
                      </span>
                    </span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={purchaseTimelineData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="purchaseReportGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                        <YAxis
                          stroke="#94a3b8"
                          fontSize={10}
                          tickFormatter={val => `${currSym}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="spend"
                          name="Procurement Spend"
                          stroke="#38bdf8"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#purchaseReportGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 3B: RadarChart of Top Supplier Scorecard */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#38bdf8]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Supplier Performance Scorecard
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Multi-axis Normalized (%)
                    </span>
                  </div>
                  <div className="h-60 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart outerRadius={68} data={supplierRadarData.data}>
                        <PolarGrid stroke="rgba(148, 163, 184, 0.2)" />
                        <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#94a3b8" fontSize={8} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }} />
                        {supplierRadarData.topNames.map((name, idx) => {
                          const colors = ['#38bdf8', '#76B900', '#f59e0b', '#a78bfa'];
                          const col = colors[idx % colors.length];
                          return (
                            <Radar
                              key={name}
                              name={name.length > 14 ? `${name.substring(0, 14)}…` : name}
                              dataKey={name}
                              stroke={col}
                              fill={col}
                              fillOpacity={0.25}
                            />
                          );
                        })}
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">PO #</th>
                    <th className="py-3.5 px-4">Supplier / Vendor</th>
                    <th className="py-3.5 px-4">Order Date</th>
                    <th className="py-3.5 px-4 text-center">Items Qty</th>
                    <th className="py-3.5 px-4 text-right">PO Total</th>
                    <th className="py-3.5 px-4">PO Status</th>
                    <th className="py-3.5 px-4">Bill #</th>
                    <th className="py-3.5 px-4">Bill Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme text-xs text-theme-primary">
                  {purchaseReportData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-theme-muted">
                        No purchase orders matching criteria.
                      </td>
                    </tr>
                  ) : (
                    purchaseReportData.map(item => (
                      <tr key={item.id} className="hover:bg-theme-surface-hover/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-[#76B900]">{item.orderNumber}</td>
                        <td className="py-3 px-4 font-bold">{item.supplierName}</td>
                        <td className="py-3 px-4 text-theme-muted font-mono">{item.orderDate}</td>
                        <td className="py-3 px-4 text-center font-mono">{item.itemCount}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-theme-primary">
                          {formatCurrency(item.totalAmount, currCode, currSym)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.status === 'Received'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : item.status === 'Ordered'
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-slate-500/20 text-slate-400'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-theme-muted">{item.billNumber}</td>
                        <td className="py-3 px-4 font-bold text-theme-primary">{item.billStatus}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. TAX & COMPLIANCE SUMMARY TAB */}
      {activeTab === 'tax' && (
        <div className="space-y-6">
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
              <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
                Output Tax Collected (Sales)
              </span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-2">
                {formatCurrency(totalOutputTax, currCode, currSym)}
              </div>
              <p className="text-[11px] text-theme-muted mt-1">
                From {formatCurrency(totalOutputTaxable, currCode, currSym)} taxable sales
              </p>
            </div>

            <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
              <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
                Input Tax Credit (Purchases)
              </span>
              <div className="text-2xl font-extrabold text-blue-400 mt-2">
                {formatCurrency(totalInputTax, currCode, currSym)}
              </div>
              <p className="text-[11px] text-theme-muted mt-1">
                From {formatCurrency(totalInputTaxable, currCode, currSym)} eligible vendor bills
              </p>
            </div>

            <div className="bg-theme-surface border border-theme p-5 rounded-2xl shadow-md">
              <span className="text-xs font-bold text-theme-muted uppercase tracking-wider">
                Net Tax Payable / (Credit)
              </span>
              <div
                className={`text-2xl font-extrabold mt-2 ${
                  netTaxLiability >= 0 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {formatCurrency(Math.abs(netTaxLiability), currCode, currSym)}
              </div>
              <p className="text-[11px] text-theme-muted mt-1">
                {netTaxLiability >= 0 ? 'Net balance payable to tax authorities' : 'Carry forward tax credit available'}
              </p>
            </div>
          </div>

          {/* Card containing ComposedChart above Table */}
          <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
            {/* ComposedChart Container: Output Bar + Input Bar + Net Line */}
            <div className="p-5 border-b border-theme space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#76B900]" />
                  <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                    {isGst ? 'GST Liability & Monthly Input Credit Trend' : 'Tax Collected vs Tax Paid Trend'}
                  </h2>
                </div>
                <span className="text-[11px] text-theme-muted font-mono">
                  Net Liability:{' '}
                  <span className={`font-bold ${netTaxLiability >= 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {formatCurrency(netTaxLiability, currCode, currSym)}
                  </span>
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={monthlyTaxData} margin={{ top: 15, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={10}
                      tickFormatter={val => `${currSym}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar
                      dataKey="outputTax"
                      name="Output Tax (Sales)"
                      fill="#76B900"
                      radius={[4, 4, 0, 0]}
                      barSize={24}
                    />
                    <Bar
                      dataKey="inputTax"
                      name="Input Tax Credit (Purchases)"
                      fill="#38bdf8"
                      radius={[4, 4, 0, 0]}
                      barSize={24}
                    />
                    <Line
                      type="monotone"
                      dataKey="netPayable"
                      name="Net Tax Payable"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#f59e0b' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Table */}
            <div className="p-4 border-b border-theme font-bold text-sm text-theme-primary">
              All Tax Documents Breakdown ({filteredTaxInvoices.length} entries)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Party Name</th>
                    <th className="py-3 px-4 text-right">Taxable Value</th>
                    <th className="py-3 px-4 text-right">Tax Amount</th>
                    <th className="py-3 px-4 text-right">Grand Total</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme text-xs text-theme-primary">
                  {filteredTaxInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-theme-muted">
                        No tax documents matching current criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredTaxInvoices.map(inv => {
                      const party = inv.type === 'Sales' ? inv.buyerDetails : inv.supplierDetails;
                      const totTax =
                        inv.totalTax !== undefined
                          ? inv.totalTax
                          : (inv.totalCgst || 0) + (inv.totalSgst || 0) + (inv.totalIgst || 0);

                      return (
                        <tr key={inv.id} className="hover:bg-theme-surface-hover/60 transition">
                          <td className="py-3 px-4 font-mono font-bold text-[#76B900]">{inv.invoiceNumber}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                inv.type === 'Sales'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : 'bg-blue-500/10 text-blue-400'
                              }`}
                            >
                              {inv.type === 'Sales' ? 'Output (Sales)' : 'Input Credit'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold">{party.name}</td>
                          <td className="py-3 px-4 text-right font-mono">
                            {formatCurrency(inv.totalTaxableValue, currCode, currSym)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                            {formatCurrency(totTax, currCode, currSym)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold">
                            {formatCurrency(inv.totalAmount, currCode, currSym)}
                          </td>
                          <td className="py-3 px-4">{inv.status}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. AGING & RECEIVABLES/PAYABLES TAB */}
      {activeTab === 'aging' && (
        <div className="space-y-4">
          <div className="bg-theme-surface border border-theme rounded-2xl overflow-hidden shadow-xl">
            {/* Charts Container: Stacked BarChart + Donut Chart */}
            <div className="p-5 border-b border-theme space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 5A: Stacked BarChart for Overdue Buckets */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#76B900]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Aging Schedule by Bracket
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      0-30 / 31-60 / 61-90 / 90+ days
                    </span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={agingChartData} margin={{ top: 15, right: 15, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                        <YAxis
                          stroke="#94a3b8"
                          fontSize={10}
                          tickFormatter={val => `${currSym}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                        <Bar
                          dataKey="receivables"
                          name="Receivables (Sales)"
                          stackId="aging"
                          fill="#76B900"
                        />
                        <Bar
                          dataKey="payables"
                          name="Payables (Purchases)"
                          stackId="aging"
                          fill="#38bdf8"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 5B: Donut Chart of Receivables vs Payables Split */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PieIcon className="w-4 h-4 text-[#38bdf8]" />
                      <h2 className="text-xs font-bold text-theme-primary uppercase tracking-wider">
                        Receivables vs Payables Balance
                      </h2>
                    </div>
                    <span className="text-[11px] text-theme-muted font-mono">
                      Balance Ratio
                    </span>
                  </div>
                  <div className="h-60 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={agingSplitDonutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {agingSplitDonutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="p-4 border-b border-theme font-bold text-sm text-theme-primary">
              Outstanding Aged Invoices & Unsettled Bills ({agingData.length} records)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-theme-surface-hover/50 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Party & Contact</th>
                    <th className="py-3 px-4">Issue / Due Date</th>
                    <th className="py-3 px-4 text-center">Age (Days)</th>
                    <th className="py-3 px-4">Aging Bracket</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4 text-right">Balance Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme text-xs text-theme-primary">
                  {agingData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-emerald-400 font-bold">
                        All invoices and bills are fully settled!
                      </td>
                    </tr>
                  ) : (
                    agingData.map(item => (
                      <tr key={item.id} className="hover:bg-theme-surface-hover/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-[#76B900]">{item.invoiceNumber}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.type === 'Sales'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-red-500/10 text-red-400'
                            }`}
                          >
                            {item.type === 'Sales' ? 'Receivable' : 'Payable'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold">{item.partyName}</div>
                          <div className="text-[10px] text-theme-muted">{item.contact}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-theme-muted text-[11px]">
                          <div>Issued: {item.issueDate}</div>
                          <div>Due: {item.dueDate}</div>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{item.diffDays} d</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.diffDays > 90
                                ? 'bg-red-500/20 text-red-400'
                                : item.diffDays > 60
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-slate-500/20 text-slate-300'
                            }`}
                          >
                            {item.bucket}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          {formatCurrency(item.totalAmount, currCode, currSym)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold text-amber-400">
                          {formatCurrency(item.balanceDue, currCode, currSym)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
