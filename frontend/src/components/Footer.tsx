import { MediaImage } from './MediaImage';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/client';
import { useScrollPosition } from '../hooks/useAnimations';
import { SiteBundle } from '../types/site';
import { RippleButton } from './RippleButton';
import { MatrixRain } from './MatrixRain';

export const Footer: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const scrollY = useScrollPosition();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const footerServices = bundle.navigation.filter((n) => n.location === 'FOOTER_SERVICES');
  const footerUseful = bundle.navigation.filter((n) => n.location === 'FOOTER_USEFUL');
  const copyright =
    bundle.legal?.PRIVACY_POLICY?.copyrightText ||
    `© ${new Date().getFullYear()} ${bundle.company.name}. All Rights Reserved.`;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrMsg(null);
    setSubmitting(true);
    try {
      const res = await publicApi.subscribeNewsletter(email, website);
      setStatusMsg(res.message);
      setEmail('');
    } catch (err: any) {
      setErrMsg(err.message || 'Subscription failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="footer-subscribe-wrapper">
        <div className="subscribe-area">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <h2 className="text-white mb-1" style={{ fontSize: '26px' }}>Sign Up Our Newsletter</h2>
                <p className="mb-0" style={{ color: 'rgba(255,255,255,0.78)' }}>
                  We offer informative technology updates on 3D manufacturing, IoT, and software solutions.
                </p>
              </div>
              <div className="col-lg-6">
                <form onSubmit={handleSubscribe} className="signup-form d-flex flex-column flex-sm-row gap-2">
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    style={{ display: 'none' }}
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    aria-label="Newsletter email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter Your Email"
                    className="form-control"
                    style={{ height: '50px', borderRadius: '5px' }}
                  />
                  <RippleButton type="submit" disabled={submitting} className="flex-shrink-0">
                    {submitting ? 'Sending...' : 'Subscribe Now'}
                  </RippleButton>
                </form>
                {statusMsg && <div className="text-warning small mt-2">{statusMsg}</div>}
                {errMsg && <div className="text-warning small mt-2" role="alert">{errMsg}</div>}
              </div>
            </div>
          </div>
        </div>

        <footer className="footer-area">
          <MatrixRain />
          <div className="container">
            <div className="row g-4">
              <div className="col-lg-4 col-md-6">
                <Link to="/" className="d-inline-block mb-3">
                  {bundle.branding.logoLightUrl ? (
                    <MediaImage src={bundle.branding.logoLightUrl} alt={bundle.company.shortName} style={{ height: '52px', borderRadius: 0 }} />
                  ) : (
                    <h3 className="border-0 pb-0 mb-0">{bundle.company.shortName}</h3>
                  )}
                </Link>
                <p>{bundle.company.tagline}</p>
                <div className="d-flex gap-2 mt-3">
                  {bundle.socialLinks.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.platform}
                      className="d-inline-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: '36px', height: '36px', border: '1px solid rgba(255,255,255,0.28)' }}
                    >
                      <i className={s.iconClass} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="col-lg-2 col-md-6">
                <h3>Our Services</h3>
                <ul className="list-unstyled d-flex flex-column gap-2">
                  {footerServices.map((item) => (
                    <li key={item.id}><Link to={item.url}>{item.label}</Link></li>
                  ))}
                </ul>
              </div>

              <div className="col-lg-2 col-md-6">
                <h3>Useful Links</h3>
                <ul className="list-unstyled d-flex flex-column gap-2">
                  {footerUseful.map((item) => (
                    <li key={item.id}><Link to={item.url}>{item.label}</Link></li>
                  ))}
                </ul>
              </div>

              <div className="col-lg-4 col-md-6">
                <h3>Contact Info</h3>
                <ul className="list-unstyled d-flex flex-column gap-3">
                  <li className="d-flex gap-2">
                    <i className="bi bi-telephone text-warning" />
                    <div>
                      <strong className="d-block text-white">Phone</strong>
                      <a href={`tel:${bundle.contact.phone}`}>{bundle.contact.phone}</a>
                    </div>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-envelope text-warning" />
                    <div>
                      <strong className="d-block text-white">Email</strong>
                      <a href={`mailto:${bundle.contact.email}`}>{bundle.contact.email}</a>
                    </div>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-geo-alt text-warning" />
                    <div>
                      <strong className="d-block text-white">Address</strong>
                      <span>{bundle.contact.address}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </footer>

        <div className="copyright-area">
          <div className="container">
            <div className="row align-items-center g-2">
              <div className="col-md-6 text-center text-md-start">{copyright}</div>
              <div className="col-md-6 text-center text-md-end d-flex justify-content-center justify-content-md-end gap-3">
                <Link to="/terms-conditions">Terms &amp; Conditions</Link>
                <span>|</span>
                <a href="https://agabaportfolio.vercel.app" target="_blank" rel="noreferrer">
                  <i className="bi bi-laptop me-1 small" aria-hidden="true" /> Meet the Developer
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <button
        type="button"
        aria-label="Scroll to top"
        className={`go-top ${scrollY > 600 ? 'active' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <i className="bi bi-chevron-up" />
      </button>
    </>
  );
};
