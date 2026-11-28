import { Router } from 'express';
import { z } from 'zod';
import {
  authenticate,
  generateEntityId,
  generateReferenceNumber,
  hashPassword,
  requirePermission,
} from '../security.ts';
import {
  appendAuditLog,
  getDb,
  pushNotification,
  recordEmailDispatch,
  saveDb,
  type ProjectStatus,
} from '../store.ts';
import { validateBody } from '../shared.ts';

const ALL_PROJECT_STATUSES = [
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

export function createAdminRouter() {
  const router = Router();
  router.use(authenticate);

  const staffReadGuard = requirePermission(
    'projects:read_all',
    'inquiries:read',
    'requests:read',
    'quotations:read',
    'cms:manage',
    'analytics:read',
    'support:read'
  );

  const overviewHandler = (_req: any, res: any) => {
    const db = getDb();

    // Real aggregated analytics from persisted records only
    const serviceDemandMap: Record<string, number> = {};
    for (const sr of db.serviceRequests) {
      serviceDemandMap[sr.serviceSlug] = (serviceDemandMap[sr.serviceSlug] || 0) + 1;
    }

    const countryBreakdownMap: Record<string, number> = {};
    for (const item of [...db.inquiries, ...db.serviceRequests, ...db.consultations]) {
      const c = item.country || 'Unspecified';
      countryBreakdownMap[c] = (countryBreakdownMap[c] || 0) + 1;
    }

    const sentQuotesCount = db.quotations.filter((q) => q.status !== 'DRAFT').length;
    const acceptedQuotesCount = db.quotations.filter((q) => q.status === 'ACCEPTED' || q.status === 'APPROVED').length;

    const stats = {
      totalClients: db.users.filter((u) => u.roles.includes('CLIENT')).length,
      totalInquiries: db.inquiries.length + db.consultations.length,
      newQuoteRequests: db.serviceRequests.filter((r) => r.status === 'SUBMITTED').length,
      pendingQuotations: db.quotations.filter((q) => ['SENT', 'QUOTATION_PREPARED', 'INFORMATION_REQUIRED'].includes(q.status)).length,
      activeProjects: db.projects.filter((p) =>
        ['APPROVED', 'PLANNING', 'IN_PROGRESS', 'TESTING'].includes(p.status)
      ).length,
      completedProjects: db.projects.filter((p) => p.status === 'COMPLETED').length,
      openTickets: db.supportTickets.filter((t) => t.status !== 'CLOSED' && t.status !== 'RESOLVED').length,
      upcomingAppointments: db.consultations.filter((c) => ['REQUESTED', 'CONFIRMED', 'RESCHEDULED'].includes(c.status)).length,
      openVacancies: db.jobVacancies.filter((v) => v.isPublished).length,
      pendingApplications: db.jobApplications.filter((a) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length,
      pendingPartnerships: db.partnershipApplications.filter((p) => p.status === 'SUBMITTED' || p.status === 'UNDER_REVIEW').length,
    };

    const analytics = {
      serviceDemand: Object.entries(serviceDemandMap).map(([serviceSlug, count]) => ({ serviceSlug, count })),
      countryDistribution: Object.entries(countryBreakdownMap).map(([country, count]) => ({ country, count })),
      quotationConversionPercent:
        sentQuotesCount > 0 ? Math.round((acceptedQuotesCount / sentQuotesCount) * 100) : 0,
      sentQuotations: sentQuotesCount,
      acceptedQuotations: acceptedQuotesCount,
      consentRecordsCount: db.consentRecords.length,
      emailsDispatchedCount: db.emailLogs.length,
    };

    res.json({
      stats,
      analytics,
      requests: db.serviceRequests,
      inquiries: db.inquiries,
      consultations: db.consultations,
      quotations: db.quotations,
      projects: db.projects,
      tickets: db.supportTickets,
      clients: db.users.map(({ passwordHash: _ph, ...safe }) => safe),
      blogPosts: db.blogPosts,
      services: db.services,
      industries: db.industries,
      faqs: db.faqs,
      vacancies: db.jobVacancies,
      jobApplications: db.jobApplications,
      partnershipApplications: db.partnershipApplications,
      dataSubjectRequests: db.dataSubjectRequests,
      notifications: db.notifications.filter((n) => n.recipientUserId === 'ADMIN_GROUP').slice(0, 30),
      emailLogs: db.emailLogs.slice(0, 30),
      settings: db.settings,
      recentLogs: db.activityLogs.slice(0, 100),
    });
  };

  router.get('/overview', staffReadGuard, overviewHandler);
  router.get('/dashboard', staffReadGuard, overviewHandler);
  router.get('/leads', requirePermission('inquiries:read', 'requests:read'), (_req, res) => {
    const db = getDb();
    res.json({ inquiries: db.inquiries, serviceRequests: db.serviceRequests, consultations: db.consultations });
  });
  router.get('/customers', requirePermission('clients:read'), (_req, res) => {
    const db = getDb();
    res.json({ customers: db.users.filter((u) => u.roles.includes('CLIENT')).map(({ passwordHash: _ph, ...s }) => s) });
  });
  router.get('/projects', requirePermission('projects:read_all'), (_req, res) => {
    const db = getDb();
    res.json({ projects: db.projects });
  });
  router.get('/quotations', requirePermission('quotations:read'), (_req, res) => {
    const db = getDb();
    res.json({ quotations: db.quotations });
  });
  router.get('/users', requirePermission('settings:manage', 'clients:manage'), (_req, res) => {
    const db = getDb();
    res.json({ users: db.users.map(({ passwordHash: _ph, ...s }) => s) });
  });

  // Requests & Leads management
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
      const db = getDb();
      const sr = db.serviceRequests.find((r) => r.id === req.params.id);
      if (!sr) return res.status(404).json({ error: 'Service request not found' });
      sr.status = req.body.status;
      if (req.body.assignedStaffName !== undefined) sr.assignedStaffName = req.body.assignedStaffName;
      if (req.body.internalNotes !== undefined) sr.internalNotes = req.body.internalNotes;
      if (req.body.followUpDate !== undefined) sr.followUpDate = req.body.followUpDate;
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'REQUEST_UPDATED',
        entityType: 'ServiceRequest',
        entityId: sr.id,
        summary: `${sr.referenceNumber} -> ${req.body.status}`,
      });
      saveDb(db);
      res.json({ request: sr });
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
      const db = getDb();
      const inq = db.inquiries.find((i) => i.id === req.params.id);
      if (!inq) return res.status(404).json({ error: 'Inquiry not found' });
      inq.status = req.body.status;
      if (req.body.assignedStaffName !== undefined) inq.assignedStaffName = req.body.assignedStaffName;
      if (req.body.internalNotes !== undefined) inq.internalNotes = req.body.internalNotes;
      if (req.body.followUpDate !== undefined) inq.followUpDate = req.body.followUpDate;
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'INQUIRY_UPDATED',
        entityType: 'Inquiry',
        entityId: inq.id,
        summary: `${inq.referenceNumber} marked ${req.body.status}`,
      });
      saveDb(db);
      res.json({ inquiry: inq });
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
      const db = getDb();
      const c = db.consultations.find((item) => item.id === req.params.id);
      if (!c) return res.status(404).json({ error: 'Consultation not found' });
      c.status = req.body.status;
      if (req.body.preferredDate) c.preferredDate = req.body.preferredDate;
      if (req.body.assignedStaffName !== undefined) c.assignedStaffName = req.body.assignedStaffName;
      recordEmailDispatch(db, c.email, `Consultation ${c.referenceNumber} Updated (${c.status})`, 'consultation-update');
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'APPOINTMENT_UPDATED',
        entityType: 'Consultation',
        entityId: c.id,
        summary: `${c.referenceNumber} -> ${c.status}`,
      });
      saveDb(db);
      res.json({ consultation: c });
    }
  );

  // Quotations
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
      const db = getDb();
      const items = req.body.items.map((it: { description: string; quantity: number; unitPrice: number }) => ({
        ...it,
        lineTotal: it.quantity * it.unitPrice,
      }));
      const subtotal = items.reduce((s: number, it: { lineTotal: number }) => s + it.lineTotal, 0);
      const totalAmount = Math.max(0, subtotal + req.body.taxAmount - req.body.discountAmount);
      const referenceNumber = generateReferenceNumber('QT');

      const linkedRequest = req.body.serviceRequestId
        ? db.serviceRequests.find((r) => r.id === req.body.serviceRequestId || r.referenceNumber === req.body.serviceRequestId)
        : undefined;

      const clientEmail = req.body.clientEmail || linkedRequest?.email;
      const clientUser = clientEmail ? db.users.find((u) => u.email === clientEmail.toLowerCase()) : undefined;

      const quotation = {
        id: generateEntityId('qt'),
        referenceNumber,
        clientUserId: linkedRequest?.clientUserId || clientUser?.id,
        clientEmail,
        serviceRequestId: linkedRequest?.id,
        title: req.body.title,
        currency: req.body.currency,
        items,
        subtotal,
        taxAmount: req.body.taxAmount,
        discountAmount: req.body.discountAmount,
        totalAmount,
        validUntil: req.body.validUntil,
        notes: req.body.notes,
        internalNotes: req.body.internalNotes,
        revisionCount: 1,
        status: req.body.sendImmediately ? ('SENT' as const) : ('QUOTATION_PREPARED' as const),
        createdAt: new Date().toISOString(),
      };

      db.quotations.unshift(quotation);
      if (linkedRequest && req.body.sendImmediately) {
        linkedRequest.status = 'QUOTATION_SENT';
      }
      if (clientUser) {
        pushNotification(db, {
          recipientUserId: clientUser.id,
          title: 'New Quotation Available',
          message: `${referenceNumber} (${quotation.currency} ${totalAmount.toFixed(2)}) is ready for review.`,
          category: 'QUOTATION',
          link: '/client',
        });
      }
      if (clientEmail && req.body.sendImmediately) {
        recordEmailDispatch(db, clientEmail, `AFRINOVERA Quotation ${referenceNumber}`, 'quotation-sent');
      }

      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'QUOTATION_CREATED',
        entityType: 'Quotation',
        entityId: quotation.id,
        summary: `${referenceNumber} (${quotation.currency} ${totalAmount.toFixed(2)})`,
      });
      saveDb(db);
      res.status(201).json({ quotation });
    }
  );

  router.patch(
    '/quotations/:id',
    requirePermission('quotations:manage'),
    validateBody(
      z.object({
        status: z.enum(['DRAFT', 'INFORMATION_REQUIRED', 'QUOTATION_PREPARED', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CLOSED']),
        internalNotes: z.string().max(2000).optional(),
      })
    ),
    (req, res) => {
      const db = getDb();
      const q = db.quotations.find((item) => item.id === req.params.id);
      if (!q) return res.status(404).json({ error: 'Quotation not found' });
      q.status = req.body.status;
      if (req.body.internalNotes !== undefined) q.internalNotes = req.body.internalNotes;
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'QUOTATION_STATUS_UPDATED',
        entityType: 'Quotation',
        entityId: q.id,
        summary: `${q.referenceNumber} -> ${req.body.status}`,
      });
      saveDb(db);
      res.json({ quotation: q });
    }
  );

  // Projects (Create, Update Stage, Milestones, Messages, Files, Portfolio Visibility)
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
      const db = getDb();
      const now = new Date().toISOString();
      const clientUser = req.body.clientEmail
        ? db.users.find((u) => u.email === req.body.clientEmail.toLowerCase())
        : undefined;
      const ref = generateReferenceNumber('PRJ');
      const project = {
        id: generateEntityId('prj'),
        referenceNumber: ref,
        clientUserId: clientUser?.id,
        clientName: clientUser?.fullName,
        slug: `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`,
        title: { en: req.body.title },
        summary: { en: req.body.summary },
        category: req.body.category,
        projectType: req.body.projectType,
        technologies: req.body.technologies,
        status: 'PLANNING' as ProjectStatus,
        progressPercent: 10,
        deadline: req.body.deadline,
        assignedTeam: [req.auth!.fullName],
        isPublicPortfolio: false,
        clientDisplayConsent: false,
        isFeatured: false,
        milestones: [],
        messages: [],
        files: [],
        updates: [
          {
            id: generateEntityId('upd'),
            authorName: req.auth!.fullName,
            title: 'Project Created',
            message: `${ref} initialized in ${req.body.projectType} workspace.`,
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      db.projects.unshift(project);
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PROJECT_CREATED',
        entityType: 'Project',
        entityId: project.id,
        summary: `${ref}: ${req.body.title}`,
      });
      saveDb(db);
      res.status(201).json({ project });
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
      const db = getDb();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      project.status = req.body.status;
      project.progressPercent = req.body.progressPercent;
      if (req.body.deadline !== undefined) project.deadline = req.body.deadline;
      project.updatedAt = new Date().toISOString();

      if (req.body.updateMessage?.trim()) {
        project.updates.unshift({
          id: generateEntityId('upd'),
          authorName: req.auth!.fullName,
          title: `Stage: ${req.body.status.replace(/_/g, ' ')}`,
          message: req.body.updateMessage.trim(),
          createdAt: new Date().toISOString(),
        });
      }
      if (project.clientUserId) {
        pushNotification(db, {
          recipientUserId: project.clientUserId,
          title: 'Project Status Updated',
          message: `${project.referenceNumber} is now ${req.body.status.replace(/_/g, ' ')} (${req.body.progressPercent}%).`,
          category: 'PROJECT',
          link: '/client',
        });
      }

      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PROJECT_STATUS_UPDATED',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} -> ${req.body.status} (${req.body.progressPercent}%)`,
      });
      saveDb(db);
      res.json({ project });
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
      const db = getDb();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      project.milestones = project.milestones || [];
      project.milestones.push({
        id: generateEntityId('ms'),
        title: req.body.title,
        dueDate: req.body.dueDate,
        status: 'PENDING',
      });
      project.updatedAt = new Date().toISOString();
      saveDb(db);
      res.status(201).json({ project });
    }
  );

  router.patch(
    '/projects/:id/milestones/:milestoneId',
    requirePermission('projects:manage'),
    validateBody(z.object({ status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']) })),
    (req, res) => {
      const db = getDb();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      const ms = (project.milestones || []).find((m) => m.id === req.params.milestoneId);
      if (!ms) return res.status(404).json({ error: 'Milestone not found' });
      ms.status = req.body.status;
      project.updatedAt = new Date().toISOString();
      saveDb(db);
      res.json({ project });
    }
  );

  router.post(
    '/projects/:id/files',
    requirePermission('projects:manage'),
    validateBody(
      z.object({
        name: z.string().trim().min(2).max(160),
        category: z.enum(['PROPOSAL', 'QUOTATION', 'TECHNICAL_DOC', 'DELIVERABLE', 'ATTACHMENT']).default('TECHNICAL_DOC'),
        summary: z.string().trim().min(3).max(1000),
      })
    ),
    (req, res) => {
      const db = getDb();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      project.files = project.files || [];
      project.files.unshift({
        id: generateEntityId('file'),
        name: req.body.name,
        category: req.body.category,
        sizeLabel: 'Verified Document',
        summary: req.body.summary,
        uploadedBy: req.auth!.fullName,
        createdAt: new Date().toISOString(),
      });
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PROJECT_FILE_ADDED',
        entityType: 'Project',
        entityId: project.id,
        summary: `Added document "${req.body.name}" to ${project.referenceNumber}`,
      });
      saveDb(db);
      res.status(201).json({ project });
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
      const db = getDb();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      if (req.body.isPublicPortfolio && !req.body.clientDisplayConsent) {
        return res.status(400).json({
          error: 'Explicit clientDisplayConsent is required before publishing to the public portfolio.',
        });
      }

      project.isPublicPortfolio = req.body.isPublicPortfolio;
      project.clientDisplayConsent = req.body.clientDisplayConsent;
      if (req.body.projectType) project.projectType = req.body.projectType;
      if (req.body.isFeatured !== undefined) project.isFeatured = req.body.isFeatured;
      project.updatedAt = new Date().toISOString();

      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PORTFOLIO_VISIBILITY_UPDATED',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} public=${project.isPublicPortfolio} type=${project.projectType}`,
      });
      saveDb(db);
      res.json({ project });
    }
  );

  // Support Desk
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
      const db = getDb();
      const ticket = db.supportTickets.find((t) => t.id === req.params.id);
      if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

      ticket.messages.push({
        id: generateEntityId('msg'),
        senderName: req.auth!.fullName,
        senderRole: req.auth!.roles[0] || 'SUPPORT_STAFF',
        body: req.body.body,
        isInternalNote: req.body.isInternalNote,
        createdAt: new Date().toISOString(),
      });
      if (req.body.status) ticket.status = req.body.status;
      if (req.body.assignedStaffName !== undefined) ticket.assignedStaffName = req.body.assignedStaffName;
      ticket.updatedAt = new Date().toISOString();

      if (!req.body.isInternalNote) {
        pushNotification(db, {
          recipientUserId: ticket.clientUserId,
          title: 'Support Ticket Updated',
          message: `${ticket.referenceNumber} has a new response from ${req.auth!.fullName}.`,
          category: 'SUPPORT',
          link: '/client',
        });
      }

      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'SUPPORT_TICKET_REPLIED',
        entityType: 'SupportTicket',
        entityId: ticket.id,
        summary: `${ticket.referenceNumber} (${req.body.isInternalNote ? 'Internal note' : 'Client reply'})`,
      });
      saveDb(db);
      res.json({ ticket });
    }
  );

  // CMS: Articles, FAQs, Settings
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
      const db = getDb();
      if (db.blogPosts.some((p) => p.slug === req.body.slug)) {
        return res.status(409).json({ error: 'An article with this slug already exists' });
      }
      const post = {
        id: generateEntityId('post'),
        slug: req.body.slug,
        categorySlug: req.body.categorySlug,
        categoryName: { en: req.body.categorySlug.replace(/-/g, ' ') },
        authorName: req.auth!.fullName,
        title: { en: req.body.titleEn },
        excerpt: { en: req.body.excerptEn },
        content: { en: req.body.contentEn },
        tags: req.body.tags,
        coverImageUrl: '/src/assets/images/insight_cybersecurity_1795542910195.jpg',
        readTime: `${Math.max(2, Math.ceil(req.body.contentEn.split(/\s+/).length / 180))} min read`,
        status: req.body.status,
        isPublished: req.body.status === 'PUBLISHED',
        scheduledFor: req.body.scheduledFor,
        seoTitle: req.body.seoTitle,
        seoDescription: req.body.seoDescription,
        publishedAt: new Date().toISOString(),
      };
      db.blogPosts.unshift(post);
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'ARTICLE_CREATED',
        entityType: 'BlogPost',
        entityId: post.id,
        summary: `Created "${req.body.titleEn}" (${post.status})`,
      });
      saveDb(db);
      res.status(201).json({ post });
    }
  );

  router.patch(
    '/cms/blog-posts/:id',
    requirePermission('cms:manage'),
    validateBody(
      z.object({
        status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']),
      })
    ),
    (req, res) => {
      const db = getDb();
      const post = db.blogPosts.find((p) => p.id === req.params.id);
      if (!post) return res.status(404).json({ error: 'Article not found' });
      post.status = req.body.status;
      post.isPublished = req.body.status === 'PUBLISHED';
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'ARTICLE_STATUS_UPDATED',
        entityType: 'BlogPost',
        entityId: post.id,
        summary: `"${post.title.en}" set to ${post.status}`,
      });
      saveDb(db);
      res.json({ post });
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
      const db = getDb();
      const faq = {
        id: generateEntityId('faq'),
        category: req.body.category,
        question: { en: req.body.questionEn },
        answer: { en: req.body.answerEn },
        isPublished: true,
      };
      db.faqs.unshift(faq);
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'FAQ_ADDED',
        entityType: 'FAQ',
        entityId: faq.id,
        summary: `Added FAQ in ${req.body.category}`,
      });
      saveDb(db);
      res.status(201).json({ faq });
    }
  );

  // Recruitment & Partnerships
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
      const db = getDb();
      const vacancy = {
        id: generateEntityId('vac'),
        slug: `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`,
        title: req.body.title,
        department: req.body.department,
        employmentType: req.body.employmentType,
        location: req.body.location,
        summary: req.body.summary,
        responsibilities: ['Collaborate with AFRINOVERA project & engineering leads on client deliverables'],
        requirements: ['Demonstrated technical skills and commitment to engineering reliability'],
        isPublished: true,
        createdAt: new Date().toISOString(),
      };
      db.jobVacancies.unshift(vacancy);
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'VACANCY_PUBLISHED',
        entityType: 'JobVacancy',
        entityId: vacancy.id,
        summary: `Published vacancy: ${vacancy.title}`,
      });
      saveDb(db);
      res.status(201).json({ vacancy });
    }
  );

  router.patch(
    '/recruitment/applications/:id',
    requirePermission('recruitment:manage'),
    validateBody(z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'ARCHIVED']) })),
    (req, res) => {
      const db = getDb();
      const appItem = db.jobApplications.find((a) => a.id === req.params.id);
      if (!appItem) return res.status(404).json({ error: 'Application not found' });
      appItem.status = req.body.status;
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'APPLICATION_STATUS_UPDATED',
        entityType: 'JobApplication',
        entityId: appItem.id,
        summary: `${appItem.referenceNumber} -> ${req.body.status}`,
      });
      saveDb(db);
      res.json({ application: appItem });
    }
  );

  router.patch(
    '/partnerships/:id',
    requirePermission('partnerships:manage'),
    validateBody(z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'DECLINED']) })),
    (req, res) => {
      const db = getDb();
      const ptr = db.partnershipApplications.find((p) => p.id === req.params.id);
      if (!ptr) return res.status(404).json({ error: 'Partnership application not found' });
      ptr.status = req.body.status;
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PARTNERSHIP_STATUS_UPDATED',
        entityType: 'PartnershipApplication',
        entityId: ptr.id,
        summary: `${ptr.referenceNumber} -> ${req.body.status}`,
      });
      saveDb(db);
      res.json({ partnership: ptr });
    }
  );

  // Team, Users & RBAC
  router.post(
    '/users',
    requirePermission('settings:manage', 'clients:manage'),
    validateBody(
      z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        password: z.string().min(8).max(128),
        role: z.enum([
          'CEO_EXECUTIVE',
          'OPERATIONS_MANAGER',
          'PROJECT_MANAGER',
          'SALES_BD',
          'TECHNICAL_STAFF',
          'SUPPORT_STAFF',
          'CONTENT_EDITOR',
          'CLIENT',
        ]),
        department: z.string().trim().max(100).optional(),
      })
    ),
    (req, res) => {
      const db = getDb();
      const email = req.body.email.toLowerCase();
      if (db.users.some((u) => u.email === email)) {
        return res.status(409).json({ error: 'A user with this email already exists.' });
      }
      const user = {
        id: generateEntityId('usr'),
        email,
        fullName: req.body.fullName,
        department: req.body.department,
        passwordHash: hashPassword(req.body.password),
        roles: [req.body.role],
        status: 'ACTIVE' as const,
        emailVerified: true,
        mfaEnabled: false,
        createdAt: new Date().toISOString(),
      };
      db.users.unshift(user);
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'USER_CREATED_BY_ADMIN',
        entityType: 'User',
        entityId: user.id,
        summary: `Created ${req.body.role} account for ${email}`,
      });
      saveDb(db);
      const { passwordHash: _ph, ...safe } = user;
      res.status(201).json({ user: safe });
    }
  );

  router.patch(
    '/users/:id',
    requirePermission('settings:manage', 'clients:manage'),
    validateBody(
      z.object({
        role: z
          .enum([
            'CEO_EXECUTIVE',
            'OPERATIONS_MANAGER',
            'PROJECT_MANAGER',
            'SALES_BD',
            'TECHNICAL_STAFF',
            'SUPPORT_STAFF',
            'CONTENT_EDITOR',
            'CLIENT',
          ])
          .optional(),
        status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
      })
    ),
    (req, res) => {
      const db = getDb();
      const user = db.users.find((u) => u.id === req.params.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      if (req.body.role) {
        user.roles = [req.body.role];
        appendAuditLog(db, {
          actorName: req.auth!.fullName,
          action: 'ROLE_CHANGED',
          entityType: 'User',
          entityId: user.id,
          summary: `Role updated to ${req.body.role} for ${user.email}`,
        });
      }
      if (req.body.status) {
        user.status = req.body.status;
        appendAuditLog(db, {
          actorName: req.auth!.fullName,
          action: 'USER_STATUS_UPDATED',
          entityType: 'User',
          entityId: user.id,
          summary: `${user.email} status set to ${req.body.status}`,
        });
      }
      saveDb(db);
      const { passwordHash: _ph, ...safe } = user;
      res.json({ user: safe });
    }
  );

  router.patch(
    '/privacy-requests/:id',
    requirePermission('settings:manage', 'clients:manage'),
    validateBody(z.object({ status: z.enum(['RECEIVED', 'IN_REVIEW', 'COMPLETED']) })),
    (req, res) => {
      const db = getDb();
      const dsr = db.dataSubjectRequests.find((d) => d.id === req.params.id);
      if (!dsr) return res.status(404).json({ error: 'Privacy request not found' });
      dsr.status = req.body.status;
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'PRIVACY_REQUEST_UPDATED',
        entityType: 'DataSubjectRequest',
        entityId: dsr.id,
        summary: `${dsr.referenceNumber} -> ${req.body.status}`,
      });
      saveDb(db);
      res.json({ privacyRequest: dsr });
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
      const db = getDb();
      db.settings = { ...db.settings, ...req.body };
      appendAuditLog(db, {
        actorName: req.auth!.fullName,
        action: 'COMPANY_SETTINGS_UPDATED',
        entityType: 'CompanySettings',
        entityId: '1',
        summary: 'Updated corporate contact and visibility settings',
      });
      saveDb(db);
      res.json({ settings: db.settings });
    }
  );

  return router;
}
