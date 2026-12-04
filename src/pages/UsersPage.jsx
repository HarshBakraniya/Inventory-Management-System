import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { UserCheck, Clock, Search, Plus, X, ShieldAlert, Trash2  } from 'lucide-react';


function formatRelativeTime(val) {
  if (!val) return 'Recently';
  if (typeof val === 'string' && ['Just now', '10 mins ago', '2 hours ago', 'Yesterday'].includes(val)) {
    return val;
  }
  const date = new Date(val);
  if (isNaN(date.getTime())) return String(val);

  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.max(1, Math.floor(diffSec / 60))} mins ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hours ago`;
  if (diffSec < 172800) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const UsersPage = () => {
  const { users, logs, companyProfile, addUser, deleteUser, addToast, currentUser,} = useInventory();
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [role, setRole] = useState('Staff');

  // Quota & Plan details
  const currentPlan = companyProfile?.plan;
  const maxUsers = currentPlan?.limits?.maxUsers ?? currentPlan?.maxUsers ?? null;
  const activeUsers = users.filter((u) => u.status !== 'Inactive');
  const isUserLimitReached = maxUsers !== null && activeUsers.length >= maxUsers;

  const handleOpenModal = () => {
    setName('');
    setEmail('');
    setDepartment('Operations');
    setPassword('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setFormError('Name and email are required.');
      return;
    }

    if (isUserLimitReached) {
      setFormError(
        `Plan limit reached (${maxUsers} users). Please upgrade to Business or Enterprise to add more team members.`
      );
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    try {
      await addUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        role,
        password: password.trim() || 'Password@123',
      });
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to add user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const [deletingUserId, setDeletingUserId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    setIsDeleting(true);

    try {
      await deleteUser(userToDelete.id);
      setUserToDelete(null);
    } catch (err) {
      // Error is already handled by deleteUser.
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    return (
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.department && user.department.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="p-6 space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-theme-primary">User Management & System Audit Logs</h1>
            {maxUsers !== null && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  isUserLimitReached
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : activeUsers.length / maxUsers >= 0.8
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-[#76B900]/10 text-[#76B900] border-[#76B900]/30'
                }`}
              >
                Seats: {activeUsers.length} / {maxUsers}
                {isUserLimitReached && <span className="font-bold underline ml-1">Limit Reached</span>}
              </span>
            )}
          </div>
          <p className="text-xs text-theme-muted mt-0.5">
            Manage system users, departments, and review operational activity history across company operations.
          </p>
        </div>

        { currentUser?.role === 'Admin' ? <button
          id="btn-add-user"
          onClick={handleOpenModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#76B900] hover:bg-[#68a300] text-black rounded-xl font-bold text-xs shadow-lg shadow-[#76B900]/20 transition transform active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Member</span>
        </button> : null }
      </div>

      {/* User Management Section */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-theme-primary flex items-center gap-2 uppercase tracking-wider">
            <UserCheck className="w-4 h-4 text-[#76B900]" /> Active System Users ({filteredUsers.length})
          </h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" />
            <input
              id="input-user-search"
              type="text"
              placeholder="Search user or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-theme-bg border border-theme rounded-xl text-xs text-theme-primary w-full sm:w-64 focus:outline-none focus:border-[#76B900]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-theme-bg/60 border-b border-theme text-theme-muted text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Last Active</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme text-xs text-theme-primary">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-theme-surface-hover transition">
                  <td className="py-3 px-4">
                    <div className="font-bold text-theme-primary">{user.name}</div>
                    <div className="text-[10px] text-theme-muted">{user.email}</div>
                  </td>
                  <td className="py-3 px-4 text-theme-muted">{user.department || 'N/A'}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/30">
                      {user.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-theme-muted text-[10px] text-right">
                    {formatRelativeTime(user.lastActive)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {currentUser?.role === 'Admin' && user.id !== currentUser?.id ? (
                      <button
                        onClick={() => setUserToDelete(user)}
                        disabled={deletingUserId === user.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 transition disabled:opacity-50"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{deletingUserId === user.id ? 'Deleting...' : 'Delete'}</span>
                      </button>
                    ) : (
                      <span className="text-theme-muted text-[10px]">No actions</span>
                    )}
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
            logs.map((log) => (
              <div
                key={log.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
              >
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

      {/* ADD USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-theme-surface border border-theme rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#76B900]" />
                <h3 className="font-bold text-theme-primary text-sm">Add Team Member</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-theme-muted hover:text-theme-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddUser} className="space-y-3 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onKeyDown={e => {
                    if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                    if (e.ctrlKey || e.metaKey) return;
                    if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
                  }}
                  onChange={(e) => setName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
                  onPaste={e => {
                    e.preventDefault();
                    setName((e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, ''));
                  }}
                  required
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-semibold">Email Address</label>
                <input
                  type="email"
                  placeholder="john.doe@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="Operations">Operations</option>
                    <option value="Inventory">Inventory</option>
                    <option value="Sales">Sales</option>
                    <option value="Procurement">Procurement</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Staff">Staff</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div> 

                <div>
                  <label className="block text-theme-muted mb-1 font-semibold">Temporary Password</label>
                  <input
                    type="password"
                    placeholder="Defaults to Password@123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-theme">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-theme text-theme-muted hover:text-theme-primary rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#76B900] hover:bg-[#68a300] text-black font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE USER CONFIRMATION MODAL */}
      {userToDelete && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-theme-surface border border-theme rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-5">

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/10 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-rose-400" />
              </div>

              <div>
                <h3 className="font-bold text-theme-primary">
                  Delete User?
                </h3>
                <p className="text-xs text-theme-muted mt-0.5">
                  Permanent account deletion
                </p>
              </div>
            </div>

            <p className="text-sm text-theme-muted leading-relaxed">
              Are you sure you want to permanently delete
              <span className="font-bold text-theme-primary">
                {" "}{userToDelete.name}
              </span>?
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-theme">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 border border-theme text-theme-muted hover:text-theme-primary rounded-xl font-bold text-xs disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteUser}
                className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs transition disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {isDeleting ? 'Deleting...' : 'Delete User'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
