import { type FormEvent, useState } from 'react';
import type { BlogPostItem, FaqItem } from '../../types';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

export interface PublishBlogPostPayload {
  slug: string;
  categorySlug: string;
  titleEn: string;
  excerptEn: string;
  contentEn: string;
  status: 'PUBLISHED' | 'DRAFT' | 'SCHEDULED';
  seoTitle?: string;
  seoDescription?: string;
}

export interface AddFaqPayload {
  category: string;
  questionEn: string;
  answerEn: string;
}

interface AdminCmsSectionProps {
  blogPosts: BlogPostItem[];
  faqs: FaqItem[];
  onPublishBlogPost: (payload: PublishBlogPostPayload) => Promise<boolean>;
  onSetPostStatus: (id: string, status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') => void;
  onAddFaq: (payload: AddFaqPayload) => Promise<boolean>;
}

export function AdminCmsSection({
  blogPosts,
  faqs: _faqs,
  onPublishBlogPost,
  onSetPostStatus,
  onAddFaq,
}: AdminCmsSectionProps) {
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSlug, setBlogSlug] = useState('');
  const [blogCategory, setBlogCategory] = useState('software-engineering');
  const [blogStatus, setBlogStatus] = useState<'PUBLISHED' | 'DRAFT' | 'SCHEDULED'>('PUBLISHED');
  const [blogSeoTitle, setBlogSeoTitle] = useState('');
  const [blogSeoDesc, setBlogSeoDesc] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(false);

  const [faqCategory, setFaqCategory] = useState('General');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  async function handlePublishBlog(e: FormEvent) {
    e.preventDefault();
    const ok = await onPublishBlogPost({
      slug: blogSlug,
      categorySlug: blogCategory,
      titleEn: blogTitle,
      excerptEn: blogExcerpt,
      contentEn: blogContent,
      status: blogStatus,
      seoTitle: blogSeoTitle || undefined,
      seoDescription: blogSeoDesc || undefined,
    });
    if (ok) {
      setBlogTitle('');
      setBlogSlug('');
      setSlugEditedManually(false);
      setBlogExcerpt('');
      setBlogContent('');
      setBlogSeoTitle('');
      setBlogSeoDesc('');
    }
  }

  async function handleAddFaq(e: FormEvent) {
    e.preventDefault();
    const ok = await onAddFaq({
      category: faqCategory,
      questionEn: faqQ,
      answerEn: faqA,
    });
    if (ok) {
      setFaqQ('');
      setFaqA('');
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <form onSubmit={handlePublishBlog} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <h2 className="font-display text-lg font-bold text-navy-900">Create Knowledge Center Article</h2>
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
            placeholder="Article Title (English)"
            className={UI.input}
          />
          <input
            required
            pattern="^[a-z0-9-]+$"
            value={blogSlug}
            onChange={(e) => {
              setSlugEditedManually(true);
              setBlogSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
            }}
            placeholder="url-slug-lowercase"
            className={`${UI.input} font-mono`}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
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
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
          </select>
        </div>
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
          placeholder="Short article summary..."
          className={UI.textarea}
        />
        <textarea
          required
          minLength={20}
          rows={5}
          value={blogContent}
          onChange={(e) => setBlogContent(e.target.value)}
          placeholder="Full article content..."
          className={UI.textarea}
        />
        <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto`}>
          Save Article
        </button>
      </form>

      <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
        <h3 className="font-display text-base font-bold text-navy-900">Manage Articles ({blogPosts.length})</h3>
        {blogPosts.map((post) => (
          <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-2.5 text-sm">
            <div>
              <p className="font-semibold text-navy-900">{post.title.en}</p>
              <p className={TYPOGRAPHY.scale.meta}>
                {post.categorySlug} · /{post.slug}
              </p>
            </div>
            <select
              value={post.status || (post.isPublished ? 'PUBLISHED' : 'DRAFT')}
              onChange={(e) => onSetPostStatus(post.id, e.target.value as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED')}
              className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="SCHEDULED">Scheduled</option>
            </select>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddFaq} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <h3 className="font-display text-base font-bold text-navy-900">Add Knowledge Center FAQ</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={faqCategory}
            onChange={(e) => setFaqCategory(e.target.value)}
            placeholder="Category"
            className={UI.input}
          />
          <input
            required
            minLength={5}
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            placeholder="Question *"
            className={`${UI.input} sm:col-span-2`}
          />
        </div>
        <textarea
          required
          minLength={10}
          rows={3}
          value={faqA}
          onChange={(e) => setFaqA(e.target.value)}
          placeholder="Answer *"
          className={UI.textarea}
        />
        <button type="submit" className={UI.btnPrimaryCompact}>
          Add FAQ
        </button>
      </form>
    </div>
  );
}
