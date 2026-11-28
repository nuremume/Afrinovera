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
    validateBody(z.object({ status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']) })),
    (req, res) => {
      try {
        const post = repos.admin.updateBlogPostStatus(String(req.params.id), req.auth!.fullName, req.body.status);
        res.json({ post });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update article status.');
      }
    }
  );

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
    '/recruitment/applications/:id',
    requirePermission('recruitment:manage'),
    validateBody(z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'ARCHIVED']) })),
    (req, res) => {
      try {
        const application = repos.admin.updateJobApplicationStatus(
          String(req.params.id),
          req.auth!.fullName,
          req.body.status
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
    validateBody(z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'DECLINED']) })),
    (req, res) => {
      try {
        const partnership = repos.admin.updatePartnershipStatus(
          String(req.params.id),
          req.auth!.fullName,
          req.body.status
        );
        res.json({ partnership });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to update partnership status.');
      }
    }
  );
}
