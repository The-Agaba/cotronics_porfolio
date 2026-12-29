import { IssueList } from './IssueList';
import { useOutletContext } from 'react-router-dom';
import type { AdminUserSession } from './AdminLayout';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

export const AdminDashboardPage: React.FC = () => {
  const user = useOutletContext<AdminUserSession>();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiFetch<any>('/api/admin/dashboard'),
  });

  if (isLoading) return <div>Loading dashboard...</div>;
  if (!data) return <p role="alert">The dashboard is unavailable. Refresh to try again.</p>;

  const cards = [
    { label: 'Services', value: data.servicesCount, color: '#041F3E' },
    { label: 'Portfolio Items', value: data.portfolioCount, color: '#AB1F23' },
    { label: 'Blog Posts', value: data.blogPostsCount, color: '#041F3E' },
    { label: 'Team Members', value: data.teamCount, color: '#041F3E' },
    { label: 'Unread Inquiries', value: data.unreadInquiries, color: '#F7921C' },
    { label: 'Newsletter Subscribers', value: data.activeSubscribers, color: '#AB1F23' },
    { label: 'Media Assets', value: data.mediaCount, color: '#041F3E' },
    { label: 'Total Inquiries', value: data.totalInquiries, color: '#041F3E' },
  ];

  return (
    <div>
      <h2 className="mb-4">Dashboard Overview</h2>
      <div className="row g-3 mb-4">
        {cards.map((c) => (
          <div key={c.label} className="col-md-3 col-6">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body">
                <div className="text-muted small fw-semibold">{c.label}</div>
                <div className="fs-2 fw-bold" style={{ color: c.color }}>{c.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {user.role === 'SUPER_ADMIN' && <IssueList/>}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-bold">Recent Audit Activity</div>
        <div className="table-responsive">
          <table className="table table-sm mb-0">
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Entity</th>
              </tr>
            </thead>
            <tbody>
              {(data.recentActivity || []).map((a: any) => (
                <tr key={a.id}>
                  <td data-label="Time" className="small">{new Date(a.createdAt).toLocaleString()}</td>
                  <td data-label="Actor" className="small">{a.actorEmail}</td>
                  <td data-label="Action"><span className="badge bg-secondary">{a.action}</span></td>
                  <td data-label="Record" className="small">{a.entityType} #{a.entityId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
