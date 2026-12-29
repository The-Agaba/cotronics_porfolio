import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SiteBundle } from '../types/site';

const labels: Record<string, string> = {
  home: 'Home', services: 'Services', about: 'About us', blog: 'Articles', contact: 'Contact us',
  team: 'Our team', pricing: 'Pricing', portfolio: 'Portfolio & products', faq: 'Frequently asked questions',
  'privacy-policy': 'Privacy policy', 'terms-conditions': 'Terms and conditions', 'coming-soon': 'Coming soon',
};

function meta(name: string, value: string) {
  const attr = name.startsWith('og:') ? 'property' : 'name';
  const tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`) || document.createElement('meta');
  tag.setAttribute(attr, name);
  tag.content = value;
  if (!tag.isConnected) document.head.appendChild(tag);
}

let siteOrigin: string | undefined;

export function PublicMetadata({ bundle }: { bundle: SiteBundle }) {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '').replace(/^\/home-[2-8]$/, '').replace(/^\/blog-sidebar$/, '/blog');
    const [, section = 'home', slug, ...more] = path.split('/');
    const settings = bundle.seo?.[section];
    const project = section === 'portfolio' && slug ? bundle.portfolio.find(p => p.slug === slug) : undefined;
    const post = section === 'blog' && slug ? bundle.blogPosts.find(p => p.slug === slug) : undefined;
    const service = section === 'services' && slug ? bundle.services.find(p => p.slug === slug) : undefined;
    const detail = project || post || service;
    const missing = more.length > 0 || (slug ? !detail : !Object.prototype.hasOwnProperty.call(labels, section));
    const heading = missing ? 'Page not found' : detail?.title || labels[section];
    const title = (!missing && !detail && settings?.metaTitle) || `${heading} | ${bundle.company.name}`;
    const description = (project?.summary || post?.excerpt || service?.shortDescription || settings?.metaDescription ||
      bundle.company.tagline).replace(/\s+/g, ' ').trim().slice(0, 180);
    const existing = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    siteOrigin ??= existing?.href ? new URL(existing.href).origin : window.location.origin;
    const base = siteOrigin;
    existing?.remove();
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = base + (path || '/');
    if (!missing) document.head.appendChild(canonical);
    document.title = title;
    meta('robots', missing || section === 'coming-soon' ? 'noindex, follow' : settings?.robots || 'index, follow');
    meta('description', description);
    meta('og:title', title);
    meta('og:type', post ? 'article' : 'website');
    meta('og:description', description);
    meta('og:url', canonical.href);
    const image = project?.previewImageUrl || project?.mediaUrl || post?.coverMediaUrl || service?.mediaUrl || bundle.branding.logoDarkUrl;
    if (image && /^(?:https?:\/\/|\/(?!\/))/i.test(image)) {
      try {
        meta('og:image', new URL(image, base).href);
      } catch { /* The title and summary remain usable without a sharing image. */ }
    }
    const schema = document.getElementById('page-schema') || document.createElement('script');
    schema.id = 'page-schema';
    schema.setAttribute('type', 'application/ld+json');
    schema.textContent = JSON.stringify({
      '@context':'https://schema.org', '@type':post ? 'Article' : 'WebPage', name:heading,
      description, url:canonical.href, publisher:{'@type':'Organization',name:bundle.company.name,url:base},
      ...(post ? {headline:heading, datePublished:post.publishedAt, author:{'@type':'Person',name:post.authorName}} : {}),
      image:document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content,
    });
    if (!missing && !schema.isConnected) document.head.appendChild(schema);
    return () => {
      schema.remove();
      canonical.remove();
      document.head.querySelectorAll('meta[property^="og:"]').forEach(tag => tag.remove());
    };
  }, [bundle, pathname]);
  return null;
}
