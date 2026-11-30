import { type FormEvent, useState } from 'react';
import { Eye, EyeOff, Pencil, Search, Trash2 } from 'lucide-react';
import type { BlogPostItem, FaqItem, Locale } from '../../types';
import { pickText, t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export interface PublishBlogPostPayload {
  slug: string;
  categorySlug: string;
  titleEn: string;
  excerptEn: string;
  contentEn: string;
  tags?: string[];
  status: 'PUBLISHED' | 'DRAFT' | 'SCHEDULED';
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface AddFaqPayload {
  category: string;
  questionEn: string;
  answerEn: string;
}

export interface UpdateFaqPayload {
  category?: string;
  questionEn?: string;
  answerEn?: string;
  isPublished?: boolean;
}

interface AdminCmsSectionProps {
  blogPosts: BlogPostItem[];
  faqs: FaqItem[];
  locale?: Locale;
  onPublishBlogPost: (payload: PublishBlogPostPayload) => Promise<boolean>;
  onUpdateBlogPost: (id: string, payload: Partial<PublishBlogPostPayload>) => Promise<boolean>;
  onDeleteBlogPost: (id: string) => Promise<boolean>;
  onSetPostStatus: (id: string, status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') => void;
  onAddFaq: (payload: AddFaqPayload) => Promise<boolean>;
  onUpdateFaq: (id: string, payload: UpdateFaqPayload) => Promise<boolean>;
  onDeleteFaq: (id: string) => Promise<boolean>;
}

export function AdminCmsSection({
  blogPosts,
  faqs,
  locale = 'en',
  onPublishBlogPost,
  onUpdateBlogPost,
  onDeleteBlogPost,
  onSetPostStatus,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
}: AdminCmsSectionProps) {
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSlug, setBlogSlug] = useState('');
  const [blogCategory, setBlogCategory] = useState('software-engineering');
  const [blogStatus, setBlogStatus] = useState<'PUBLISHED' | 'DRAFT' | 'SCHEDULED'>('PUBLISHED');
  const [blogTags, setBlogTags] = useState('Technology');
  const [blogScheduledFor, setBlogScheduledFor] = useState('');
  const [blogSeoTitle, setBlogSeoTitle] = useState('');
  const [blogSeoDesc, setBlogSeoDesc] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(false);

  const [postSearch, setPostSearch] = useState('');
  const [postStatusFilter, setPostStatusFilter] = useState('ALL');
  const [deletePostTarget, setDeletePostTarget] = useState<BlogPostItem | null>(null);

  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqCategory, setFaqCategory] = useState('General');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqSearch, setFaqSearch] = useState('');
  const [faqStatusFilter, setFaqStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'HIDDEN'>('ALL');
  const [deleteFaqTarget, setDeleteFaqTarget] = useState<FaqItem | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  function resetBlogForm() {
    setEditingPostId(null);
    setBlogTitle('');
    setBlogSlug('');
    setBlogCategory('software-engineering');
    setBlogStatus('PUBLISHED');
    setBlogTags('Technology');
    setBlogScheduledFor('');
    setBlogSeoTitle('');
    setBlogSeoDesc('');
    setBlogExcerpt('');
    setBlogContent('');
    setSlugEditedManually(false);
  }

  function startEditPost(post: BlogPostItem) {
    setEditingPostId(post.id);
    setBlogTitle(post.title.en);
    setBlogSlug(post.slug);
    setBlogCategory(post.categorySlug || 'software-engineering');
    setBlogStatus(post.status || (post.isPublished ? 'PUBLISHED' : 'DRAFT'));
    setBlogTags((post.tags || []).join(', '));
    setBlogScheduledFor(post.scheduledFor || '');
    setBlogSeoTitle(post.seoTitle || '');
    setBlogSeoDesc(post.seoDescription || '');
    setBlogExcerpt(post.excerpt.en);
    setBlogContent(post.content.en);
    setSlugEditedManually(true);
  }

  async function handlePublishOrUpdateBlog(e: FormEvent) {
    e.preventDefault();
    const parsedTags = blogTags
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const payload: PublishBlogPostPayload = {
      slug: blogSlug,
      categorySlug: blogCategory,
      titleEn: blogTitle,
      excerptEn: blogExcerpt,
      contentEn: blogContent,
      tags: parsedTags.length > 0 ? parsedTags : ['Technology'],
      status: blogStatus,
      scheduledFor: blogStatus === 'SCHEDULED' && blogScheduledFor ? blogScheduledFor : undefined,
      seoTitle: blogSeoTitle || undefined,
      seoDescription: blogSeoDesc || undefined,
    };

    const ok = editingPostId
      ? await onUpdateBlogPost(editingPostId, payload)
      : await onPublishBlogPost(payload);
    if (ok) {
      resetBlogForm();
    }
  }

  function resetFaqForm() {
    setEditingFaqId(null);
    setFaqCategory('General');
    setFaqQ('');
    setFaqA('');
  }

  function startEditFaq(faq: FaqItem) {
    setEditingFaqId(faq.id);
    setFaqCategory(faq.category);
    setFaqQ(faq.question.en);
    setFaqA(faq.answer.en);
  }

  async function handleSaveFaq(e: FormEvent) {
    e.preventDefault();
    const ok = editingFaqId
      ? await onUpdateFaq(editingFaqId, {
          category: faqCategory,
          questionEn: faqQ,
          answerEn: faqA,
        })
      : await onAddFaq({
          category: faqCategory,
          questionEn: faqQ,
          answerEn: faqA,
        });
    if (ok) {
      resetFaqForm();
    }
  }

  async function confirmDeletePost() {
    if (!deletePostTarget) return;
    setBusyAction(true);
    try {
      const ok = await onDeleteBlogPost(deletePostTarget.id);
      if (ok && editingPostId === deletePostTarget.id) {
        resetBlogForm();
      }
    } finally {
      setBusyAction(false);
      setDeletePostTarget(null);
    }
  }

  async function confirmDeleteFaq() {
    if (!deleteFaqTarget) return;
    setBusyAction(true);
    try {
      const ok = await onDeleteFaq(deleteFaqTarget.id);
      if (ok && editingFaqId === deleteFaqTarget.id) {
        resetFaqForm();
      }
    } finally {
      setBusyAction(false);
      setDeleteFaqTarget(null);
    }
  }

  const pq = postSearch.trim().toLowerCase();
  const filteredPosts = blogPosts.filter((post) => {
    const st = post.status || (post.isPublished ? 'PUBLISHED' : 'DRAFT');
    const matchesStatus = postStatusFilter === 'ALL' || st === postStatusFilter;
    const titleStr = pickText(post.title, locale);
    const matchesQuery =
      !pq ||
      `${titleStr} ${post.title.en} ${post.slug} ${post.categorySlug} ${(post.tags || []).join(' ')}`
        .toLowerCase()
        .includes(pq);
    return matchesStatus && matchesQuery;
  });

  const fq = faqSearch.trim().toLowerCase();
  const filteredFaqs = faqs.filter((item) => {
    const matchesStatus =
      faqStatusFilter === 'ALL' ||
      (faqStatusFilter === 'PUBLISHED' && item.isPublished) ||
      (faqStatusFilter === 'HIDDEN' && !item.isPublished);
    const qText = pickText(item.question, locale);
    const aText = pickText(item.answer, locale);
    const matchesQuery =
      !fq || `${item.category} ${qText} ${item.question.en} ${aText}`.toLowerCase().includes(fq);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Create / Edit Blog Article */}
      <form onSubmit={handlePublishOrUpdateBlog} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-navy-900">
            {editingPostId ? t(locale, 'admin.cmsEditArticle') : 'Create Knowledge Center Article'}
          </h2>
          {editingPostId && (
            <button
              type="button"
              onClick={resetBlogForm}
              className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs`}
            >
              {t(locale, 'admin.cmsCancelEdit')}
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            value={blogTitle}
            onChange={(e) => {
              const val = e.target.value;
              setBlogTitle(val);
              if (!slugEditedManually) {
                setBlogSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));
              }
            }}
            placeholder="Article Title (English) *"
            className={UI.input}
          />
          <input
            required
            dir="ltr"
            pattern="^[a-z0-9-]+$"
            value={blogSlug}
            onChange={(e) => {
              setSlugEditedManually(true);
              setBlogSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
            }}
            placeholder="url-slug-lowercase *"
            className={`${UI.input} font-mono`}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <select value={blogCategory} onChange={(e) => setBlogCategory(e.target.value)} className={UI.select}>
            <option value="software-engineering">Software Development</option>
            <option value="cybersecurity">Cybersecurity Awareness</option>
            <option value="infrastructure">IT Infrastructure</option>
            <option value="digital-transformation">Digital Transformation</option>
            <option value="guides-tutorials">Guides &amp; Tutorials</option>
            <option value="technology-insights">Technology Insights</option>
            <option value="company-news">Company News</option>
          </select>
          <select
            value={blogStatus}
            onChange={(e) => setBlogStatus(e.target.value as 'PUBLISHED' | 'DRAFT' | 'SCHEDULED')}
            className={UI.select}
          >
            <option value="PUBLISHED">{t(locale, 'status.PUBLISHED')}</option>
            <option value="DRAFT">{t(locale, 'status.DRAFT')}</option>
            <option value="SCHEDULED">{t(locale, 'status.SCHEDULED')}</option>
          </select>
          <input
            value={blogTags}
            onChange={(e) => setBlogTags(e.target.value)}
            placeholder="Tags (comma-separated)"
            className={UI.input}
          />
        </div>

        {blogStatus === 'SCHEDULED' && (
          <div>
            <label className={UI.labelCompact}>Scheduled Publication Date</label>
            <input
              type="date"
              dir="ltr"
              value={blogScheduledFor}
              onChange={(e) => setBlogScheduledFor(e.target.value)}
              className={`${UI.input} max-w-xs`}
            />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            value={blogSeoTitle}
            onChange={(e) => setBlogSeoTitle(e.target.value)}
            placeholder="SEO Meta Title (Optional)"
            className={UI.input}
          />
          <input
            value={blogSeoDesc}
            onChange={(e) => setBlogSeoDesc(e.target.value)}
            placeholder="SEO Meta Description (Optional)"
            className={UI.input}
          />
        </div>
        <textarea
          required
          minLength={10}
          rows={2}
          value={blogExcerpt}
          onChange={(e) => setBlogExcerpt(e.target.value)}
          placeholder="Short article summary (min 10 chars) *"
          className={UI.textarea}
        />
        <textarea
          required
          minLength={20}
          rows={5}
          value={blogContent}
          onChange={(e) => setBlogContent(e.target.value)}
          placeholder="Full article content (min 20 chars) *"
          className={UI.textarea}
        />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto`}>
            {editingPostId ? t(locale, 'common.save') : 'Save Article'}
          </button>
          {editingPostId && (
            <button type="button" onClick={resetBlogForm} className={UI.btnSecondaryLight}>
              {t(locale, 'common.cancel')}
            </button>
          )}
        </div>
      </form>

      {/* Manage Articles */}
      <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-navy-900">
            {t(locale, 'admin.cmsManageArticles')} ({filteredPosts.length}/{blogPosts.length})
          </h3>
        </div>

        {blogPosts.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={postSearch}
                onChange={(e) => setPostSearch(e.target.value)}
                placeholder={t(locale, 'common.searchRecords')}
                className={`${UI.input} ps-9 min-h-[40px]`}
              />
            </div>
            <select
              value={postStatusFilter}
              onChange={(e) => setPostStatusFilter(e.target.value)}
              className={`${UI.select} sm:w-44 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allStatuses')}</option>
              <option value="PUBLISHED">{t(locale, 'status.PUBLISHED')}</option>
              <option value="DRAFT">{t(locale, 'status.DRAFT')}</option>
              <option value="SCHEDULED">{t(locale, 'status.SCHEDULED')}</option>
            </select>
          </div>
        )}

        {filteredPosts.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPosts.map((post) => {
              const postStatus = post.status || (post.isPublished ? 'PUBLISHED' : 'DRAFT');
              return (
                <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusLabel status={postStatus} locale={locale} />
                      <span className="font-semibold text-navy-900">{pickText(post.title, locale)}</span>
                    </div>
                    <p className={TYPOGRAPHY.scale.meta}>
                      {post.categorySlug} · <span dir="ltr" className="font-mono">/{post.slug}</span> · {post.readTime}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Status for ${post.slug}`}
                      value={postStatus}
                      onChange={(e) =>
                        onSetPostStatus(post.id, e.target.value as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED')
                      }
                      className="min-h-[36px] rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                    >
                      <option value="PUBLISHED">{t(locale, 'status.PUBLISHED')}</option>
                      <option value="DRAFT">{t(locale, 'status.DRAFT')}</option>
                      <option value="SCHEDULED">{t(locale, 'status.SCHEDULED')}</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => startEditPost(post)}
                      className={`${UI.btnSecondaryLight} min-h-[36px] px-3 py-1 text-xs`}
                    >
                      <Pencil className="h-3.5 w-3.5" /> {t(locale, 'common.edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletePostTarget(post)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-control)] border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> {t(locale, 'common.delete')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit FAQ */}
      <form onSubmit={handleSaveFaq} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-navy-900">
            {editingFaqId ? t(locale, 'admin.cmsEditFaq') : 'Add Knowledge Center FAQ'}
          </h3>
          {editingFaqId && (
            <button
              type="button"
              onClick={resetFaqForm}
              className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs`}
            >
              {t(locale, 'admin.cmsCancelEdit')}
            </button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={faqCategory}
            onChange={(e) => setFaqCategory(e.target.value)}
            placeholder="Category *"
            className={UI.input}
          />
          <input
            required
            minLength={5}
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            placeholder="Question (English) *"
            className={`${UI.input} sm:col-span-2`}
          />
        </div>
        <textarea
          required
          minLength={10}
          rows={3}
          value={faqA}
          onChange={(e) => setFaqA(e.target.value)}
          placeholder="Answer (English) *"
          className={UI.textarea}
        />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={UI.btnPrimaryCompact}>
            {editingFaqId ? t(locale, 'common.save') : 'Add FAQ'}
          </button>
          {editingFaqId && (
            <button type="button" onClick={resetFaqForm} className={UI.btnSecondaryLight}>
              {t(locale, 'common.cancel')}
            </button>
          )}
        </div>
      </form>

      {/* Manage FAQs */}
      <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-navy-900">
            {t(locale, 'admin.cmsManageFaqs')} ({filteredFaqs.length}/{faqs.length})
          </h3>
        </div>

        {faqs.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder={t(locale, 'common.searchRecords')}
                className={`${UI.input} ps-9 min-h-[40px]`}
              />
            </div>
            <select
              value={faqStatusFilter}
              onChange={(e) => setFaqStatusFilter(e.target.value as 'ALL' | 'PUBLISHED' | 'HIDDEN')}
              className={`${UI.select} sm:w-44 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allStatuses')}</option>
              <option value="PUBLISHED">{t(locale, 'status.PUBLISHED')}</option>
              <option value="HIDDEN">{t(locale, 'status.HIDDEN')}</option>
            </select>
          </div>
        )}

        {faqs.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>No FAQ entries added yet.</p>
        ) : filteredFaqs.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
        ) : (
          <div className="divide-y divide-slate-100 space-y-2">
            {filteredFaqs.map((faq) => (
              <div key={faq.id} className="pt-3 first:pt-0 flex flex-wrap items-start justify-between gap-3 text-sm">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusLabel status={faq.isPublished ? 'PUBLISHED' : 'HIDDEN'} locale={locale} />
                    <span className="font-mono text-xs text-blue-700">{faq.category}</span>
                  </div>
                  <p className="font-semibold text-navy-900">{pickText(faq.question, locale)}</p>
                  <p className={`${TYPOGRAPHY.scale.meta} line-clamp-2`}>{pickText(faq.answer, locale)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void onUpdateFaq(faq.id, { isPublished: !faq.isPublished })}
                    className={`${UI.btnSecondaryLight} min-h-[36px] px-3 py-1 text-xs`}
                  >
                    {faq.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {faq.isPublished ? t(locale, 'status.HIDDEN') : t(locale, 'status.PUBLISHED')}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditFaq(faq)}
                    className={`${UI.btnSecondaryLight} min-h-[36px] px-3 py-1 text-xs`}
                  >
                    <Pencil className="h-3.5 w-3.5" /> {t(locale, 'common.edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteFaqTarget(faq)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-control)] border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {t(locale, 'common.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deletePostTarget)}
        title={t(locale, 'admin.cmsDeleteArticleTitle')}
        description={t(locale, 'admin.cmsDeleteArticleDesc')}
        confirmLabel={t(locale, 'common.delete')}
        tone="danger"
        busy={busyAction}
        locale={locale}
        onConfirm={() => void confirmDeletePost()}
        onCancel={() => setDeletePostTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteFaqTarget)}
        title={t(locale, 'admin.cmsDeleteFaqTitle')}
        description={t(locale, 'admin.cmsDeleteFaqDesc')}
        confirmLabel={t(locale, 'common.delete')}
        tone="danger"
        busy={busyAction}
        locale={locale}
        onConfirm={() => void confirmDeleteFaq()}
        onCancel={() => setDeleteFaqTarget(null)}
      />
    </div>
  );
}
