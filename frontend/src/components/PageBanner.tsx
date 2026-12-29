import React from 'react';
import { ParticlesBackground } from './ParticlesBackground';

const bannerIcons: Record<string, string> = {
  About: 'bi-info-circle',
  'About Us': 'bi-info-circle',
  Blog: 'bi-journal-richtext',
  'Blog Details': 'bi-file-earmark-text',
  Portfolio: 'bi-briefcase',
  'Project Details': 'bi-box-seam',
  Team: 'bi-people',
  Pricing: 'bi-tags',
  FAQ: 'bi-question-circle',
  Contact: 'bi-envelope-paper',
  Services: 'bi-tools',
  'Service Details': 'bi-gear-wide-connected',
  'Privacy Policy': 'bi-shield-lock',
  'Terms & Conditions': 'bi-file-earmark-check',
  Legal: 'bi-file-earmark-check',
};

export const PageBanner: React.FC<{ title: string; breadcrumb: string; icon?: string }> = ({ title, breadcrumb, icon }) => (
  <div className="page-title-area animated-surface">
    <ParticlesBackground id={`tsparticles-banner-${breadcrumb.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} />
    <div className="container">
      <h1>{title}</h1>
      <div className="page-banner-icon" title={breadcrumb} aria-label={breadcrumb}>
        <i className={`bi ${icon || bannerIcons[breadcrumb] || 'bi-arrow-up-right-circle'}`} aria-hidden="true" />
      </div>
    </div>
  </div>
);
