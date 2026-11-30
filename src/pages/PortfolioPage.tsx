import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, FolderOpen, Target } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { Locale, ProjectItem } from '../types';
import { pickText, t } from '../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, EmptyState, Modal, PageHeroBanner, SkeletonGrid } from '../components/ui';
import { SeoHead } from '../lib/seo';

type ShowcaseFilter = 'ALL' | 'DEMONSTRATION' | 'CONCEPT' | 'CLIENT_PROJECT';

function isShowcaseFilter(value: string): value is ShowcaseFilter {
  return value === 'ALL' || value === 'DEMONSTRATION' || value === 'CONCEPT' || value === 'CLIENT_PROJECT';
}

const CATEGORIES = [
  { slug: 'all', labelKey: 'portfolio.allFilter' },
  { slug: 'web-development-design', label: { en: 'Web & UI/UX', om: 'Weebii & UI/UX', am: 'ድረ-ገጽ እና UI/UX', ar: 'الويب وتجربة المستخدم' } },
  { slug: 'software-solutions', label: { en: 'Software', om: 'Sooftiweerii', am: 'ሶፍትዌር', ar: 'البرمجيات' } },
  { slug: 'cybersecurity-solutions', label: { en: 'Cybersecurity', om: 'Nageenya Saayibarii', am: 'ሳይበር ደህንነት', ar: 'الأمن السيبراني' } },
  { slug: 'it-infrastructure-networking', label: { en: 'Networking & IT', om: 'Neetworkii fi IT', am: 'ኔትወርክ እና አይቲ', ar: 'الشبكات والبنية التحتية' } },
  { slug: 'technology-consulting-support', label: { en: 'Consulting', om: 'Gorsa IT', am: 'አማካሪነት', ar: 'الاستشارات' } },
];

function formatProjectTypeLabel(projectType: ProjectItem['projectType'], locale: Locale) {
  if (projectType === 'DEMONSTRATION') return t(locale, 'projectType.demonstration');
  if (projectType === 'CONCEPT') return t(locale, 'projectType.concept');
  return t(locale, 'projectType.client');
}

