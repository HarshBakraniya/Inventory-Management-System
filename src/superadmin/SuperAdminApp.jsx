import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SuperAdminProvider } from './SuperAdminContext';
import { SuperAdminLayout } from './SuperAdminLayout';
import { SuperAdminDashboard } from './SuperAdminDashboard';
import { SuperAdminCompanies } from './SuperAdminCompanies';
import { SuperAdminPlans } from './SuperAdminPlans';
import { SuperAdminEnterpriseInquiries } from './SuperAdminEnterpriseInquiries';

export const SuperAdminPage = ({ tab = 'dashboard' }) => {
  const navigate = useNavigate();

  const handleNavigate = (t) => {
    if (t === 'dashboard') {
      navigate('/admin');
    } else {
      navigate(`/admin/${t}`);
    }
  };

  return (
    <SuperAdminLayout activeTab={tab} onSelectTab={handleNavigate}>
      {tab === 'dashboard' && <SuperAdminDashboard onNavigate={handleNavigate} />}
      {tab === 'companies' && <SuperAdminCompanies />}
      {tab === 'plans' && <SuperAdminPlans />}
      {(tab === 'inquiries' || tab === 'support') && <SuperAdminEnterpriseInquiries />}
    </SuperAdminLayout>
  );
};

export const AdminPage = SuperAdminPage;

export const SuperAdminApp = () => {
  return (
    <SuperAdminProvider>
      <SuperAdminPage tab="dashboard" />
    </SuperAdminProvider>
  );
};

export const AdminApp = SuperAdminApp;
export default SuperAdminApp;
