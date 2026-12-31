import { ProblemNotice, Recovery, RetryPage } from './components/Recovery';
import { LaunchReminder } from './components/Launch';
import { UnsubscribePage } from './pages/UnsubscribePage';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PublicMetadata } from './components/PublicMetadata';
import { useSiteBundle } from './hooks/useSiteBundle';
import { Preloader } from './components/Preloader';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServiceDetailPage, ServicesPage } from './pages/ServicesPages';
import { PortfolioDetailPage, PortfolioPage } from './pages/PortfolioPages';
import { BlogDetailPage, BlogPage } from './pages/BlogPages';
import { ComingSoonPage, ContactPage, FaqPage, LegalPage, NotFoundPage, PricingPage, TeamPage } from './pages/SecondaryPages';
const AdminRoutes = React.lazy(() => import('./admin/AdminRoutes'));
const StaffPreview = React.lazy(() => import('./admin/StaffPreview'));
const preview = /^\/workspace\/preview(?:\/|$)/.test(window.location.pathname);

const queryClient = new QueryClient();

const ScrollToRouteTarget: React.FC = () => {
  const { pathname, hash } = useLocation();

  React.useEffect(() => {
    let attempts = 0;
    let frameId: number | undefined;
    let retryTimer: number | undefined;

    const scrollToTarget = () => {
      const targetId = hash.replace(/^#/, '');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        target.scrollIntoView({ block: 'start' });
      } else if (targetId && attempts < 12) {
        attempts += 1;
        retryTimer = window.setTimeout(scrollToTarget, 100);
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    };

    frameId = window.requestAnimationFrame(scrollToTarget);
    return () => {
      if (frameId !== undefined) window.cancelAnimationFrame(frameId);
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    };
  }, [pathname, hash]);

  return null;
};

const PublicRoutes: React.FC = () => {
  const { data: bundle, isLoading, isError } = useSiteBundle();

  const { pathname, search, hash } = useLocation();
  const legacy = pathname.match(/^\/(home-[2-8]|blog-sidebar)\/?$/i);
  if (legacy) {
    const destination = legacy[1].toLowerCase() === 'blog-sidebar' ? '/blog' : '/';
    return <Navigate replace to={{ pathname: destination, search, hash }} />;
  }

  if (isLoading) return <Preloader pending />;
  if (isError || !bundle) return <RetryPage />;

  if (preview) return <React.Suspense fallback={<Preloader pending/>}>
    <StaffPreview bundle={bundle}>{site=><SitePages bundle={site}/>}</StaffPreview>
  </React.Suspense>;
  return <SitePages bundle={bundle}/>;
};

function SitePages({bundle}:{bundle:import('./types/site').SiteBundle}) {
  return (
    <>
      {!preview && <PublicMetadata bundle={bundle} />}
      <LaunchReminder />
      <Preloader logoUrl={bundle.branding.logoLightUrl} />
      <Routes>
        <Route path="/" element={<HomePage bundle={bundle} />} />
        <Route path="/about" element={<AboutPage bundle={bundle} />} />
        <Route path="/services" element={<ServicesPage bundle={bundle} />} />
        <Route path="/services/:slug" element={<ServiceDetailPage bundle={bundle} />} />
        <Route path="/portfolio" element={<PortfolioPage bundle={bundle} />} />
        <Route path="/portfolio/:slug" element={<PortfolioDetailPage bundle={bundle} />} />
        <Route path="/team" element={<TeamPage bundle={bundle} />} />
        <Route path="/pricing" element={<PricingPage bundle={bundle} />} />
        <Route path="/faq" element={<FaqPage bundle={bundle} />} />
        <Route path="/blog" element={<BlogPage bundle={bundle} />} />
        <Route path="/blog/:slug" element={<BlogDetailPage bundle={bundle} />} />
        <Route path="/contact" element={<ContactPage bundle={bundle} />} />
        <Route path="/coming-soon" element={<ComingSoonPage bundle={bundle} />} />
        <Route path="/cookie-policy" element={<LegalPage bundle={bundle} docType="COOKIE_POLICY" />} />
        <Route path="/disclaimer" element={<LegalPage bundle={bundle} docType="DISCLAIMER" />} />
        <Route path="/privacy-policy" element={<LegalPage bundle={bundle} docType="PRIVACY_POLICY" />} />
        <Route path="/terms-conditions" element={<LegalPage bundle={bundle} docType="TERMS_CONDITIONS" />} />
        <Route path="*" element={<NotFoundPage bundle={bundle} />} />
      </Routes>
    </>
  );
};

export const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <Recovery>
    <ProblemNotice />
    <BrowserRouter basename={preview?'/workspace/preview':'/'}>
      <ScrollToRouteTarget />
      <Routes>
        <Route path="/unsubscribe" element={<UnsubscribePage />} />
        <Route path="/workspace/*" element={
          <React.Suspense fallback={<Preloader pending />}>
            <AdminRoutes />
          </React.Suspense>
        } />
        <Route path="/*" element={<PublicRoutes />} />
      </Routes>
    </BrowserRouter>
    </Recovery>
  </QueryClientProvider>
);

export default App;
