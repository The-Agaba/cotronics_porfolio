import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

export const AdminSettingsUsersPage: React.FC = () => {
  const qc = useQueryClient();
  const { data: seoList = [] } = useQuery({ queryKey: ['admin-seo'], queryFn: () => apiFetch<any[]>('/api/admin/settings/seo') });
  const { data: users = [] } = useQuery({ queryKey: ['admin-users'], queryFn: () => apiFetch<any[]>('/api/admin/users'), retry: false });
  const { data: siteSettings = [] } = useQuery({ queryKey: ['admin-site-settings'], queryFn: () => apiFetch<any[]>('/api/admin/settings/site'), retry: false });

  const [newUser, setNewUser] = useState({ email: '', fullName: '', password: '', role: 'EDITOR' });
  const [pendingAction, setPendingAction] = useState<{ type: 'maintenance' | 'user'; item: any } | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(newUser) });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      setNewUser({ email: '', fullName: '', password: '', role: 'EDITOR' });
      setFeedback({ message: 'Admin user created.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not create this user.', tone: 'error' });
    }
  };

  const toggleSetting = async (s: any) => {
    try {
      await apiFetch('/api/admin/settings/site', {
        method: 'PUT',
        body: JSON.stringify({ ...s, settingValue: s.settingValue === 'true' ? 'false' : 'true' }),
      });
      qc.invalidateQueries({ queryKey: ['admin-site-settings'] });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setFeedback({ message: 'Maintenance setting updated.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not update maintenance mode.', tone: 'error' });
    } finally {
      setPendingAction(null);
    }
  };

  const toggleUser = async (user: any) => {
    try {
      await apiFetch(`/api/admin/users/${user.id}/toggle`, { method: 'PATCH' });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      setFeedback({ message: `${user.fullName} is now ${user.active ? 'suspended' : 'active'}.`, tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not update this user.', tone: 'error' });
    } finally {
      setPendingAction(null);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/users/change-password', { method: 'POST', body: JSON.stringify(passwordForm) });
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setFeedback({ message: 'Your password was updated.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not update your password.', tone: 'error' });
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <h2>SEO, Site Settings &amp; Users</h2>
      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">SEO Metadata</h3>
        <table className="table table-sm mb-0">
          <thead><tr><th>Page Slug</th><th>Meta Title</th><th>Robots</th></tr></thead>
          <tbody>
            {seoList.map((s) => (
              <tr key={s.id}>
                <td data-label="Page"><code>{s.pageSlug}</code></td>
                <td data-label="Meta title" className="small">{s.metaTitle}</td>
                <td data-label="Robots"><span className="badge bg-light text-dark">{s.robots}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {siteSettings.length > 0 && (
        <div className="card border-0 shadow-sm p-4">
          <h3 className="h5 mb-3">System &amp; Maintenance Settings</h3>
          <table className="table table-sm mb-0">
            <tbody>
              {siteSettings.map((s) => (
                <tr key={s.id}>
                  <td data-label="Setting" className="fw-semibold">{s.settingKey}</td>
                  <td data-label="Value">{s.settingValue || 'Not set'}</td>
                  <td data-actions="" className="text-end">
                    {s.settingKey === 'maintenance_mode' && (
                        <button type="button" className="btn btn-sm btn-outline-warning" onClick={() => setPendingAction({ type: 'maintenance', item: s })}>
                        Toggle Maintenance
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {users.length > 0 && (
        <div className="card border-0 shadow-sm p-4">
          <h3 className="h5 mb-3">Admin Users (Super Admin)</h3>
          <form onSubmit={createUser} className="row g-2 mb-3">
            <div className="col-md-3"><input required type="email" aria-label="Email" placeholder="Email" className="form-control" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} /></div>
            <div className="col-md-3"><input required aria-label="Full Name" placeholder="Full Name" className="form-control" value={newUser.fullName} onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })} /></div>
            <div className="col-md-2"><input required type="password" minLength={8} aria-label="Password" placeholder="Password" className="form-control" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} /></div>
            <div className="col-md-2">
              <select className="form-select" aria-label="Role" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <option value="EDITOR">EDITOR</option>
                <option value="VIEWER">VIEWER</option>
              </select>
            </div>
            <div className="col-md-2"><button type="submit" className="btn btn-dark w-100">Add User</button></div>
          </form>
          <table className="table table-sm mb-0">
            <thead><tr><th>Email</th><th>Name</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Name">{u.fullName}</td>
                  <td data-label="Role"><span className="badge bg-primary">{u.role}</span></td>
                  <td data-label="Status"><span className={`badge ${u.active ? 'bg-success' : 'bg-danger'}`}>{u.active ? 'Active' : 'Disabled'}</span></td>
                  <td data-actions="" className="text-end"><button type="button" className="btn btn-sm btn-outline-warning" onClick={() => setPendingAction({ type: 'user', item: u })}>{u.active ? 'Suspend' : 'Unsuspend'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Change your password</h3>
        <form onSubmit={changePassword} className="row g-2">
          <div className="col-md-5"><input required type="password" aria-label="Current password" placeholder="Current password" className="form-control" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} /></div>
          <div className="col-md-5"><input required type="password" minLength={8} aria-label="New password, at least 8 characters" placeholder="New password, at least 8 characters" className="form-control" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} /></div>
          <div className="col-md-2"><button type="submit" className="btn btn-dark w-100">Update</button></div>
        </form>
      </div>

      <AdminToast message={feedback?.message || null} tone={feedback?.tone} onClose={() => setFeedback(null)} />
      <AdminConfirmDialog
        open={pendingAction != null}
        title={pendingAction?.type === 'maintenance' ? 'Change maintenance mode?' : `${pendingAction?.item?.active ? 'Suspend' : 'Unsuspend'} this user?`}
        message={pendingAction?.type === 'maintenance'
          ? 'This changes whether visitors can access the public site. Confirm the maintenance mode change.'
          : `This changes ${pendingAction?.item?.fullName}'s ability to sign in to the admin portal.`}
        confirmLabel="Confirm change"
        onCancel={() => setPendingAction(null)}
        onConfirm={() => {
          if (!pendingAction) return;
          if (pendingAction.type === 'maintenance') toggleSetting(pendingAction.item);
          else toggleUser(pendingAction.item);
        }}
      />
    </div>
  );
};
