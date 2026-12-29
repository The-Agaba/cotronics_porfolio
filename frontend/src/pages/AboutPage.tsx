import React from 'react';
import { SiteBundle } from '../types/site';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageBanner } from '../components/PageBanner';
import { AboutSection, CountersSection, HireCtaSection, PartnersSection, TeamSection } from '../components/sections/HomeSections';

export const AboutPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  let objectives: string[] = [];
  try {
    objectives = JSON.parse(bundle.company.objectivesJson || '[]');
  } catch {
    objectives = [];
  }
  const sectionMap = new Map(bundle.sections.map((s) => [s.sectionKey, s]));

  const workProcess = [
    { step: '01', title: 'Discover & Concept', desc: 'Identify real-world problems and define technical requirements.' },
    { step: '02', title: 'Design & PCB / CAD', desc: 'Engineer 3D CAD models, circuit schematics, and software architecture.' },
    { step: '03', title: 'Build & Assemble', desc: '3D print enclosures, assemble electronics, and develop firmware & apps.' },
    { step: '04', title: 'Test & Deploy', desc: 'Validate reliability, deploy on-site, and scale for impact.' },
  ];

  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title="About Us" breadcrumb="About Us" />

      <section className="section-padding">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="single-services-item h-100">
                <div className="services-icon"><i className="bi bi-eye" /></div>
                <h3>Our Vision</h3>
                <p>{bundle.company.vision}</p>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="single-services-item h-100">
                <div className="services-icon"><i className="bi bi-bullseye" /></div>
                <h3>Our Mission</h3>
                <p>{bundle.company.mission}</p>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="single-services-item h-100">
                <div className="services-icon"><i className="bi bi-compass" /></div>
                <h3>Core Philosophy (2050)</h3>
                <p>{bundle.company.corePhilosophy}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AboutSection bundle={bundle} section={sectionMap.get('about')} />

      {objectives.length > 0 && (
        <section className="section-padding">
          <div className="container">
            <div className="section-title">
              <span className="sub-title">STRATEGIC GOALS</span>
              <h2>Our Objectives</h2>
            </div>
            <div className="row g-3">
              {objectives.map((obj, idx) => (
                <div key={idx} className="col-md-6">
                  <div className="feature-pill-item d-flex gap-3 align-items-start">
                    <span className="badge" style={{ background: 'var(--brand-primary)' }}>{idx + 1}</span>
                    <span>{obj}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CountersSection bundle={bundle} />
      <TeamSection bundle={bundle} section={sectionMap.get('team')} />

      <section className="section-padding bg-grey">
        <div className="container">
          <div className="section-title">
            <span className="sub-title">HOW WE WORK</span>
            <h2>Our Engineering Process</h2>
          </div>
          <div className="row g-4">
            {workProcess.map((wp) => (
              <div key={wp.step} className="col-lg-3 col-md-6">
                <div className="single-services-item text-center">
                  <span className="display-6 fw-bold d-block mb-2" style={{ color: 'var(--brand-primary)' }}>{wp.step}</span>
                  <h3>{wp.title}</h3>
                  <p className="mb-0">{wp.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HireCtaSection bundle={bundle} section={sectionMap.get('hire_cta')} />
      <PartnersSection bundle={bundle} section={sectionMap.get('partners')} />
      <Footer bundle={bundle} />
    </>
  );
};
