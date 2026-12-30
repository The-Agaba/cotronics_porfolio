import { MediaImage } from '../MediaImage';
import { Portrait } from '../Portrait';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { useCountUp, useInView } from '../../hooks/useAnimations';
import { PageSection, SiteBundle, StatisticItem } from '../../types/site';
import { ContactFormBox } from '../ContactFormBox';
import { RippleButton } from '../RippleButton';
import { ParticlesBackground } from '../ParticlesBackground';
import { BlogImage, blogPostHref } from '../BlogImage';
import { ArticleControls } from '../ArticleControls';
import { PortfolioPreview, websiteLink } from '../PortfolioPreview';

function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const CounterStatCard: React.FC<{ item: StatisticItem; active: boolean }> = ({ item, active }) => {
  const val = useCountUp(item.statValue, active, 2000);
  return (
    <div className="col-lg-3 col-md-6">
      <div className="single-counter">
        <h2>
          {item.prefix}
          {val}
          {item.suffix}
        </h2>
        <h3>{item.label}</h3>
      </div>
    </div>
  );
};

export const ServicesSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  if (!bundle.services.length) return null;
  return (
    <section id="services" className="section-padding services-section">
      <div className="container">
        <div className="section-title">
          <span className="sub-title">{section?.eyebrow || 'WHAT WE PROVIDE'}</span>
          <h2>{section?.title || 'Our Services'}</h2>
          {section?.description && <p className="mt-2 mx-auto" style={{ maxWidth: 660 }}>{section.description}</p>}
        </div>
        <div className="row">
          {bundle.services.map((srv) => (
            <div key={srv.id} className="col-lg-4 col-md-6 mb-4">
              <div className="single-services-item">
                <div className="services-icon">
                  <i className={`bi ${srv.iconClass || 'bi-cpu'}`} />
                </div>
                <h3>{srv.title}</h3>
                <p>{srv.shortDescription}</p>
                <Link to={`/services/${srv.slug}`} className="read-more">
                  Read More <i className="bi bi-arrow-right" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const AboutSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  const { ref, inView } = useInView(0.2);
  const content = parseJson<{ skills?: { label: string; value: number }[] }>(section?.contentJson, {});
  const skills = content.skills || [
    { label: '3D Design & Manufacturing', value: 92 },
    { label: 'IoT & Embedded Systems', value: 88 },
    { label: 'Software & AI Development', value: 90 },
  ];

  return (
    <section className="section-padding bg-grey about-section">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="text-uppercase fw-bold" style={{ color: 'var(--brand-accent)', fontSize: 15 }}>
              {section?.eyebrow || 'ABOUT OUR COMPANY'}
            </span>
            <h2 className="mt-2 mb-3" style={{ fontSize: 38, fontWeight: 800 }}>
              {section?.title || bundle.company.name}
            </h2>
            <p>{section?.description || bundle.company.overview}</p>
            <div ref={ref} className="mt-4 mb-4">
              {skills.map((sk) => (
                <div key={sk.label} className="skill-item">
                  <h6>
                    <span>{sk.label}</span>
                    <span>{sk.value}%</span>
                  </h6>
                  <div className="skill-progress">
                    <div className="progres" style={{ width: inView ? `${sk.value}%` : '0%' }} />
                  </div>
                </div>
              ))}
            </div>
            <RippleButton to="/about">Learn More</RippleButton>
          </div>
          <div className="col-lg-6">
            <div className="about-image-wrap">
              <MediaImage sizes="(min-width: 1400px) 640px, (min-width: 992px) 50vw, 100vw"
                src={section?.mediaUrl || '/api/public/media/seed/pdf_p06_img1.png'}
                alt={bundle.company.name}
                className="w-100 reference-artwork about-reference-artwork"
              />
              <div className="about-experience-badge">
                <h3>{bundle.company.experienceYears}+</h3>
                <span className="fw-bold text-uppercase small" style={{ color: 'var(--brand-secondary)' }}>
                  Years of Innovation
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const WhyChooseSection: React.FC<{ section?: PageSection; reverse?: boolean }> = ({ section, reverse = false }) => {
  const content = parseJson<{ items?: string[] }>(section?.contentJson, {});
  const items = content.items || [];
  if (!items.length && !section?.title) return null;

  return (
    <section className={`section-padding reference-artwork-section ${reverse ? 'bg-grey' : ''}`}>
      <div className="container">
        <div className={`row align-items-center g-5 why-choose-layout ${reverse ? 'flex-lg-row-reverse' : ''}`}>
          <div className="col-lg-6 why-artwork-column">
            <MediaImage sizes="(min-width: 1400px) 640px, (min-width: 992px) 50vw, 100vw"
              loading="eager"
              src={section?.mediaUrl || (reverse
                ? '/api/public/media/seed/artwork/choose-2.webp'
                : '/api/public/media/seed/artwork/choose-1.webp')}
              alt={section?.title || 'CO-TRONICS'}
              className="w-100 reference-artwork why-artwork"
            />
          </div>
          <div className="col-lg-6 why-content-column">
            <span className="text-uppercase fw-bold" style={{ color: 'var(--brand-accent)', fontSize: 15 }}>
              {section?.eyebrow}
            </span>
            <h2 className="mt-2 mb-3" style={{ fontSize: 36, fontWeight: 800 }}>
              {section?.title}
            </h2>
            <p className="mb-4">{section?.description}</p>
            <div className="row g-3 why-feature-list">
              {items.map((item) => (
                <div key={item} className="col-sm-6">
                  <div className="feature-pill-item">{item}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const PortfolioSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  const [selectedCat, setSelectedCat] = useState<number | 'ALL'>('ALL');
  if (!bundle.portfolio.length) return null;

  const filtered =
    selectedCat === 'ALL'
      ? bundle.portfolio
      : bundle.portfolio.filter((p) => p.categoryId === selectedCat);

  return (
    <section className="section-padding portfolio-section">
      <div className="container">
        <div className="section-title">
          <span className="sub-title">{section?.eyebrow || 'RECENT WORKS'}</span>
          <h2>{section?.title || 'Our Portfolio'}</h2>
        </div>

        <ul className="portfolio-filter-list">
          <li>
            <button type="button" className={selectedCat === 'ALL' ? 'active' : ''} onClick={() => setSelectedCat('ALL')}>
              All
            </button>
          </li>
          {bundle.portfolioCategories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                className={selectedCat === cat.id ? 'active' : ''}
                onClick={() => setSelectedCat(cat.id)}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>

        <div className="row project-grid">
          {filtered.map((item) => (
            <div key={item.id} className="col-lg-4 col-md-6">
              <article className="single-portfolio">
                <PortfolioPreview item={item} />
                <div className="project-info">
                  {!websiteLink(item) && (
                    <div className="project-caption">
                      {item.clientName && <span className="project-client">{item.clientName}</span>}
                      <h3>{item.title}</h3>
                      <p className="project-summary">{item.summary}</p>
                    </div>
                  )}
                  <Link to={`/portfolio/${item.slug}`} className="portfolio-details-link">
                    View Details <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CountersSection: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const { ref, inView } = useInView(0.2);
  if (!bundle.statistics.length) return null;
  return (
    <section ref={ref} className="counter-area animated-surface">
      <ParticlesBackground id="tsparticles-counter" />
      <div className="container">
        <div className="row">
          {bundle.statistics.map((st) => (
            <CounterStatCard key={st.id} item={st} active={inView} />
          ))}
        </div>
      </div>
    </section>
  );
};

export const TestimonialsSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  if (!bundle.testimonials.length) return null;
  return (
    <section className="section-padding bg-grey testimonials-section">
      <div className="container">
        <div className="section-title">
          <span className="sub-title">{section?.eyebrow || 'OUR TESTIMONIAL'}</span>
          <h2>{section?.title || 'Client Feedback'}</h2>
        </div>
        <Swiper
          modules={[Autoplay, Pagination]}
          loop
          spaceBetween={24}
          speed={700}
          autoplay={{ delay: 5200, pauseOnMouseEnter: true, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{
            0: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1200: { slidesPerView: 3 },
          }}
        >
          {bundle.testimonials.map((t) => (
            <SwiperSlide key={t.id} className="pb-5">
              <div className="single-testimonial">
                <div className="rating-stars">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <i key={idx} className="bi bi-star-fill mx-1" />
                  ))}
                </div>
                <p className="fst-italic">"{t.quote}"</p>
                <Portrait src={t.photoUrl} alt={t.authorName} className="avatar" />
                <h3 className="h5 mb-0">{t.authorName}</h3>
                <span className="small text-muted">{[t.role, t.company].filter(Boolean).join(' • ')}</span>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export const TeamSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  if (!bundle.team.length) return null;
  return (
    <section className="section-padding team-section">
      <div className="container">
        <div className="section-title">
          <span className="sub-title">{section?.eyebrow || 'TEAM MEMBER'}</span>
          <h2>{section?.title || 'Expert Team'}</h2>
        </div>
        <div className="row team-grid">
          {bundle.team.map((m) => (
            <div key={m.id} className="col-lg-3 col-md-6">
              <div className="single-team-box">
                <div className="team-image">
                  <Portrait src={m.photoUrl} alt={m.name} />
                  <div className="team-social-icon">
                    {(() => {
                      const memberLinks = parseJson<Record<string, string>>(m.socialJson, {});
                      const companyWhatsapp = bundle.contact.whatsappNumber ? `https://wa.me/${bundle.contact.whatsappNumber.replace(/\D/g, '')}` : '';
                      return Object.entries({ ...memberLinks, whatsapp: memberLinks.whatsapp || companyWhatsapp })
                        .filter(([, url]) => Boolean(url && url !== '#'))
                        .map(([platform, url]) => {
                        const icons: Record<string, string> = {
                          linkedin: 'bi bi-linkedin',
                          instagram: 'bi bi-instagram',
                          whatsapp: 'bi bi-whatsapp',
                        };
                        const icon = icons[platform.toLowerCase()];
                        if (!icon) return null;
                          return (
                            <a key={platform} href={url} target="_blank" rel="noreferrer" aria-label={`${m.name} ${platform}`}>
                              <i className={icon} />
                            </a>
                          );
                        });
                    })()}
                  </div>
                </div>
                <div className="team-info">
                  <h3>{m.name}</h3>
                  <span>{m.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const BlogSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  if (!bundle.blogPosts.length) return null;
  return (
    <section className="section-padding bg-grey animated-surface blog-animated-section">
      <ParticlesBackground id="tsparticles-blog" />
      <div className="container">
        <div className="section-title">
          <span className="sub-title">{section?.eyebrow || 'BLOG & ARTICLE'}</span>
          <h2>{section?.title || 'Recent Blog'}</h2>
        </div>
        <div className="row">
          {bundle.blogPosts.slice(0, 3).map((post) => (
            <div key={post.id} className="col-lg-4 col-md-6 mb-4">
              <div className="single-blog-item">
                <BlogImage
                  imageUrl={post.coverMediaUrl || '/api/public/media/seed/placeholders/placeholder-blog-1.svg'}
                  alt={post.title}
                  href={blogPostHref(post.slug)}
                />
                <div className="blog-content">
                  <ArticleControls post={post}/>
                  <div className="small text-muted mb-2 d-flex gap-3">
                    <span><i className="bi bi-person me-1" />{post.authorName}</span>
                    {post.publishedAt && (
                      <span><i className="bi bi-calendar3 me-1" />{new Date(post.publishedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                  <h3 className="h5 mb-2">
                    <Link to={blogPostHref(post.slug)}>{post.title}</Link>
                  </h3>
                  <p>{post.excerpt}</p>
                  <Link to={blogPostHref(post.slug)} className="fw-bold" style={{ color: 'var(--brand-primary)' }}>
                    Read More →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const PartnersSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => {
  if (!bundle.partners.length) return null;
  return (
    <section className="section-padding">
      <div className="container">
        <div className="section-title">
          <span className="sub-title">{section?.eyebrow || 'TRUSTED PARTNERS'}</span>
          <h2>{section?.title || 'Our Customers'}</h2>
        </div>
        <div className="row g-4 justify-content-center align-items-center">
          {bundle.partners.map((p) => (
            <div key={p.id} className="col-lg-2 col-md-4 col-6 text-center">
              <a href={p.websiteUrl} target="_blank" rel="noreferrer" className="d-inline-block p-2">
                <MediaImage src={p.logoUrl} alt={p.name} style={{ maxHeight: 75 }} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const HireCtaSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => (
  <section className="hire-section animated-surface">
    <ParticlesBackground id="tsparticles-hire" />
    <div className="container">
      <span className="text-uppercase fw-bold d-block mb-2" style={{ color: 'var(--brand-accent)' }}>
        {section?.eyebrow || 'WANT TO WORK WITH US?'}
      </span>
      <h2>{section?.title || 'Transform Your Idea Into a Practical Solution'}</h2>
      <p>{section?.description || bundle.company.tagline}</p>
      <div className="d-flex justify-content-center flex-wrap gap-3">
        <RippleButton href={`tel:${bundle.contact.phone}`}>Call Now</RippleButton>
        <RippleButton to="/contact" variant="secondary">Contact Us</RippleButton>
      </div>
    </div>
  </section>
);

export const HomeContactSection: React.FC<{ bundle: SiteBundle; section?: PageSection }> = ({ bundle, section }) => (
  <section className="section-padding contact-section animated-surface">
    <ParticlesBackground id="tsparticles-contact" />
    <div className="container">
      <div className="section-title">
        <span className="sub-title">{section?.eyebrow || "LET'S TALK"}</span>
        <h2>{section?.title || 'Contact Us'}</h2>
      </div>
      <div className="row align-items-center g-5 contact-section-content contact-layout">
        <div className="col-lg-5 contact-artwork-column">
          <div className="contact-artwork-wrap">
            <MediaImage sizes="(min-width: 1400px) 640px, (min-width: 992px) 50vw, 100vw"
              loading="eager"
              src={section?.mediaUrl || '/api/public/media/seed/artwork/contact.webp'}
              alt="Contact CO-TRONICS"
              className="w-100 contact-artwork reference-artwork"
            />
            <p className="contact-reference-copy">
              {section?.description || 'Reach our Dodoma engineering team to discuss your prototype, IoT system, or software project.'}
            </p>
          </div>
        </div>
        <div className="col-lg-7 contact-form-column">
          <div className="contact-form-panel">
            <div className="contact-form-heading">Send us a message</div>
            <ContactFormBox sourcePage="home" />
          </div>
        </div>
      </div>
    </div>
  </section>
);
