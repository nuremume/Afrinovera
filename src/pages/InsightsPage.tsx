import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, HelpCircle, Search } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { BlogPostItem, FaqItem, Locale } from '../types';
import { pickText, t } from '../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, EmptyState, PageHeroBanner, SkeletonGrid } from '../components/ui';
import { SeoHead } from '../lib/seo';

function StructuredArticleContent({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="mt-8 space-y-5 text-base leading-relaxed text-slate-700">
      {blocks.map((block, idx) => {
        if (block.startsWith('## ')) {
          return (
            <h2 key={idx} className="pt-3 font-display text-xl font-bold text-navy-900">
              {block.replace(/^##\s+/, '')}
            </h2>
          );
        }
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const isBulletList = lines.length > 0 && lines.every((l) => l.startsWith('- '));
        if (isBulletList) {
          return (
            <ul key={idx} className="list-disc ps-5 space-y-2">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{line.replace(/^-\s+/, '')}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line break-words">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export function InsightsPage({
  locale,
  posts,
  faqs = [],
  loading = false,
}: {
  locale: Locale;
  posts: BlogPostItem[];
  faqs?: FaqItem[];
  loading?: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  useEffect(() => {
    if (location.hash === '#faqs') {
      const el = document.getElementById('faqs');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash, faqs.length]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of posts) {
      map.set(p.categorySlug, pickText(p.categoryName, locale));
    }
    return Array.from(map.entries());
  }, [posts, locale]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (selectedTag && !p.tags.includes(selectedTag)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${pickText(p.title, locale)} ${pickText(p.excerpt, locale)} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, selectedCategory, selectedTag, search, locale]);

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title={`${t(locale, 'insights.eyebrow')} | AFRINOVERA Technologies`}
        description={t(locale, 'insights.heroSub')}
        path="/resources"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'insights.eyebrow')}
        title={t(locale, 'insights.heroTitle')}
        description={t(locale, 'insights.heroSub')}
      >
        <div className="mt-8 max-w-xl relative">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(locale, 'insights.searchPlaceholder')}
            aria-label={t(locale, 'insights.searchPlaceholder')}
            className="w-full min-h-[44px] rounded-[var(--radius-control)] border border-navy-800 bg-navy-900 py-2.5 ps-11 pe-4 text-base sm:text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </PageHeroBanner>

      <div className={`${SPACING.container} ${SPACING.contentPadY} space-y-16`}>
        <div>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className={UI.tabList} role="tablist" aria-label="Article categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all' && !selectedTag}
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedTag(null);
                }}
                className={`${UI.tabButtonBase} ${
                  selectedCategory === 'all' && !selectedTag ? UI.tabActive : UI.tabInactive
                }`}
              >
                {t(locale, 'insights.allCategories')}
              </button>
              {categories.map(([slug, label]) => (
                <button
                  key={slug}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === slug}
                  onClick={() => setSelectedCategory(slug)}
                  className={`${UI.tabButtonBase} ${
                    selectedCategory === slug ? UI.tabActive : UI.tabInactive
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {selectedTag && (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline"
              >
                Clear tag filter: #{selectedTag}
              </button>
            )}
          </div>

          {loading && posts.length === 0 ? (
            <SkeletonGrid count={3} heightClass="h-80" />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-10 w-10" />}
              title="No Matching Articles"
              description="Adjust your search terms or clear active topic filters."
              action={
                (search || selectedCategory !== 'all' || selectedTag) ? (
                  <Button
                    variant="secondaryLight"
                    onClick={() => {
                      setSearch('');
                      setSelectedCategory('all');
                      setSelectedTag(null);
                    }}
                  >
                    Reset Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className={`grid ${SPACING.gridGap} md:grid-cols-2 lg:grid-cols-3`}>
              {filtered.map((post) => (
                <article
                  key={post.id}
                  className={`flex flex-col overflow-hidden ${UI.surfaceCardInteractive}`}
                >
                  {post.coverImageUrl && (
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <img
                        src={post.coverImageUrl}
                        alt={pickText(post.title, locale)}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className={TYPOGRAPHY.scale.meta}>
                      <span>{pickText(post.categoryName, locale)}</span>
                      <span aria-hidden="true"> · </span>
                      <span dir="ltr" className="inline-block tabular-nums">
                        {new Date(post.publishedAt).toLocaleDateString()}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{post.readTime}</span>
                    </div>

                    <h2 className="mt-2.5 text-lg font-bold text-navy-900 leading-snug">
                      <button
                        type="button"
                        onClick={() => navigate(`/resources/${post.slug}`)}
                        className="text-start hover:text-blue-700 transition-colors"
                      >
                        {pickText(post.title, locale)}
                      </button>
                    </h2>

                    <p className={`mt-2 flex-1 ${TYPOGRAPHY.scale.body}`}>
                      {pickText(post.excerpt, locale)}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs">
                      {post.tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag)}
                          className="py-1 font-medium text-slate-500 hover:text-blue-700"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Knowledge Center FAQs */}
        {faqs.length > 0 && (
          <section id="faqs" className="scroll-mt-24 border-t border-[var(--color-border)] pt-12">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-center gap-2 text-navy-900">
                <HelpCircle className="h-5 w-5 text-blue-700" />
                <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-center`}>
                  {t(locale, 'insights.faqHeading')}
                </h2>
              </div>
              <div className="mt-8 space-y-3">
                {faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <Card key={faq.id} padding="none" className="overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm font-semibold text-navy-900 hover:bg-[var(--color-surface-muted)]"
                      >
                        <span>{pickText(faq.question, locale)}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-100 bg-[var(--color-surface-muted)] px-5 py-4 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                          <p className={`${TYPOGRAPHY.scale.meta} mb-1.5 font-semibold`}>{faq.category}</p>
                          <p>{pickText(faq.answer, locale)}</p>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function InsightDetailPage({
  locale,
  posts,
  loading = false,
}: {
  locale: Locale;
  posts: BlogPostItem[];
  loading?: boolean;
}) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const post = posts.find((p) => p.slug === slug);

  if (loading && !post) {
    return (
      <div className={`${SPACING.containerProse} ${SPACING.contentPadY} space-y-6`}>
        <div className="h-10 w-48 rounded bg-slate-200 animate-pulse" />
        <div className="h-64 rounded-[var(--radius-card)] bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24">
        <EmptyState
          title="Article Not Found"
          description="The requested article could not be found."
          action={
            <Button variant="secondaryLight" onClick={() => navigate('/resources')}>
              Back to Resources
            </Button>
          }
        />
      </div>
    );
  }

  const titleText = pickText(post.title, locale);
  const excerptText = pickText(post.excerpt, locale);
  const relatedPosts = posts.filter((p) => p.id !== post.id).slice(0, 2);

  return (
    <article className={`${SPACING.containerProse} ${SPACING.contentPadY}`}>
      <SeoHead
        title={post.seoTitle || titleText}
        description={post.seoDescription || excerptText}
        path={`/resources/${post.slug}`}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: titleText,
          description: excerptText,
          author: { '@type': 'Organization', name: post.authorName },
          datePublished: post.publishedAt,
        }}
      />

      <Button
        variant="link"
        onClick={() => navigate('/resources')}
        className="hover:underline"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t(locale, 'insights.backResources')}
      </Button>

      <header className="mt-6 space-y-3 border-b border-[var(--color-border)] pb-6">
        <div className={TYPOGRAPHY.scale.meta}>
          <span>{pickText(post.categoryName, locale)}</span>
          <span aria-hidden="true"> · </span>
          <span dir="ltr" className="inline-block tabular-nums">
            {new Date(post.publishedAt).toLocaleDateString()}
          </span>
          <span aria-hidden="true"> · </span>
          <span>{post.readTime}</span>
          <span aria-hidden="true"> · </span>
          <span>{post.authorName}</span>
        </div>
        <h1 className={`${TYPOGRAPHY.scale.articleTitle} text-navy-900`}>
          {titleText}
        </h1>
      </header>

      {post.coverImageUrl && (
        <div className={`mt-8 aspect-[16/9] overflow-hidden ${UI.surfaceCard} bg-slate-100`}>
          <img
            src={post.coverImageUrl}
            alt={titleText}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <StructuredArticleContent content={pickText(post.content, locale)} />

      <div className={`mt-10 border-t border-[var(--color-border)] pt-6 ${TYPOGRAPHY.scale.meta}`}>
        {post.tags.join(' · ')}
      </div>

      <Card variant="muted" padding="lg" className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-navy-900">
            {t(locale, 'cta.bannerTitle')}
          </h2>
          <p className={`mt-1 ${TYPOGRAPHY.scale.body}`}>
            {t(locale, 'cta.bannerSub')}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button onClick={() => navigate('/consultation')}>{t(locale, 'footer.bookConsultation')}</Button>
          <Button variant="secondaryLight" onClick={() => navigate('/quote')}>
            {t(locale, 'nav.quote')}
          </Button>
        </div>
      </Card>

      {relatedPosts.length > 0 && (
        <section className="mt-12 border-t border-[var(--color-border)] pt-8">
          <h2 className="font-display text-lg font-bold text-navy-900">{t(locale, 'section.insights')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {relatedPosts.map((rel) => (
              <Card key={rel.id} variant="interactive" padding="md" className="flex flex-col justify-between gap-3">
                <div>
                  <p className={TYPOGRAPHY.scale.meta}>
                    {pickText(rel.categoryName, locale)} · {rel.readTime}
                  </p>
                  <h3 className="mt-1 font-display text-sm font-bold text-navy-900">
                    {pickText(rel.title, locale)}
                  </h3>
                </div>
                <Button variant="link" onClick={() => navigate(`/resources/${rel.slug}`)}>
                  {t(locale, 'insights.readArticle')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
