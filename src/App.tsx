import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import type {
  BlogPostItem,
  CompanySettings,
  FaqItem,
  IndustryItem,
  JobVacancyItem,
  Locale,
  ProjectItem,
  ServiceItem,
} from './types';
import { apiRequest } from './lib/api';
import { applyDocumentLocale, loadSavedLocale, saveLocale } from './lib/locale';
import { UI } from './DesignSystem';
import { AuthProvider } from './context/AuthContext';
import { ScrollToTop } from './components/ScrollToTop';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdminConsoleGuard, ClientPortalGuard } from './routes/RouteGuards';
import { HomePage } from './pages/HomePage';
import { CompanyPages } from './pages/CompanyPages';
import { ServiceDetailPage, ServicesOverviewPage } from './pages/ServicesPages';
import { IndustriesDirectoryPage, IndustryDetailPage } from './pages/IndustriesPages';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProcessPage } from './pages/ProcessPage';
import { InsightDetailPage, InsightsPage } from './pages/InsightsPage';
import { BusinessSolutionsPage, CareersPage, PartnershipsPage } from './pages/BusinessCareersPages';
import { ConsultationPage, ContactPage, QuotePage } from './pages/ContactQuotePages';
import { PrivacyPolicyPage, PrivacyRequestsPage, TermsOfServicePage } from './pages/LegalPrivacyPages';
import { AuthPage } from './pages/AuthPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

interface BootstrapPayload {
  settings: CompanySettings;
  services: ServiceItem[];
  industries: IndustryItem[];
  featuredProjects: ProjectItem[];
  latestPosts: BlogPostItem[];
  faqs: FaqItem[];
  vacancies: JobVacancyItem[];
}

function PublicLayout({
  locale,
  onLocaleChange,
  services,
  industries,
  projects,
  posts,
  faqs,
  settings,
  hideFooter = false,
  children,
}: {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  services: ServiceItem[];
  industries: IndustryItem[];
  projects: ProjectItem[];
  posts: BlogPostItem[];
  faqs: FaqItem[];
  settings: CompanySettings | null;
  hideFooter?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={UI.pageShellWhite}>
      <Navbar
        locale={locale}
        onLocaleChange={onLocaleChange}
        services={services}
        industries={industries}
        projects={projects}
        posts={posts}
        faqs={faqs}
      />
      <main className="flex-1">{children}</main>
      {!hideFooter && (
        <Footer
          locale={locale}
          onLocaleChange={onLocaleChange}
          settings={settings}
          services={services}
        />
      )}
    </div>
  );
}

