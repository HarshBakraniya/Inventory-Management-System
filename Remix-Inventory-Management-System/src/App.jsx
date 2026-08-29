import React, { useState } from 'react';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { WarehousesPage } from './pages/WarehousesPage';
import { OrdersPage } from './pages/OrdersPage';
import { SuppliersPage } from './pages/SuppliersPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { UsersPage } from './pages/UsersPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const AppContent = () => {
  const { isAuthenticated } = useInventory();
  const [showApp, setShowApp] = useState(false);
  const [authView, setAuthView] = useState('login');
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleEnterApp = () => {
    setShowApp(true);
    setActiveTab('dashboard');
  };

  if (!showApp) {
    return (
      <LandingPage
        onEnterApp={handleEnterApp}
        onLoginClick={() => {
          setShowApp(true);
          setAuthView('login');
        }}
      />
    );
  }

  if (!isAuthenticated) {
    if (authView === 'login') {
      return (
        <LoginPage
          onSwitchToRegister={() => setAuthView('register')}
          onGoToLanding={() => setShowApp(false)}
        />
      );
    }
    return (
      <RegisterPage
        onSwitchToLogin={() => setAuthView('login')}
        onGoToLanding={() => setShowApp(false)}
      />
    );
  }

  return (
    <div className="h-screen bg-theme-bg text-theme-primary flex flex-col font-sans selection:bg-[#76B900] selection:text-black overflow-hidden transition-colors">
      <div className="no-print">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onGoHome={() => setShowApp(false)}
        />
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="no-print flex h-full">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-theme-bg">
          {activeTab === 'dashboard' && <DashboardPage />}
          {activeTab === 'inventory' && <InventoryPage />}
          {activeTab === 'warehouses' && <WarehousesPage />}

          {(activeTab === 'orders' ||
            activeTab === 'orders-sales' ||
            activeTab === 'orders-purchase') && (
            <OrdersPage
              initialTab={activeTab === 'orders-purchase' ? 'purchase' : 'sales'}
              onNavigateToInvoices={() => setActiveTab('invoices')}
            />
          )}

          {(activeTab === 'suppliers' ||
            activeTab === 'suppliers-list' ||
            activeTab === 'suppliers-customers') && (
            <SuppliersPage
              initialTab={activeTab === 'suppliers-customers' ? 'customers' : 'suppliers'}
            />
          )}

          {activeTab === 'invoices' && <InvoicesPage />}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'settings' && <SettingsPage />}
          {activeTab === 'users' && <UsersPage />}
          {activeTab === 'profile' && <ProfilePage />}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <InventoryProvider>
        <AppContent />
      </InventoryProvider>
    </ThemeProvider>
  );
}
