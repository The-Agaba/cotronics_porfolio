import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

export const AdminDashboardPage: React.FC = () => {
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
              <div className="card-body d-flex flex-column justify-content-between gap-2">
                <div className="text-muted small fw-semibold">{c.label}</div>
                <div className="fs-2 fw-bold" style={{ color: c.color }}>{c.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