function formatProjectStatusLabel(status: string) {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function PortfolioPage({
  locale,
  projects,
  loading = false,
}: {
  locale: Locale;
  projects: ProjectItem[];
  loading?: boolean;
}) {
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState<ShowcaseFilter>('ALL');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const projectSlugParam = query.get('project');

  useEffect(() => {
    if (!projectSlugParam) return;
    const match = projects.find(
      (p) => p.isPublicPortfolio && p.clientDisplayConsent && p.slug === projectSlugParam
    );
    if (match) {
      setSelectedCategory('all');
      setSelectedType('ALL');
      setActiveProject(match);
    }
  }, [projectSlugParam, projects]);

  const publicProjects = projects.filter((p) => {
    if (!p.isPublicPortfolio || !p.clientDisplayConsent) return false;
    if (selectedType !== 'ALL' && p.projectType !== selectedType) return false;
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'web-development-design') {
      return ['web-development-design', 'websites', 'web-applications', 'ui-ux'].includes(p.category);
    }
    if (selectedCategory === 'software-solutions') {
      return ['software-solutions', 'business-systems'].includes(p.category);
    }
    return p.category === selectedCategory;
  });

  function closeModal() {
    setActiveProject(null);
    if (projectSlugParam) navigate('/portfolio', { replace: true });
  }

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title={`${t(locale, 'nav.work')} | AFRINOVERA Technologies`}
        description={t(locale, 'portfolio.heroSub')}
        path="/portfolio"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'portfolio.eyebrow')}
        title={t(locale, 'section.proof')}
        description={t(locale, 'portfolio.heroSub')}
      />

      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className={`${SPACING.container} py-3.5 flex flex-wrap items-center justify-between gap-3`}>
          <div className={UI.tabList} role="tablist" aria-label="Portfolio categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`${UI.tabButtonBase} ${
                  selectedCategory === cat.slug ? UI.tabActive : UI.tabInactive
                }`}
              >
                {cat.labelKey ? t(locale, cat.labelKey) : pickText(cat.label, locale)}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter showcase type"
            value={selectedType}
            onChange={(e) => {
              const val = e.target.value;
              if (isShowcaseFilter(val)) setSelectedType(val);
            }}
            className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-navy-900"
          >
            <option value="ALL">{t(locale, 'portfolio.typeFilterAll')}</option>
            <option value="DEMONSTRATION">{t(locale, 'projectType.demonstration')}</option>
            <option value="CONCEPT">{t(locale, 'projectType.concept')}</option>
            <option value="CLIENT_PROJECT">{t(locale, 'projectType.client')}</option>
          </select>
        </div>
      </div>

      <div className={`${SPACING.container} ${SPACING.contentPadY}`}>
        {loading && projects.length === 0 ? (
          <SkeletonGrid count={3} heightClass="h-80" />
        ) : publicProjects.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="h-10 w-10" />}
            title={t(locale, 'portfolio.empty')}
            description={t(locale, 'portfolio.heroSub')}
            action={
              <Button onClick={() => navigate('/quote')}>
                {t(locale, 'nav.quote')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            }
          />
        ) : (
          <div className={`grid ${SPACING.gridGap} md:grid-cols-2 lg:grid-cols-3`}>
            {publicProjects.map((project) => (
              <article
                key={project.id}
                className={`flex flex-col overflow-hidden ${UI.surfaceCardInteractive}`}
              >
                <div className="aspect-[4/3] bg-navy-900 overflow-hidden">
                  {project.coverImageUrl ? (
                    <img
                      src={project.coverImageUrl}
                      alt={pickText(project.title, locale)}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-4 text-center text-xs font-medium text-slate-300">
                      {pickText(project.title, locale)}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className={TYPOGRAPHY.scale.meta}>
                    <span className="font-semibold text-blue-700">
                      {formatProjectTypeLabel(project.projectType, locale)}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{project.category.replace(/-/g, ' ')}</span>
                    <span aria-hidden="true"> · </span>
                    <span dir="ltr" className="font-mono tabular-nums inline-block">
                      {project.referenceNumber}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-navy-900">
                    {pickText(project.title, locale)}
                  </h2>
                  <p className={`mt-2 flex-1 ${TYPOGRAPHY.scale.body}`}>
                    {pickText(project.summary, locale)}
                  </p>

                  <p dir="ltr" className={`mt-4 ${TYPOGRAPHY.scale.meta}`}>
                    {project.technologies.join(' · ')}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <Button variant="link" onClick={() => setActiveProject(project)}>
                      {t(locale, 'portfolio.viewDetails')}
                    </Button>
                    {project.liveUrl && /^https?:\/\//i.test(project.liveUrl) && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy-900"
                      >
                        Live Site <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(activeProject)}
        onClose={closeModal}
        title={activeProject ? pickText(activeProject.title, locale) : ''}
        eyebrow={
          activeProject ? (
            <span>
              {formatProjectTypeLabel(activeProject.projectType, locale)} ·{' '}
              <span className="capitalize">{activeProject.category.replace(/-/g, ' ')}</span> ·{' '}
              <span dir="ltr" className="font-mono tabular-nums inline-block">
                {activeProject.referenceNumber}
              </span>
            </span>
          ) : null
        }
        footer={
          activeProject ? (
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondaryLight"
                onClick={() => {
                  const cat = activeProject.category;
                  setActiveProject(null);
                  navigate(`/services/${cat}`);
                }}
              >
                {t(locale, 'services.relatedTitle')}
              </Button>
              <Button
                onClick={() => {
                  const cat = activeProject.category;
                  setActiveProject(null);
                  navigate(`/quote?service=${cat}`);
                }}
              >
                {t(locale, 'nav.quote')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            </div>
          ) : null
        }
      >
        {activeProject && (
          <>
            <p className={TYPOGRAPHY.scale.body}>
              {pickText(activeProject.summary, locale)}
            </p>

            {activeProject.objectives && (
              <Card variant="muted" padding="sm" className="mt-6">
                <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                  <Target className="h-4 w-4 text-blue-700 shrink-0" /> {t(locale, 'services.problemsTitle')}
                </div>
                <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>
                  {pickText(activeProject.objectives, locale)}
                </p>
              </Card>
            )}

            {activeProject.results && (
              <div className="mt-4 rounded-[var(--radius-card)] border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" /> {t(locale, 'section.scopeHighlight')}
                </div>
                <p className="mt-2 text-sm text-emerald-800 leading-relaxed">
                  {pickText(activeProject.results, locale)}
                </p>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className={UI.labelCompact}>Technologies & Architecture</p>
                <p dir="ltr" className="mt-1.5 text-sm font-medium text-navy-900">
                  {activeProject.technologies.join(' · ')}
                </p>
              </div>
              <div>
                <p className={UI.labelCompact}>Status</p>
                <p className="mt-1.5 text-sm font-medium text-navy-900">
                  {formatProjectStatusLabel(activeProject.status)} (<span dir="ltr">{activeProject.progressPercent}%</span>)
                </p>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
