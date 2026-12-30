import { useEffect } from 'react';
import { optimizedUrl } from '../components/MediaImage';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/client';

export function useSiteBundle() {
  const query = useQuery({
    queryKey: ['site-bundle'],
    queryFn: publicApi.getSiteBundle,
    staleTime: 30_000,
  });

  useEffect(() => {
    const b = query.data?.branding;
    if (!b) return;
    const root = document.documentElement;
    if (b.primaryColor) root.style.setProperty('--brand-primary', b.primaryColor);
    if (b.secondaryColor) root.style.setProperty('--brand-secondary', b.secondaryColor);
    if (b.accentColor) root.style.setProperty('--brand-accent', b.accentColor);
    if (b.heroGradient) root.style.setProperty('--hero-gradient', b.heroGradient);
    if (b.textHeadingColor) root.style.setProperty('--text-heading', b.textHeadingColor);
    if (b.textBodyColor) root.style.setProperty('--text-body', b.textBodyColor);
    if (b.bgLightColor) root.style.setProperty('--bg-light', b.bgLightColor);
    if (b.faviconUrl) {
      const link = document.getElementById('dynamic-favicon') as HTMLLinkElement | null;
      if (link) link.href = optimizedUrl(b.faviconUrl);
    }
  }, [query.data?.branding]);

  return query;
}
