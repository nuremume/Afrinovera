import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getRepositories, type AfrinoveraRepositories } from '../repositories/index.ts';
import { authenticate } from '../security.ts';
import { sendRepositoryError, validateBody } from '../shared.ts';
import { buildProjectDeliverableHtml, buildQuotationDocumentHtml } from '../utils/documentTemplates.ts';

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
      const settings = repos.catalog.getSettings();
      const html = buildQuotationDocumentHtml(quote, settings);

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
      const settings = repos.catalog.getSettings();
      const html = buildProjectDeliverableHtml(project, file, settings);
      const sanitizedBase = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_') || 'Deliverable';
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${sanitizedBase}.html"`);
      res.send(html);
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
