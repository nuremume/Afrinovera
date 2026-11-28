import { type FormEvent, useEffect, useState } from 'react';
import { Download, Plus, Send, Trash2 } from 'lucide-react';
import type { QuotationItem, QuotationStatus } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

export interface CreateQuotationPayload {
  serviceRequestId?: string;
  clientEmail?: string;
  title: string;
  currency: 'USD' | 'ETB' | 'EUR';
  taxAmount: number;
  discountAmount: number;
  validUntil?: string;
  notes?: string;
  internalNotes?: string;
  sendImmediately: boolean;
  items: Array<{ description: string; quantity: number; unitPrice: number }>;
}

export interface QuotationPrefill {
  serviceRequestId: string;
  clientEmail: string;
  title: string;
  nonce: number;
}

interface AdminQuotationsSectionProps {
  quotations: QuotationItem[];
  prefill: QuotationPrefill | null;
  onValidationError: (message: string) => void;
  onCreateQuotation: (payload: CreateQuotationPayload) => Promise<boolean>;
  onUpdateQuotationStatus: (id: string, status: QuotationStatus) => void;
  onDownloadQuotationDoc: (id: string, referenceNumber: string) => void;
}

const QUOTATION_STATUS_OPTIONS: QuotationStatus[] = [
  'DRAFT',
  'INFORMATION_REQUIRED',
  'QUOTATION_PREPARED',
  'SENT',
  'ACCEPTED',
  'REJECTED',
  'EXPIRED',
  'CLOSED',
];

