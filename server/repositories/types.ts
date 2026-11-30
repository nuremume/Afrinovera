import type {
  ActivityLogRecord,
  BlogPostRecord,
  CompanySettingsRecord,
  ConsultationRecord,
  DataSubjectRequestRecord,
  EmailLogRecord,
  FaqRecord,
  IndustryRecord,
  InquiryRecord,
  JobApplicationRecord,
  JobVacancyRecord,
  NotificationRecord,
  PartnershipApplicationRecord,
  ProjectFileRecord,
  ProjectMilestoneRecord,
  ProjectRecord,
  ProjectStatus,
  ProjectType,
  QuotationRecord,
  QuotationStatus,
  ServiceRecord,
  ServiceRequestRecord,
  SupportTicketRecord,
  UserRecord,
} from '../store.ts';

export type StorageDriverName = 'json-store' | 'postgresql';

export class RepositoryError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'RepositoryError';
    this.statusCode = statusCode;
  }
}

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  country?: string;
  organizationName?: string;
  department?: string;
  roles: string[];
  status: 'ACTIVE' | 'SUSPENDED';
  emailVerified: boolean;
  mfaEnabled: boolean;
  createdAt: string;
}

export interface BootstrapSnapshot {
  settings: CompanySettingsRecord;
  services: ServiceRecord[];
  industries: IndustryRecord[];
  featuredProjects: ProjectRecord[];
  latestPosts: BlogPostRecord[];
  faqs: FaqRecord[];
  vacancies: JobVacancyRecord[];
}

export interface ClientDocumentSummary {
  id: string;
  projectId?: string;
  quotationId?: string;
  projectTitle: string;
  referenceNumber: string;
  name: string;
  category: string;
  sizeLabel: string;
  summary: string;
  createdAt: string;
}

export interface ClientDashboardSnapshot {
  emailVerified: boolean;
  mfaEnabled: boolean;
  requests: Omit<ServiceRequestRecord, 'internalNotes'>[];
  quotations: Omit<QuotationRecord, 'internalNotes'>[];
  projects: ProjectRecord[];
  tickets: SupportTicketRecord[];
  consultations: ConsultationRecord[];
  documents: ClientDocumentSummary[];
  notifications: NotificationRecord[];
  recentActivity: ActivityLogRecord[];
}

export interface AdminOverviewSnapshot {
  stats: {
    totalClients: number;
    totalInquiries: number;
    newQuoteRequests: number;
    pendingQuotations: number;
    activeProjects: number;
    completedProjects: number;
    openTickets: number;
    upcomingAppointments: number;
    openVacancies: number;
    pendingApplications: number;
    pendingPartnerships: number;
  };
  analytics: {
    serviceDemand: Array<{ serviceSlug: string; count: number }>;
    countryDistribution: Array<{ country: string; count: number }>;
    quotationConversionPercent: number;
    sentQuotations: number;
    acceptedQuotations: number;
    consentRecordsCount: number;
    emailsDispatchedCount: number;
  };
  requests: ServiceRequestRecord[];
  inquiries: InquiryRecord[];
  consultations: ConsultationRecord[];
  quotations: QuotationRecord[];
  projects: ProjectRecord[];
  tickets: SupportTicketRecord[];
  clients: SafeUser[];
  blogPosts: BlogPostRecord[];
  services: ServiceRecord[];
  industries: IndustryRecord[];
  faqs: FaqRecord[];
  vacancies: JobVacancyRecord[];
  jobApplications: JobApplicationRecord[];
  partnershipApplications: PartnershipApplicationRecord[];
  dataSubjectRequests: DataSubjectRequestRecord[];
  notifications: NotificationRecord[];
  emailLogs: EmailLogRecord[];
  settings: CompanySettingsRecord;
  recentLogs: ActivityLogRecord[];
}

