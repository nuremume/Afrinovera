import { Router } from 'express';
import { z } from 'zod';
import type { AfrinoveraRepositories } from '../../repositories/types.ts';
import { requirePermission } from '../../security.ts';
import { sendRepositoryError, validateBody } from '../../shared.ts';

export const ALL_PROJECT_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'QUOTATION_SENT',
  'AWAITING_APPROVAL',
  'APPROVED',
  'PLANNING',
  'IN_PROGRESS',
  'TESTING',
  'COMPLETED',
  'ON_HOLD',
  'CANCELLED',
] as const;

export function registerAdminCrmRoutes(router: Router, repos: AfrinoveraRepositories): void {
  router.patch(
    '/requests/:id/status',
    requirePermission('requests:manage'),
    validateBody(
      z.object({
        status: z.enum(ALL_PROJECT_STATUSES),
        assignedStaffName: z.string().max(120).optional(),
        internalNotes: z.string().max(2000).optional(),
        followUpDate: z.string().max(40).optional(),
      })
    ),
    (req, res) => {
      try {
        const request = repos.admin.updateRequestStatus(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ request });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update service request status.');
      }
    }
  );

  router.patch(
    '/requests/:id/assign',
    requirePermission('requests:manage'),
    validateBody(
      z.object({
        assignedStaffName: z.string().max(120),
        status: z.enum(ALL_PROJECT_STATUSES).optional(),
        internalNotes: z.string().max(2000).optional(),
        followUpDate: z.string().max(40).optional(),
      })
    ),
    (req, res) => {
      try {
        const current = repos.admin.getLeads().serviceRequests.find((r) => r.id === String(req.params.id));
        if (!current) {
          return res.status(404).json({ error: 'Service request not found' });
        }
        const request = repos.admin.updateRequestStatus(String(req.params.id), req.auth!.fullName, {
          status: req.body.status || current.status,
          assignedStaffName: req.body.assignedStaffName,
          internalNotes: req.body.internalNotes,
          followUpDate: req.body.followUpDate,
        });
        res.json({ request });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to assign service request.');
      }
    }
  );

  router.patch(
    '/inquiries/:id/status',
    requirePermission('inquiries:manage'),
    validateBody(
      z.object({
        status: z.enum(['NEW', 'REVIEWED', 'CONVERTED', 'ARCHIVED']),
        assignedStaffName: z.string().max(120).optional(),
        internalNotes: z.string().max(2000).optional(),
        followUpDate: z.string().max(40).optional(),
      })
    ),
    (req, res) => {
      try {
        const inquiry = repos.admin.updateInquiryStatus(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ inquiry });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update inquiry status.');
      }
    }
  );

  router.patch(
    '/consultations/:id',
    requirePermission('appointments:manage', 'requests:manage'),
    validateBody(
      z.object({
        status: z.enum(['REQUESTED', 'CONFIRMED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED']),
        preferredDate: z.string().max(60).optional(),
        assignedStaffName: z.string().max(120).optional(),
      })
    ),
    (req, res) => {
      try {
        const consultation = repos.admin.updateConsultation(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ consultation });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update consultation.');
      }
    }
  );

  router.post(
    '/quotations',
    requirePermission('quotations:manage'),
    validateBody(
      z.object({
        serviceRequestId: z.string().optional(),
        clientEmail: z.string().email().optional(),
        title: z.string().trim().min(3).max(200),
        currency: z.enum(['USD', 'ETB', 'EUR']).default('USD'),
        taxAmount: z.number().min(0).default(0),
        discountAmount: z.number().min(0).default(0),
        validUntil: z.string().optional(),
        notes: z.string().max(3000).optional(),
        internalNotes: z.string().max(2000).optional(),
        sendImmediately: z.boolean().default(true),
        items: z
          .array(
            z.object({
              description: z.string().trim().min(2).max(200),
              quantity: z.number().int().positive(),
              unitPrice: z.number().nonnegative(),
            })
          )
          .min(1),
      })
    ),
    (req, res) => {
      try {
        const quotation = repos.admin.createQuotation(req.auth!.fullName, req.body);
        res.status(201).json({ quotation });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to create quotation.');
      }
    }
  );

  router.patch(
    '/quotations/:id',
    requirePermission('quotations:manage'),
    validateBody(
      z.object({
        status: z.enum([
          'DRAFT',
          'INFORMATION_REQUIRED',
          'QUOTATION_PREPARED',
          'SENT',
          'ACCEPTED',
          'REJECTED',
          'EXPIRED',
          'CLOSED',
        ]),
        internalNotes: z.string().max(2000).optional(),
      })
    ),
    (req, res) => {
      try {
        const quotation = repos.admin.updateQuotationStatus(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ quotation });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update quotation status.');
      }
    }
  );
}
