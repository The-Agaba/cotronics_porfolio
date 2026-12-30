import { MediaImage } from './MediaImage';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useScrollPosition } from '../hooks/useAnimations';
import { SiteBundle } from '../types/site';
import { RippleButton } from './RippleButton';

interface Props {
  bundle: SiteBundle;
  solid?: boolean;
}

export const Navbar: React.FC<Props> = ({ bundle, solid = false }) => {
  const scrollY = useScrollPosition();
  const isSticky = scrollY > 120;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const location = useLocation();

  const headerItems = bundle.navigation.filter((n) => n.location === 'HEADER' && !n.parentId && !n.cta);
  const ctaItem = bundle.navigation.find((n) => n.location === 'HEADER' && n.cta);
  const childrenOf = (id: number) => bundle.navigation.filter((n) => n.parentId === id);

  const logoSrc = isSticky || solid ? bundle.branding.logoDarkUrl : bundle.branding.logoLightUrl;

  return (
    <header className={`navbar-section ${solid ? 'navbar-solid' : ''} ${isSticky ? 'is-sticky' : ''}`}>
      <div className="container">
        <div className="d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2" onClick={() => setMobileOpen(false)}>
            {logoSrc ? (
              <MediaImage loading="eager" src={logoSrc} alt={bundle.company.shortName} style={{ height: '48px', width: 'auto', borderRadius: 0 }} />
            ) : (
              <span className="fw-bold fs-4 text-white">{bundle.company.shortName}</span>
            )}
          </Link>

          <nav className="desktop-nav d-flex align-items-center gap-1" aria-label="Main Navigation">
            {headerItems.map((item) => {
              const children = childrenOf(item.id);
              const isActive = location.pathname === item.url;
              return (
                <div key={item.id} className="nav-dropdown-wrapper">
                  <Link
                    to={item.url === '#' ? location.pathname : item.url}
                    className={`nav-link-item ${isActive ? 'active' : ''}`}
                  >
                    {item.label}
                    {children.length > 0 && <i className="bi bi-chevron-down" style={{ fontSize: '12px' }} />}
                  </Link>
                  {children.length > 0 && (
                    <ul className="nav-dropdown-menu">
                      {children.map((child) => (
                        <li key={child.id}>
                          <Link to={child.url}>{child.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            {ctaItem && (
              <div className="ms-3">
                <RippleButton to={ctaItem.url}>{ctaItem.label}</RippleButton>
              </div>
            )}
          </nav>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <i className={`bi ${mobileOpen ? 'bi-x-lg' : 'bi-list'}`} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer d-lg-none">
          <div className="container">
            {headerItems.map((item) => {
              const children = childrenOf(item.id);
              const expanded = openDropdown === item.id;
              return (
                <div key={item.id} className="border-bottom py-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <Link
                      to={item.url === '#' ? location.pathname : item.url}
                      className="fw-semibold text-dark py-1"
                      onClick={() => item.url !== '#' && setMobileOpen(false)}
                    >
                      {item.label}
                    </Link>
                    {children.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-light"
                        onClick={() => setOpenDropdown(expanded ? null : item.id)}
                      >
                        {expanded ? '−' : '+'}
                      </button>
                    )}
                  </div>
                  {expanded && children.length > 0 && (
                    <div className="ps-3 pt-1 d-flex flex-column gap-1">
                      {children.map((c) => (
                        <Link key={c.id} to={c.url} className="py-1 text-secondary" onClick={() => setMobileOpen(false)}>
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {ctaItem && (
              <div className="pt-3">
                <RippleButton to={ctaItem.url} className="w-100" onClick={() => setMobileOpen(false)}>
                  {ctaItem.label}
                </RippleButton>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
