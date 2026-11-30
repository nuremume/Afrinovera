import { Router } from 'express';
import { z } from 'zod';
import type { AfrinoveraRepositories } from '../../repositories/types.ts';
import { requirePermission } from '../../security.ts';
import { sendRepositoryError, validateBody } from '../../shared.ts';

export function registerAdminCmsRecruitmentRoutes(router: Router, repos: AfrinoveraRepositories): void {
  router.post(
    '/cms/blog-posts',
    requirePermission('cms:manage'),
    validateBody(
      z.object({
        slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
        categorySlug: z.string().min(2),
        titleEn: z.string().trim().min(4).max(200),
        excerptEn: z.string().trim().min(10).max(500),
        contentEn: z.string().trim().min(20).max(20000),
        tags: z.array(z.string()).default(['Technology']),
        status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']).default('PUBLISHED'),
        scheduledFor: z.string().optional(),
        seoTitle: z.string().max(180).optional(),
        seoDescription: z.string().max(320).optional(),
      })
    ),
    (req, res) => {
      try {
        const post = repos.admin.createBlogPost(req.auth!.fullName, req.body);
        res.status(201).json({ post });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to create article.');
      }
    }
  );

  router.patch(
    '/cms/blog-posts/:id',
    requirePermission('cms:manage'),
    validateBody(
      z.object({
        slug: z.string().min(3).regex(/^[a-z0-9-]+$/).optional(),
        categorySlug: z.string().min(2).optional(),
        titleEn: z.string().trim().min(4).max(200).optional(),
        excerptEn: z.string().trim().min(10).max(500).optional(),
        contentEn: z.string().trim().min(20).max(20000).optional(),
        tags: z.array(z.string()).optional(),
        status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']).optional(),
        scheduledFor: z.string().optional(),
        seoTitle: z.string().max(180).optional(),
        seoDescription: z.string().max(320).optional(),
      })
    ),
    (req, res) => {
      try {
        const post = repos.admin.updateBlogPost(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ post });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update article.');
      }
    }
  );

  router.delete('/cms/blog-posts/:id', requirePermission('cms:manage'), (req, res) => {
    try {
      repos.admin.deleteBlogPost(String(req.params.id), req.auth!.fullName);
      res.json({ ok: true, id: String(req.params.id) });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to delete article.');
    }
  });

  router.post(
    '/cms/faqs',
    requirePermission('cms:manage'),
    validateBody(
      z.object({
        category: z.string().trim().min(2).max(80),
        questionEn: z.string().trim().min(5).max(300),
        answerEn: z.string().trim().min(10).max(2000),
      })
    ),
    (req, res) => {
      try {
        const faq = repos.admin.createFaq(req.auth!.fullName, req.body);
        res.status(201).json({ faq });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to add FAQ.');
      }
    }
  );

  router.patch(
    '/cms/faqs/:id',
    requirePermission('cms:manage'),
    validateBody(
      z.object({
        category: z.string().trim().min(2).max(80).optional(),
        questionEn: z.string().trim().min(5).max(300).optional(),
        answerEn: z.string().trim().min(10).max(2000).optional(),
        isPublished: z.boolean().optional(),
      })
    ),
    (req, res) => {
      try {
        const faq = repos.admin.updateFaq(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ faq });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update FAQ.');
      }
    }
  );

  router.delete('/cms/faqs/:id', requirePermission('cms:manage'), (req, res) => {
    try {
      repos.admin.deleteFaq(String(req.params.id), req.auth!.fullName);
      res.json({ ok: true, id: String(req.params.id) });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to delete FAQ.');
    }
  });

  router.post(
    '/recruitment/vacancies',
    requirePermission('recruitment:manage'),
    validateBody(
      z.object({
        title: z.string().trim().min(3).max(160),
        department: z.string().trim().min(2).max(100),
        employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
        location: z.string().trim().min(2).max(120),
        summary: z.string().trim().min(10).max(1500),
      })
    ),
    (req, res) => {
      try {
        const vacancy = repos.admin.createVacancy(req.auth!.fullName, req.body);
        res.status(201).json({ vacancy });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to publish vacancy.');
      }
    }
  );

  router.patch(
    '/recruitment/vacancies/:id',
    requirePermission('recruitment:manage'),
    validateBody(
      z.object({
        isPublished: z.boolean().optional(),
        title: z.string().trim().min(3).max(160).optional(),
        department: z.string().trim().min(2).max(100).optional(),
        location: z.string().trim().min(2).max(120).optional(),
        summary: z.string().trim().min(10).max(1500).optional(),
      })
    ),
    (req, res) => {
      try {
        const vacancy = repos.admin.updateVacancy(String(req.params.id), req.auth!.fullName, req.body);
        res.json({ vacancy });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update vacancy.');
      }
    }
  );

  router.delete('/recruitment/vacancies/:id', requirePermission('recruitment:manage'), (req, res) => {
    try {
      repos.admin.deleteVacancy(String(req.params.id), req.auth!.fullName);
      res.json({ ok: true, id: String(req.params.id) });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to delete vacancy.');
    }
  });

  router.patch(
    '/recruitment/applications/:id',
    requirePermission('recruitment:manage'),
    validateBody(
      z.object({
        status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'ARCHIVED']),
        internalNotes: z.string().max(2000).optional(),
      })
    ),
    (req, res) => {
      try {
        const application = repos.admin.updateJobApplicationStatus(
          String(req.params.id),
          req.auth!.fullName,
          req.body.status,
          req.body.internalNotes
        );
        res.json({ application });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update application status.');
      }
    }
  );

  router.patch(
    '/partnerships/:id',
    requirePermission('partnerships:manage'),
    validateBody(
      z.object({
        status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'DECLINED']),
        assignedStaffName: z.string().max(120).optional(),
        internalNotes: z.string().max(2000).optional(),
      })
    ),
    (req, res) => {
      try {
        const partnership = repos.admin.updatePartnershipStatus(
          String(req.params.id),
          req.auth!.fullName,
          req.body.status,
          {
            assignedStaffName: req.body.assignedStaffName,
            internalNotes: req.body.internalNotes,
          }
        );
        res.json({ partnership });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update partnership status.');
      }
    }
  );
}
