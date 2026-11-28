import { Download } from 'lucide-react';
import type { ClientDocumentItem } from '../../lib/clientPortalTypes';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface ClientDocumentsTabProps {
  documents: ClientDocumentItem[];
  onDownloadDocument: (doc: ClientDocumentItem) => void;
}

export function ClientDocumentsTab({ documents, onDownloadDocument }: ClientDocumentsTabProps) {
  return (
    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
      <h2 className="font-display text-base font-bold text-navy-900">
        Proposals, Quotations & Technical Deliverables
      </h2>
      {documents.length === 0 ? (
        <p className={TYPOGRAPHY.scale.body}>
          Authorized quotations, specifications, and project deliverables will be listed here as they become available.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {documents.map((doc) => (
            <div key={doc.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className={TYPOGRAPHY.scale.meta}>
                  {doc.referenceNumber} · {formatEnumLabel(doc.category)} · {doc.projectTitle}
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
