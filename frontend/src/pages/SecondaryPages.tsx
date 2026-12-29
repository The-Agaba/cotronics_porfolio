import React, { useEffect, useState } from 'react';
import { publicApi } from '../api/client';
import { SiteBundle } from '../types/site';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageBanner } from '../components/PageBanner';
import { ContactFormBox } from '../components/ContactFormBox';
import { RippleButton } from '../components/RippleButton';
import { TeamSection } from '../components/sections/HomeSections';

export const TeamPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => (
  <>
    <Navbar bundle={bundle} />
    <PageBanner title="Our Team" breadcrumb="Team" />
    <TeamSection bundle={bundle} />
    <Footer bundle={bundle} />
  </>
);

export const PricingPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => (
  <>
    <Navbar bundle={bundle} />
    <PageBanner title="Pricing Plans" breadcrumb="Pricing" />
    <section className="section-padding bg-grey">
      <div className="container">
        <div className="row g-4">
          {bundle.pricing.map((plan) => {
            let feats: string[] = [];
            try { feats = JSON.parse(plan.featuresJson || '[]'); } catch { feats = []; }
            return (
              <div key={plan.id} className="col-lg-4 col-md-6">
                <div className={`single-pricing-box h-100 d-flex flex-column ${plan.highlighted ? 'highlighted' : ''}`}>
                  <h3>{plan.name}</h3>
                  <div className="my-3">
                    <span className="fs-2 fw-bold" style={{ color: 'var(--brand-primary)' }}>
                      {plan.currency} {Number(plan.priceAmount).toLocaleString()}
                    </span>
                    <span className="text-muted"> {plan.billingPeriod}</span>
                  </div>
                  <p className="small text-muted">{plan.description}</p>
                  <ul className="list-unstyled d-flex flex-column gap-2 my-3 flex-grow-1">
                    {feats.map((f) => (
                      <li key={f}><i className="bi bi-check2-circle text-danger me-2" />{f}</li>
                    ))}
                  </ul>
                  <RippleButton to={plan.ctaUrl}>{plan.ctaText}</RippleButton>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
    <Footer bundle={bundle} />
  </>
);

export const FaqPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const [openId, setOpenId] = useState<number | null>(bundle.faqs[0]?.id ?? null);
  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title="Frequently Asked Questions" breadcrumb="FAQ" />
      <section className="section-padding bg-grey">
        <div className="container" style={{ maxWidth: 880 }}>
          {bundle.faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="faq-accordion-item">
                <button type="button" className="faq-accordion-btn" onClick={() => setOpenId(isOpen ? null : faq.id)}>
                  <span>{faq.question}</span>
                  <span className="fs-4">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <div className="px-4 pb-4 text-muted">{faq.answer}</div>}
              </div>
            );
          })}
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};

export const ContactPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => (
  <>
    <Navbar bundle={bundle} />
    <PageBanner title="Contact Us" breadcrumb="Contact" />
    <section className="section-padding contact-page">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-7">
            <h2 className="mb-3">Let&apos;s Build Something Together</h2>
            <p className="mb-4 d-none d-md-block">Design • Develop • Manufacture • Integrate</p>
            <ContactFormBox sourcePage="contact" />
          </div>
          <div className="col-lg-5 d-flex flex-column gap-3">
            <div className="p-4 bg-grey rounded">
              <h3 className="h5 mb-2">Dodoma Headquarters</h3>
              <p className="mb-1"><strong>Address:</strong> {bundle.contact.address}</p>
              <p className="mb-1"><strong>Phone:</strong> {bundle.contact.phone}</p>
              <p className="mb-1"><strong>Email:</strong> {bundle.contact.email}</p>
              <p className="mb-0"><strong>Hours:</strong> {bundle.contact.openingHours}</p>
            </div>
            {bundle.contact.mapEmbedUrl && (
              <div className="ratio ratio-4x3 rounded overflow-hidden shadow-sm">
                <iframe src={bundle.contact.mapEmbedUrl} title="CO-TRONICS Dodoma Map" loading="lazy" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
    <Footer bundle={bundle} />
  </>
);

export const ComingSoonPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const target = new Date('2027-06-10T00:00:00Z').getTime();
    const tick = () => {
      const diff = Math.max(target - Date.now(), 0);
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await publicApi.subscribeNewsletter(email);
      setMsg(res.message);
      setEmail('');
    } catch {
      setMsg('We could not subscribe you. Please try again.');
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center text-white text-center px-3" style={{ background: 'var(--hero-gradient)' }}>
      <div style={{ maxWidth: 640 }}>
        {bundle.branding.logoLightUrl && <img src={bundle.branding.logoLightUrl} alt="CO-TRONICS" style={{ height: 64, marginBottom: 24 }} />}
        <h1 className="text-white mb-3">Our New Platform Is Launching Soon</h1>
        <p className="text-white-50 mb-4">{bundle.company.tagline}</p>
        <div className="d-flex justify-content-center gap-3 mb-4 launch-countdown">
          {[['Days', timeLeft.d], ['Hours', timeLeft.h], ['Minutes', timeLeft.m], ['Seconds', timeLeft.s]].map(([lbl, v]) => (
            <div key={String(lbl)} className="p-3 rounded" style={{ background: 'rgba(255,255,255,0.1)', minWidth: 80 }}>
              <div className="fs-2 fw-bold">{v}</div>
              <div className="small text-warning">{lbl}</div>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="signup-form d-flex gap-2 justify-content-center">
          <input type="email" autoComplete="email" aria-label="Email address" required className="form-control" placeholder="Enter Your Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <RippleButton type="submit">Notify Me</RippleButton>
        </form>
        {msg && <div className="mt-3 text-warning">{msg}</div>}
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{ bundle: SiteBundle; docType: 'PRIVACY_POLICY' | 'TERMS_CONDITIONS' }> = ({ bundle, docType }) => {
  const doc = bundle.legal?.[docType];
  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title={doc?.title || 'Legal'} breadcrumb={doc?.title || 'Legal'} />
      <section className="section-padding">
        <div className="container" style={{ maxWidth: 880 }}>
          <div dangerouslySetInnerHTML={{ __html: doc?.contentHtml || '' }} />
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};

export const NotFoundPage: React.FC<{ bundle?: SiteBundle }> = ({ bundle }) => (
  <div className="min-vh-100 d-flex align-items-center justify-content-center text-center px-3 bg-grey">
    <div style={{ maxWidth: 520 }}>
      <img
        src="/api/public/media/seed/placeholders/placeholder-404.svg"
        alt="404 Not Found"
        className="mb-4 shadow-sm"
      />
      <h1 className="mb-2">Page Not Found</h1>
      <p className="text-muted mb-4">The page you are looking for might have been removed or is temporarily unavailable.</p>
      <RippleButton to="/">Go to Home</RippleButton>
    </div>
  </div>
);
