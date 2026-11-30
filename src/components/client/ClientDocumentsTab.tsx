import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import type { Locale } from '../../types';
import type { ClientDocumentItem } from '../../lib/clientPortalTypes';
import { formatEnumLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface ClientDocumentsTabProps {
  documents: ClientDocumentItem[];
  locale?: Locale;
  onDownloadDocument: (doc: ClientDocumentItem) => void;
}

export function ClientDocumentsTab({
  documents,
  locale = 'en',
  onDownloadDocument,
}: ClientDocumentsTabProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const categories = Array.from(new Set(documents.map((d) => d.category).filter(Boolean)));
  const q = search.trim().toLowerCase();
  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = categoryFilter === 'ALL' || doc.category === categoryFilter;
    const matchesQuery =
      !q ||
      `${doc.referenceNumber} ${doc.name} ${doc.projectTitle} ${doc.summary} ${doc.category}`
        .toLowerCase()
        .includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-navy-900">{t(locale, 'portal.myDocuments')}</h2>
        {documents.length > 0 && (
          <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums`}>
            {t(locale, 'common.showingCount')} {filteredDocs.length} / {documents.length}
          </span>
        )}
      </div>

      {documents.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(locale, 'common.searchRecords')}
              className={`${UI.input} ps-9 min-h-[40px]`}
            />
          </div>
          {categories.length > 1 && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`${UI.select} sm:w-52 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allCategories')}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {formatEnumLabel(cat)}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {documents.length === 0 ? (
        <p className={TYPOGRAPHY.scale.body}>
          Authorized quotations, specifications, and project deliverables will be listed here as they become available.
        </p>
      ) : filteredDocs.length === 0 ? (
        <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className={TYPOGRAPHY.scale.meta}>
                  <span dir="ltr" className="font-mono text-blue-700">{doc.referenceNumber}</span> ·{' '}
                  {formatEnumLabel(doc.category)} · {doc.projectTitle}
                </p>
                <p className="font-semibold text-navy-900 truncate">{doc.name}</p>
                <p className="text-xs text-[var(--color-ink-secondary)]">{doc.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onDownloadDocument(doc)}
                className={`${UI.btnSecondaryLight} min-h-[40px] px-3 py-1.5 text-xs shrink-0`}
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
