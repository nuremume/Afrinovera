import { generateEntityId, generateReferenceNumber } from '../security.ts';
import { isPostPubliclyVisible } from '../shared.ts';
import {
  appendAuditLog,
  getDb,
  pushNotification,
  recordConsent,
  recordEmailDispatch,
  saveDb,
  type BlogPostRecord,
  type ProjectRecord,
  type ProjectStatus,
  type QuotationRecord,
  type ServiceRequestRecord,
  type UserRecord,
} from '../store.ts';
import {
  RepositoryError,
  type AdminRepository,
  type AfrinoveraRepositories,
  type AuthRepository,
  type CatalogRepository,
  type ClientDocumentSummary,
  type ClientRepository,
  type CrmRepository,
  type SafeUser,
} from './types.ts';

function stripUserSecret(user: UserRecord): SafeUser {
  const { passwordHash: _hidden, ...safe } = user;
  return safe;
}

function sanitizeRequestForClient(reqRecord: ServiceRequestRecord): Omit<ServiceRequestRecord, 'internalNotes'> {
  const { internalNotes: _hidden, ...safe } = reqRecord;
  return safe;
}

function sanitizeQuotationForClient(quote: QuotationRecord): Omit<QuotationRecord, 'internalNotes'> {
  const { internalNotes: _hidden, ...safe } = quote;
  return safe;
}

function sanitizeProjectForClient(project: ProjectRecord): ProjectRecord {
  return {
    ...project,
    messages: (project.messages || []).filter((m) => !m.isInternalNote),
  };
}

