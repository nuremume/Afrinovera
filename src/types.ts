export type Locale = 'en' | 'om' | 'am' | 'ar';

export interface LocalizedText {
  en: string;
  om?: string;
  am?: string;
  ar?: string;
}

export interface LocalizedList {
  en: string[];
  om?: string[];
  am?: string[];
  ar?: string[];
}

export type ProjectStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'QUOTATION_SENT'
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'PLANNING'
  | 'IN_PROGRESS'
  | 'TESTING'
  | 'COMPLETED'
  | 'ON_HOLD'
  | 'CANCELLED';

export type ProjectType = 'DEMONSTRATION' | 'CONCEPT' | 'CLIENT_PROJECT';

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface ProjectMessage {
  id: string;
  senderName: string;
  senderRole: string;
  body: string;
  isInternalNote: boolean;
  createdAt: string;
}

export interface ProjectFileItem {
  id: string;
  name: string;
  category: 'PROPOSAL' | 'QUOTATION' | 'TECHNICAL_DOC' | 'DELIVERABLE' | 'ATTACHMENT';
  sizeLabel: string;
  summary: string;
  uploadedBy: string;
  createdAt: string;
}

export interface ServiceApproach {
  heading: LocalizedText;
  summary: LocalizedText;
  standards: LocalizedList;
  deliverableFocus: LocalizedText;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText;
  icon: string;
  approach?: ServiceApproach;
  problemsAddressed: LocalizedList;
  solutionsOffered: LocalizedList;
  typicalUseCases?: LocalizedList;
  benefits: LocalizedList;
  relatedSlugs?: string[];
  deliveryProcess: Array<{ step: number; title: string; description: string }>;
  faqs: Array<{ id: string; question: LocalizedText; answer: LocalizedText }>;
}

export interface IndustryItem {
  id: string;
  slug: string;
  name: string;
  summary: string;
  challenges: string[];
  howAfrinoveraHelps: string[];
  recommendedServiceSlugs: string[];
  isPublished: boolean;
}

export interface ProjectItem {
  id: string;
  referenceNumber: string;
  clientUserId?: string;
  clientName?: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  objectives?: LocalizedText;
  results?: LocalizedText;
  category: string;
  projectType: ProjectType;
  technologies: string[];
  liveUrl?: string;
  coverImageUrl?: string;
  status: ProjectStatus;
  progressPercent: number;
  deadline?: string;
  assignedTeam?: string[];
  isPublicPortfolio: boolean;
  clientDisplayConsent: boolean;
  isFeatured: boolean;
  milestones?: ProjectMilestone[];
  messages?: ProjectMessage[];
  files?: ProjectFileItem[];
  updates: Array<{
    id: string;
    authorName: string;
    title: string;
    message: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  categorySlug: string;
  categoryName: LocalizedText;
  authorName: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText;
  tags: string[];
  coverImageUrl?: string;
  readTime: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  isPublished?: boolean;
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: LocalizedText;
  answer: LocalizedText;
  isPublished: boolean;
}

export interface ServiceRequestItem {
  id: string;
  referenceNumber: string;
  clientUserId?: string;
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  organizationName?: string;
  serviceSlug: string;
  title: string;
  description: string;
  additionalRequirements?: string;
  estimatedBudget?: string;
  desiredCompletionDate?: string;
  consentAccepted?: boolean;
  attachmentNames: string[];
  status: ProjectStatus;
  assignedStaffName?: string;
  internalNotes?: string;
  followUpDate?: string;
  createdAt: string;
}

export type QuotationStatus =
  | 'DRAFT'
  | 'INFORMATION_REQUIRED'
  | 'QUOTATION_PREPARED'
  | 'SENT'
  | 'APPROVED'
  | 'ACCEPTED'
  | 'REVISION_REQUESTED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'CLOSED';

export interface QuotationItem {
  id: string;
  referenceNumber: string;
  clientUserId?: string;
  clientEmail?: string;
  serviceRequestId?: string;
  title: string;
  currency: 'USD' | 'ETB' | 'EUR';
  items: Array<{ description: string; quantity: number; unitPrice: number; lineTotal: number }>;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  validUntil?: string;
  notes?: string;
  internalNotes?: string;
  clarificationNote?: string;
  revisionCount?: number;
  acceptedAt?: string;
  acceptedByEmail?: string;
  status: QuotationStatus;
  createdAt: string;
}

export interface SupportTicketItem {
  id: string;
  referenceNumber: string;
  clientUserId: string;
  clientName: string;
  category: 'GENERAL' | 'TECHNICAL_ISSUE' | 'BILLING_QUOTATION' | 'SECURITY_INCIDENT' | 'FEATURE_REQUEST';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  subject: string;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'WAITING_ON_CLIENT' | 'RESOLVED' | 'CLOSED';
  assignedStaffName?: string;
  attachmentNames?: string[];
  messages: Array<{
    id: string;
    senderName: string;
    senderRole: string;
    body: string;
    isInternalNote: boolean;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryItem {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  organizationName?: string;
  inquiryCategory?: string;
  subject: string;
  message: string;
  consentAccepted?: boolean;
  status: 'NEW' | 'REVIEWED' | 'CONVERTED' | 'ARCHIVED';
  assignedStaffName?: string;
  internalNotes?: string;
  followUpDate?: string;
  createdAt: string;
}

export interface ConsultationItem {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  organizationName?: string;
  preferredDate: string;
  timezone: string;
  meetingMode: 'ONLINE' | 'IN_PERSON' | 'PHONE';
  topic: string;
  notes?: string;
  assignedStaffName?: string;
  status: 'REQUESTED' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface JobVacancyItem {
  id: string;
  slug: string;
  title: string;
  department: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
  location: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  isPublished: boolean;
  createdAt: string;
}

export interface JobApplicationItem {
  id: string;
  referenceNumber: string;
  vacancyId?: string;
  vacancyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  portfolioUrl?: string;
  coverNote: string;
  attachmentName?: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'ARCHIVED';
  internalNotes?: string;
  createdAt: string;
}

export interface PartnershipApplicationItem {
  id: string;
  referenceNumber: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  partnershipType: 'TECHNOLOGY' | 'RESELLER' | 'STRATEGIC_ALLIANCE' | 'ACADEMIC_NGO' | 'SUPPLIER';
  proposalSummary: string;
  assignedStaffName?: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'DECLINED';
  internalNotes?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientUserId: string;
  title: string;
  message: string;
  category: 'INQUIRY' | 'QUOTATION' | 'PROJECT' | 'APPOINTMENT' | 'SUPPORT' | 'SECURITY';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface DataSubjectRequestItem {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  country: string;
  requestType: 'ACCESS' | 'CORRECTION' | 'DELETION' | 'EXPORT' | 'OBJECTION';
  details: string;
  status: 'RECEIVED' | 'IN_REVIEW' | 'COMPLETED';
  createdAt: string;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  brandStatement?: string;
  primaryEmail: string;
  supportEmail: string;
  quotesEmail: string;
  privacyEmail?: string;
  phone: string;
  officeAddress: string;
  businessHours: LocalizedText;
  socialLinks?: { linkedin?: string; github?: string; x?: string };
  footerNotice?: string;
  showStatsOnHome: boolean;
  verifiedStats: Array<{ label: LocalizedText; value: string }>;
  showTestimonials: boolean;
  showOfficeMap: boolean;
}

export interface ActivityLogItem {
  id: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}
