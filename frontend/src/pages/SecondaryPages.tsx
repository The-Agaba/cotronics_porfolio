import { MediaImage } from '../components/MediaImage';
import { useSearchParams } from 'react-router-dom';
import React, { useState } from 'react';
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
        {bundle.pricingNote?.visible && (
          <aside className="pricing-note" aria-label={bundle.pricingNote.heading}>
            <p><strong>{bundle.pricingNote.heading}</strong><br />{bundle.pricingNote.message}</p>
            <RippleButton to="/contact">Contact Us</RippleButton>
          </aside>
        )}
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
          {!bundle.faqs.length && <div className="text-center">
            <p>Have a question? Our team can help.</p>
            <RippleButton to="/contact">Contact Us</RippleButton>
          </div>}
          {bundle.faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="faq-accordion-item">
                <button type="button" className="faq-accordion-btn" aria-expanded={isOpen}
                  aria-controls={'answer-'+faq.id} onClick={() => setOpenId(isOpen ? null : faq.id)}>
                  <span>{faq.question}</span>
                  <span className="fs-4" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                </button>
                <div hidden={!isOpen} id={'answer-'+faq.id} className="px-4 pb-4 text-muted faq-answer">{faq.answer}</div>
              </div>
            );
          })}
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};

function ContactInquiry() {
  const [params] = useSearchParams();
  return <ContactFormBox initialSubject={params.get('purpose') === 'collaboration' ? 'Collaboration request' : ''} />;
}

export const ContactPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => (
  <>
    <Navbar bundle={bundle} />
    <PageBanner title="Contact Us" breadcrumb="Contact" />
    <section className="section-padding contact-page">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-7" id="inquiry" style={{scrollMarginTop: 92}}>
            <h2 className="mb-3">Let&apos;s Build Something Together</h2>
            <p className="mb-4 d-none d-md-block">{bundle.heroSlides?.[0]?.eyebrow || 'INNOVATE. DESIGN. BUILD'}</p>
            <ContactInquiry />
          </div>
          <div className="col-lg-5 d-flex flex-column gap-3">
            <div className="p-4 bg-grey rounded">
              <h3 className="h5 mb-2">Dodoma Headquarters</h3>
              <p className="mb-1"><strong>Address:</strong> {bundle.contact.address}</p>
              <p className="mb-1"><strong>Phone:</strong> {bundle.contact.phone}</p>
              {bundle.contact.whatsappUrl && <p className="mb-1"><a href={bundle.contact.whatsappUrl} target="_blank" rel="noopener noreferrer"><i className="bi bi-whatsapp me-1" /> Chat on WhatsApp</a></p>}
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

export { ComingSoonPage } from '../components/Launch';

export const LegalPage: React.FC<{ bundle: SiteBundle; docType: 'PRIVACY_POLICY' | 'TERMS_CONDITIONS' | 'COOKIE_POLICY' | 'DISCLAIMER' }> = ({ bundle, docType }) => {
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
      <MediaImage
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