export interface CatalogRepository {
  getBootstrap(): BootstrapSnapshot;
  listPublishedServices(): ServiceRecord[];
  getPublishedServiceBySlug(slug: string): ServiceRecord | undefined;
  listPublishedIndustries(): IndustryRecord[];
  getPublishedIndustryBySlug(slug: string): IndustryRecord | undefined;
  listPublicPortfolio(category?: string): ProjectRecord[];
  listVisibleBlogPosts(filter?: { category?: string; query?: string }): BlogPostRecord[];
  getVisibleBlogPostBySlug(slug: string): BlogPostRecord | undefined;
  listPublishedFaqs(): FaqRecord[];
  listPublishedVacancies(): JobVacancyRecord[];
  getSettings(): CompanySettingsRecord;
}

export interface CrmRepository {
  createQuoteRequest(input: {
    clientUserId?: string;
    fullName: string;
    email: string;
    phone: string;
    country: string;
    organizationName?: string;
    serviceSlug: string;
    title: string;
    description: string;
    additionalRequirements?: string;
    estimatedBudget?: string;
    desiredCompletionDate?: string;
    securityAuthorizationConfirmed?: boolean;
    attachmentNames?: string[];
  }): { referenceNumber: string; request: ServiceRequestRecord };
  createInquiry(input: {
    fullName: string;
    email: string;
    phone?: string;
    country: string;
    organizationName?: string;
    inquiryCategory: string;
    subject: string;
    message: string;
  }): { referenceNumber: string; inquiry: InquiryRecord };
  createConsultation(input: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    organizationName?: string;
    preferredDate: string;
    timezone: string;
    meetingMode: ConsultationRecord['meetingMode'];
    topic: string;
    notes?: string;
  }): { referenceNumber: string; consultation: ConsultationRecord };
  createJobApplication(input: {
    vacancyId?: string;
    vacancyTitle: string;
    fullName: string;
    email: string;
    phone: string;
    country: string;
    portfolioUrl?: string;
    coverNote: string;
    attachmentName?: string;
  }): { referenceNumber: string };
  createPartnershipApplication(input: {
    organizationName: string;
    contactName: string;
    email: string;
    phone: string;
    country: string;
    partnershipType: PartnershipApplicationRecord['partnershipType'];
    proposalSummary: string;
  }): { referenceNumber: string };
  createPrivacyRequest(input: {
    fullName: string;
    email: string;
    country: string;
    requestType: DataSubjectRequestRecord['requestType'];
    details: string;
  }): { referenceNumber: string };
}

export interface AuthRepository {
  getAdminClaim(): { email: string; fullName: string; passwordHash: string; claimedAt: string } | null;
  claimAdmin(input: { email: string; fullName: string; passwordHash: string }): void;
  hasAnyStaffUser(): boolean;
  findUserByEmail(email: string): UserRecord | undefined;
  findUserById(id: string): UserRecord | undefined;
  findStaffUserByEmail(email: string): UserRecord | undefined;
  registerClientUser(input: {
    email: string;
    fullName: string;
    phone?: string;
    country?: string;
    organizationName?: string;
    passwordHash: string;
    verificationToken: string;
    consentAccepted?: boolean;
  }): UserRecord;
  verifyEmailByToken(token: string): UserRecord;
  issueVerificationToken(userId: string, token: string): UserRecord;
  issuePasswordResetToken(email: string, token: string): UserRecord | undefined;
  resetPasswordByToken(token: string, newPasswordHash: string): UserRecord;
  logAuthEvent(entry: {
    actorName: string;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
  }): void;
}

