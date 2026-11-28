import { Router } from 'express';
import { z } from 'zod';
import type { AfrinoveraRepositories } from '../../repositories/types.ts';
import { hashPassword, requirePermission } from '../../security.ts';
import { sendRepositoryError, validateBody } from '../../shared.ts';

const ASSIGNABLE_ROLES = [
  'CEO_EXECUTIVE',
  'OPERATIONS_MANAGER',
  'PROJECT_MANAGER',
  'SALES_BD',
  'TECHNICAL_STAFF',
  'SUPPORT_STAFF',
  'CONTENT_EDITOR',
  'CLIENT',
] as const;

export function registerAdminSettingsUsersRoutes(router: Router, repos: AfrinoveraRepositories): void {
  router.post(
    '/users',
    requirePermission('settings:manage', 'clients:manage'),
    validateBody(
      z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        password: z.string().min(8).max(128),
        role: z.enum(ASSIGNABLE_ROLES),
        department: z.string().trim().max(100).optional(),
      })
    ),
    (req, res) => {
      try {
        const user = repos.admin.createUser(req.auth!.fullName, {
          fullName: req.body.fullName,
          email: req.body.email,
          passwordHash: hashPassword(req.body.password),
          role: req.body.role,
          department: req.body.department,
        });
        res.status(201).json({ user });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to create user account.');
      }
    }
  );

  router.patch(
    '/users/:id',
    requirePermission('settings:manage', 'clients:manage'),
    validateBody(
      z.object({
        role: z.enum(ASSIGNABLE_ROLES).optional(),
        status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
      })
    ),
    (req, res) => {
      try {
        const user = repos.admin.updateUser(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ user });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update user account.');
      }
    }
  );

  router.patch(
    '/privacy-requests/:id',
    requirePermission('settings:manage', 'clients:manage'),
    validateBody(z.object({ status: z.enum(['RECEIVED', 'IN_REVIEW', 'COMPLETED']) })),
    (req, res) => {
      try {
        const privacyRequest = repos.admin.updatePrivacyRequestStatus(
          String(req.params.id),
          req.auth!.fullName,
          req.body.status
        );
        res.json({ privacyRequest });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update privacy request status.');
      }
    }
  );

  router.patch(
    '/settings',
    requirePermission('settings:manage'),
    validateBody(
      z.object({
        primaryEmail: z.string().email().optional(),
        supportEmail: z.string().email().optional(),
        quotesEmail: z.string().email().optional(),
        privacyEmail: z.string().email().optional(),
        phone: z.string().max(40).optional(),
        officeAddress: z.string().max(200).optional(),
        footerNotice: z.string().max(400).optional(),
        showStatsOnHome: z.boolean().optional(),
        showOfficeMap: z.boolean().optional(),
      })
    ),
    (req, res) => {
      try {
        const settings = repos.admin.updateSettings(req.auth!.fullName, req.body);
        res.json({ settings });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to save settings.');
      }
    }
  );
}
