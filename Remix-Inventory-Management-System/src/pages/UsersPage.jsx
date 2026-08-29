import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { UserCheck, Shield, Clock, Search } from 'lucide-react';

export const UsersPage = () => {
  const { users, logs, updateUserRole } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');

  const roles = ['Admin', 'Manager', 'Staff', 'Viewer'];

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'All' || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-theme-primary">User Management & System Audit Logs</h1>
        <p className="text-xs text-theme-muted">Manage user permissions and review operational activity history.</p>
      </div>

      {/* User Management Section */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-theme-primary flex items-center gap-2 uppercase tracking-wider">
            <UserCheck className="w-4 h-4 text-[#76B900]" /> Active System Users
          </h2>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
              <input
                id="input-user-search"
                type="text"
                placeholder="Search user..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-theme-bg border border-theme rounded-xl text-xs text-theme-primary w-full sm:w-56 focus:outline-none focus:border-[#76B900]"
              />
            </div>
            <select
              id="select-role-filter"
              value={selectedRole}
              onChange={e => setSelectedRole(e.target.value)}
              className="px-3 py-1.5 border border-theme rounded-xl text-xs bg-theme-bg text-theme-primary focus:outline-none focus:border-[#76B900]"
            >
              <option value="All">All Roles</option>
              {roles.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Current Role</th>
                <th className="py-3 px-4">Last Active</th>
                <th className="py-3 px-4 text-right">Modify Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme text-xs text-theme-primary">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-theme-surface-hover transition">
                  <td className="py-3 px-4">
                    <div className="font-bold text-theme-primary">{user.name}</div>
                    <div className="text-[10px] text-theme-muted">{user.email}</div>
                  </td>
                  <td className="py-3 px-4 text-theme-muted">{user.department || 'N/A'}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        user.role === 'Admin'
                          ? 'bg-[#76B900]/20 text-[#76B900] border border-[#76B900]/40'
                          : user.role === 'Manager'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : user.role === 'Staff'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-theme-bg text-theme-muted border border-theme'
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-theme-muted text-[10px]">{user.lastActive || 'Recently'}</td>
                  <td className="py-3 px-4 text-right">
                    <select
                      id={`select-role-${user.id}`}
                      value={user.role}
                      onChange={e => updateUserRole(user.id, e.target.value)}
                      className="text-xs font-bold px-2 py-1 border border-theme rounded-lg bg-theme-bg text-theme-primary focus:outline-none focus:border-[#76B900]"
                    >
                      {roles.map(r => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Logs Section */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-theme-primary flex items-center gap-2 uppercase tracking-wider">
          <Clock className="w-4 h-4 text-[#76B900]" /> System Activity Logs ({logs.length})
        </h2>

        <div className="divide-y divide-theme max-h-96 overflow-y-auto pr-1">
          {logs.length === 0 ? (
            <p className="py-4 text-xs text-theme-muted text-center">No activity logs recorded yet.</p>
          ) : (
            logs.map(log => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-theme-primary">
                    {log.action}{' '}
                    <span className="font-normal text-theme-muted text-[11px]">by {log.userName}</span>
                  </div>
                  <div className="text-[11px] text-theme-muted">{log.details}</div>
                </div>
                <div className="text-[10px] text-theme-muted font-mono">
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
