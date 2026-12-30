import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/client';
import { SiteBundle } from '../types/site';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageBanner } from '../components/PageBanner';
import { PortfolioSection } from '../components/sections/HomeSections';
import { RippleButton } from '../components/RippleButton';
import { PortfolioPreview, websiteLink } from '../components/PortfolioPreview';

export const PortfolioPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const sectionMap = new Map(bundle.sections.map((s) => [s.sectionKey, s]));
  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title="Portfolio & Products" breadcrumb="Portfolio" />
      <PortfolioSection bundle={bundle} section={sectionMap.get('portfolio')} />
      <Footer bundle={bundle} />
    </>
  );
};

export const PortfolioDetailPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const { slug } = useParams<{ slug: string }>();
  const { data: item, isLoading, isError } = useQuery({
    queryKey: ['portfolio', slug],
    queryFn: () => publicApi.getPortfolioItem(slug || ''),
    enabled: !!slug,
  });

  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title={item?.title || 'Project Details'} breadcrumb="Project Details" />
      <section className="section-padding">
        <div className="container">
          {isLoading && <div className="text-center py-5">Loading project...</div>}
          {isError && <div className="alert alert-warning">Project not found.</div>}
          {item && (
            <>
              <PortfolioPreview detail item={item} className="portfolio-detail-preview mb-4" />
              {websiteLink(item) && <a className="default-btn mb-3" target="_blank" rel="noopener noreferrer" href={websiteLink(item)!.href}>Visit Website <i className="bi bi-box-arrow-up-right" /></a>}
              {!websiteLink(item) && <p className="lead">{item.summary}</p>}
              <div dangerouslySetInnerHTML={{ __html: item.fullDescription }} />
              <div className="row g-3 mt-4 p-4 bg-grey rounded">
                <div className="col-md-3"><strong>Client:</strong><div className="text-muted">{item.clientName || 'CO-TRONICS'}</div></div>
                <div className="col-md-3"><strong>Status / Date:</strong><div className="text-muted">{item.completedDate || 'Ongoing'}</div></div>
                <div className="col-md-3"><strong>Location:</strong><div className="text-muted">{bundle.contact.city}, {bundle.contact.country}</div></div>
                <div className="col-md-3 text-md-end">
                  <RippleButton to="/contact">Inquire Similar Build</RippleButton>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};
