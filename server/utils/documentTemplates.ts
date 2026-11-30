import type {
  CompanySettingsRecord,
  ProjectFileRecord,
  ProjectRecord,
  QuotationRecord,
} from '../store.ts';

export function escapeHtml(input: string): string {
  return String(input).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch)
  );
}

function buildBrandHeaderHtml(settings: CompanySettingsRecord, documentLabel: string, refNumber: string): string {
  const contactParts = [
    settings.primaryEmail,
    settings.quotesEmail,
    settings.officeAddress,
    settings.phone?.trim() || '',
  ].filter(Boolean);

  return `
  <header class="doc-header">
    <div class="brand-lockup">
      <svg width="42" height="42" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4" y="6" width="52" height="52" rx="12" fill="#0B1F3A"/>
        <path d="M30 15L45 47H37.8L34.6 39.8H25.4L22.2 47H15L30 15ZM30 25.4L27.4 33.8H32.6L30 25.4Z" fill="#FFFFFF"/>
        <path d="M11 40.5C18.5 29.5 34.5 21 51 17.5" stroke="#06B6D4" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="50.5" cy="17.5" r="3" fill="#06B6D4"/>
      </svg>
      <div>
        <div class="brand-name">${escapeHtml(settings.companyName)}</div>
        <div class="brand-tagline">${escapeHtml(settings.tagline)}</div>
      </div>
    </div>
    <div class="doc-badge-block">
      <div class="doc-type">${escapeHtml(documentLabel)}</div>
      <div class="doc-ref">${escapeHtml(refNumber)}</div>
    </div>
  </header>
  <div class="contact-strip">${contactParts.map((part) => `<span>${escapeHtml(part)}</span>`).join('')}</div>`;
}

const SHARED_PRINT_CSS = `
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Public Sans', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    color: #071426;
    background: #F3F6FA;
    margin: 0;
    padding: 32px 16px;
    line-height: 1.55;
  }
  .toolbar {
    max-width: 820px;
    margin: 0 auto 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .toolbar-note { font-size: 12px; color: #475569; }
  .print-btn {
    border: none;
    border-radius: 8px;
    background: #1D4ED8;
    color: #FFFFFF;
    padding: 10px 18px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .print-btn:hover { background: #2563EB; }
  .sheet {
    max-width: 820px;
    margin: 0 auto;
    background: #FFFFFF;
    border: 1px solid #DCE4EE;
    border-radius: 12px;
    padding: 36px 40px;
    box-shadow: 0 4px 20px rgba(7, 20, 38, 0.05);
  }
  .doc-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    padding-bottom: 18px;
    border-bottom: 2px solid #0B1F3A;
  }
  .brand-lockup { display: flex; align-items: center; gap: 12px; }
  .brand-name { font-size: 18px; font-weight: 800; color: #0B1F3A; letter-spacing: 0.02em; }
  .brand-tagline { font-size: 12px; font-weight: 600; color: #1D4ED8; }
  .doc-badge-block { text-align: right; }
  .doc-type { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; }
  .doc-ref { margin-top: 4px; font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 14px; font-weight: 700; color: #0B1F3A; }
  .contact-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    margin-top: 12px;
    padding-bottom: 18px;
    border-bottom: 1px solid #DCE4EE;
    font-size: 12px;
    color: #475569;
  }
  .title-block { margin-top: 24px; }
  .title-block h1 { margin: 0; font-size: 22px; color: #0B1F3A; }
  .meta-grid {
    margin-top: 18px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 12px;
    background: #F8FAFC;
    border: 1px solid #DCE4EE;
    border-radius: 8px;
    padding: 14px 16px;
  }
  .meta-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748B; }
  .meta-value { margin-top: 2px; font-size: 13px; font-weight: 600; color: #071426; word-break: break-word; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  th, td { padding: 12px 10px; border-bottom: 1px solid #E2E8F0; font-size: 13px; text-align: left; vertical-align: top; }
  th { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; background: #F8FAFC; }
  th.num, td.num { text-align: right; font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .totals-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }
  .totals-box { width: 100%; max-width: 300px; border: 1px solid #DCE4EE; border-radius: 8px; padding: 14px 16px; background: #F8FAFC; }
  .totals-row { display: flex; justify-content: space-between; font-size: 13px; color: #475569; padding: 4px 0; }
  .totals-row.grand { margin-top: 8px; padding-top: 10px; border-top: 1px solid #C4D0DF; font-size: 16px; font-weight: 800; color: #0B1F3A; }
  .notes-box { margin-top: 24px; padding: 14px 16px; border-left: 3px solid #1D4ED8; background: #EFF6FF; border-radius: 0 8px 8px 0; font-size: 13px; }
  .accepted-box { margin-top: 16px; padding: 12px 16px; border: 1px solid #A7F3D0; background: #ECFDF5; border-radius: 8px; font-size: 13px; color: #065F46; }
  .doc-footer {
    margin-top: 32px;
    padding-top: 16px;
    border-top: 1px solid #DCE4EE;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: #64748B;
  }
  @media print {
    body { background: #FFFFFF; padding: 0; }
    .no-print { display: none !important; }
    .sheet { border: none; box-shadow: none; padding: 0; max-width: 100%; }
  }
`;

