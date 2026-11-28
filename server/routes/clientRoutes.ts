import { Router } from 'express';
import { z } from 'zod';
import { authenticate, generateEntityId, generateReferenceNumber } from '../security.ts';
import {
  appendAuditLog,
  getDb,
  pushNotification,
  recordEmailDispatch,
  saveDb,
} from '../store.ts';
import { validateBody } from '../shared.ts';

function sanitizeRequestForClient(r: any) {
  const { internalNotes: _hidden, ...safe } = r;
  return safe;
}

function sanitizeQuotationForClient(q: any) {
  const { internalNotes: _hidden, ...safe } = q;
  return safe;
}

export function createClientRouter() {
  const router = Router();
  router.use(authenticate);

  router.get('/dashboard', (req, res) => {
    const db = getDb();
    const uid = req.auth!.userId;
    const email = req.auth!.email.toLowerCase();
    const userRecord = db.users.find((u) => u.id === uid);

    const requests = db.serviceRequests
      .filter((r) => r.clientUserId === uid || r.email.toLowerCase() === email)
      .map(sanitizeRequestForClient);

    const quotations = db.quotations
      .filter(
        (q) =>
          (q.clientUserId === uid || q.clientEmail?.toLowerCase() === email) &&
          q.status !== 'DRAFT' &&
          q.status !== 'QUOTATION_PREPARED'
      )
      .map(sanitizeQuotationForClient);

    const projects = db.projects
      .filter((p) => p.clientUserId === uid)
      .map((p) => ({
        ...p,
        messages: (p.messages || []).filter((m) => !m.isInternalNote),
      }));

    const tickets = db.supportTickets
      .filter((t) => t.clientUserId === uid)
      .map((t) => ({
        ...t,
        messages: t.messages.filter((m) => !m.isInternalNote),
      }));

    const consultations = db.consultations.filter(
      (c) => c.email.toLowerCase() === email
    );

    const notifications = db.notifications.filter(
      (n) => n.recipientUserId === uid
    );

    const documents = [
      ...projects.flatMap((p) =>
        (p.files || []).map((f) => ({
          id: f.id,
          projectId: p.id,
          projectTitle: p.title.en,
          referenceNumber: p.referenceNumber,
          name: f.name,
          category: f.category,
          sizeLabel: f.sizeLabel,
          summary: f.summary,
          createdAt: f.createdAt,
        }))
      ),
      ...quotations.map((q) => ({
        id: `doc-qt-${q.id}`,
        quotationId: q.id,
        projectTitle: q.title,
        referenceNumber: q.referenceNumber,
        name: `${q.referenceNumber}-Quotation.html`,
        category: 'QUOTATION' as const,
        sizeLabel: 'Generated Summary',
        summary: `${q.currency} ${q.totalAmount.toFixed(2)} (${q.status})`,
        createdAt: q.createdAt,
      })),
    ];

    const recentActivity = db.activityLogs
      .filter(
        (log) =>
          log.actorName === req.auth!.fullName ||
          projects.some((p) => p.id === log.entityId) ||
          requests.some((r) => r.id === log.entityId) ||
          quotations.some((q) => q.id === log.entityId)
      )
      .slice(0, 15);

    res.json({
      emailVerified: userRecord ? userRecord.emailVerified : true,
      mfaEnabled: userRecord ? userRecord.mfaEnabled : false,
      requests,
      quotations,
      projects,
      tickets,
      consultations,
      documents,
      notifications,
      recentActivity,
    });
  });

  router.get('/projects', (req, res) => {
    const db = getDb();
    const uid = req.auth!.userId;
    const projects = db.projects
      .filter((p) => p.clientUserId === uid)
      .map((p) => ({
        ...p,
        messages: (p.messages || []).filter((m) => !m.isInternalNote),
      }));
    res.json({ projects });
  });

  router.get('/quotations', (req, res) => {
    const db = getDb();
    const uid = req.auth!.userId;
    const email = req.auth!.email.toLowerCase();
    const quotations = db.quotations
      .filter(
        (q) =>
          (q.clientUserId === uid || q.clientEmail?.toLowerCase() === email) &&
          q.status !== 'DRAFT' &&
          q.status !== 'QUOTATION_PREPARED'
      )
      .map(sanitizeQuotationForClient);
    res.json({ quotations });
  });

  router.get('/tickets', (req, res) => {
    const db = getDb();
    const uid = req.auth!.userId;
    const tickets = db.supportTickets
      .filter((t) => t.clientUserId === uid)
      .map((t) => ({
        ...t,
        messages: t.messages.filter((m) => !m.isInternalNote),
      }));
    res.json({ tickets });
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
      const db = getDb();
      const user = db.users.find((u) => u.id === req.auth!.userId);
      if (!user) return res.status(404).json({ error: 'User profile not found' });
      user.fullName = req.body.fullName;
      user.phone = req.body.phone;
      if (req.body.country !== undefined) user.country = req.body.country;
      user.organizationName = req.body.organizationName;
      if (req.body.mfaEnabled !== undefined) user.mfaEnabled = req.body.mfaEnabled;

      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'CLIENT_PROFILE_UPDATED',
        entityType: 'User',
        entityId: user.id,
        summary: `Profile updated for ${user.email}`,
      });
      saveDb(db);
      res.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          country: user.country,
          organizationName: user.organizationName,
          roles: user.roles,
          emailVerified: user.emailVerified,
          mfaEnabled: user.mfaEnabled,
        },
      });
    }
  );

  router.patch('/notifications/read', (req, res) => {
    const db = getDb();
    for (const n of db.notifications) {
      if (n.recipientUserId === req.auth!.userId) n.isRead = true;
    }
    saveDb(db);
    res.json({ ok: true });
  });

  router.patch('/requests/:id/cancel', (req, res) => {
    const db = getDb();
    const sr = db.serviceRequests.find((r) => r.id === req.params.id);
    if (!sr) return res.status(404).json({ error: 'Service request not found' });
    if (sr.clientUserId !== req.auth!.userId && sr.email.toLowerCase() !== req.auth!.email.toLowerCase()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (!['SUBMITTED', 'UNDER_REVIEW', 'QUOTATION_SENT'].includes(sr.status)) {
      return res.status(400).json({ error: 'Only pre-production requests can be cancelled' });
    }
    sr.status = 'CANCELLED';
    appendAuditLog(db, {
      actorName: req.auth!.fullName,
      action: 'REQUEST_CANCELLED_BY_CLIENT',
      entityType: 'ServiceRequest',
      entityId: sr.id,
      summary: `${sr.referenceNumber} cancelled by client`,
    });
    saveDb(db);
    res.json({ request: sanitizeRequestForClient(sr) });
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
      const db = getDb();
      const quote = db.quotations.find((q) => q.id === req.params.id);
      if (!quote) return res.status(404).json({ error: 'Quotation not found' });
      if (
        quote.clientUserId !== req.auth!.userId &&
        quote.clientEmail?.toLowerCase() !== req.auth!.email.toLowerCase()
      ) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const isAccepted = req.body.decision === 'APPROVED' || req.body.decision === 'ACCEPTED';
      quote.status = isAccepted ? 'ACCEPTED' : req.body.decision;
      if (req.body.clarificationNote) {
        quote.clarificationNote = req.body.clarificationNote;
      }

      if (isAccepted) {
        quote.acceptedAt = new Date().toISOString();
        quote.acceptedByEmail = req.auth!.email;
        const linkedReq = db.serviceRequests.find((r) => r.id === quote.serviceRequestId);
        if (linkedReq) linkedReq.status = 'APPROVED';

        const existingProj = db.projects.find(
          (p) => p.clientUserId === req.auth!.userId && p.title.en === quote.title
        );
        if (!existingProj) {
          const prjRef = generateReferenceNumber('PRJ');
          const now = new Date().toISOString();
          db.projects.unshift({
            id: generateEntityId('prj'),
            referenceNumber: prjRef,
            clientUserId: req.auth!.userId,
            clientName: req.auth!.fullName,
            slug: `${quote.referenceNumber.toLowerCase()}-${Date.now()}`,
            title: { en: quote.title },
            summary: { en: linkedReq?.description || quote.notes || 'Approved client engagement.' },
            category: linkedReq?.serviceSlug || 'software-solutions',
            projectType: 'CLIENT_PROJECT',
            technologies: ['Custom Delivery'],
            status: 'APPROVED',
            progressPercent: 15,
            isPublicPortfolio: false,
            clientDisplayConsent: false,
            isFeatured: false,
            milestones: [
              { id: generateEntityId('ms'), title: 'Architecture & Planning', status: 'IN_PROGRESS' },
              { id: generateEntityId('ms'), title: 'Core Implementation', status: 'PENDING' },
              { id: generateEntityId('ms'), title: 'Testing & Handover', status: 'PENDING' },
            ],
            messages: [],
            files: [
              {
                id: generateEntityId('file'),
                name: `${quote.referenceNumber}-Approved-Proposal.txt`,
                category: 'PROPOSAL',
                sizeLabel: '4 KB',
                summary: `Approved quotation ${quote.referenceNumber} (${quote.currency} ${quote.totalAmount.toFixed(2)}) signed off by ${req.auth!.email} on ${now}.`,
                uploadedBy: 'AFRINOVERA System',
                createdAt: now,
              },
            ],
            updates: [
              {
                id: generateEntityId('upd'),
                authorName: 'AFRINOVERA PM',
                title: 'Quotation Accepted',
                message: `Project ${prjRef} initialized following acceptance of ${quote.referenceNumber} by ${req.auth!.email}.`,
                createdAt: now,
              },
            ],
            createdAt: now,
            updatedAt: now,
          });
        }
      }

      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: `Quotation ${quote.status}`,
        message: `${quote.referenceNumber} marked ${quote.status} by ${req.auth!.fullName}`,
        category: 'QUOTATION',
        link: '/admin',
      });
      recordEmailDispatch(db, db.settings.quotesEmail, `Quotation ${quote.referenceNumber} ${quote.status}`, 'quotation-client-response');
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: `QUOTATION_${quote.status}`,
        entityType: 'Quotation',
        entityId: quote.id,
        summary: `${quote.referenceNumber} marked ${quote.status} by ${req.auth!.email}`,
      });
      saveDb(db);
      res.json({ quotation: sanitizeQuotationForClient(quote) });
    }
  );

  router.get('/quotations/:id/document', (req, res) => {
    const db = getDb();
    const quote = db.quotations.find((q) => q.id === req.params.id);
    if (!quote) return res.status(404).json({ error: 'Quotation not found' });
    const isStaff = req.auth!.roles.some((r) => r !== 'CLIENT');
    if (
      !isStaff &&
      quote.clientUserId !== req.auth!.userId &&
      quote.clientEmail?.toLowerCase() !== req.auth!.email.toLowerCase()
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const esc = (s: string) =>
      String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));

    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(quote.referenceNumber)} — AFRINOVERA Quotation</title>
