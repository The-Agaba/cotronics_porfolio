import React, { useState } from 'react';
import { MediaImage } from '../components/MediaImage';
import { SiteBundle } from '../types/site';
import { useTilt } from '../hooks/useAnimations';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ParticlesBackground } from '../components/ParticlesBackground';
import { RippleButton } from '../components/RippleButton';
import { VideoModal } from '../components/VideoModal';
import {
  AboutSection,
  BlogSection,
  CountersSection,
  HireCtaSection,
  HomeContactSection,
  PartnersSection,
  PortfolioSection,
  ServicesSection,
  TeamSection,
  TestimonialsSection,
  WhyChooseSection,
} from '../components/sections/HomeSections';

export const HomePage: React.FC<{ bundle: SiteBundle; variant?: number }> = ({ bundle, variant = 1 }) => {
  const tiltRef = useTilt();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const hero = bundle.heroSlides[0];
  const sectionMap = new Map(bundle.sections.map((s) => [s.sectionKey, s]));
  const hasSection = (key: string) => sectionMap.has(key);

  return (
    <>
      <Navbar bundle={bundle} solid={variant === 2} />

      <section className="home-section">
        <ParticlesBackground />
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="main-banner-content">
                <ul className="hero-social">
                  {bundle.socialLinks.filter(s => /^https?:\/\//i.test(s.url?.trim())).map((s) => (
                    <li key={s.id}>
                      <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.platform}>
                        <i className={s.iconClass} />
                      </a>
                    </li>
                  ))}
                </ul>
                {hero?.eyebrow && (
                  <span className="text-uppercase fw-bold d-block mb-2" style={{ color: 'var(--brand-accent)', fontSize: 14 }}>
                    {hero.eyebrow}
                  </span>
                )}
                <h1>{hero?.heading || bundle.company.tagline}</h1>
                <p>{hero?.subheading || bundle.company.overview}</p>
                <div className="banner-btn">
                  <RippleButton to={hero?.ctaPrimaryUrl || '/services'} variant="secondary" className="hero-services-button">
                    <span className="hero-services-label">{hero?.ctaPrimaryText || 'Our Services'}</span>
                  </RippleButton>
                  <RippleButton to={hero?.ctaSecondaryUrl || '/contact'} className="hero-contact-button">
                    <i className="bi bi-telephone-fill hero-contact-icon" aria-hidden="true" />
                    <span className="hero-contact-label">{hero?.ctaSecondaryText || 'Contact Us'}</span>
                  </RippleButton>
                  {variant === 2 && (
                    <button
                      type="button"
                      className="btn btn-outline-light rounded-circle d-inline-flex align-items-center justify-content-center"
                      style={{ width: 48, height: 48 }}
                      aria-label="Play Intro Video"
                      onClick={() => setVideoUrl(hero?.videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')}
                    >
                      <i className="bi bi-play-fill fs-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div ref={tiltRef} className="hero-image-tilt text-center" aria-hidden="true">
          <picture style={{ display: 'contents' }}>
            <source media="(max-width: 991px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" />
            <MediaImage loading="eager" fetchPriority="high" sizes="(min-width: 1450px) 900px, 62vw"
              src={hero?.mediaUrl || '/api/public/media/seed/hero-globe.png'}
              alt="" className="img-fluid hero-product-art" />
          </picture>
        </div>
        <div className="hero-wave-bottom">
          <svg viewBox="0 0 1440 140" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ width: '100%', height: 120 }}>
            <path d="M0,58 C280,160 700,160 1040,62 C1200,16 1320,42 1440,86 L1440,140 L0,140 Z" fill="var(--bg-white)" />
          </svg>
        </div>
      </section>

      {hasSection('services') && <ServicesSection bundle={bundle} section={sectionMap.get('services')} />}
      {hasSection('about') && <AboutSection bundle={bundle} section={sectionMap.get('about')} />}
      {hasSection('why_choose') && <WhyChooseSection section={sectionMap.get('why_choose')} />}
      {hasSection('why_trust') && <WhyChooseSection section={sectionMap.get('why_trust')} reverse />}
      {hasSection('portfolio') && <PortfolioSection home bundle={bundle} section={sectionMap.get('portfolio')} />}
      {hasSection('counters') && <CountersSection bundle={bundle} />}
      {hasSection('testimonials') && <TestimonialsSection bundle={bundle} section={sectionMap.get('testimonials')} />}
      {hasSection('team') && <TeamSection bundle={bundle} section={sectionMap.get('team')} />}
      {hasSection('blog') && <BlogSection bundle={bundle} section={sectionMap.get('blog')} />}
      {hasSection('partners') && <PartnersSection bundle={bundle} section={sectionMap.get('partners')} />}
      {hasSection('hire_cta') && <HireCtaSection bundle={bundle} section={sectionMap.get('hire_cta')} />}
      {hasSection('contact') && <HomeContactSection bundle={bundle} section={sectionMap.get('contact')} />}

      <Footer bundle={bundle} />
      <VideoModal url={videoUrl} onClose={() => setVideoUrl(null)} />
    </>
  );
};