export interface ClientRepository {
  getDashboard(userId: string, email: string, fullName: string): ClientDashboardSnapshot;
  listProjects(userId: string): ProjectRecord[];
  listQuotations(userId: string, email: string): Omit<QuotationRecord, 'internalNotes'>[];
  listTickets(userId: string): SupportTicketRecord[];
  updateProfile(
    userId: string,
    patch: {
      fullName: string;
      phone?: string;
      country?: string;
      organizationName?: string;
      mfaEnabled?: boolean;
    }
  ): SafeUser;
  markNotificationsRead(userId: string): void;
  cancelServiceRequest(requestId: string, actor: { userId: string; email: string; fullName: string }): Omit<ServiceRequestRecord, 'internalNotes'>;
  respondToQuotation(
    quotationId: string,
    actor: { userId: string; email: string; fullName: string },
    input: { decision: 'APPROVED' | 'ACCEPTED' | 'REJECTED' | 'REVISION_REQUESTED'; clarificationNote?: string }
  ): Omit<QuotationRecord, 'internalNotes'>;
  getAuthorizedQuotation(quotationId: string, actor: { userId: string; email: string; roles: string[] }): QuotationRecord;
  postProjectMessage(
    projectId: string,
    actor: { userId: string; fullName: string },
    body: string
  ): ProjectRecord;
  getAuthorizedProjectFile(
    projectId: string,
    fileId: string,
    actor: { userId: string; roles: string[] }
  ): { project: ProjectRecord; file: ProjectFileRecord };
  createSupportTicket(
    actor: { userId: string; fullName: string },
    input: {
      category: SupportTicketRecord['category'];
      priority: SupportTicketRecord['priority'];
      subject: string;
      message: string;
      attachmentNames?: string[];
    }
  ): SupportTicketRecord;
  replySupportTicket(
    ticketId: string,
    actor: { userId: string; fullName: string },
    body: string
  ): SupportTicketRecord;
}