export function createJsonStoreRepositories(): AfrinoveraRepositories {
  const catalog: CatalogRepository = {
    getBootstrap() {
      const db = getDb();
      const publishedServices = db.services.filter((s) => s.isPublished);
      const industries = db.industries.filter((ind) => ind.isPublished);
      const portfolio = db.projects.filter((p) => p.isPublicPortfolio && p.clientDisplayConsent);
      const posts = db.blogPosts.filter(isPostPubliclyVisible);
      const faqs = db.faqs.filter((f) => f.isPublished);
      const vacancies = db.jobVacancies.filter((v) => v.isPublished);

      return {
        settings: db.settings,
        services: publishedServices,
        industries,
        featuredProjects: portfolio.filter((p) => p.isFeatured).slice(0, 3),
        latestPosts: posts.slice(0, 4),
        faqs,
        vacancies,
      };
    },
    listPublishedServices() {
      return getDb().services.filter((s) => s.isPublished);
    },
    getPublishedServiceBySlug(slug: string) {
      return getDb().services.find((s) => s.slug === slug && s.isPublished);
    },
    listPublishedIndustries() {
      return getDb().industries.filter((i) => i.isPublished);
    },
    getPublishedIndustryBySlug(slug: string) {
      return getDb().industries.find((i) => i.slug === slug && i.isPublished);
    },
    listPublicPortfolio(category = 'all') {
      return getDb().projects.filter((p) => {
        if (!p.isPublicPortfolio || !p.clientDisplayConsent) return false;
        if (category !== 'all' && p.category !== category) return false;
        return true;
      });
    },
    listVisibleBlogPosts(filter = {}) {
      const category = filter.category || 'all';
      const query = filter.query?.trim().toLowerCase() || '';
      return getDb().blogPosts.filter((p) => {
        if (!isPostPubliclyVisible(p)) return false;
        if (category !== 'all' && p.categorySlug !== category) return false;
        if (query) {
          const hay = `${p.title.en} ${p.excerpt.en} ${p.tags.join(' ')}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });
    },
    getVisibleBlogPostBySlug(slug: string) {
      return getDb().blogPosts.find((p) => p.slug === slug && isPostPubliclyVisible(p));
    },
    listPublishedFaqs() {
      return getDb().faqs.filter((f) => f.isPublished);
    },
    listPublishedVacancies() {
      return getDb().jobVacancies.filter((v) => v.isPublished);
    },
    getSettings() {
      return getDb().settings;
    },
  };

  const crm: CrmRepository = {
    createQuoteRequest(input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('REQ');
      const record: ServiceRequestRecord = {
        id: generateEntityId('req'),
        referenceNumber,
        clientUserId: input.clientUserId,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        country: input.country,
        organizationName: input.organizationName,
        serviceSlug: input.serviceSlug,
        title: input.title,
        description: input.description,
        additionalRequirements: input.additionalRequirements,
        estimatedBudget: input.estimatedBudget,
        desiredCompletionDate: input.desiredCompletionDate,
        securityAuthorizationConfirmed: Boolean(input.securityAuthorizationConfirmed),
        consentAccepted: true,
        attachmentNames: input.attachmentNames || [],
        status: 'SUBMITTED',
        createdAt: new Date().toISOString(),
      };

      db.serviceRequests.unshift(record);
      recordConsent(db, input.email, 'QUOTE_REQUEST', true);
      recordEmailDispatch(
        db,
        input.email,
        `Quotation Request Confirmation (${referenceNumber})`,
        'quote-request-confirmation'
      );
      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: 'New Quotation Request',
        message: `${referenceNumber}: ${input.title} from ${input.fullName} (${input.country})`,
        category: 'QUOTATION',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: input.fullName,
        action: 'QUOTE_REQUEST_SUBMITTED',
        entityType: 'ServiceRequest',
        entityId: record.id,
        summary: `${referenceNumber} submitted for ${input.serviceSlug} (${input.country})`,
      });
      saveDb(db);
      return { referenceNumber, request: record };
    },
    createInquiry(input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('INQ');
      const inquiry = {
        id: generateEntityId('inq'),
        referenceNumber,
        ...input,
        consentAccepted: true,
        status: 'NEW' as const,
        createdAt: new Date().toISOString(),
      };
      db.inquiries.unshift(inquiry);
      recordConsent(db, input.email, 'CONTACT_INQUIRY', true);
      recordEmailDispatch(db, input.email, `Inquiry Received (${referenceNumber})`, 'contact-acknowledgment');
      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: 'New Contact Inquiry',
        message: `${referenceNumber} (${input.inquiryCategory}): ${input.subject}`,
        category: 'INQUIRY',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: input.fullName,
        action: 'INQUIRY_CREATED',
        entityType: 'Inquiry',
        entityId: inquiry.id,
        summary: `${referenceNumber}: ${input.subject}`,
      });
      saveDb(db);
      return { referenceNumber, inquiry };
    },
    createConsultation(input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('CON');
      const consultation = {
        id: generateEntityId('con'),
        referenceNumber,
        ...input,
        status: 'REQUESTED' as const,
        createdAt: new Date().toISOString(),
      };
      db.consultations.unshift(consultation);
      recordEmailDispatch(
        db,
        input.email,
        `Consultation Requested (${referenceNumber})`,
        'consultation-request'
      );
      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: 'New Consultation Request',
        message: `${referenceNumber}: ${input.topic} (${input.preferredDate} ${input.timezone})`,
        category: 'APPOINTMENT',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: input.fullName,
        action: 'CONSULTATION_REQUESTED',
        entityType: 'Consultation',
        entityId: consultation.id,
        summary: `${referenceNumber}: ${input.topic}`,
      });
      saveDb(db);
      return { referenceNumber, consultation };
    },
    createJobApplication(input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('APP');
      const record = {
        id: generateEntityId('app'),
        referenceNumber,
        ...input,
        status: 'SUBMITTED' as const,
        createdAt: new Date().toISOString(),
      };
      db.jobApplications.unshift(record);
      recordConsent(db, input.email, 'RECRUITMENT', true);
      recordEmailDispatch(db, input.email, `Application Received (${referenceNumber})`, 'career-application');
      appendAuditLog(db, {
        actorName: input.fullName,
        action: 'JOB_APPLICATION_SUBMITTED',
        entityType: 'JobApplication',
        entityId: record.id,
        summary: `${referenceNumber} for ${input.vacancyTitle}`,
      });
      saveDb(db);
      return { referenceNumber };
    },
    createPartnershipApplication(input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('PTR');
      const record = {
        id: generateEntityId('ptr'),
        referenceNumber,
        ...input,
        status: 'SUBMITTED' as const,
        createdAt: new Date().toISOString(),
      };
      db.partnershipApplications.unshift(record);
      recordConsent(db, input.email, 'PARTNERSHIP', true);
      recordEmailDispatch(
        db,
        input.email,
        `Partnership Proposal Received (${referenceNumber})`,
        'partnership-application'
      );
      appendAuditLog(db, {
        actorName: input.contactName,
        action: 'PARTNERSHIP_SUBMITTED',
        entityType: 'PartnershipApplication',
        entityId: record.id,
        summary: `${referenceNumber} from ${input.organizationName}`,
      });
      saveDb(db);
      return { referenceNumber };
    },
    createPrivacyRequest(input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('DSR');
      const record = {
        id: generateEntityId('dsr'),
        referenceNumber,
        ...input,
        status: 'RECEIVED' as const,
        createdAt: new Date().toISOString(),
      };
      db.dataSubjectRequests.unshift(record);
      recordEmailDispatch(
        db,
        input.email,
        `Privacy Request Logged (${referenceNumber})`,
        'data-subject-request'
      );
      appendAuditLog(db, {
        actorName: input.fullName,
        action: 'DATA_SUBJECT_REQUEST_LOGGED',
        entityType: 'DataSubjectRequest',
        entityId: record.id,
        summary: `${referenceNumber}: ${input.requestType}`,
      });
      saveDb(db);
      return { referenceNumber };
    },
  };

  const auth: AuthRepository = {
    getAdminClaim() {
      return getDb().adminClaim;
    },
    claimAdmin(input) {
      const db = getDb();
      db.adminClaim = {
        email: input.email.toLowerCase(),
        fullName: input.fullName,
        passwordHash: input.passwordHash,
        claimedAt: new Date().toISOString(),
      };
      appendAuditLog(db, {
        actorName: input.fullName,
        action: 'ADMIN_ACCOUNT_CLAIMED',
        entityType: 'AdminConfig',
        entityId: 'super-admin',
        summary: `Initial Super Administrator claimed for ${db.adminClaim.email}`,
      });
      saveDb(db);
    },
    hasAnyStaffUser() {
      return getDb().users.some((u) => u.roles.some((r) => r !== 'CLIENT'));
    },
    findUserByEmail(email: string) {
      const normalized = email.toLowerCase();
      return getDb().users.find((u) => u.email === normalized);
    },
    findUserById(id: string) {
      return getDb().users.find((u) => u.id === id);
    },
    findStaffUserByEmail(email: string) {
      const normalized = email.toLowerCase();
      return getDb().users.find((u) => u.email === normalized && u.roles.some((r) => r !== 'CLIENT'));
    },
    registerClientUser(input) {
      const db = getDb();
      const email = input.email.toLowerCase();
      if (db.users.some((u) => u.email === email)) {
        throw new RepositoryError(409, 'An account with this email already exists');
      }
      const user: UserRecord = {
        id: generateEntityId('usr'),
        email,
        fullName: input.fullName,
        phone: input.phone,
        country: input.country || 'Ethiopia',
        organizationName: input.organizationName,
        passwordHash: input.passwordHash,
        roles: ['CLIENT'],
        status: 'ACTIVE',
        emailVerified: false,
        mfaEnabled: false,
        createdAt: new Date().toISOString(),
      };
      db.verificationTokens.unshift({
        token: input.verificationToken,
        userId: user.id,
        email: user.email,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      db.users.push(user);
      for (const sr of db.serviceRequests) {
        if (!sr.clientUserId && sr.email.toLowerCase() === email) {
          sr.clientUserId = user.id;
        }
      }
      for (const q of db.quotations) {
        if (!q.clientUserId && q.clientEmail?.toLowerCase() === email) {
          q.clientUserId = user.id;
        }
      }
      if (input.consentAccepted) {
        recordConsent(db, email, 'ACCOUNT_REGISTRATION', true);
      }
      recordEmailDispatch(db, email, 'Verify Your AFRINOVERA Client Portal Email', 'email-verification');
      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'CLIENT_REGISTERED',
        entityType: 'User',
        entityId: user.id,
        summary: `Client registered: ${email}`,
      });
      saveDb(db);
      return user;
    },
    verifyEmailByToken(token: string) {
      const db = getDb();
      const record = db.verificationTokens.find((t) => t.token === token);
      if (!record || new Date(record.expiresAt).getTime() < Date.now()) {
        throw new RepositoryError(400, 'Verification link is invalid or expired.');
      }
      const user = db.users.find((u) => u.id === record.userId);
      if (!user) throw new RepositoryError(404, 'User not found');
      user.emailVerified = true;
      db.verificationTokens = db.verificationTokens.filter((t) => t.token !== token);
      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'AUTH_EMAIL_VERIFIED',
        entityType: 'User',
        entityId: user.id,
        summary: `Email verified for ${user.email}`,
      });
      saveDb(db);
      return user;
    },
    issueVerificationToken(userId: string, token: string) {
      const db = getDb();
      const user = db.users.find((u) => u.id === userId);
      if (!user) throw new RepositoryError(404, 'Account not found');
      db.verificationTokens.unshift({
        token,
        userId: user.id,
        email: user.email,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      recordEmailDispatch(db, user.email, 'Email Verification Token', 'email-verification');
      saveDb(db);
      return user;
    },
    issuePasswordResetToken(email: string, token: string) {
      const db = getDb();
      const user = db.users.find((u) => u.email === email.toLowerCase());
      if (!user) return undefined;
      db.passwordResetTokens.unshift({
        token,
        userId: user.id,
        email: user.email,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      });
      recordEmailDispatch(db, user.email, 'AFRINOVERA Password Reset Request', 'password-reset');
      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'AUTH_PASSWORD_RESET_REQUESTED',
        entityType: 'User',
        entityId: user.id,
        summary: `Password reset requested for ${user.email}`,
      });
      saveDb(db);
      return user;
    },
    resetPasswordByToken(token: string, newPasswordHash: string) {
      const db = getDb();
      const record = db.passwordResetTokens.find((t) => t.token === token);
      if (!record || new Date(record.expiresAt).getTime() < Date.now()) {
        throw new RepositoryError(400, 'Password reset token is invalid or expired.');
      }
      const user = db.users.find((u) => u.id === record.userId);
      if (!user) throw new RepositoryError(404, 'Account not found.');
      user.passwordHash = newPasswordHash;
      db.passwordResetTokens = db.passwordResetTokens.filter((t) => t.token !== token);
      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'AUTH_PASSWORD_RESET_COMPLETED',
        entityType: 'User',
        entityId: user.id,
        summary: `Password reset completed for ${user.email}`,
      });
      saveDb(db);
      return user;
    },
    logAuthEvent(entry) {
      const db = getDb();
      appendAuditLog(db, entry);
      saveDb(db);
    },
  };

  const client: ClientRepository = {
    getDashboard(userId, email, fullName) {
      const db = getDb();
      const lowerEmail = email.toLowerCase();
      const userRecord = db.users.find((u) => u.id === userId);

      const requests = db.serviceRequests
        .filter((r) => r.clientUserId === userId || r.email.toLowerCase() === lowerEmail)
        .map(sanitizeRequestForClient);

      const quotations = db.quotations
        .filter(
          (q) =>
            (q.clientUserId === userId || q.clientEmail?.toLowerCase() === lowerEmail) &&
            q.status !== 'DRAFT' &&
            q.status !== 'QUOTATION_PREPARED'
        )
        .map(sanitizeQuotationForClient);

      const projects = db.projects
        .filter((p) => p.clientUserId === userId)
        .map(sanitizeProjectForClient);

      const tickets = db.supportTickets
        .filter((t) => t.clientUserId === userId)
        .map((t) => ({
          ...t,
          messages: t.messages.filter((m) => !m.isInternalNote),
        }));

      const consultations = db.consultations.filter((c) => c.email.toLowerCase() === lowerEmail);
      const notifications = db.notifications.filter((n) => n.recipientUserId === userId);

      const documents: ClientDocumentSummary[] = [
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
          category: 'QUOTATION',
          sizeLabel: 'Generated Summary',
          summary: `${q.currency} ${q.totalAmount.toFixed(2)} (${q.status})`,
          createdAt: q.createdAt,
        })),
      ];

      const recentActivity = db.activityLogs
        .filter(
          (log) =>
            log.actorName === fullName ||
            projects.some((p) => p.id === log.entityId) ||
            requests.some((r) => r.id === log.entityId) ||
            quotations.some((q) => q.id === log.entityId)
        )
        .slice(0, 15);

      return {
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
      };
    },
    listProjects(userId) {
      return getDb().projects.filter((p) => p.clientUserId === userId).map(sanitizeProjectForClient);
    },
    listQuotations(userId, email) {
      const lowerEmail = email.toLowerCase();
      return getDb().quotations
        .filter(
          (q) =>
            (q.clientUserId === userId || q.clientEmail?.toLowerCase() === lowerEmail) &&
            q.status !== 'DRAFT' &&
            q.status !== 'QUOTATION_PREPARED'
        )
        .map(sanitizeQuotationForClient);
    },
    listTickets(userId) {
      return getDb().supportTickets
        .filter((t) => t.clientUserId === userId)
        .map((t) => ({
          ...t,
          messages: t.messages.filter((m) => !m.isInternalNote),
        }));
    },
    updateProfile(userId, patch) {
      const db = getDb();
      const user = db.users.find((u) => u.id === userId);
      if (!user) throw new RepositoryError(404, 'User profile not found');
      user.fullName = patch.fullName;
      user.phone = patch.phone;
      if (patch.country !== undefined) user.country = patch.country;
      user.organizationName = patch.organizationName;
      if (patch.mfaEnabled !== undefined) user.mfaEnabled = patch.mfaEnabled;

      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'CLIENT_PROFILE_UPDATED',
        entityType: 'User',
        entityId: user.id,
        summary: `Profile updated for ${user.email}`,
      });
      saveDb(db);
      return stripUserSecret(user);
    },
    markNotificationsRead(userId) {
      const db = getDb();
      for (const n of db.notifications) {
        if (n.recipientUserId === userId) n.isRead = true;
      }
      saveDb(db);
    },
    cancelServiceRequest(requestId, actor) {
      const db = getDb();
      const sr = db.serviceRequests.find((r) => r.id === requestId);
      if (!sr) throw new RepositoryError(404, 'Service request not found');
      if (sr.clientUserId !== actor.userId && sr.email.toLowerCase() !== actor.email.toLowerCase()) {
        throw new RepositoryError(403, 'Access denied');
      }
      if (!['SUBMITTED', 'UNDER_REVIEW', 'QUOTATION_SENT'].includes(sr.status)) {
        throw new RepositoryError(400, 'Only pre-production requests can be cancelled');
      }
      sr.status = 'CANCELLED';
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: 'REQUEST_CANCELLED_BY_CLIENT',
        entityType: 'ServiceRequest',
        entityId: sr.id,
        summary: `${sr.referenceNumber} cancelled by client`,
      });
      saveDb(db);
      return sanitizeRequestForClient(sr);
    },
    respondToQuotation(quotationId, actor, input) {
      const db = getDb();
      const quote = db.quotations.find((q) => q.id === quotationId);
      if (!quote) throw new RepositoryError(404, 'Quotation not found');
      if (
        quote.clientUserId !== actor.userId &&
        quote.clientEmail?.toLowerCase() !== actor.email.toLowerCase()
      ) {
        throw new RepositoryError(403, 'Access denied');
      }

      const isAccepted = input.decision === 'APPROVED' || input.decision === 'ACCEPTED';
      quote.status = isAccepted ? 'ACCEPTED' : input.decision;
      if (input.clarificationNote) {
        quote.clarificationNote = input.clarificationNote;
      }

      if (isAccepted) {
        quote.acceptedAt = new Date().toISOString();
        quote.acceptedByEmail = actor.email;
        const linkedReq = db.serviceRequests.find((r) => r.id === quote.serviceRequestId);
        if (linkedReq) linkedReq.status = 'APPROVED';

        const existingProj = db.projects.find(
          (p) => p.clientUserId === actor.userId && p.title.en === quote.title
        );
        if (!existingProj) {
          const prjRef = generateReferenceNumber('PRJ');
          const now = new Date().toISOString();
          db.projects.unshift({
            id: generateEntityId('prj'),
            referenceNumber: prjRef,
            clientUserId: actor.userId,
            clientName: actor.fullName,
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
                name: `${quote.referenceNumber}-Approved-Proposal.html`,
                category: 'PROPOSAL',
                sizeLabel: 'Branded Summary',
                summary: `Approved quotation ${quote.referenceNumber} (${quote.currency} ${quote.totalAmount.toFixed(2)}) signed off by ${actor.email} on ${now}.`,
                uploadedBy: 'AFRINOVERA System',
                createdAt: now,
              },
            ],
            updates: [
              {
                id: generateEntityId('upd'),
                authorName: 'AFRINOVERA PM',
                title: 'Quotation Accepted',
                message: `Project ${prjRef} initialized following acceptance of ${quote.referenceNumber} by ${actor.email}.`,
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
        message: `${quote.referenceNumber} marked ${quote.status} by ${actor.fullName}`,
        category: 'QUOTATION',
        link: '/admin',
      });
      recordEmailDispatch(
        db,
        db.settings.quotesEmail,
        `Quotation ${quote.referenceNumber} ${quote.status}`,
        'quotation-client-response'
      );
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: `QUOTATION_${quote.status}`,
        entityType: 'Quotation',
        entityId: quote.id,
        summary: `${quote.referenceNumber} marked ${quote.status} by ${actor.email}`,
      });
      saveDb(db);
      return sanitizeQuotationForClient(quote);
    },
    getAuthorizedQuotation(quotationId, actor) {
      const quote = getDb().quotations.find((q) => q.id === quotationId);
      if (!quote) throw new RepositoryError(404, 'Quotation not found');
      const isStaff = actor.roles.some((r) => r !== 'CLIENT');
      if (
        !isStaff &&
        quote.clientUserId !== actor.userId &&
        quote.clientEmail?.toLowerCase() !== actor.email.toLowerCase()
      ) {
        throw new RepositoryError(403, 'Access denied');
      }
      return quote;
    },
    postProjectMessage(projectId, actor, body) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      if (project.clientUserId !== actor.userId) {
        throw new RepositoryError(403, 'Access denied');
      }
      project.messages = project.messages || [];
      project.messages.push({
        id: generateEntityId('pmsg'),
        senderName: actor.fullName,
        senderRole: 'CLIENT',
        body,
        isInternalNote: false,
        createdAt: new Date().toISOString(),
      });
      project.updatedAt = new Date().toISOString();
      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: 'New Project Message',
        message: `${project.referenceNumber}: Message from ${actor.fullName}`,
        category: 'PROJECT',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: 'PROJECT_CLIENT_MESSAGE',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} client message posted`,
      });
      saveDb(db);
      return sanitizeProjectForClient(project);
    },
    getAuthorizedProjectFile(projectId, fileId, actor) {
      const project = getDb().projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      const isStaff = actor.roles.some((r) => r !== 'CLIENT');
      if (!isStaff && project.clientUserId !== actor.userId) {
        throw new RepositoryError(403, 'Access denied');
      }
      const file = (project.files || []).find((f) => f.id === fileId);
      if (!file) throw new RepositoryError(404, 'Document not found');
      return { project, file };
    },
    createSupportTicket(actor, input) {
      const db = getDb();
      const referenceNumber = generateReferenceNumber('TKT');
      const now = new Date().toISOString();
      const ticket = {
        id: generateEntityId('tkt'),
        referenceNumber,
        clientUserId: actor.userId,
        clientName: actor.fullName,
        category: input.category,
        priority: input.priority,
        subject: input.subject,
        attachmentNames: input.attachmentNames || [],
        status: 'OPEN' as const,
        messages: [
          {
            id: generateEntityId('msg'),
            senderName: actor.fullName,
            senderRole: 'CLIENT',
            body: input.message,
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
        message: `${referenceNumber} (${input.priority}): ${input.subject}`,
        category: 'SUPPORT',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: 'SUPPORT_TICKET_OPENED',
        entityType: 'SupportTicket',
        entityId: ticket.id,
        summary: `${referenceNumber}: ${input.subject}`,
      });
      saveDb(db);
      return ticket;
    },
    replySupportTicket(ticketId, actor, body) {
      const db = getDb();
      const ticket = db.supportTickets.find((t) => t.id === ticketId);
      if (!ticket) throw new RepositoryError(404, 'Ticket not found');
      if (ticket.clientUserId !== actor.userId) {
        throw new RepositoryError(403, 'Access denied');
      }
      ticket.messages.push({
        id: generateEntityId('msg'),
        senderName: actor.fullName,
        senderRole: 'CLIENT',
        body,
        isInternalNote: false,
        createdAt: new Date().toISOString(),
      });
      ticket.status = 'OPEN';
      ticket.updatedAt = new Date().toISOString();
      pushNotification(db, {
        recipientUserId: 'ADMIN_GROUP',
        title: 'Support Ticket Client Reply',
        message: `${ticket.referenceNumber} updated by ${actor.fullName}`,
        category: 'SUPPORT',
        link: '/admin',
      });
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: 'SUPPORT_TICKET_CLIENT_REPLIED',
        entityType: 'SupportTicket',
        entityId: ticket.id,
        summary: `${ticket.referenceNumber} client reply posted`,
      });
      saveDb(db);
      return {
        ...ticket,
        messages: ticket.messages.filter((m) => !m.isInternalNote),
      };
    },
  };

  const admin: AdminRepository = {
    getOverview() {
      const db = getDb();
      const serviceDemandMap: Record<string, number> = {};
      for (const sr of db.serviceRequests) {
        serviceDemandMap[sr.serviceSlug] = (serviceDemandMap[sr.serviceSlug] || 0) + 1;
      }

      const countryBreakdownMap: Record<string, number> = {};
      for (const item of [...db.inquiries, ...db.serviceRequests, ...db.consultations]) {
        const country = item.country || 'Unspecified';
        countryBreakdownMap[country] = (countryBreakdownMap[country] || 0) + 1;
      }

      const sentQuotesCount = db.quotations.filter((q) => q.status !== 'DRAFT').length;
      const acceptedQuotesCount = db.quotations.filter(
        (q) => q.status === 'ACCEPTED' || q.status === 'APPROVED'
      ).length;

      return {
        stats: {
          totalClients: db.users.filter((u) => u.roles.includes('CLIENT')).length,
          totalInquiries: db.inquiries.length + db.consultations.length,
          newQuoteRequests: db.serviceRequests.filter((r) => r.status === 'SUBMITTED').length,
          pendingQuotations: db.quotations.filter((q) =>
            ['SENT', 'QUOTATION_PREPARED', 'INFORMATION_REQUIRED'].includes(q.status)
          ).length,
          activeProjects: db.projects.filter((p) =>
            ['APPROVED', 'PLANNING', 'IN_PROGRESS', 'TESTING'].includes(p.status)
          ).length,
          completedProjects: db.projects.filter((p) => p.status === 'COMPLETED').length,
          openTickets: db.supportTickets.filter((t) => t.status !== 'CLOSED' && t.status !== 'RESOLVED').length,
          upcomingAppointments: db.consultations.filter((c) =>
            ['REQUESTED', 'CONFIRMED', 'RESCHEDULED'].includes(c.status)
          ).length,
          openVacancies: db.jobVacancies.filter((v) => v.isPublished).length,
          pendingApplications: db.jobApplications.filter(
            (a) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW'
          ).length,
          pendingPartnerships: db.partnershipApplications.filter(
            (p) => p.status === 'SUBMITTED' || p.status === 'UNDER_REVIEW'
          ).length,
        },
        analytics: {
          serviceDemand: Object.entries(serviceDemandMap).map(([serviceSlug, count]) => ({
            serviceSlug,
            count,
          })),
          countryDistribution: Object.entries(countryBreakdownMap).map(([country, count]) => ({
            country,
            count,
          })),
          quotationConversionPercent:
            sentQuotesCount > 0 ? Math.round((acceptedQuotesCount / sentQuotesCount) * 100) : 0,
          sentQuotations: sentQuotesCount,
          acceptedQuotations: acceptedQuotesCount,
          consentRecordsCount: db.consentRecords.length,
          emailsDispatchedCount: db.emailLogs.length,
        },
        requests: db.serviceRequests,
        inquiries: db.inquiries,
        consultations: db.consultations,
        quotations: db.quotations,
        projects: db.projects,
        tickets: db.supportTickets,
        clients: db.users.map(stripUserSecret),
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
      };
    },
    getLeads() {
      const db = getDb();
      return {
        inquiries: db.inquiries,
        serviceRequests: db.serviceRequests,
        consultations: db.consultations,
      };
    },
    getCustomers() {
      return getDb().users.filter((u) => u.roles.includes('CLIENT')).map(stripUserSecret);
    },
    getProjects() {
      return getDb().projects;
    },
    getQuotations() {
      return getDb().quotations;
    },
    getUsers() {
      return getDb().users.map(stripUserSecret);
    },
    updateRequestStatus(requestId, actorName, patch) {
      const db = getDb();
      const sr = db.serviceRequests.find((r) => r.id === requestId);
      if (!sr) throw new RepositoryError(404, 'Service request not found');
      sr.status = patch.status;
      if (patch.assignedStaffName !== undefined) {
        const cleaned = patch.assignedStaffName.trim();
        sr.assignedStaffName = cleaned.length > 0 ? cleaned : undefined;
      }
      if (patch.internalNotes !== undefined) sr.internalNotes = patch.internalNotes;
      if (patch.followUpDate !== undefined) {
        const cleanedDate = patch.followUpDate.trim();
        sr.followUpDate = cleanedDate.length > 0 ? cleanedDate : undefined;
      }
      appendAuditLog(db, {
        actorName,
        action: 'REQUEST_UPDATED',
        entityType: 'ServiceRequest',
        entityId: sr.id,
        summary: `${sr.referenceNumber} -> ${patch.status}${sr.assignedStaffName ? ` (Assigned: ${sr.assignedStaffName})` : ''}`,
      });
      saveDb(db);
      return sr;
    },
    updateInquiryStatus(inquiryId, actorName, patch) {
      const db = getDb();
      const inq = db.inquiries.find((i) => i.id === inquiryId);
      if (!inq) throw new RepositoryError(404, 'Inquiry not found');
      inq.status = patch.status;
      if (patch.assignedStaffName !== undefined) {
        const cleaned = patch.assignedStaffName.trim();
        inq.assignedStaffName = cleaned.length > 0 ? cleaned : undefined;
      }
      if (patch.internalNotes !== undefined) inq.internalNotes = patch.internalNotes;
      if (patch.followUpDate !== undefined) {
        const cleanedDate = patch.followUpDate.trim();
        inq.followUpDate = cleanedDate.length > 0 ? cleanedDate : undefined;
      }
      appendAuditLog(db, {
        actorName,
        action: 'INQUIRY_UPDATED',
        entityType: 'Inquiry',
        entityId: inq.id,
        summary: `${inq.referenceNumber} marked ${patch.status}${inq.assignedStaffName ? ` (Assigned: ${inq.assignedStaffName})` : ''}`,
      });
      saveDb(db);
      return inq;
    },
    updateConsultation(consultationId, actorName, patch) {
      const db = getDb();
      const c = db.consultations.find((item) => item.id === consultationId);
      if (!c) throw new RepositoryError(404, 'Consultation not found');
      c.status = patch.status;
      if (patch.preferredDate) c.preferredDate = patch.preferredDate;
      if (patch.assignedStaffName !== undefined) {
        const cleaned = patch.assignedStaffName.trim();
        c.assignedStaffName = cleaned.length > 0 ? cleaned : undefined;
      }
      recordEmailDispatch(
        db,
        c.email,
        `Consultation ${c.referenceNumber} Updated (${c.status})`,
        'consultation-update'
      );
      appendAuditLog(db, {
        actorName,
        action: 'APPOINTMENT_UPDATED',
        entityType: 'Consultation',
        entityId: c.id,
        summary: `${c.referenceNumber} -> ${c.status}${c.assignedStaffName ? ` (Assigned: ${c.assignedStaffName})` : ''}`,
      });
      saveDb(db);
      return c;
    },
    createQuotation(actorName, input) {
      const db = getDb();
      const items = input.items.map((it) => ({
        ...it,
        lineTotal: it.quantity * it.unitPrice,
      }));
      const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
      const totalAmount = Math.max(0, subtotal + input.taxAmount - input.discountAmount);
      const referenceNumber = generateReferenceNumber('QT');

      const linkedRequest = input.serviceRequestId
        ? db.serviceRequests.find(
            (r) => r.id === input.serviceRequestId || r.referenceNumber === input.serviceRequestId
          )
        : undefined;

      const clientEmail = input.clientEmail || linkedRequest?.email;
      const clientUser = clientEmail
        ? db.users.find((u) => u.email === clientEmail.toLowerCase())
        : undefined;

      const quotation: QuotationRecord = {
        id: generateEntityId('qt'),
        referenceNumber,
        clientUserId: linkedRequest?.clientUserId || clientUser?.id,
        clientEmail,
        serviceRequestId: linkedRequest?.id,
        title: input.title,
        currency: input.currency,
        items,
        subtotal,
        taxAmount: input.taxAmount,
        discountAmount: input.discountAmount,
        totalAmount,
        validUntil: input.validUntil,
        notes: input.notes,
        internalNotes: input.internalNotes,
        revisionCount: 1,
        status: input.sendImmediately ? 'SENT' : 'QUOTATION_PREPARED',
        createdAt: new Date().toISOString(),
      };

      db.quotations.unshift(quotation);
      if (linkedRequest && input.sendImmediately) {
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
      if (clientEmail && input.sendImmediately) {
        recordEmailDispatch(db, clientEmail, `AFRINOVERA Quotation ${referenceNumber}`, 'quotation-sent');
      }

      appendAuditLog(db, {
        actorName,
        action: 'QUOTATION_CREATED',
        entityType: 'Quotation',
        entityId: quotation.id,
        summary: `${referenceNumber} (${quotation.currency} ${totalAmount.toFixed(2)})`,
      });
      saveDb(db);
      return quotation;
    },
    updateQuotationStatus(quotationId, actorName, patch) {
      const db = getDb();
      const q = db.quotations.find((item) => item.id === quotationId);
      if (!q) throw new RepositoryError(404, 'Quotation not found');
      q.status = patch.status;
      if (patch.internalNotes !== undefined) q.internalNotes = patch.internalNotes;
      appendAuditLog(db, {
        actorName,
        action: 'QUOTATION_STATUS_UPDATED',
        entityType: 'Quotation',
        entityId: q.id,
        summary: `${q.referenceNumber} -> ${patch.status}`,
      });
      saveDb(db);
      return q;
    },
    createProject(actorName, input) {
      const db = getDb();
      const now = new Date().toISOString();
      const clientUser = input.clientEmail
        ? db.users.find((u) => u.email === input.clientEmail!.toLowerCase())
        : undefined;
      const ref = generateReferenceNumber('PRJ');
      const project: ProjectRecord = {
        id: generateEntityId('prj'),
        referenceNumber: ref,
        clientUserId: clientUser?.id,
        clientName: clientUser?.fullName,
        slug: `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`,
        title: { en: input.title },
        summary: { en: input.summary },
        category: input.category,
        projectType: input.projectType,
        technologies: input.technologies,
        status: 'PLANNING' as ProjectStatus,
        progressPercent: 10,
        deadline: input.deadline,
        assignedTeam: [actorName],
        isPublicPortfolio: false,
        clientDisplayConsent: false,
        isFeatured: false,
        milestones: [],
        messages: [],
        files: [],
        updates: [
          {
            id: generateEntityId('upd'),
            authorName: actorName,
            title: 'Project Created',
            message: `${ref} initialized in ${input.projectType} workspace.`,
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      db.projects.unshift(project);
      appendAuditLog(db, {
        actorName,
        action: 'PROJECT_CREATED',
        entityType: 'Project',
        entityId: project.id,
        summary: `${ref}: ${input.title}`,
      });
      saveDb(db);
      return project;
    },
    updateProjectStatus(projectId, actorName, patch) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      project.status = patch.status;
      project.progressPercent = patch.progressPercent;
      if (patch.deadline !== undefined) project.deadline = patch.deadline;
      project.updatedAt = new Date().toISOString();

      if (patch.updateMessage?.trim()) {
        project.updates.unshift({
          id: generateEntityId('upd'),
          authorName: actorName,
          title: `Stage: ${patch.status.replace(/_/g, ' ')}`,
          message: patch.updateMessage.trim(),
          createdAt: new Date().toISOString(),
        });
      }
      if (project.clientUserId) {
        pushNotification(db, {
          recipientUserId: project.clientUserId,
          title: 'Project Status Updated',
          message: `${project.referenceNumber} is now ${patch.status.replace(/_/g, ' ')} (${patch.progressPercent}%).`,
          category: 'PROJECT',
          link: '/client',
        });
      }
      appendAuditLog(db, {
        actorName,
        action: 'PROJECT_STATUS_UPDATED',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} -> ${patch.status} (${patch.progressPercent}%)`,
      });
      saveDb(db);
      return project;
    },
    postProjectMessage(projectId, actor, input) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      const now = new Date().toISOString();
      project.messages = project.messages || [];
      project.messages.push({
        id: generateEntityId('pmsg'),
        senderName: actor.fullName,
        senderRole: actor.role || 'PROJECT_MANAGER',
        body: input.body,
        isInternalNote: input.isInternalNote,
        createdAt: now,
      });
      project.updatedAt = now;
      if (!input.isInternalNote && project.clientUserId) {
        pushNotification(db, {
          recipientUserId: project.clientUserId,
          title: 'New Project Message',
          message: `${project.referenceNumber}: Message from ${actor.fullName}.`,
          category: 'PROJECT',
          link: '/client',
        });
      }
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: input.isInternalNote ? 'PROJECT_INTERNAL_NOTE' : 'PROJECT_STAFF_MESSAGE',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} (${input.isInternalNote ? 'Internal note' : 'Client-visible reply'})`,
      });
      saveDb(db);
      return project;
    },
    addProjectMilestone(projectId, input) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      project.milestones = project.milestones || [];
      project.milestones.push({
        id: generateEntityId('ms'),
        title: input.title,
        dueDate: input.dueDate,
        status: 'PENDING',
      });
      project.updatedAt = new Date().toISOString();
      saveDb(db);
      return project;
    },
    updateProjectMilestone(projectId, milestoneId, status) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      const ms = (project.milestones || []).find((m) => m.id === milestoneId);
      if (!ms) throw new RepositoryError(404, 'Milestone not found');
      ms.status = status;
      project.updatedAt = new Date().toISOString();
      saveDb(db);
      return project;
    },
    addProjectFile(projectId, actorName, input) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      project.files = project.files || [];
      project.files.unshift({
        id: generateEntityId('file'),
        name: input.name,
        category: input.category,
        sizeLabel: 'Verified Document',
        summary: input.summary,
        uploadedBy: actorName,
        createdAt: new Date().toISOString(),
      });
      appendAuditLog(db, {
        actorName,
        action: 'PROJECT_FILE_ADDED',
        entityType: 'Project',
        entityId: project.id,
        summary: `Added document "${input.name}" to ${project.referenceNumber}`,
      });
      saveDb(db);
      return project;
    },
    updatePortfolioVisibility(projectId, actorName, patch) {
      const db = getDb();
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) throw new RepositoryError(404, 'Project not found');
      if (patch.isPublicPortfolio && !patch.clientDisplayConsent) {
        throw new RepositoryError(
          400,
          'Explicit clientDisplayConsent is required before publishing to the public portfolio.'
        );
      }
      project.isPublicPortfolio = patch.isPublicPortfolio;
      project.clientDisplayConsent = patch.clientDisplayConsent;
      if (patch.projectType) project.projectType = patch.projectType;
      if (patch.isFeatured !== undefined) project.isFeatured = patch.isFeatured;
      project.updatedAt = new Date().toISOString();

      appendAuditLog(db, {
        actorName,
        action: 'PORTFOLIO_VISIBILITY_UPDATED',
        entityType: 'Project',
        entityId: project.id,
        summary: `${project.referenceNumber} public=${project.isPublicPortfolio} type=${project.projectType}`,
      });
      saveDb(db);
      return project;
    },
    replyToSupportTicket(ticketId, actor, input) {
      const db = getDb();
      const ticket = db.supportTickets.find((t) => t.id === ticketId);
      if (!ticket) throw new RepositoryError(404, 'Ticket not found');
      ticket.messages.push({
        id: generateEntityId('msg'),
        senderName: actor.fullName,
        senderRole: actor.role || 'SUPPORT_STAFF',
        body: input.body,
        isInternalNote: input.isInternalNote,
        createdAt: new Date().toISOString(),
      });
      if (input.status) ticket.status = input.status;
      if (input.assignedStaffName !== undefined) ticket.assignedStaffName = input.assignedStaffName;
      ticket.updatedAt = new Date().toISOString();

      if (!input.isInternalNote) {
        pushNotification(db, {
          recipientUserId: ticket.clientUserId,
          title: 'Support Ticket Updated',
          message: `${ticket.referenceNumber} has a new response from ${actor.fullName}.`,
          category: 'SUPPORT',
          link: '/client',
        });
      }
      appendAuditLog(db, {
        actorName: actor.fullName,
        action: 'SUPPORT_TICKET_REPLIED',
        entityType: 'SupportTicket',
        entityId: ticket.id,
        summary: `${ticket.referenceNumber} (${input.isInternalNote ? 'Internal note' : 'Client reply'})`,
      });
      saveDb(db);
      return ticket;
    },
    createBlogPost(actorName, input) {
      const db = getDb();
      if (db.blogPosts.some((p) => p.slug === input.slug)) {
        throw new RepositoryError(409, 'An article with this slug already exists');
      }
      const post: BlogPostRecord = {
        id: generateEntityId('post'),
        slug: input.slug,
        categorySlug: input.categorySlug,
        categoryName: { en: input.categorySlug.replace(/-/g, ' ') },
        authorName: actorName,
        title: { en: input.titleEn },
        excerpt: { en: input.excerptEn },
        content: { en: input.contentEn },
        tags: input.tags,
        coverImageUrl: '/src/assets/images/insight_cybersecurity_1795542910195.jpg',
        readTime: `${Math.max(2, Math.ceil(input.contentEn.split(/\s+/).length / 180))} min read`,
        status: input.status,
        isPublished: input.status === 'PUBLISHED',
        scheduledFor: input.scheduledFor,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
        publishedAt: new Date().toISOString(),
      };
      db.blogPosts.unshift(post);
      appendAuditLog(db, {
        actorName,
        action: 'ARTICLE_CREATED',
        entityType: 'BlogPost',
        entityId: post.id,
        summary: `Created "${input.titleEn}" (${post.status})`,
      });
      saveDb(db);
      return post;
    },
    updateBlogPost(postId, actorName, patch) {
      const db = getDb();
      const post = db.blogPosts.find((p) => p.id === postId);
      if (!post) throw new RepositoryError(404, 'Article not found');
      if (patch.slug && patch.slug !== post.slug) {
        if (db.blogPosts.some((p) => p.id !== postId && p.slug === patch.slug)) {
          throw new RepositoryError(409, 'An article with this slug already exists');
        }
        post.slug = patch.slug;
      }
      if (patch.categorySlug) {
        post.categorySlug = patch.categorySlug;
        post.categoryName = { ...post.categoryName, en: patch.categorySlug.replace(/-/g, ' ') };
      }
      if (patch.titleEn !== undefined) post.title = { ...post.title, en: patch.titleEn };
      if (patch.excerptEn !== undefined) post.excerpt = { ...post.excerpt, en: patch.excerptEn };
      if (patch.contentEn !== undefined) {
        post.content = { ...post.content, en: patch.contentEn };
        post.readTime = `${Math.max(2, Math.ceil(patch.contentEn.split(/\s+/).length / 180))} min read`;
      }
      if (patch.tags !== undefined) post.tags = patch.tags;
      if (patch.status !== undefined) {
        post.status = patch.status;
        post.isPublished = patch.status === 'PUBLISHED';
      }
      if (patch.scheduledFor !== undefined) post.scheduledFor = patch.scheduledFor || undefined;
      if (patch.seoTitle !== undefined) post.seoTitle = patch.seoTitle || undefined;
      if (patch.seoDescription !== undefined) post.seoDescription = patch.seoDescription || undefined;

      appendAuditLog(db, {
        actorName,
        action: 'ARTICLE_UPDATED',
        entityType: 'BlogPost',
        entityId: post.id,
        summary: `Updated "${post.title.en}" (${post.status || (post.isPublished ? 'PUBLISHED' : 'DRAFT')})`,
      });
      saveDb(db);
      return post;
    },
    updateBlogPostStatus(postId, actorName, status) {
      const db = getDb();
      const post = db.blogPosts.find((p) => p.id === postId);
      if (!post) throw new RepositoryError(404, 'Article not found');
      post.status = status;
      post.isPublished = status === 'PUBLISHED';
      appendAuditLog(db, {
        actorName,
        action: 'ARTICLE_STATUS_UPDATED',
        entityType: 'BlogPost',
        entityId: post.id,
        summary: `"${post.title.en}" set to ${post.status}`,
      });
      saveDb(db);
      return post;
    },
    deleteBlogPost(postId, actorName) {
      const db = getDb();
      const idx = db.blogPosts.findIndex((p) => p.id === postId);
      if (idx === -1) throw new RepositoryError(404, 'Article not found');
      const [removed] = db.blogPosts.splice(idx, 1);
      appendAuditLog(db, {
        actorName,
        action: 'ARTICLE_DELETED',
        entityType: 'BlogPost',
        entityId: postId,
        summary: `Deleted article "${removed.title.en}"`,
      });
      saveDb(db);
    },
    createFaq(actorName, input) {
      const db = getDb();
      const faq = {
        id: generateEntityId('faq'),
        category: input.category,
        question: { en: input.questionEn },
        answer: { en: input.answerEn },
        isPublished: true,
      };
      db.faqs.unshift(faq);
      appendAuditLog(db, {
        actorName,
        action: 'FAQ_ADDED',
        entityType: 'FAQ',
        entityId: faq.id,
        summary: `Added FAQ in ${input.category}`,
      });
      saveDb(db);
      return faq;
    },
    updateFaq(faqId, actorName, patch) {
      const db = getDb();
      const faq = db.faqs.find((f) => f.id === faqId);
      if (!faq) throw new RepositoryError(404, 'FAQ not found');
      if (patch.category !== undefined) faq.category = patch.category;
      if (patch.questionEn !== undefined) faq.question = { ...faq.question, en: patch.questionEn };
      if (patch.answerEn !== undefined) faq.answer = { ...faq.answer, en: patch.answerEn };
      if (patch.isPublished !== undefined) faq.isPublished = patch.isPublished;
      appendAuditLog(db, {
        actorName,
        action: 'FAQ_UPDATED',
        entityType: 'FAQ',
        entityId: faq.id,
        summary: `Updated FAQ "${faq.question.en}"`,
      });
      saveDb(db);
      return faq;
    },
    deleteFaq(faqId, actorName) {
      const db = getDb();
      const idx = db.faqs.findIndex((f) => f.id === faqId);
      if (idx === -1) throw new RepositoryError(404, 'FAQ not found');
      const [removed] = db.faqs.splice(idx, 1);
      appendAuditLog(db, {
        actorName,
        action: 'FAQ_DELETED',
        entityType: 'FAQ',
        entityId: faqId,
        summary: `Deleted FAQ "${removed.question.en}"`,
      });
      saveDb(db);
    },
    createVacancy(actorName, input) {
      const db = getDb();
      const vacancy = {
        id: generateEntityId('vac'),
        slug: `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`,
        title: input.title,
        department: input.department,
        employmentType: input.employmentType,
        location: input.location,
        summary: input.summary,
        responsibilities: ['Collaborate with AFRINOVERA project & engineering leads on client deliverables'],
        requirements: ['Demonstrated technical skills and commitment to engineering reliability'],
        isPublished: true,
        createdAt: new Date().toISOString(),
      };
      db.jobVacancies.unshift(vacancy);
      appendAuditLog(db, {
        actorName,
        action: 'VACANCY_PUBLISHED',
        entityType: 'JobVacancy',
        entityId: vacancy.id,
        summary: `Published vacancy: ${vacancy.title}`,
      });
      saveDb(db);
      return vacancy;
    },
    updateVacancy(vacancyId, actorName, patch) {
      const db = getDb();
      const vac = db.jobVacancies.find((v) => v.id === vacancyId);
      if (!vac) throw new RepositoryError(404, 'Vacancy not found');
      if (patch.isPublished !== undefined) vac.isPublished = patch.isPublished;
      if (patch.title !== undefined) vac.title = patch.title;
      if (patch.department !== undefined) vac.department = patch.department;
      if (patch.location !== undefined) vac.location = patch.location;
      if (patch.summary !== undefined) vac.summary = patch.summary;
      appendAuditLog(db, {
        actorName,
        action: 'VACANCY_UPDATED',
        entityType: 'JobVacancy',
        entityId: vac.id,
        summary: `Updated vacancy "${vac.title}" (published=${vac.isPublished})`,
      });
      saveDb(db);
      return vac;
    },
    deleteVacancy(vacancyId, actorName) {
      const db = getDb();
      const idx = db.jobVacancies.findIndex((v) => v.id === vacancyId);
      if (idx === -1) throw new RepositoryError(404, 'Vacancy not found');
      const [removed] = db.jobVacancies.splice(idx, 1);
      appendAuditLog(db, {
        actorName,
        action: 'VACANCY_DELETED',
        entityType: 'JobVacancy',
        entityId: vacancyId,
        summary: `Deleted vacancy "${removed.title}"`,
      });
      saveDb(db);
    },
    updateJobApplicationStatus(applicationId, actorName, status, internalNotes) {
      const db = getDb();
      const appItem = db.jobApplications.find((a) => a.id === applicationId);
      if (!appItem) throw new RepositoryError(404, 'Application not found');
      appItem.status = status;
      if (internalNotes !== undefined) appItem.internalNotes = internalNotes;
      appendAuditLog(db, {
        actorName,
        action: 'APPLICATION_STATUS_UPDATED',
        entityType: 'JobApplication',
        entityId: appItem.id,
        summary: `${appItem.referenceNumber} -> ${status}`,
      });
      saveDb(db);
      return appItem;
    },
    updatePartnershipStatus(partnershipId, actorName, status, patch) {
      const db = getDb();
      const ptr = db.partnershipApplications.find((p) => p.id === partnershipId);
      if (!ptr) throw new RepositoryError(404, 'Partnership application not found');
      ptr.status = status;
      if (patch?.assignedStaffName !== undefined) {
        const cleaned = patch.assignedStaffName.trim();
        ptr.assignedStaffName = cleaned.length > 0 ? cleaned : undefined;
      }
      if (patch?.internalNotes !== undefined) ptr.internalNotes = patch.internalNotes;
      appendAuditLog(db, {
        actorName,
        action: 'PARTNERSHIP_STATUS_UPDATED',
        entityType: 'PartnershipApplication',
        entityId: ptr.id,
        summary: `${ptr.referenceNumber} -> ${status}${ptr.assignedStaffName ? ` (Assigned: ${ptr.assignedStaffName})` : ''}`,
      });
      saveDb(db);
      return ptr;
    },
    createUser(actorName, input) {
      const db = getDb();
      const email = input.email.toLowerCase();
      if (db.users.some((u) => u.email === email)) {
        throw new RepositoryError(409, 'A user with this email already exists.');
      }
      const user: UserRecord = {
        id: generateEntityId('usr'),
        email,
        fullName: input.fullName,
        department: input.department,
        passwordHash: input.passwordHash,
        roles: [input.role],
        status: 'ACTIVE',
        emailVerified: true,
        mfaEnabled: false,
        createdAt: new Date().toISOString(),
      };
      db.users.unshift(user);
      appendAuditLog(db, {
        actorName,
        action: 'USER_CREATED_BY_ADMIN',
        entityType: 'User',
        entityId: user.id,
        summary: `Created ${input.role} account for ${email}`,
      });
      saveDb(db);
      return stripUserSecret(user);
    },
    updateUser(userId, actorName, patch) {
      const db = getDb();
      const user = db.users.find((u) => u.id === userId);
      if (!user) throw new RepositoryError(404, 'User not found');
      if (patch.role) {
        user.roles = [patch.role];
        appendAuditLog(db, {
          actorName,
          action: 'ROLE_CHANGED',
          entityType: 'User',
          entityId: user.id,
          summary: `Role updated to ${patch.role} for ${user.email}`,
        });
      }
      if (patch.status) {
        user.status = patch.status;
        appendAuditLog(db, {
          actorName,
          action: 'USER_STATUS_UPDATED',
          entityType: 'User',
          entityId: user.id,
          summary: `${user.email} status set to ${patch.status}`,
        });
      }
      saveDb(db);
      return stripUserSecret(user);
    },
    updatePrivacyRequestStatus(requestId, actorName, status) {
      const db = getDb();
      const dsr = db.dataSubjectRequests.find((d) => d.id === requestId);
      if (!dsr) throw new RepositoryError(404, 'Privacy request not found');
      dsr.status = status;
      appendAuditLog(db, {
        actorName,
        action: 'PRIVACY_REQUEST_UPDATED',
        entityType: 'DataSubjectRequest',
        entityId: dsr.id,
        summary: `${dsr.referenceNumber} -> ${status}`,
      });
      saveDb(db);
      return dsr;
    },
    updateSettings(actorName, patch) {
      const db = getDb();
      db.settings = { ...db.settings, ...patch };
      appendAuditLog(db, {
        actorName,
        action: 'COMPANY_SETTINGS_UPDATED',
        entityType: 'CompanySettings',
        entityId: '1',
        summary: 'Updated corporate contact and visibility settings',
      });
      saveDb(db);
      return db.settings;
    },
  };

  return {
    driverName: 'json-store',
    catalog,
    crm,
    auth,
    client,
    admin,
  };
}
