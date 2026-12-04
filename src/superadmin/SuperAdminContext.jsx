import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const SuperAdminContext = createContext(null);

export const SuperAdminProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('superAdminToken') || localStorage.getItem('inflix-superadmin-token'));
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `sa-toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('inflix-superadmin-token');
    localStorage.removeItem('superAdminToken');
    setToken(null);
    setAdmin(null);
    addToast('Admin session logged out', 'info');
    window.location.href = '/login';
  }, [addToast]);

  const apiFetch = useCallback(async (path, options = {}) => {
    const activeToken = token || localStorage.getItem('superAdminToken') || localStorage.getItem('inflix-superadmin-token');
    const headers = {
      'Content-Type': 'application/json',
      ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      ...(options.headers || {}),
    };

    const res = await fetch(path, { ...options, headers });
    if (res.status === 401 || res.status === 403) {
      if (res.status === 403) {
        addToast('Admin authorization required', 'error');
      }
      if (res.status === 401) {
        logout();
        window.location.replace('/login');
      }
    }
    return res;
  }, [token, logout, addToast]);

  const fetchCurrentAdmin = useCallback(async () => {
    const activeToken = localStorage.getItem('superAdminToken') || localStorage.getItem('inflix-superadmin-token');
    if (!activeToken) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAdmin(data);
      } else {
        localStorage.removeItem('inflix-superadmin-token');
        localStorage.removeItem('superAdminToken');
        setToken(null);
        setAdmin(null);
      }
    } catch (err) {
      console.error('[SuperAdmin] Failed to verify session:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentAdmin();
  }, [fetchCurrentAdmin]);

  const login = async (identifier, password) => {
    try {
      const res = await fetch('/api/super-admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: identifier.includes('@') ? undefined : identifier,
          email: identifier.includes('@') ? identifier : undefined,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data.error || 'Super Admin authentication failed';
        addToast(errorMsg, 'error');
        return { success: false, error: errorMsg };
      }

      localStorage.setItem('inflix-superadmin-token', data.token);
      localStorage.setItem('superAdminToken', data.token);
      setToken(data.token);
      setAdmin(data.superAdmin);
      addToast(`Welcome, ${data.superAdmin?.name || 'Super Admin'}`, 'success');
      return { success: true, admin: data.superAdmin };
    } catch (err) {
      const errorMsg = 'Network error connecting to platform server';
      addToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }
  };

  return (
    <SuperAdminContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token && admin),
        isLoading,
        login,
        logout,
        apiFetch,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </SuperAdminContext.Provider>
  );
};

export const useSuperAdmin = () => {
  const ctx = useContext(SuperAdminContext);
  if (!ctx) {
    throw new Error('useSuperAdmin must be used within a SuperAdminProvider');
  }
  return ctx;
};
