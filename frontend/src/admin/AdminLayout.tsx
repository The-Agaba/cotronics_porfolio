import { MediaImage } from '../components/MediaImage';
import React, { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

export interface AdminUserSession {
  id: number;
  email: string;
  fullName: string;
  role: 'SUPER_ADMIN' | 'EDITOR' | 'VIEWER';
}

const NAV_LINKS: Array<{ to: string; label: string; icon: string; roles: AdminUserSession['role'][] }> = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'bi-speedometer2', roles: ['SUPER_ADMIN', 'EDITOR', 'VIEWER'] },
  { to: '/admin/account', label: 'My account', icon:'bi-person-gear', roles:['SUPER_ADMIN','EDITOR','VIEWER'] },
  { to: '/admin/logs', label: 'Logs', icon:'bi-journal-check', roles:['SUPER_ADMIN'] },
  { to: '/admin/company', label: 'Company & Branding', icon: 'bi-building', roles: ['SUPER_ADMIN'] },
  { to: '/admin/contact', label: 'Contact & Social', icon: 'bi-telephone', roles: ['SUPER_ADMIN'] },
  { to: '/admin/navigation', label: 'Navigation & Sections', icon: 'bi-list-nested', roles: ['SUPER_ADMIN'] },
  { to: '/admin/services', label: 'Services', icon: 'bi-cpu', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/portfolio', label: 'Portfolio', icon: 'bi-briefcase', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/pricing', label: 'Pricing (TZS)', icon: 'bi-tags', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/team', label: 'Team Members', icon: 'bi-people', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/testimonials', label: 'Testimonials', icon: 'bi-chat-quote', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/partners', label: 'Partners', icon: 'bi-buildings', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/blog', label: 'Blog Posts', icon: 'bi-journal-text', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/faqs', label: 'FAQs', icon: 'bi-question-circle', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/launch', label: 'Coming soon', icon: 'bi-calendar-event', roles: ['SUPER_ADMIN','EDITOR'] },
  { to: '/admin/newsletter', label: 'Newsletter', icon: 'bi-envelope-paper', roles: ['SUPER_ADMIN','EDITOR'] },
  { to: '/admin/inbox', label: 'Messages', icon: 'bi-envelope', roles: ['SUPER_ADMIN', 'EDITOR', 'VIEWER'] },
  { to: '/admin/media', label: 'Media Library', icon: 'bi-images', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { to: '/admin/settings', label: 'Site settings, legal & users', icon: 'bi-shield-lock', roles: ['SUPER_ADMIN'] },
];

export const AdminRoleGate: React.FC<{ roles: AdminUserSession['role'][]; children: React.ReactNode }> = ({ roles, children }) => {
  const user = useOutletContext<AdminUserSession>();
  if (!roles.includes(user.role)) {
    return <Navigate to="/admin/dashboard" replace state={{ message: 'You do not have access to that section.' }} />;
  }
  return <>{children}</>;
};

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = React.useState(false);
  useEffect(() => setMenuOpen(false), [location.pathname]);
  const qc = useQueryClient();

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
  }, []);

  const { data: user, isLoading, isError } = useQuery({
    queryKey: ['admin-me'],
    queryFn: () => apiFetch<AdminUserSession>('/api/auth/me'),
    retry: false,
  });

  if (isLoading) {
    return <div className="min-vh-100 d-flex align-items-center justify-content-center">Checking session...</div>;
  }
  if (isError || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    qc.clear();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell d-flex min-vh-100 bg-light">
      <header className="admin-mobile-header d-lg-none">
        <MediaImage loading="eager" src="/api/public/media/seed/logo-light.png" alt="CO-TRONICS" height="36" />
        <button type="button" className="btn btn-outline-light" aria-controls="admin-menu"
          aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} me-2`} aria-hidden="true" />
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </header>
      <aside id="admin-menu" data-open={menuOpen} className="text-white d-flex flex-column p-3" style={{ width: 260, background: '#041F3E', flexShrink: 0 }}>
        <div className="d-none d-lg-flex align-items-center gap-2 pb-3 mb-3 border-bottom border-secondary">
          <MediaImage loading="eager" src="/api/public/media/seed/logo-light.png" alt="CO-TRONICS" style={{ height: 36 }} />
          <span className="badge bg-danger ms-auto">CMS</span>
        </div>
        <nav className="nav nav-pills flex-column gap-1 flex-grow-1">
          {NAV_LINKS.filter((item) => item.roles.includes(user.role)).map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`nav-link text-white d-flex align-items-center gap-2 ${active ? 'active' : 'opacity-75'}`}
                style={active ? { background: '#AB1F23' } : undefined}
              >
                <i className={`bi ${item.icon}`} />
                <span className="small fw-semibold">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="pt-3 border-top border-secondary small">
          <div className="fw-bold">{user.fullName}</div>
          <div className="text-white-50 mb-2">{user.role}</div>
          <div className="d-flex gap-2">
            <a href={user.role==='VIEWER'?'/':'/admin/preview/'} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-light flex-grow-1">
              View Site
            </a>
            <button type="button" onClick={handleLogout} className="btn btn-sm btn-danger">
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-grow-1 p-4">
        <Outlet context={user} />
      </main>
    </div>
  );
};
