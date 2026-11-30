import { Router } from 'express';
import { z } from 'zod';
import type { AfrinoveraRepositories } from '../../repositories/types.ts';
import { requirePermission } from '../../security.ts';
import { sendRepositoryError, validateBody } from '../../shared.ts';
import { ALL_PROJECT_STATUSES } from './crmRoutes.ts';

export function registerAdminProjectsSupportRoutes(router: Router, repos: AfrinoveraRepositories): void {
  router.post(
    '/projects',
    requirePermission('projects:manage'),
    validateBody(
      z.object({
        title: z.string().trim().min(3).max(200),
        summary: z.string().trim().min(10).max(2000),
        category: z.string().trim().min(2),
        clientEmail: z.string().email().optional(),
        projectType: z.enum(['DEMONSTRATION', 'CONCEPT', 'CLIENT_PROJECT']).default('CLIENT_PROJECT'),
        deadline: z.string().optional(),
        technologies: z.array(z.string()).default(['TypeScript']),
      })
    ),
    (req, res) => {
      try {
        const project = repos.admin.createProject(req.auth!.fullName, req.body);
        res.status(201).json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to create project.');
      }
    }
  );

  router.patch(
    '/projects/:id/status',
    requirePermission('projects:manage'),
    validateBody(
      z.object({
        status: z.enum(ALL_PROJECT_STATUSES),
        progressPercent: z.number().int().min(0).max(100),
        updateMessage: z.string().max(1000).optional(),
        deadline: z.string().max(40).optional(),
      })
    ),
    (req, res) => {
      try {
        const project = repos.admin.updateProjectStatus(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update project stage.');
      }
    }
  );

  router.post(
    '/projects/:id/messages',
    requirePermission('projects:manage'),
    validateBody(
      z.object({
        body: z.string().trim().min(2).max(4000),
        isInternalNote: z.boolean().default(false),
      })
    ),
    (req, res) => {
      try {
        const project = repos.admin.postProjectMessage(
          String(req.params.id),
          { fullName: req.auth!.fullName, role: req.auth!.roles[0] || 'PROJECT_MANAGER' },
          req.body
        );
        res.status(201).json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to send project message.');
      }
    }
  );

  router.post(
    '/projects/:id/milestones',
    requirePermission('projects:manage'),
    validateBody(
      z.object({
        title: z.string().trim().min(2).max(160),
        dueDate: z.string().max(40).optional(),
      })
    ),
    (req, res) => {
      try {
        const project = repos.admin.addProjectMilestone(String(req.params.id), req.body);
        res.status(201).json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to add project milestone.');
      }
    }
  );

  router.patch(
    '/projects/:id/milestones/:milestoneId',
    requirePermission('projects:manage'),
    validateBody(z.object({ status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']) })),
    (req, res) => {
      try {
        const project = repos.admin.updateProjectMilestone(
          String(req.params.id),
          String(req.params.milestoneId),
          req.body.status
        );
        res.json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update milestone status.');
      }
    }
  );

  router.post(
    '/projects/:id/files',
    requirePermission('projects:manage'),
    validateBody(
      z.object({
        name: z.string().trim().min(2).max(160),
        category: z
          .enum(['PROPOSAL', 'QUOTATION', 'TECHNICAL_DOC', 'DELIVERABLE', 'ATTACHMENT'])
          .default('TECHNICAL_DOC'),
        summary: z.string().trim().min(3).max(1000),
      })
    ),
    (req, res) => {
      try {
        const project = repos.admin.addProjectFile(String(req.params.id), req.auth!.fullName, req.body);
        res.status(201).json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to attach project document.');
      }
    }
  );

  router.patch(
    '/projects/:id/portfolio',
    requirePermission('portfolio:manage'),
    validateBody(
      z.object({
        isPublicPortfolio: z.boolean(),
        clientDisplayConsent: z.boolean(),
        projectType: z.enum(['DEMONSTRATION', 'CONCEPT', 'CLIENT_PROJECT']).optional(),
        isFeatured: z.boolean().optional(),
      })
    ),
    (req, res) => {
      try {
        const project = repos.admin.updatePortfolioVisibility(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ project });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update showcase visibility.');
      }
    }
  );

  router.post(
    '/support/:id/reply',
    requirePermission('support:manage'),
    validateBody(
      z.object({
        body: z.string().trim().min(2).max(4000),
        isInternalNote: z.boolean().default(false),
        status: z.enum(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_ON_CLIENT', 'RESOLVED', 'CLOSED']).optional(),
        assignedStaffName: z.string().max(120).optional(),
      })
    ),
    (req, res) => {
      try {
        const ticket = repos.admin.replyToSupportTicket(
          String(req.params.id),
          { fullName: req.auth!.fullName, role: req.auth!.roles[0] || 'SUPPORT_STAFF' },
          req.body
        );
        res.json({ ticket });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to post ticket update.');
      }
    }
  );
}
