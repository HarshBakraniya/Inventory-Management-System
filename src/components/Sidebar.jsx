import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  Users,
  User,
  Truck,
  Receipt,
  FileSpreadsheet,
  Settings,
  Layers,
  ChevronDown,
  ChevronRight,
  LifeBuoy,
} from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const mainNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'masters',
      label: 'Masters / Setup',
      icon: Layers,
      children: [
        { id: 'warehouses', label: 'Warehouses' },
        { id: 'suppliers', label: 'Suppliers' },
        { id: 'customers', label: 'Customers' },
      ],
    },
    { id: 'inventory', label: 'Inventory & Stock', icon: Package },
    {
      id: 'orders',
      label: 'Orders Management',
      icon: ShoppingCart,
      children: [
        { id: 'orders-sales', label: 'Sales Orders' },
        { id: 'orders-purchase', label: 'Purchase Orders' },
      ],
    },
    { id: 'invoices', label: 'Invoices & Billing', icon: Receipt },
    { id: 'reports', label: 'Reports & Analytics', icon: FileSpreadsheet },
    { id: 'users', label: 'Users & Audit Logs', icon: Users },
    { id: 'support', label: 'Help & Support', icon: LifeBuoy },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const [openMenus, setOpenMenus] = useState({
    masters: false,
    orders: false,
  });

  useEffect(() => {
    // Ensure parent menu is open if active tab is inside it
    if (
      activeTab === 'warehouses' ||
      activeTab === 'suppliers' ||
      activeTab === 'customers' ||
      activeTab.startsWith('suppliers')
    ) {
      setOpenMenus(prev => ({ ...prev, masters: true }));
    }
    if (activeTab.startsWith('orders')) {
      setOpenMenus(prev => ({ ...prev, orders: true }));
    }
  }, [activeTab]);

  const toggleMenu = (id) => {
    setOpenMenus(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="w-64 bg-theme-surface text-theme-primary h-full overflow-y-auto shrink-0 p-4 flex flex-col justify-between border-r border-theme transition-colors">
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-theme-muted uppercase tracking-wider px-3 mb-3">
          System Navigation
        </div>
        <nav className="space-y-1">
          {mainNavItems.map(item => {
            const Icon = item.icon;
            const hasChildren = item.children && item.children.length > 0;
            const isChildActive = hasChildren && item.children?.some(c => c.id === activeTab);
            const isParentActive = activeTab === item.id || isChildActive;
            const isOpen = openMenus[item.id];

            return (
              <div key={item.id} className="space-y-1">
                {hasChildren ? (
                  <button
                    onClick={() => {
                      toggleMenu(item.id);
                      if (!isChildActive) {
                        setActiveTab(item.children[0].id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isParentActive
                        ? 'bg-theme-surface-hover text-theme-primary border border-theme'
                        : 'hover:bg-theme-surface-hover text-theme-muted hover:text-theme-primary'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isParentActive ? 'text-[#76B900]' : 'text-theme-muted'}`} />
                      <span>{item.label}</span>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-theme-muted" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-theme-muted" />
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-[#76B900] text-black shadow-[0_0_15px_rgba(118,185,0,0.3)]'
                        : 'hover:bg-theme-surface-hover text-theme-muted hover:text-theme-primary'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${activeTab === item.id ? 'text-black' : 'text-theme-muted'}`} />
                    <span>{item.label}</span>
                  </button>
                )}

                {/* Render Children */}
                {hasChildren && isOpen && (
                  <div className="pl-8 space-y-1 my-1 border-l-2 border-theme ml-4">
                    {item.children.map(child => {
                      const isSelected = activeTab === child.id;
                      return (
                        <button
                          key={child.id}
                          onClick={() => setActiveTab(child.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#76B900] text-black font-bold shadow-[0_0_10px_rgba(118,185,0,0.2)]'
                              : 'text-theme-muted hover:text-theme-primary hover:bg-theme-surface-hover'
                          }`}
                        >
                          {child.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* System Footer & Settings */}
      <div className="pt-3 mt-3 border-t border-theme">
        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition cursor-pointer ${
            activeTab === 'settings' ? 'bg-[#76B900]/10 text-[#76B900] font-semibold' : 'text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Settings className="w-4 h-4" /> Settings
        </button>
        <div className="pt-2 mt-2 border-t border-theme text-[11px] text-theme-muted font-mono flex items-center justify-between px-2">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#76B900]"></span>
            <span>Inflix IMS v2.5</span>
          </span>
          <span className="text-[10px] text-theme-muted/70">Enterprise</span>
        </div>
      </div>
    </aside>
  );
};