export function AdminQuotationsSection({
  quotations,
  prefill,
  onValidationError,
  onCreateQuotation,
  onUpdateQuotationStatus,
  onDownloadQuotationDoc,
}: AdminQuotationsSectionProps) {
  const [qtRequestId, setQtRequestId] = useState('');
  const [qtClientEmail, setQtClientEmail] = useState('');
  const [qtTitle, setQtTitle] = useState('');
  const [qtCurrency, setQtCurrency] = useState<'USD' | 'ETB' | 'EUR'>('USD');
  const [qtTax, setQtTax] = useState(0);
  const [qtDiscount, setQtDiscount] = useState(0);
  const [qtValidUntil, setQtValidUntil] = useState('');
  const [qtNotes, setQtNotes] = useState('');
  const [qtInternalNotes, setQtInternalNotes] = useState('');
  const [qtItems, setQtItems] = useState([
    { description: 'Architecture & Core Development', quantity: 1, unitPrice: 1200 },
  ]);

  useEffect(() => {
    if (prefill) {
      setQtRequestId(prefill.serviceRequestId);
      setQtClientEmail(prefill.clientEmail);
      setQtTitle(prefill.title);
    }
  }, [prefill]);

  const subtotal = qtItems.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
  const total = Math.max(0, subtotal + qtTax - qtDiscount);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!qtClientEmail.trim() && !qtRequestId.trim()) {
      onValidationError('Please enter a Client Email or a Linked Request ID so the client can access this quotation.');
      return;
    }

    const ok = await onCreateQuotation({
      serviceRequestId: qtRequestId.trim() || undefined,
      clientEmail: qtClientEmail.trim() || undefined,
      title: qtTitle,
      currency: qtCurrency,
      taxAmount: Number(qtTax),
      discountAmount: Number(qtDiscount),
      validUntil: qtValidUntil || undefined,
      notes: qtNotes || undefined,
      internalNotes: qtInternalNotes || undefined,
      sendImmediately: true,
      items: qtItems,
    });

    if (ok) {
      setQtRequestId('');
      setQtClientEmail('');
      setQtTitle('');
      setQtValidUntil('');
      setQtNotes('');
      setQtInternalNotes('');
      setQtTax(0);
      setQtDiscount(0);
      setQtItems([{ description: 'Architecture & Core Development', quantity: 1, unitPrice: 1200 }]);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <form onSubmit={handleSubmit} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-5`}>
        <h2 className="font-display text-lg font-bold text-navy-900">Prepare & Send Quotation</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className={UI.labelCompact}>Quotation Title *</label>
            <input
              required
              value={qtTitle}
              onChange={(e) => setQtTitle(e.target.value)}
              placeholder="e.g., Enterprise Web & Inventory Platform"
              className={UI.input}
            />
          </div>
          <div>
            <label className={UI.labelCompact}>Currency</label>
            <select
              value={qtCurrency}
              onChange={(e) => setQtCurrency(e.target.value as 'USD' | 'ETB' | 'EUR')}
              className={UI.select}
            >
              <option value="USD">USD ($)</option>
              <option value="ETB">ETB (Birr)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={UI.labelCompact}>Client Email</label>
            <input
              type="email"
              value={qtClientEmail}
              onChange={(e) => setQtClientEmail(e.target.value)}
              placeholder="client@organization.com"
              className={UI.input}
            />
          </div>
          <div>
            <label className={UI.labelCompact}>Linked Request ID (Optional)</label>
            <input
              value={qtRequestId}
              onChange={(e) => setQtRequestId(e.target.value)}
              className={`${UI.input} font-mono`}
            />
          </div>
          <div>
            <label className={UI.labelCompact}>Valid Until (Optional)</label>
            <input
              type="date"
              value={qtValidUntil}
              onChange={(e) => setQtValidUntil(e.target.value)}
              className={UI.input}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--color-ink-secondary)]">Deliverable Line Items</span>
            <button
              type="button"
              onClick={() => setQtItems([...qtItems, { description: '', quantity: 1, unitPrice: 0 }])}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>

          {qtItems.map((it, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-2 items-center rounded-[var(--radius-control)] border border-[var(--color-border)] sm:border-0 bg-[var(--color-surface-muted)] sm:bg-transparent p-3 sm:p-0"
            >
              <div className="sm:col-span-6">
                <input
                  required
                  placeholder="Deliverable description"
                  value={it.description}
                  onChange={(e) =>
                    setQtItems((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))
                  }
                  className={`${UI.input} min-h-[42px]`}
                />
              </div>
              <div className="grid grid-cols-12 sm:contents gap-2 items-center">
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) =>
                      setQtItems((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, quantity: Number(e.target.value) || 1 } : r))
                      )
                    }
                    className={`${UI.input} min-h-[42px] px-2.5 font-mono tabular-nums`}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={it.unitPrice}
                    onChange={(e) =>
                      setQtItems((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) || 0 } : r))
                      )
                    }
                    className={`${UI.input} min-h-[42px] px-2.5 font-mono tabular-nums`}
                  />
                </div>
                <div className="col-span-3 sm:col-span-1 text-right font-mono text-xs font-semibold tabular-nums">
                  {(it.quantity * it.unitPrice).toFixed(0)}
                </div>
                <button
                  type="button"
                  disabled={qtItems.length === 1}
                  onClick={() => setQtItems((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove line item"
                  className="col-span-1 flex h-10 items-center justify-center text-slate-400 hover:text-red-600 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-4">
          <div className="space-y-2">
            <textarea
              rows={2}
              value={qtNotes}
              onChange={(e) => setQtNotes(e.target.value)}
              placeholder="Client-visible payment schedule & terms..."
              className={UI.textarea}
            />
            <textarea
              rows={2}
              value={qtInternalNotes}
              onChange={(e) => setQtInternalNotes(e.target.value)}
              placeholder="Internal staff pricing notes (never visible to client)..."
              className={UI.textarea}
            />
          </div>
          <div className="rounded-[var(--radius-control)] bg-[var(--color-surface-muted)] p-3.5 text-sm space-y-2 h-fit">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-secondary)]">Subtotal</span>
              <span className="font-mono tabular-nums">
                {qtCurrency} {subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[var(--color-ink-secondary)] text-xs sm:text-sm">Tax / Discount</span>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  aria-label="Tax amount"
                  value={qtTax}
                  onChange={(e) => setQtTax(Number(e.target.value) || 0)}
                  className="w-20 min-h-[36px] rounded border border-[var(--color-border-strong)] bg-white px-2 py-0.5 text-right font-mono text-base sm:text-xs"
                />
                <input
                  type="number"
                  min={0}
                  aria-label="Discount amount"
                  value={qtDiscount}
                  onChange={(e) => setQtDiscount(Number(e.target.value) || 0)}
                  className="w-20 min-h-[36px] rounded border border-[var(--color-border-strong)] bg-white px-2 py-0.5 text-right font-mono text-base sm:text-xs"
                />
              </div>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-1.5 font-bold text-navy-900">
              <span>Total</span>
              <span className="font-mono tabular-nums">
                {qtCurrency} {total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto`}>
          <Send className="h-4 w-4" /> Send Quotation to Client
        </button>
      </form>

      <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
        <h3 className="font-display text-base font-bold text-navy-900 mb-3">
          Issued Quotations ({quotations.length})
        </h3>
        {quotations.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>
            No quotations have been issued yet. Use the builder above to prepare and send your first itemized quotation.
          </p>
        ) : (
          <div className="space-y-3 text-sm">
            {quotations.map((q) => (
              <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-2.5">
                <div>
                  <span className="font-mono text-xs text-blue-700">{q.referenceNumber}</span>
                  <span className="ml-2 font-semibold text-navy-900">{q.title}</span>
                  {q.clientEmail && <p className={TYPOGRAPHY.scale.meta}>{q.clientEmail}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {q.currency} {q.totalAmount.toFixed(2)}
                  </span>
                  <select
                    value={q.status}
                    onChange={(e) => onUpdateQuotationStatus(q.id, e.target.value as QuotationStatus)}
                    className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                  >
                    {QUOTATION_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {formatEnumLabel(st)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onDownloadQuotationDoc(q.id, q.referenceNumber)}
                    className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Download className="h-3.5 w-3.5" /> HTML
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
