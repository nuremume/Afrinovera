import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getRepositories, type AfrinoveraRepositories } from '../repositories/index.ts';
import { authenticate } from '../security.ts';
import { sendRepositoryError, validateBody } from '../shared.ts';

function escapeHtml(input: string): string {
  return String(input).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch)
  );
}

export function createClientRouter(repos: AfrinoveraRepositories = getRepositories()): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/dashboard', (req, res) => {
    const snapshot = repos.client.getDashboard(req.auth!.userId, req.auth!.email, req.auth!.fullName);
    res.json(snapshot);
  });

  router.get('/projects', (req, res) => {
    res.json({ projects: repos.client.listProjects(req.auth!.userId) });
  });

  router.get('/quotations', (req, res) => {
    res.json({ quotations: repos.client.listQuotations(req.auth!.userId, req.auth!.email) });
  });

  router.get('/tickets', (req, res) => {
    res.json({ tickets: repos.client.listTickets(req.auth!.userId) });
  });

  router.patch(
    '/profile',
    validateBody(
      z.object({
        fullName: z.string().trim().min(2).max(120),
        phone: z.string().trim().max(40).optional(),
        country: z.string().trim().max(100).optional(),
        organizationName: z.string().trim().max(150).optional(),
        mfaEnabled: z.boolean().optional(),
      })
    ),
    (req, res) => {
      try {
        const user = repos.client.updateProfile(req.auth!.userId, req.body);
        res.json({ user });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update profile.');
      }
    }
  );

  router.patch('/notifications/read', (req, res) => {
    repos.client.markNotificationsRead(req.auth!.userId);
    res.json({ ok: true });
  });

  router.patch('/requests/:id/cancel', (req, res) => {
    try {
      const request = repos.client.cancelServiceRequest(String(req.params.id), req.auth!);
      res.json({ request });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to cancel service request.');
    }
  });

  router.post(
    '/quotations/:id/respond',
    validateBody(
      z.object({
        decision: z.enum(['APPROVED', 'ACCEPTED', 'REJECTED', 'REVISION_REQUESTED']),
        clarificationNote: z.string().trim().max(2000).optional(),
      })
    ),
    (req, res) => {
      try {
        const quotation = repos.client.respondToQuotation(String(req.params.id), req.auth!, req.body);
        res.json({ quotation });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update quotation response.');
      }
    }
  );

  router.get('/quotations/:id/document', (req, res) => {
    try {
      const quote = repos.client.getAuthorizedQuotation(String(req.params.id), req.auth!);
      const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(quote.referenceNumber)} — AFRINOVERA Quotation</title>
<style>body{font-family:system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 20px;color:#071426}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border-bottom:1px solid #dce4ee;padding:10px;text-align:left}th.num,td.num{text-align:right;font-family:monospace}.meta{color:#475569;font-size:14px}.total{font-size:18px;font-weight:700}</style></head>
<body>
<h1>AFRINOVERA Technologies — Official Quotation</h1>
<p class="meta">Reference: <strong>${escapeHtml(quote.referenceNumber)}</strong> | Status: <strong>${escapeHtml(quote.status)}</strong> | Issued: ${escapeHtml(new Date(quote.createdAt).toUTCString())}</p>
<p class="meta">Client: ${escapeHtml(quote.clientEmail || 'Authorized Client')}${quote.validUntil ? ` | Valid Until: ${escapeHtml(quote.validUntil)}` : ''}</p>
<h2>${escapeHtml(quote.title)}</h2>
<table><thead><tr><th>Deliverable Description</th><th class="num">Qty</th><th class="num">Unit Price</th><th class="num">Total (${escapeHtml(quote.currency)})</th></tr></thead>
<tbody>
${quote.items.map((it) => `<tr><td>${escapeHtml(it.description)}</td><td class="num">${it.quantity}</td><td class="num">${it.unitPrice.toFixed(2)}</td><td class="num">${it.lineTotal.toFixed(2)}</td></tr>`).join('')}
</tbody></table>
<p>Subtotal: ${escapeHtml(quote.currency)} ${quote.subtotal.toFixed(2)}</p>
<p>Tax: ${escapeHtml(quote.currency)} ${quote.taxAmount.toFixed(2)} | Discount: ${escapeHtml(quote.currency)} ${quote.discountAmount.toFixed(2)}</p>
<p class="total">Total: ${escapeHtml(quote.currency)} ${quote.totalAmount.toFixed(2)}</p>
${quote.notes ? `<p><strong>Terms & Schedule:</strong> ${escapeHtml(quote.notes)}</p>` : ''}
${quote.acceptedAt ? `<p><strong>Accepted On:</strong> ${escapeHtml(quote.acceptedAt)} by ${escapeHtml(quote.acceptedByEmail || '')}</p>` : ''}
</body></html>`;

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${quote.referenceNumber}.html"`);
      res.send(html);
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to generate quotation document.');
    }
  });

  router.post(
    '/projects/:id/messages',
    validateBody(z.object({ body: z.string().trim().min(2).max(4000) })),
    (req, res) => {
      try {
        const project = repos.client.postProjectMessage(String(req.params.id), req.auth!, req.body.body);
        res.status(201).json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to send project message.');
      }
    }
  );

  router.get('/documents/:projectId/:fileId/download', (req, res) => {
    try {
      const { project, file } = repos.client.getAuthorizedProjectFile(
        String(req.params.projectId),
        String(req.params.fileId),
        req.auth!
      );
      const content = `AFRINOVERA Technologies — Authorized Project Document\nProject: ${project.title.en} (${project.referenceNumber})\nDocument: ${file.name}\nCategory: ${file.category}\nUploaded By: ${file.uploadedBy}\nDate: ${file.createdAt}\n\nSummary:\n${file.summary}\n`;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}"`);
      res.send(content);
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to download document.');
    }
  });

  const ticketSchema = z.object({
    category: z
      .enum(['GENERAL', 'TECHNICAL_ISSUE', 'BILLING_QUOTATION', 'SECURITY_INCIDENT', 'FEATURE_REQUEST'])
      .default('TECHNICAL_ISSUE'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
    subject: z.string().trim().min(4).max(200),
    message: z.string().trim().min(10).max(4000),
    attachmentNames: z.array(z.string().max(150)).max(5).optional(),
  });

  const createTicketHandler = (req: Request, res: Response) => {
    try {
      const ticket = repos.client.createSupportTicket(req.auth!, req.body);
      res.status(201).json({ ticket });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to create support ticket.');
    }
  };

  router.post('/support-tickets', validateBody(ticketSchema), createTicketHandler);
  router.post('/tickets', validateBody(ticketSchema), createTicketHandler);

  const replyTicketHandler = (req: Request, res: Response) => {
    try {
      const ticket = repos.client.replySupportTicket(String(req.params.id), req.auth!, req.body.body);
      res.json({ ticket });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to send reply.');
    }
  };

  router.post(
    '/support-tickets/:id/messages',
    validateBody(z.object({ body: z.string().trim().min(2).max(4000) })),
    replyTicketHandler
  );
  router.post(
    '/tickets/:id/messages',
    validateBody(z.object({ body: z.string().trim().min(2).max(4000) })),
    replyTicketHandler
  );

  return router;
}