function AppShell() {
  const [locale, setLocale] = useState<Locale>(() => loadSavedLocale());
  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(null);
  const [portfolioProjects, setPortfolioProjects] = useState<ProjectItem[]>([]);
  const [insightPosts, setInsightPosts] = useState<BlogPostItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const handleLocaleChange = useCallback((next: Locale) => {
    saveLocale(next);
    setLocale(next);
  }, []);

  useEffect(() => {
    applyDocumentLocale(document, locale);
  }, [locale]);

  const loadPublicData = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [boot, port, ins] = await Promise.all([
        apiRequest<BootstrapPayload>('/api/v1/bootstrap'),
        apiRequest<{ projects: ProjectItem[] }>('/api/v1/portfolio'),
        apiRequest<{ posts: BlogPostItem[] }>('/api/v1/insights'),
      ]);
      setBootstrap(boot);
      setPortfolioProjects(port.projects);
      setInsightPosts(ins.posts);
    } catch (err: any) {
      console.error('Failed to load public catalog:', err);
      setCatalogError(err?.message || 'Unable to load public catalog');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const services = bootstrap?.services || [];
  const industries = bootstrap?.industries || [];
  const featuredProjects = bootstrap?.featuredProjects || [];
  const latestPosts = bootstrap?.latestPosts || [];
  const faqs = bootstrap?.faqs || [];
  const vacancies = bootstrap?.vacancies || [];
  const settings = bootstrap?.settings || null;

  const layoutProps = {
    locale,
    onLocaleChange: handleLocaleChange,
    services,
    industries,
    projects: portfolioProjects,
    posts: insightPosts,
    faqs,
    settings,
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <AdminConsoleGuard
              fallback={
                <PublicLayout {...layoutProps}>
                  <AuthPage defaultMode="admin" locale={locale} />
                </PublicLayout>
              }
            >
              <AdminDashboardPage
                onSettingsChanged={loadPublicData}
                locale={locale}
                onLocaleChange={handleLocaleChange}
              />
            </AdminConsoleGuard>
          }
        />

        <Route
          path="/client/*"
          element={
            <ClientPortalGuard
              fallback={
                <PublicLayout {...layoutProps}>
                  <AuthPage defaultMode="client" locale={locale} />
                </PublicLayout>
              }
            >
              <PublicLayout {...layoutProps} hideFooter>
                <ClientPortalPage locale={locale} services={services} />
              </PublicLayout>
            </ClientPortalGuard>
          }
        />
        <Route path="/portal/*" element={<Navigate to="/client" replace />} />

        <Route
          path="/"
          element={
            <PublicLayout {...layoutProps}>
              <HomePage
                locale={locale}
                onLocaleChange={handleLocaleChange}
                services={services}
                industries={industries}
                featuredProjects={featuredProjects}
                latestPosts={latestPosts}
                settings={settings}
                loading={catalogLoading}
                error={catalogError}
                onRetry={loadPublicData}
              />
            </PublicLayout>
          }
        />

        <Route
          path="/company"
          element={
            <PublicLayout {...layoutProps}>
              <CompanyPages settings={settings} locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/company/:section"
          element={
            <PublicLayout {...layoutProps}>
              <CompanyPages settings={settings} locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/about"
          element={
            <PublicLayout {...layoutProps}>
              <CompanyPages settings={settings} locale={locale} />
            </PublicLayout>
          }
        />

        <Route
          path="/services"
          element={
            <PublicLayout {...layoutProps}>
              <ServicesOverviewPage locale={locale} services={services} loading={catalogLoading} />
            </PublicLayout>
          }
        />
        <Route
          path="/services/:slug"
          element={
            <PublicLayout {...layoutProps}>
              <ServiceDetailPage locale={locale} services={services} loading={catalogLoading} />
            </PublicLayout>
          }
        />

        <Route
          path="/industries"
          element={
            <PublicLayout {...layoutProps}>
              <IndustriesDirectoryPage
                industries={industries}
                services={services}
                locale={locale}
                loading={catalogLoading}
              />
            </PublicLayout>
          }
        />
        <Route
          path="/industries/:slug"
          element={
            <PublicLayout {...layoutProps}>
              <IndustryDetailPage
                industries={industries}
                services={services}
                locale={locale}
                loading={catalogLoading}
              />
            </PublicLayout>
          }
        />

        <Route
          path="/portfolio"
          element={
            <PublicLayout {...layoutProps}>
              <PortfolioPage locale={locale} projects={portfolioProjects} loading={catalogLoading} />
            </PublicLayout>
          }
        />
        <Route
          path="/process"
          element={
            <PublicLayout {...layoutProps}>
              <ProcessPage locale={locale} />
            </PublicLayout>
          }
        />

        <Route
          path="/resources"
          element={
            <PublicLayout {...layoutProps}>
              <InsightsPage locale={locale} posts={insightPosts} faqs={faqs} loading={catalogLoading} />
            </PublicLayout>
          }
        />
        <Route
          path="/resources/:slug"
          element={
            <PublicLayout {...layoutProps}>
              <InsightDetailPage locale={locale} posts={insightPosts} loading={catalogLoading} />
            </PublicLayout>
          }
        />
        <Route
          path="/insights"
          element={
            <PublicLayout {...layoutProps}>
              <InsightsPage locale={locale} posts={insightPosts} faqs={faqs} loading={catalogLoading} />
            </PublicLayout>
          }
        />
        <Route
          path="/insights/:slug"
          element={
            <PublicLayout {...layoutProps}>
              <InsightDetailPage locale={locale} posts={insightPosts} loading={catalogLoading} />
            </PublicLayout>
          }
        />

        <Route
          path="/business"
          element={
            <PublicLayout {...layoutProps}>
              <BusinessSolutionsPage locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/partnerships"
          element={
            <PublicLayout {...layoutProps}>
              <PartnershipsPage locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/careers"
          element={
            <PublicLayout {...layoutProps}>
              <CareersPage vacancies={vacancies} locale={locale} />
            </PublicLayout>
          }
        />

        <Route
          path="/contact"
          element={
            <PublicLayout {...layoutProps}>
              <ContactPage locale={locale} settings={settings} />
            </PublicLayout>
          }
        />
        <Route
          path="/quote"
          element={
            <PublicLayout {...layoutProps}>
              <QuotePage locale={locale} services={services} />
            </PublicLayout>
          }
        />
        <Route
          path="/consultation"
          element={
            <PublicLayout {...layoutProps}>
              <ConsultationPage locale={locale} />
            </PublicLayout>
          }
        />

        <Route
          path="/privacy-policy"
          element={
            <PublicLayout {...layoutProps}>
              <PrivacyPolicyPage locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/terms-of-service"
          element={
            <PublicLayout {...layoutProps}>
              <TermsOfServicePage locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/privacy-requests"
          element={
            <PublicLayout {...layoutProps}>
              <PrivacyRequestsPage locale={locale} />
            </PublicLayout>
          }
        />

        <Route
          path="/login"
          element={
            <PublicLayout {...layoutProps}>
              <AuthPage defaultMode="client" locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/register"
          element={
            <PublicLayout {...layoutProps}>
              <AuthPage defaultMode="register" locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/verify-email"
          element={
            <PublicLayout {...layoutProps}>
              <AuthPage defaultMode="verify-email" locale={locale} />
            </PublicLayout>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicLayout {...layoutProps}>
              <AuthPage defaultMode="reset-password" locale={locale} />
            </PublicLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
