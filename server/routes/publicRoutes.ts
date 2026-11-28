import { Router } from 'express';
import { z } from 'zod';
import { generateEntityId, generateReferenceNumber, verifySessionToken } from '../security.ts';
import {
  appendAuditLog,
  getDb,
  pushNotification,
  recordConsent,
  recordEmailDispatch,
  saveDb,
  type ProjectStatus,
} from '../store.ts';
import { isPostPubliclyVisible, publicFormLimiter, validateBody } from '../shared.ts';

export function createPublicRouter() {
  const router = Router();

  router.get('/bootstrap', (_req, res) => {
    const db = getDb();
    const publishedServices = db.services.filter((s) => s.isPublished);
    const industries = db.industries.filter((ind) => ind.isPublished);
    const portfolio = db.projects.filter((p) => p.isPublicPortfolio && p.clientDisplayConsent);
    const posts = db.blogPosts.filter(isPostPubliclyVisible);
    const faqs = db.faqs.filter((f) => f.isPublished);
    const vacancies = db.jobVacancies.filter((v) => v.isPublished);

    res.json({
      settings: db.settings,
      services: publishedServices,
      industries,
      featuredProjects: portfolio.filter((p) => p.isFeatured).slice(0, 3),
      latestPosts: posts.slice(0, 4),
      faqs,
      vacancies,
    });
  });

  router.get('/services', (_req, res) => {
    const db = getDb();
    res.json({ services: db.services.filter((s) => s.isPublished) });
  });

  router.get('/services/:slug', (req, res) => {
    const db = getDb();
    const service = db.services.find((s) => s.slug === req.params.slug && s.isPublished);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json({ service });
  });

  router.get('/industries', (_req, res) => {
    const db = getDb();
    res.json({ industries: db.industries.filter((i) => i.isPublished) });
  });

  router.get('/industries/:slug', (req, res) => {
    const db = getDb();
    const industry = db.industries.find((i) => i.slug === req.params.slug && i.isPublished);
    if (!industry) return res.status(404).json({ error: 'Industry not found' });
    res.json({ industry });
  });

  router.get('/portfolio', (req, res) => {
    const db = getDb();
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const projects = db.projects.filter((p) => {
      if (!p.isPublicPortfolio || !p.clientDisplayConsent) return false;
      if (category !== 'all' && p.category !== category) return false;
      return true;
    });
    res.json({ projects });
  });

  const insightsHandler = (req: any, res: any) => {
    const db = getDb();
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const posts = db.blogPosts.filter((p) => {
      if (!isPostPubliclyVisible(p)) return false;
      if (category !== 'all' && p.categorySlug !== category) return false;
      if (q) {
        const hay = `${p.title.en} ${p.excerpt.en} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    res.json({ posts });
  };

  router.get('/insights', insightsHandler);
  router.get('/articles', insightsHandler);

  const insightDetailHandler = (req: any, res: any) => {
    const db = getDb();
    const post = db.blogPosts.find((p) => p.slug === req.params.slug && isPostPubliclyVisible(p));
    if (!post) return res.status(404).json({ error: 'Article not found' });
    res.json({ post });
  };

  router.get('/insights/:slug', insightDetailHandler);
  router.get('/articles/:slug', insightDetailHandler);

  router.get('/faqs', (_req, res) => {
    const db = getDb();
    res.json({ faqs: db.faqs.filter((f) => f.isPublished) });
  });

  router.get('/vacancies', (_req, res) => {
    const db = getDb();
    res.json({ vacancies: db.jobVacancies.filter((v) => v.isPublished) });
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
    const db = getDb();
    const referenceNumber = generateReferenceNumber('REQ');

    if (req.body.serviceSlug === 'cybersecurity-solutions' && !req.body.securityAuthorizationConfirmed) {
      return res.status(400).json({
        error: 'System or network owner authorization confirmation is required for cybersecurity assessments.',
      });
    }

    const authHeader = req.headers.authorization;
    const verifiedSession =
      authHeader && authHeader.startsWith('Bearer ') ? verifySessionToken(authHeader.slice(7)) : null;

    const record = {
      id: generateEntityId('req'),
      referenceNumber,
      clientUserId: verifiedSession ? verifiedSession.userId : undefined,
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      country: req.body.country,
      organizationName: req.body.organizationName,
      serviceSlug: req.body.serviceSlug,
      title: req.body.title,
      description: req.body.description,
      additionalRequirements: req.body.additionalRequirements,
      estimatedBudget: req.body.estimatedBudget,
      desiredCompletionDate: req.body.desiredCompletionDate,
      securityAuthorizationConfirmed: Boolean(req.body.securityAuthorizationConfirmed),
      consentAccepted: true,
      attachmentNames: req.body.attachmentNames || [],
      status: 'SUBMITTED' as ProjectStatus,
      createdAt: new Date().toISOString(),
    };

    db.serviceRequests.unshift(record);
    recordConsent(db, req.body.email, 'QUOTE_REQUEST', true);
    recordEmailDispatch(
      db,
      req.body.email,
      `Quotation Request Confirmation (${referenceNumber})`,
      'quote-request-confirmation'
    );
    pushNotification(db, {
      recipientUserId: 'ADMIN_GROUP',
      title: 'New Quotation Request',
      message: `${referenceNumber}: ${req.body.title} from ${req.body.fullName} (${req.body.country})`,
      category: 'QUOTATION',
      link: '/admin',
    });
    appendAuditLog(db, {
      actorName: req.body.fullName,
      action: 'QUOTE_REQUEST_SUBMITTED',
      entityType: 'ServiceRequest',
      entityId: record.id,
      summary: `${referenceNumber} submitted for ${req.body.serviceSlug} (${req.body.country})`,
    });
    saveDb(db);

    res.status(201).json({ referenceNumber, request: record });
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

  const handleInquiry = (req: any, res: any) => {
    const db = getDb();
    const referenceNumber = generateReferenceNumber('INQ');
    const inquiry = {
      id: generateEntityId('inq'),
      referenceNumber,
      ...req.body,
      status: 'NEW' as const,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    recordConsent(db, req.body.email, 'CONTACT_INQUIRY', true);
    recordEmailDispatch(
      db,
      req.body.email,
      `Inquiry Received (${referenceNumber})`,
      'contact-acknowledgment'
    );
    pushNotification(db, {
      recipientUserId: 'ADMIN_GROUP',
      title: 'New Contact Inquiry',
      message: `${referenceNumber} (${req.body.inquiryCategory}): ${req.body.subject}`,
      category: 'INQUIRY',
      link: '/admin',
    });
    appendAuditLog(db, {
      actorName: req.body.fullName,
      action: 'INQUIRY_CREATED',
      entityType: 'Inquiry',
      entityId: inquiry.id,
      summary: `${referenceNumber}: ${req.body.subject}`,
    });
    saveDb(db);
    res.status(201).json({ referenceNumber, inquiry });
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

  const handleConsultation = (req: any, res: any) => {
    const db = getDb();
    const referenceNumber = generateReferenceNumber('CON');
    const consultation = {
      id: generateEntityId('con'),
      referenceNumber,
      ...req.body,
      status: 'REQUESTED' as const,
      createdAt: new Date().toISOString(),
    };
    db.consultations.unshift(consultation);
    recordEmailDispatch(
      db,
      req.body.email,
      `Consultation Requested (${referenceNumber})`,
      'consultation-request'
    );
    pushNotification(db, {
      recipientUserId: 'ADMIN_GROUP',
      title: 'New Consultation Request',
      message: `${referenceNumber}: ${req.body.topic} (${req.body.preferredDate} ${req.body.timezone})`,
      category: 'APPOINTMENT',
      link: '/admin',
    });
    appendAuditLog(db, {
      actorName: req.body.fullName,
      action: 'CONSULTATION_REQUESTED',
      entityType: 'Consultation',
      entityId: consultation.id,
      summary: `${referenceNumber}: ${req.body.topic}`,
    });
    saveDb(db);
    res.status(201).json({ referenceNumber, consultation });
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
      const db = getDb();
      const referenceNumber = generateReferenceNumber('APP');
      const record = {
        id: generateEntityId('app'),
        referenceNumber,
        vacancyId: req.body.vacancyId,
        vacancyTitle: req.body.vacancyTitle,
        fullName: req.body.fullName,
        email: req.body.email,
        phone: req.body.phone,
        country: req.body.country,
        portfolioUrl: req.body.portfolioUrl,
        coverNote: req.body.coverNote,
        attachmentName: req.body.attachmentName,
        status: 'SUBMITTED' as const,
        createdAt: new Date().toISOString(),
      };
      db.jobApplications.unshift(record);
      recordConsent(db, req.body.email, 'RECRUITMENT', true);
      recordEmailDispatch(db, req.body.email, `Application Received (${referenceNumber})`, 'career-application');
      appendAuditLog(db, {
        actorName: req.body.fullName,
        action: 'JOB_APPLICATION_SUBMITTED',
        entityType: 'JobApplication',
        entityId: record.id,
        summary: `${referenceNumber} for ${req.body.vacancyTitle}`,
      });
      saveDb(db);
      res.status(201).json({ referenceNumber });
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
      const db = getDb();
      const referenceNumber = generateReferenceNumber('PTR');
      const record = {
        id: generateEntityId('ptr'),
        referenceNumber,
        organizationName: req.body.organizationName,
        contactName: req.body.contactName,
        email: req.body.email,
        phone: req.body.phone,
        country: req.body.country,
        partnershipType: req.body.partnershipType,
        proposalSummary: req.body.proposalSummary,
        status: 'SUBMITTED' as const,
        createdAt: new Date().toISOString(),
      };
      db.partnershipApplications.unshift(record);
      recordConsent(db, req.body.email, 'PARTNERSHIP', true);
      recordEmailDispatch(db, req.body.email, `Partnership Proposal Received (${referenceNumber})`, 'partnership-application');
      appendAuditLog(db, {
        actorName: req.body.contactName,
        action: 'PARTNERSHIP_SUBMITTED',
        entityType: 'PartnershipApplication',
        entityId: record.id,
        summary: `${referenceNumber} from ${req.body.organizationName}`,
      });
      saveDb(db);
      res.status(201).json({ referenceNumber });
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
      const db = getDb();
      const referenceNumber = generateReferenceNumber('DSR');
      const record = {
        id: generateEntityId('dsr'),
        referenceNumber,
        ...req.body,
        status: 'RECEIVED' as const,
        createdAt: new Date().toISOString(),
      };
      db.dataSubjectRequests.unshift(record);
      recordEmailDispatch(db, req.body.email, `Privacy Request Logged (${referenceNumber})`, 'data-subject-request');
      appendAuditLog(db, {
        actorName: req.body.fullName,
        action: 'DATA_SUBJECT_REQUEST_LOGGED',
        entityType: 'DataSubjectRequest',
        entityId: record.id,
        summary: `${referenceNumber}: ${req.body.requestType}`,
      });
      saveDb(db);
      res.status(201).json({ referenceNumber });
    }
  );

  return router;
}
