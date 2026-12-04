import React, { useState, useEffect } from 'react';
import { AccessDeniedPage } from '../pages/AccessDeniedPage';

export const RequireSuperAdmin = ({ children }) => {
  const [status, setStatus] = useState('checking'); // 'checking' | 'ok' | 'denied'

  useEffect(() => {
    const token = localStorage.getItem('superAdminToken') || localStorage.getItem('inflix-superadmin-token');
    if (!token) {
      setStatus('denied');
      return;
    }

    fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        setStatus(res.ok ? 'ok' : 'denied');
      })
      .catch(() => {
        setStatus('denied');
      });
  }, []);

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (status === 'denied') {
    return <AccessDeniedPage />;
  }

  return children;
};

export const RequireAdmin = RequireSuperAdmin;
export default RequireSuperAdmin;
