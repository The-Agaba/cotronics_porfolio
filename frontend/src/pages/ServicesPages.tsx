import { MediaImage } from '../components/MediaImage';
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/client';
import { SiteBundle } from '../types/site';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageBanner } from '../components/PageBanner';
import { HireCtaSection, ServicesSection, WhyChooseSection } from '../components/sections/HomeSections';

const assemblySteps = [
  ['01', 'Concept', 'Define the product problem and intended outcome.'],
  ['02', 'Circuit Design', 'Shape the electrical architecture and control logic.'],
  ['03', 'PCB', 'Translate the circuit into a production-ready board.'],
  ['04', 'BOM', 'Select components, quantities, and sourcing options.'],
  ['05', 'Prototype', 'Build and validate the first working unit.'],
  ['06', 'Enclosure', 'Design a practical, protective product housing.'],
  ['07', 'Assembly', 'Bring electronics, mechanics, and firmware together.'],
  ['08', 'Testing', 'Check function, reliability, and user safety.'],
  ['09', 'Product', 'Prepare a polished, usable product for handoff.'],
];

const AssemblyWorkflow: React.FC = () => (
  <div className="assembly-workflow mt-5 mb-4">
    <div className="section-title text-start mb-4">
      <span className="sub-title">FROM IDEA TO PRODUCT</span>
      <h3>Our engineering workflow</h3>
    </div>
    <div className="assembly-workflow-grid">
      {assemblySteps.map(([number, title, description]) => (
        <div className="assembly-step" key={number}>
          <span className="assembly-step-number">{number}</span>
          <div>
            <h4>{title}</h4>
            <p>{description}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ServicesPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const sectionMap = new Map(bundle.sections.map((s) => [s.sectionKey, s]));
  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title="Our Services" breadcrumb="Services" />
      <ServicesSection bundle={bundle} section={sectionMap.get('services')} />
      <HireCtaSection bundle={bundle} section={sectionMap.get('hire_cta')} />
      <WhyChooseSection section={sectionMap.get('why_choose')} />
      <WhyChooseSection section={sectionMap.get('why_trust')} reverse />
      <Footer bundle={bundle} />
    </>
  );
};

export const ServiceDetailPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const { slug } = useParams<{ slug: string }>();
  const { data: srv, isLoading, isError } = useQuery({
    queryKey: ['service', slug],
    queryFn: () => publicApi.getService(slug || ''),
    enabled: !!slug,
  });

  let features: string[] = [];
  if (srv?.featuresJson) {
    try {
      features = JSON.parse(srv.featuresJson);
    } catch {
      features = [];
    }
  }

  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title={srv?.title || 'Service Details'} breadcrumb="Service Details" />
      <section className="section-padding">
        <div className="container">
          {isLoading && <div className="text-center py-5">Loading service...</div>}
          {isError && <div className="alert alert-warning">Service not found.</div>}
          {srv && (
            <div className="row g-5">
              <div className="col-lg-8">
                {srv.mediaUrl && <MediaImage loading="eager" sizes="(min-width: 992px) 800px, 100vw" src={srv.mediaUrl} alt={srv.title} className="w-100 mb-4 shadow-sm" />}
                <h2 className="mb-3">{srv.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: srv.fullDescription }} />
                {slug === 'electronics-smart-devices' && <AssemblyWorkflow />}
                {features.length > 0 && (
                  <div className="mt-4">
                    <h3 className="h4 mb-3">Key Capabilities</h3>
                    <div className="row g-3">
                      {features.map((f) => (
                        <div key={f} className="col-md-6">
                          <div className="feature-pill-item">{f}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="col-lg-4">
                <div className="p-4 bg-grey rounded mb-4">
                  <h3 className="h5 mb-3">Our Services</h3>
                  <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                    {bundle.services.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/services/${item.slug}`}
                          className={`d-block p-2 rounded bg-white fw-semibold ${item.slug === slug ? 'text-danger' : ''}`}
                        >
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded text-white" style={{ background: 'var(--brand-secondary)' }}>
                  <h3 className="h5 text-white mb-2">Need a Custom Solution?</h3>
                  <p className="small text-white-50">Contact our Dodoma engineering team to discuss your project.</p>
                  <Link to="/contact" className="default-btn w-100">Request Quote</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};