export function buildQuotationDocumentHtml(
  quote: QuotationRecord,
  settings: CompanySettingsRecord
): string {
  const issuedFormatted = new Date(quote.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const statusLabel = quote.status.replace(/_/g, ' ');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(quote.referenceNumber)} — ${escapeHtml(settings.companyName)} Quotation</title>
  <style>${SHARED_PRINT_CSS}</style>
</head>
<body>
  <div class="toolbar no-print">
    <span class="toolbar-note">Official quotation document generated for ${escapeHtml(quote.clientEmail || 'Authorized Client')}</span>
    <button type="button" class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <main class="sheet">
    ${buildBrandHeaderHtml(settings, 'Official Quotation', quote.referenceNumber)}

    <section class="title-block">
      <h1>${escapeHtml(quote.title)}</h1>
      <div class="meta-grid">
        <div>
          <div class="meta-label">Prepared For</div>
          <div class="meta-value">${escapeHtml(quote.clientEmail || 'Authorized Client')}</div>
        </div>
        <div>
          <div class="meta-label">Quotation Status</div>
          <div class="meta-value">${escapeHtml(statusLabel)}</div>
        </div>
        <div>
          <div class="meta-label">Issued Date</div>
          <div class="meta-value">${escapeHtml(issuedFormatted)}</div>
        </div>
        <div>
          <div class="meta-label">${quote.validUntil ? 'Valid Until' : 'Currency'}</div>
          <div class="meta-value">${escapeHtml(quote.validUntil || quote.currency)}</div>
        </div>
      </div>
    </section>

    <table>
      <thead>
        <tr>
          <th>Deliverable / Scope Item</th>
          <th class="num">Qty</th>
          <th class="num">Unit Price (${escapeHtml(quote.currency)})</th>
          <th class="num">Line Total (${escapeHtml(quote.currency)})</th>
        </tr>
      </thead>
      <tbody>
        ${quote.items
          .map(
            (it) => `<tr>
          <td>${escapeHtml(it.description)}</td>
          <td class="num">${it.quantity}</td>
          <td class="num">${it.unitPrice.toFixed(2)}</td>
          <td class="num">${it.lineTotal.toFixed(2)}</td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>

    <div class="totals-wrap">
      <div class="totals-box">
        <div class="totals-row"><span>Subtotal</span><span>${escapeHtml(quote.currency)} ${quote.subtotal.toFixed(2)}</span></div>
        <div class="totals-row"><span>Tax</span><span>${escapeHtml(quote.currency)} ${quote.taxAmount.toFixed(2)}</span></div>
        <div class="totals-row"><span>Discount</span><span>-${escapeHtml(quote.currency)} ${quote.discountAmount.toFixed(2)}</span></div>
        <div class="totals-row grand"><span>Total</span><span>${escapeHtml(quote.currency)} ${quote.totalAmount.toFixed(2)}</span></div>
      </div>
    </div>

    ${
      quote.notes
        ? `<div class="notes-box"><strong>Terms, Payment Milestones & Delivery Notes:</strong><br/>${escapeHtml(quote.notes)}</div>`
        : ''
    }

    ${
      quote.acceptedAt
        ? `<div class="accepted-box"><strong>Client Acceptance Confirmed:</strong> Approved by ${escapeHtml(
            quote.acceptedByEmail || quote.clientEmail || 'Authorized Client'
          )} on ${escapeHtml(new Date(quote.acceptedAt).toUTCString())}.</div>`
        : ''
    }

    <footer class="doc-footer">
      <span>${escapeHtml(settings.companyName)} · ${escapeHtml(settings.brandStatement)}</span>
      <span>Quotes Desk: ${escapeHtml(settings.quotesEmail)}</span>
    </footer>
  </main>
</body>
</html>`;
}

export function buildProjectDeliverableHtml(
  project: ProjectRecord,
  file: ProjectFileRecord,
  settings: CompanySettingsRecord
): string {
  const uploadedFormatted = new Date(file.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(file.name)} — ${escapeHtml(settings.companyName)}</title>
  <style>${SHARED_PRINT_CSS}</style>
</head>
<body>
  <div class="toolbar no-print">
    <span class="toolbar-note">Authorized Client Portal deliverable summary for ${escapeHtml(project.referenceNumber)}</span>
    <button type="button" class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <main class="sheet">
    ${buildBrandHeaderHtml(settings, 'Project Deliverable Record', project.referenceNumber)}

    <section class="title-block">
      <h1>${escapeHtml(file.name)}</h1>
      <div class="meta-grid">
        <div>
          <div class="meta-label">Engagement</div>
          <div class="meta-value">${escapeHtml(project.title.en)}</div>
        </div>
        <div>
          <div class="meta-label">Document Category</div>
          <div class="meta-value">${escapeHtml(file.category.replace(/_/g, ' '))}</div>
        </div>
        <div>
          <div class="meta-label">Prepared By</div>
          <div class="meta-value">${escapeHtml(file.uploadedBy)}</div>
        </div>
        <div>
          <div class="meta-label">Recorded Date</div>
          <div class="meta-value">${escapeHtml(uploadedFormatted)}</div>
        </div>
      </div>
    </section>

    <section class="notes-box">
      <strong>Deliverable & Specification Summary</strong>
      <p style="margin: 8px 0 0; white-space: pre-line;">${escapeHtml(file.summary)}</p>
    </section>

    ${
      project.milestones && project.milestones.length > 0
        ? `<table>
      <thead>
        <tr>
          <th>Project Milestone</th>
          <th>Status</th>
          <th class="num">Target Date</th>
        </tr>
      </thead>
      <tbody>
        ${project.milestones
          .map(
            (ms) => `<tr>
          <td>${escapeHtml(ms.title)}</td>
          <td>${escapeHtml(ms.status.replace(/_/g, ' '))}</td>
          <td class="num">${escapeHtml(ms.dueDate || 'Scheduled')}</td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>`
        : ''
    }

    <footer class="doc-footer">
      <span>${escapeHtml(settings.companyName)} · ${escapeHtml(settings.tagline)}</span>
      <span>Support Desk: ${escapeHtml(settings.supportEmail)}</span>
    </footer>
  </main>
</body>
</html>`;
}
