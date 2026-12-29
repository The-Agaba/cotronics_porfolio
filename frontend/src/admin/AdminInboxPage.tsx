import { useOutletContext } from 'react-router-dom';
import type { AdminUserSession } from './AdminLayout';
import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

export const AdminInboxPage: React.FC = () => {
  const user = useOutletContext<AdminUserSession>();
  const [notice, setNotice] = React.useState('');
  const canReview = user.role !== 'VIEWER';
  const { data: comments = [], refetch } = useQuery({
    queryKey: ['review-comments'], enabled: canReview,
    queryFn: () => apiFetch<{id:number; authorName:string; commentText:string; approved:boolean; revision:number}[]>('/api/admin/content/comments'),
  });
  const qc = useQueryClient();
  const { data: inquiries } = useQuery({ queryKey: ['admin-inquiries'], queryFn: () => apiFetch<any>('/api/admin/inquiries') });
  const { data: subscribers } = useQuery({ queryKey: ['admin-newsletter'], queryFn: () => apiFetch<any>('/api/admin/newsletter') });

  const markRead = async (inq: any) => {
    await apiFetch(`/api/admin/inquiries/${inq.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ read: !inq.read, replyStatus: inq.read ? 'NEW' : 'REVIEWED' }),
    });
    qc.invalidateQueries({ queryKey: ['admin-inquiries'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const unsubscribe = async (id: number) => {
    await apiFetch(`/api/admin/newsletter/${id}/unsubscribe`, { method: 'PATCH' });
    qc.invalidateQueries({ queryKey: ['admin-newsletter'] });
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="admin-inbox-header d-flex justify-content-between align-items-center">
        <h2>Messages &amp; Newsletter</h2>
        <div className="d-flex gap-2">
          <a href="/api/admin/inquiries/export" className="btn btn-sm btn-outline-dark">Export Inquiries CSV</a>
          <a href="/api/admin/newsletter/export" className="btn btn-sm btn-outline-dark">Export Subscribers CSV</a>
        </div>
      </div>

      {canReview && <section className="card border-0 shadow-sm p-4">
        <h3 className="h5">Comments awaiting review</h3>
        {notice && <p role="status">{notice}</p>}
        {!comments.some(c => !c.approved) && <span>No pending comments.</span>}
        {comments.filter(c => !c.approved).map(c => <div key={c.id} className="py-2 border-top">
          <strong>{c.authorName}</strong><p>{c.commentText}</p>
          <button className="btn btn-sm btn-outline-primary" onClick={async () => {
            try {
              await apiFetch(`/api/admin/content/comments/${c.id}/approve?revision=${c.revision}`, { method: 'PATCH' });
              setNotice('Comment published.');
              qc.invalidateQueries({queryKey:['post']});
            } catch { setNotice('Unable to publish. Check the latest comment and try again.'); }
            await refetch();
          }}>Approve and publish</button>
        </div>)}
      </section>}
      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Contact Inquiries</h3>
        <div className="table-responsive">
          <table className="table table-sm mb-0">
            <thead><tr><th>Name</th><th>Email / Phone</th><th>Subject</th><th>Message</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {(inquiries?.items || []).map((i: any) => (
                <tr key={i.id} className={i.read ? '' : 'table-warning'}>
                  <td data-label="Name" className="fw-semibold">{i.name}</td>
                  <td data-label="Contact" className="small">{i.email}<br />{i.phone}</td>
                  <td data-label="Subject" className="small">{i.subject}</td>
                  <td data-label="Message" className="small">{i.message}</td>
                  <td data-label="Status"><span className="badge bg-secondary">{i.replyStatus}</span></td>
                  <td data-actions="">
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => markRead(i)}>
                      {i.read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Newsletter Subscribers</h3>
        <table className="table table-sm mb-0">
          <thead><tr><th>Email</th><th>Status</th><th>Subscribed</th><th></th></tr></thead>
          <tbody>
            {(subscribers?.items || []).map((s: any) => (
              <tr key={s.id}>
                <td data-label="Email">{s.email}</td>
                <td data-label="Status"><span className={`badge ${s.active ? 'bg-success' : 'bg-secondary'}`}>{s.active ? 'Active' : 'Unsubscribed'}</span></td>
                <td data-label="Subscribed" className="small">{new Date(s.createdAt).toLocaleDateString()}</td>
                <td data-actions="">
                  {s.active && (
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => unsubscribe(s.id)}>
                      Unsubscribe
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
