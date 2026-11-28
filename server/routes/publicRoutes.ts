import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getRepositories, type AfrinoveraRepositories } from '../repositories/index.ts';
import { verifySessionToken } from '../security.ts';
import { publicFormLimiter, sendRepositoryError, validateBody } from '../shared.ts';

export function createPublicRouter(repos: AfrinoveraRepositories = getRepositories()): Router {
  const router = Router();

  router.get('/bootstrap', (_req, res) => {
    res.json(repos.catalog.getBootstrap());
  });

  router.get('/services', (_req, res) => {
    res.json({ services: repos.catalog.listPublishedServices() });
  });

  router.get('/services/:slug', (req, res) => {
    const service = repos.catalog.getPublishedServiceBySlug(String(req.params.slug));
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json({ service });
  });

  router.get('/industries', (_req, res) => {
    res.json({ industries: repos.catalog.listPublishedIndustries() });
  });

  router.get('/industries/:slug', (req, res) => {
    const industry = repos.catalog.getPublishedIndustryBySlug(String(req.params.slug));
    if (!industry) return res.status(404).json({ error: 'Industry not found' });
    res.json({ industry });
  });

  router.get('/portfolio', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    res.json({ projects: repos.catalog.listPublicPortfolio(category) });
  });

  const insightsHandler = (req: Request, res: Response) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const query = typeof req.query.q === 'string' ? req.query.q : '';
    res.json({ posts: repos.catalog.listVisibleBlogPosts({ category, query }) });
  };

  router.get('/insights', insightsHandler);
  router.get('/articles', insightsHandler);

  const insightDetailHandler = (req: Request, res: Response) => {
    const post = repos.catalog.getVisibleBlogPostBySlug(String(req.params.slug));
    if (!post) return res.status(404).json({ error: 'Article not found' });
    res.json({ post });
  };

  router.get('/insights/:slug', insightDetailHandler);
  router.get('/articles/:slug', insightDetailHandler);

  router.get('/faqs', (_req, res) => {
    res.json({ faqs: repos.catalog.listPublishedFaqs() });
  });

  router.get('/vacancies', (_req, res) => {
    res.json({ vacancies: repos.catalog.listPublishedVacancies() });
  });

  const quoteSchema = z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email is required').max(160),
    phone: z.string().trim().min(6, 'Phone number is required').max(40),
    country: z.string().trim().min(2).max(100).default('Ethiopia'),
    organizationName: z.string().trim().max(150).optional(),
    serviceSlug: z.string().trim().min(1),
    title: z.string().trim().min(3, 'Project title is required').max(200),
    description: z.string().trim().min(15, 'Please provide project details (15+ chars)').max(5000),
    additionalRequirements: z.string().trim().max(2000).optional(),
    estimatedBudget: z.string().trim().max(120).optional(),
    desiredCompletionDate: z.string().trim().max(50).optional(),
    securityAuthorizationConfirmed: z.boolean().optional(),
    consentAccepted: z.boolean().refine((v) => v === true, 'Consent to data processing is required'),
    attachmentNames: z.array(z.string().max(150)).max(5).optional(),
  });

  router.post('/quote-requests', publicFormLimiter, validateBody(quoteSchema), (req, res) => {
    if (req.body.serviceSlug === 'cybersecurity-solutions' && !req.body.securityAuthorizationConfirmed) {
      return res.status(400).json({
        error: 'System or network owner authorization confirmation is required for cybersecurity assessments.',
      });
    }

    const authHeader = req.headers.authorization;
    const verifiedSession =
      authHeader && authHeader.startsWith('Bearer ') ? verifySessionToken(authHeader.slice(7)) : null;

    try {
      const result = repos.crm.createQuoteRequest({
        clientUserId: verifiedSession ? verifiedSession.userId : undefined,
        ...req.body,
      });
      res.status(201).json(result);
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to submit quote request.');
    }
  });

  const inquirySchema = z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().max(40).optional(),
    country: z.string().trim().min(2).max(100).default('Ethiopia'),
    organizationName: z.string().trim().max(150).optional(),
    inquiryCategory: z.string().trim().max(80).default('General Inquiry'),
    subject: z.string().trim().min(3).max(200),
    message: z.string().trim().min(10).max(4000),
    consentAccepted: z.boolean().refine((v) => v === true, 'Privacy notice consent is required'),
  });

  const handleInquiry = (req: Request, res: Response) => {
    try {
      const result = repos.crm.createInquiry(req.body);
      res.status(201).json(result);
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to submit inquiry.');
    }
  };

  router.post('/inquiries', publicFormLimiter, validateBody(inquirySchema), handleInquiry);
  router.post('/contact', publicFormLimiter, validateBody(inquirySchema), handleInquiry);

  const consultationSchema = z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().min(6).max(40),
    country: z.string().trim().min(2).max(100).default('Ethiopia'),
    organizationName: z.string().trim().max(150).optional(),
    preferredDate: z.string().min(4).max(60),
    timezone: z.string().max(80).default('Africa/Addis_Ababa'),
    meetingMode: z.enum(['ONLINE', 'IN_PERSON', 'PHONE']),
    topic: z.string().trim().min(3).max(200),
    notes: z.string().trim().max(2000).optional(),
  });

  const handleConsultation = (req: Request, res: Response) => {
    try {
      const result = repos.crm.createConsultation(req.body);
      res.status(201).json(result);
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to schedule consultation.');
    }
  };

  router.post('/consultations', publicFormLimiter, validateBody(consultationSchema), handleConsultation);
  router.post('/appointments', publicFormLimiter, validateBody(consultationSchema), handleConsultation);

  router.post(
    '/job-applications',
    publicFormLimiter,
    validateBody(
      z.object({
        vacancyId: z.string().optional(),
        vacancyTitle: z.string().trim().min(2).max(160),
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        phone: z.string().trim().min(6).max(40),
        country: z.string().trim().min(2).max(100),
        portfolioUrl: z.string().trim().max(300).optional(),
        coverNote: z.string().trim().min(20).max(4000),
        attachmentName: z.string().trim().max(160).optional(),
        consentAccepted: z.boolean().refine((v) => v === true, 'Recruitment privacy consent is required'),
      })
    ),
    (req, res) => {
      if (req.body.portfolioUrl && !/^https?:\/\//i.test(req.body.portfolioUrl)) {
        return res.status(400).json({ error: 'Portfolio URL must start with http:// or https://' });
      }
      try {
        const result = repos.crm.createJobApplication(req.body);
        res.status(201).json(result);
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to submit job application.');
      }
    }
  );

  router.post(
    '/partnership-applications',
    publicFormLimiter,
    validateBody(
      z.object({
        organizationName: z.string().trim().min(2).max(160),
        contactName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        phone: z.string().trim().min(6).max(40),
        country: z.string().trim().min(2).max(100),
        partnershipType: z.enum(['TECHNOLOGY', 'RESELLER', 'STRATEGIC_ALLIANCE', 'ACADEMIC_NGO', 'SUPPLIER']),
        proposalSummary: z.string().trim().min(20).max(4000),
        consentAccepted: z.boolean().refine((v) => v === true, 'Privacy consent is required'),
      })
    ),
    (req, res) => {
      try {
        const result = repos.crm.createPartnershipApplication(req.body);
        res.status(201).json(result);
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to submit partnership application.');
      }
    }
  );

  router.post(
    '/privacy-requests',
    publicFormLimiter,
    validateBody(
      z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        country: z.string().trim().min(2).max(100),
        requestType: z.enum(['ACCESS', 'CORRECTION', 'DELETION', 'EXPORT', 'OBJECTION']),
        details: z.string().trim().min(10).max(3000),
      })
    ),
    (req, res) => {
      try {
        const result = repos.crm.createPrivacyRequest(req.body);
        res.status(201).json(result);
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to submit privacy request.');
      }
    }
  );

  return router;
}