export interface AdminRepository {
  getOverview(): AdminOverviewSnapshot;
  getLeads(): { inquiries: InquiryRecord[]; serviceRequests: ServiceRequestRecord[]; consultations: ConsultationRecord[] };
  getCustomers(): SafeUser[];
  getProjects(): ProjectRecord[];
  getQuotations(): QuotationRecord[];
  getUsers(): SafeUser[];
  updateRequestStatus(
    requestId: string,
    actorName: string,
    patch: { status: ProjectStatus; assignedStaffName?: string; internalNotes?: string; followUpDate?: string }
  ): ServiceRequestRecord;
  updateInquiryStatus(
    inquiryId: string,
    actorName: string,
    patch: { status: InquiryRecord['status']; assignedStaffName?: string; internalNotes?: string; followUpDate?: string }
  ): InquiryRecord;
  updateConsultation(
    consultationId: string,
    actorName: string,
    patch: { status: ConsultationRecord['status']; preferredDate?: string; assignedStaffName?: string }
  ): ConsultationRecord;
  createQuotation(
    actorName: string,
    input: {
      serviceRequestId?: string;
      clientEmail?: string;
      title: string;
      currency: QuotationRecord['currency'];
      taxAmount: number;
      discountAmount: number;
      validUntil?: string;
      notes?: string;
      internalNotes?: string;
      sendImmediately: boolean;
      items: Array<{ description: string; quantity: number; unitPrice: number }>;
    }
  ): QuotationRecord;
  updateQuotationStatus(
    quotationId: string,
    actorName: string,
    patch: { status: QuotationStatus; internalNotes?: string }
  ): QuotationRecord;
  createProject(
    actorName: string,
    input: {
      title: string;
      summary: string;
      category: string;
      clientEmail?: string;
      projectType: ProjectType;
      deadline?: string;
      technologies: string[];
    }
  ): ProjectRecord;
  updateProjectStatus(
    projectId: string,
    actorName: string,
    patch: { status: ProjectStatus; progressPercent: number; updateMessage?: string; deadline?: string }
  ): ProjectRecord;
  postProjectMessage(
    projectId: string,
    actor: { fullName: string; role: string },
    input: { body: string; isInternalNote: boolean }
  ): ProjectRecord;
  addProjectMilestone(projectId: string, input: { title: string; dueDate?: string }): ProjectRecord;
  updateProjectMilestone(
    projectId: string,
    milestoneId: string,
    status: ProjectMilestoneRecord['status']
  ): ProjectRecord;
  addProjectFile(
    projectId: string,
    actorName: string,
    input: { name: string; category: ProjectFileRecord['category']; summary: string }
  ): ProjectRecord;
  updatePortfolioVisibility(
    projectId: string,
    actorName: string,
    patch: {
      isPublicPortfolio: boolean;
      clientDisplayConsent: boolean;
      projectType?: ProjectType;
      isFeatured?: boolean;
    }
  ): ProjectRecord;
  replyToSupportTicket(
    ticketId: string,
    actor: { fullName: string; role: string },
    input: {
      body: string;
      isInternalNote: boolean;
      status?: SupportTicketRecord['status'];
      assignedStaffName?: string;
    }
  ): SupportTicketRecord;
  createBlogPost(
    actorName: string,
    input: {
      slug: string;
      categorySlug: string;
      titleEn: string;
      excerptEn: string;
      contentEn: string;
      tags: string[];
      status: BlogPostRecord['status'];
      scheduledFor?: string;
      seoTitle?: string;
      seoDescription?: string;
    }
  ): BlogPostRecord;
  updateBlogPost(
    postId: string,
    actorName: string,
    patch: {
      slug?: string;
      categorySlug?: string;
      titleEn?: string;
      excerptEn?: string;
      contentEn?: string;
      tags?: string[];
      status?: BlogPostRecord['status'];
      scheduledFor?: string;
      seoTitle?: string;
      seoDescription?: string;
    }
  ): BlogPostRecord;
  updateBlogPostStatus(
    postId: string,
    actorName: string,
    status: BlogPostRecord['status']
  ): BlogPostRecord;
  deleteBlogPost(postId: string, actorName: string): void;
  createFaq(actorName: string, input: { category: string; questionEn: string; answerEn: string }): FaqRecord;
  updateFaq(
    faqId: string,
    actorName: string,
    patch: { category?: string; questionEn?: string; answerEn?: string; isPublished?: boolean }
  ): FaqRecord;
  deleteFaq(faqId: string, actorName: string): void;
  createVacancy(
    actorName: string,
    input: {
      title: string;
      department: string;
      employmentType: JobVacancyRecord['employmentType'];
      location: string;
      summary: string;
    }
  ): JobVacancyRecord;
  updateVacancy(
    vacancyId: string,
    actorName: string,
    patch: { isPublished?: boolean; title?: string; department?: string; location?: string; summary?: string }
  ): JobVacancyRecord;
  deleteVacancy(vacancyId: string, actorName: string): void;
  updateJobApplicationStatus(
    applicationId: string,
    actorName: string,
    status: JobApplicationRecord['status'],
    internalNotes?: string
  ): JobApplicationRecord;
  updatePartnershipStatus(
    partnershipId: string,
    actorName: string,
    status: PartnershipApplicationRecord['status'],
    patch?: { assignedStaffName?: string; internalNotes?: string }
  ): PartnershipApplicationRecord;
  createUser(
    actorName: string,
    input: { fullName: string; email: string; passwordHash: string; role: string; department?: string }
  ): SafeUser;
  updateUser(
    userId: string,
    actorName: string,
    patch: { role?: string; status?: 'ACTIVE' | 'SUSPENDED' }
  ): SafeUser;
  updatePrivacyRequestStatus(
    requestId: string,
    actorName: string,
    status: DataSubjectRequestRecord['status']
  ): DataSubjectRequestRecord;
  updateSettings(actorName: string, patch: Partial<CompanySettingsRecord>): CompanySettingsRecord;
}

export interface AfrinoveraRepositories {
  readonly driverName: StorageDriverName;
  readonly catalog: CatalogRepository;
  readonly crm: CrmRepository;
  readonly auth: AuthRepository;
  readonly client: ClientRepository;
  readonly admin: AdminRepository;
}
