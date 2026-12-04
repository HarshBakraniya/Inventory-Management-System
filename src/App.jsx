import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { ThemeProvider } from './context/ThemeContext';
import { SuperAdminProvider } from './superadmin/SuperAdminContext';
import { SuperAdminPage } from './superadmin/SuperAdminApp';
import { RequireSuperAdmin } from './superadmin/RequireSuperAdmin';
import { NotFoundPage } from './pages/NotFoundPage';
import { AccessDeniedPage } from './pages/AccessDeniedPage';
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
import { HelpSupportPage } from './pages/HelpSupportPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const LandingRoute = () => {
  const { isAuthenticated } = useInventory();
  const navigate = useNavigate();

  return (
    <LandingPage
      onEnterApp={() => navigate(isAuthenticated ? '/app' : '/login')}
      onLoginClick={() => navigate(isAuthenticated ? '/app' : '/login')}
    />
  );
};

const LoginRoute = () => {
  const { isAuthenticated } = useInventory();
  const navigate = useNavigate();

  const adminToken = typeof window !== 'undefined'
    ? (localStorage.getItem('superAdminToken') || localStorage.getItem('inflix-superadmin-token'))
    : null;

  if (adminToken) {
    return <Navigate to="/admin" replace />;
  }

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return (
    <LoginPage
      onSwitchToRegister={() => navigate('/register')}
      onGoToLanding={() => navigate('/')}
    />
  );
};

const RegisterRoute = () => {
  const { isAuthenticated } = useInventory();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return (
    <RegisterPage
      onSwitchToLogin={() => navigate('/login')}
      onGoToLanding={() => navigate('/')}
    />
  );
};

const AuthenticatedApp = () => {
  const { isAuthenticated } = useInventory();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen bg-theme-bg text-theme-primary flex flex-col font-sans selection:bg-[#76B900] selection:text-black overflow-hidden transition-colors">
      <div className="no-print">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onGoHome={() => navigate('/')}
        />
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="no-print flex h-full">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-theme-bg">
          {activeTab === 'dashboard' && <DashboardPage setActiveTab={setActiveTab} />}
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
            activeTab === 'customers' ||
            activeTab === 'suppliers-list' ||
            activeTab === 'suppliers-customers') && (
            <SuppliersPage
              initialTab={activeTab === 'customers' || activeTab === 'suppliers-customers' ? 'customers' : 'suppliers'}
            />
          )}

          {activeTab === 'invoices' && <InvoicesPage />}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'settings' && <SettingsPage />}
          {activeTab === 'users' && <UsersPage />}
          {activeTab === 'support' && <HelpSupportPage />}
          {activeTab === 'profile' && (
            <ProfilePage
              onNavigateToSettings={() => setActiveTab('settings')}
              onNavigateToSupport={() => setActiveTab('support')}
            />
          )}
        </main>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Regular Public & Tenant App Routes */}
      <Route path="/" element={<LandingRoute />} />
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/register" element={<RegisterRoute />} />
      <Route path="/app" element={<AuthenticatedApp />} />
      <Route path="/app/*" element={<AuthenticatedApp />} />

      {/* Admin Panel Protected Routes (/admin/*) */}
      <Route
        path="/admin"
        element={
          <RequireSuperAdmin>
            <SuperAdminPage tab="dashboard" />
          </RequireSuperAdmin>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <RequireSuperAdmin>
            <SuperAdminPage tab="dashboard" />
          </RequireSuperAdmin>
        }
      />
      <Route
        path="/admin/companies"
        element={
          <RequireSuperAdmin>
            <SuperAdminPage tab="companies" />
          </RequireSuperAdmin>
        }
      />
      <Route
        path="/admin/plans"
        element={
          <RequireSuperAdmin>
            <SuperAdminPage tab="plans" />
          </RequireSuperAdmin>
        }
      />
      <Route
        path="/admin/inquiries"
        element={
          <RequireSuperAdmin>
            <SuperAdminPage tab="inquiries" />
          </RequireSuperAdmin>
        }
      />
      <Route
        path="/admin/support"
        element={
          <RequireSuperAdmin>
            <SuperAdminPage tab="support" />
          </RequireSuperAdmin>
        }
      />

      {/* Backwards compatibility redirects for legacy /super-admin/* URLs */}
      <Route path="/super-admin/login" element={<Navigate to="/login" replace />} />
      <Route path="/super-admin" element={<Navigate to="/admin" replace />} />
      <Route path="/super-admin/dashboard" element={<Navigate to="/admin" replace />} />
      <Route path="/super-admin/companies" element={<Navigate to="/admin/companies" replace />} />
      <Route path="/super-admin/plans" element={<Navigate to="/admin/plans" replace />} />
      <Route path="/super-admin/inquiries" element={<Navigate to="/admin/support" replace />} />
      <Route path="/super-admin/support" element={<Navigate to="/admin/support" replace />} />
      <Route path="/super-admin/activity" element={<Navigate to="/admin" replace />} />
      <Route path="/super-admin/audit-log" element={<Navigate to="/admin" replace />} />

      {/* Access Denied Route */}
      <Route path="/access-denied" element={<AccessDeniedPage />} />

      {/* Explicit 404 Route */}
      <Route path="/404" element={<NotFoundPage />} />

      {/* Catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <InventoryProvider>
          <SuperAdminProvider>
            <AppRoutes />
          </SuperAdminProvider>
        </InventoryProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