<style>body{font-family:system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 20px;color:#071426}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border-bottom:1px solid #dce4ee;padding:10px;text-align:left}th.num,td.num{text-align:right;font-family:monospace}.meta{color:#475569;font-size:14px}.total{font-size:18px;font-weight:700}</style></head>
<body>
<h1>AFRINOVERA Technologies — Official Quotation</h1>
<p class="meta">Reference: <strong>${esc(quote.referenceNumber)}</strong> | Status: <strong>${esc(quote.status)}</strong> | Issued: ${esc(new Date(quote.createdAt).toUTCString())}</p>
<p class="meta">Client: ${esc(quote.clientEmail || 'Authorized Client')}${quote.validUntil ? ` | Valid Until: ${esc(quote.validUntil)}` : ''}</p>
<h2>${esc(quote.title)}</h2>
<table><thead><tr><th>Deliverable Description</th><th class="num">Qty</th><th class="num">Unit Price</th><th class="num">Total (${esc(quote.currency)})</th></tr></thead>
<tbody>
${quote.items.map((it) => `<tr><td>${esc(it.description)}</td><td class="num">${it.quantity}</td><td class="num">${it.unitPrice.toFixed(2)}</td><td class="num">${it.lineTotal.toFixed(2)}</td></tr>`).join('')}
</tbody></table>
<p>Subtotal: ${esc(quote.currency)} ${quote.subtotal.toFixed(2)}</p>
<p>Tax: ${esc(quote.currency)} ${quote.taxAmount.toFixed(2)} | Discount: ${esc(quote.currency)} ${quote.discountAmount.toFixed(2)}</p>
<p class="total">Total: ${esc(quote.currency)} ${quote.totalAmount.toFixed(2)}</p>
${quote.notes ? `<p><strong>Terms & Schedule:</strong> ${esc(quote.notes)}</p>` : ''}
${quote.acceptedAt ? `<p><strong>Accepted On:</strong> ${esc(quote.acceptedAt)} by ${esc(quote.acceptedByEmail || '')}</p>` : ''}
</body></html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${quote.referenceNumber}.html"`);
    res.send(html);
  });

  router.post(
    '/projects/:id/messages',
    validateBody(z.object({ body: z.string().trim().min(2).max(4000) })),
    (req, res) => {
      const db = getDb();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      if (project.clientUserId !== req.auth!.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      project.messages = project.messages || [];
      project.messages.push({
        id: generateEntityId('pmsg'),
        senderName: req.auth!.fullName,
        senderRole: 'CLIENT',
        body: req.body.body,
        isInternalNote: false,
        createdAt: new Date().toISOString(),
      });
      project.updatedAt = new Date().toISOString();
      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: 'New Project Message',
        message: `${project.referenceNumber}: Message from ${req.auth!.fullName}`,
        category: 'PROJECT',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PROJECT_CLIENT_MESSAGE',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} client message posted`,
      });
      saveDb(db);
      res.status(201).json({
        project: {
          ...project,
          messages: project.messages.filter((m) => !m.isInternalNote),
        },
      });
    }
  );

  router.get('/documents/:projectId/:fileId/download', (req, res) => {
    const db = getDb();
    const project = db.projects.find((p) => p.id === req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const isStaff = req.auth!.roles.some((r) => r !== 'CLIENT');
    if (!isStaff && project.clientUserId !== req.auth!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const file = (project.files || []).find((f) => f.id === req.params.fileId);
    if (!file) return res.status(404).json({ error: 'Document not found' });

    const content = `AFRINOVERA Technologies — Authorized Project Document\nProject: ${project.title.en} (${project.referenceNumber})\nDocument: ${file.name}\nCategory: ${file.category}\nUploaded By: ${file.uploadedBy}\nDate: ${file.createdAt}\n\nSummary:\n${file.summary}\n`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}"`);
    res.send(content);
  });

  const createTicketHandler = (req: any, res: any) => {
    const db = getDb();
    const referenceNumber = generateReferenceNumber('TKT');
    const now = new Date().toISOString();
    const ticket = {
      id: generateEntityId('tkt'),
      referenceNumber,
      clientUserId: req.auth!.userId,
      clientName: req.auth!.fullName,
      category: req.body.category,
      priority: req.body.priority,
      subject: req.body.subject,
      attachmentNames: req.body.attachmentNames || [],
      status: 'OPEN' as const,
      messages: [
        {
          id: generateEntityId('msg'),
          senderName: req.auth!.fullName,
          senderRole: 'CLIENT',
          body: req.body.message,
          isInternalNote: false,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    db.supportTickets.unshift(ticket);
    pushNotification(db, {
      recipientUserId: 'ADMIN_GROUP',
      title: 'New Support Ticket',
      message: `${referenceNumber} (${req.body.priority}): ${req.body.subject}`,
      category: 'SUPPORT',
      link: '/admin',
    });
    appendAuditLog(db, {
      actorName: req.auth!.fullName,
      action: 'SUPPORT_TICKET_OPENED',
      entityType: 'SupportTicket',
      entityId: ticket.id,
      summary: `${referenceNumber}: ${req.body.subject}`,
    });
    saveDb(db);
    res.status(201).json({ ticket });
  };

  const ticketSchema = z.object({
    category: z.enum(['GENERAL', 'TECHNICAL_ISSUE', 'BILLING_QUOTATION', 'SECURITY_INCIDENT', 'FEATURE_REQUEST']).default('TECHNICAL_ISSUE'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
    subject: z.string().trim().min(4).max(200),
    message: z.string().trim().min(10).max(4000),
    attachmentNames: z.array(z.string().max(150)).max(5).optional(),
  });

  router.post('/support-tickets', validateBody(ticketSchema), createTicketHandler);
  router.post('/tickets', validateBody(ticketSchema), createTicketHandler);

  const replyTicketHandler = (req: any, res: any) => {
    const db = getDb();
    const ticket = db.supportTickets.find((t) => t.id === req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (ticket.clientUserId !== req.auth!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    ticket.messages.push({
      id: generateEntityId('msg'),
      senderName: req.auth!.fullName,
      senderRole: 'CLIENT',
      body: req.body.body,
      isInternalNote: false,
      createdAt: new Date().toISOString(),
    });
    ticket.status = 'OPEN';
    ticket.updatedAt = new Date().toISOString();
    pushNotification(db, {
      recipientUserId: 'ADMIN_GROUP',
      title: 'Support Ticket Client Reply',
      message: `${ticket.referenceNumber} updated by ${req.auth!.fullName}`,
      category: 'SUPPORT',
      link: '/admin',
    });
    appendAuditLog(db, {
      actorName: req.auth!.fullName,
      action: 'SUPPORT_TICKET_CLIENT_REPLIED',
      entityType: 'SupportTicket',
      entityId: ticket.id,
      summary: `${ticket.referenceNumber} client reply posted`,
    });
    saveDb(db);
    res.json({
      ticket: {
        ...ticket,
        messages: ticket.messages.filter((m) => !m.isInternalNote),
      },
    });
  };

  router.post('/support-tickets/:id/messages', validateBody(z.object({ body: z.string().trim().min(2).max(4000) })), replyTicketHandler);
  router.post('/tickets/:id/messages', validateBody(z.object({ body: z.string().trim().min(2).max(4000) })), replyTicketHandler);

  return router;
}
