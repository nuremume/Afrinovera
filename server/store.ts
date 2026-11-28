import fs from 'node:fs';
import path from 'node:path';

export type Locale = 'en' | 'om' | 'am';

export type LocalizedText = {
  en: string;
  om?: string;
  am?: string;
};

export type LocalizedList = {
  en: string[];
  om?: string[];
  am?: string[];
};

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

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  country?: string;
  organizationName?: string;
  department?: string;
  passwordHash: string;
  roles: string[];
  status: 'ACTIVE' | 'SUSPENDED';
  emailVerified: boolean;
  mfaEnabled: boolean;
  createdAt: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText;
  icon: string;
  problemsAddressed: LocalizedList;
  solutionsOffered: LocalizedList;
  typicalUseCases?: LocalizedList;
  benefits: LocalizedList;
  relatedSlugs?: string[];
  deliveryProcess: Array<{ step: number; title: string; description: string }>;
  faqs: Array<{ id: string; question: LocalizedText; answer: LocalizedText }>;
  isPublished: boolean;
}

export interface IndustryRecord {
  id: string;
  slug: string;
  name: string;
  summary: string;
  challenges: string[];
  howAfrinoveraHelps: string[];
  recommendedServiceSlugs: string[];
  isPublished: boolean;
}

export interface ProjectMilestoneRecord {
  id: string;
  title: string;
  dueDate?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface ProjectMessageRecord {
  id: string;
  senderName: string;
  senderRole: string;
  body: string;
  isInternalNote: boolean;
  createdAt: string;
}

export interface ProjectFileRecord {
  id: string;
  name: string;
  category: 'PROPOSAL' | 'QUOTATION' | 'TECHNICAL_DOC' | 'DELIVERABLE' | 'ATTACHMENT';
  sizeLabel: string;
  summary: string;
  uploadedBy: string;
  createdAt: string;
}

export interface ProjectRecord {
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
  milestones: ProjectMilestoneRecord[];
  messages: ProjectMessageRecord[];
  files: ProjectFileRecord[];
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

export interface ServiceRequestRecord {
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
  securityAuthorizationConfirmed?: boolean;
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

export interface QuotationRecord {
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

export interface InquiryRecord {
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

export interface ConsultationRecord {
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

export interface SupportTicketRecord {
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

export interface BlogPostRecord {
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
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  isPublished: boolean;
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt: string;
}

export interface FaqRecord {
  id: string;
  category: string;
  question: LocalizedText;
  answer: LocalizedText;
  isPublished: boolean;
}

export interface JobVacancyRecord {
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

export interface JobApplicationRecord {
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

export interface PartnershipApplicationRecord {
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

export interface ConsentRecord {
  id: string;
  email: string;
  purpose: 'CONTACT_INQUIRY' | 'QUOTE_REQUEST' | 'ACCOUNT_REGISTRATION' | 'RECRUITMENT' | 'PARTNERSHIP';
  accepted: boolean;
  policyVersion: string;
  recordedAt: string;
}

export interface DataSubjectRequestRecord {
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

export interface NotificationRecord {
  id: string;
  recipientUserId: string; // 'ADMIN_GROUP' or specific userId
  title: string;
  message: string;
  category: 'INQUIRY' | 'QUOTATION' | 'PROJECT' | 'APPOINTMENT' | 'SUPPORT' | 'SECURITY';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface EmailLogRecord {
  id: string;
  to: string;
  subject: string;
  template: string;
  status: 'QUEUED' | 'DISPATCHED';
  createdAt: string;
}

export interface VerificationTokenRecord {
  token: string;
  userId: string;
  email: string;
  expiresAt: string;
}

export interface PasswordResetTokenRecord {
  token: string;
  userId: string;
  email: string;
  expiresAt: string;
}

export interface ActivityLogRecord {
  id: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface CompanySettingsRecord {
  companyName: string;
  tagline: string;
  brandStatement: string;
  primaryEmail: string;
  supportEmail: string;
  quotesEmail: string;
  privacyEmail: string;
  phone: string;
  officeAddress: string;
  businessHours: LocalizedText;
  socialLinks: { linkedin?: string; github?: string; x?: string };
  footerNotice: string;
  showStatsOnHome: boolean;
  verifiedStats: Array<{ label: LocalizedText; value: string }>;
  showTestimonials: boolean;
  showOfficeMap: boolean;
}

export interface AppDatabase {
  adminClaim: {
    email: string;
    fullName: string;
    passwordHash: string;
    claimedAt: string;
  } | null;
  settings: CompanySettingsRecord;
  users: UserRecord[];
  services: ServiceRecord[];
  industries: IndustryRecord[];
  projects: ProjectRecord[];
  serviceRequests: ServiceRequestRecord[];
  quotations: QuotationRecord[];
  inquiries: InquiryRecord[];
  consultations: ConsultationRecord[];
  supportTickets: SupportTicketRecord[];
  blogPosts: BlogPostRecord[];
  faqs: FaqRecord[];
  jobVacancies: JobVacancyRecord[];
  jobApplications: JobApplicationRecord[];
  partnershipApplications: PartnershipApplicationRecord[];
  consentRecords: ConsentRecord[];
  dataSubjectRequests: DataSubjectRequestRecord[];
  notifications: NotificationRecord[];
  emailLogs: EmailLogRecord[];
  verificationTokens: VerificationTokenRecord[];
  passwordResetTokens: PasswordResetTokenRecord[];
  activityLogs: ActivityLogRecord[];
}

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: ['*'],
  CEO_EXECUTIVE: [
    'analytics:read',
    'clients:read',
    'inquiries:read',
    'requests:read',
    'quotations:read',
    'projects:read_all',
    'support:read',
    'recruitment:read',
    'partnerships:read',
    'audit:read',
  ],
  OPERATIONS_MANAGER: [
    'analytics:read',
    'cms:manage',
    'services:manage',
    'portfolio:manage',
    'clients:read',
    'clients:manage',
    'inquiries:read',
    'inquiries:manage',
    'requests:read',
    'requests:manage',
    'quotations:read',
    'quotations:manage',
    'projects:read_all',
    'projects:manage',
    'appointments:manage',
    'support:read',
    'support:manage',
    'recruitment:read',
    'recruitment:manage',
    'partnerships:read',
    'partnerships:manage',
    'audit:read',
  ],
  ADMIN: [
    'analytics:read',
    'cms:manage',
    'services:manage',
    'portfolio:manage',
    'clients:read',
    'clients:manage',
    'inquiries:read',
    'inquiries:manage',
    'requests:read',
    'requests:manage',
    'quotations:read',
    'quotations:manage',
    'projects:read_all',
    'projects:manage',
    'appointments:manage',
    'support:read',
    'support:manage',
    'recruitment:read',
    'recruitment:manage',
    'partnerships:read',
    'partnerships:manage',
    'settings:manage',
    'audit:read',
  ],
  PROJECT_MANAGER: [
    'requests:read',
    'requests:manage',
    'quotations:read',
    'projects:read_all',
    'projects:manage',
    'appointments:manage',
    'support:read',
  ],
  SALES_BD: [
    'clients:read',
    'inquiries:read',
    'inquiries:manage',
    'requests:read',
    'requests:manage',
    'quotations:read',
    'quotations:manage',
    'appointments:manage',
    'partnerships:read',
    'partnerships:manage',
  ],
  TECHNICAL_STAFF: ['projects:read_all', 'projects:manage', 'support:read', 'support:manage'],
  DEVELOPER: ['projects:read_all', 'support:read'],
  SUPPORT_STAFF: ['inquiries:read', 'inquiries:manage', 'support:read', 'support:manage'],
  SUPPORT: ['inquiries:read', 'inquiries:manage', 'support:read', 'support:manage'],
  CONTENT_EDITOR: ['cms:manage', 'services:manage', 'portfolio:manage'],
  CLIENT: [],
};

const DEFAULT_DATA_DIR = path.resolve(process.cwd(), 'data');
const DEFAULT_STORE_PATH = path.resolve(DEFAULT_DATA_DIR, 'afrinovera-store.json');

function getStorePath(): string {
  return process.env.AFRINOVERA_STORE_PATH
    ? path.resolve(process.env.AFRINOVERA_STORE_PATH)
    : DEFAULT_STORE_PATH;
}

export function resetStoreCacheForTests(): void {
  cachedDb = null;
}

function createSeedIndustries(): IndustryRecord[] {
  return [
    {
      id: 'ind-edu',
      slug: 'education-elearning',
      name: 'Education & E-Learning',
      summary: 'Schools, colleges, and training centers run better when admissions, academic records, parent communication, and classroom Wi-Fi work smoothly together.',
      challenges: [
        'Paper admissions, scattered spreadsheets, and manual grade calculation delaying report cards',
        'Outdated school websites that make it hard for parents, students, and sponsors to find accurate information',
        'Unreliable classroom Wi-Fi and shared lab networks slowing down digital lessons and online exams',
      ],
      howAfrinoveraHelps: [
        'Build custom school management software covering admissions, attendance, grading, and fee tracking',
        'Design accessible, multilingual school websites and student/parent information portals',
        'Install structured campus networks with separated student, staff, and administrative Wi-Fi plus computer lab servicing',
      ],
      recommendedServiceSlugs: ['software-solutions', 'web-development-design', 'it-infrastructure-networking'],
      isPublished: true,
    },
    {
      id: 'ind-health',
      slug: 'healthcare-medical',
      name: 'Healthcare & Medical Organizations',
      summary: 'Clinics and medical centers depend on dependable appointment workflows, safeguarded operational records, and reliable front-desk workstations.',
      challenges: [
        'Manual appointment books and disconnected intake desks creating long patient wait times',
        'Workstation misconfigurations or weak access habits putting sensitive operational data at risk',
        'Unexpected computer or local network downtime interrupting reception and pharmacy coordination',
      ],
      howAfrinoveraHelps: [
        'Deliver role-based clinic scheduling, intake, and internal workflow software tailored to your staff',
        'Perform owner-authorized web and network security reviews paired with tested backup recovery plans',
        'Provide preventive computer maintenance, hardware upgrades, and stable office networking',
      ],
      recommendedServiceSlugs: ['cybersecurity-solutions', 'software-solutions', 'computer-system-repair'],
      isPublished: true,
    },
    {
      id: 'ind-finance',
      slug: 'finance-professional',
      name: 'Finance & Professional Services',
      summary: 'Accounting, legal, and advisory firms win trust through clear communication, secure client portals, and reliable document governance.',
      challenges: [
        'Sending sensitive proposals, tax summaries, and engagement updates over cluttered email threads',
        'Corporate websites that fail to reflect the credibility of your advisory team to international clients',
        'Difficulty tracking multi-stage engagements, deliverables, and client approvals across partners',
      ],
      howAfrinoveraHelps: [
        'Build authenticated Client Portals for organized proposal approvals, project tracking, and document downloads',
        'Engineer clear, international-standard corporate websites designed for high client confidence',
        'Conduct owner-authorized application security reviews and practical staff security awareness workshops',
      ],
      recommendedServiceSlugs: ['web-development-design', 'cybersecurity-solutions', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-retail',
      slug: 'retail-ecommerce',
      name: 'Retail & E-Commerce',
      summary: 'Connect your online storefront, stockroom, and sales counter so customers see accurate availability and teams spend less time reconciling counts.',
      challenges: [
        'Stock mismatches between physical retail shelves, warehouse sheets, and online product listings',
        'Slow or confusing mobile websites causing shoppers to abandon inquiries or orders',
        'Manual supplier orders and end-of-day sales reconciliation taking hours of staff time',
      ],
      howAfrinoveraHelps: [
        'Create fast, mobile-first online catalogs and e-commerce storefronts tailored to your buyers',
        'Implement real-time multi-branch inventory and supplier tracking software with role permissions',
        'Keep checkout workstations, printers, and store Wi-Fi reliable through ongoing support and repair',
      ],
      recommendedServiceSlugs: ['web-development-design', 'software-solutions', 'computer-system-repair'],
      isPublished: true,
    },
    {
      id: 'ind-gov',
      slug: 'government-public',
      name: 'Government & Public Institutions',
      summary: 'Public agencies need accessible digital information portals, transparent internal workflows, and properly segmented office networks.',
      challenges: [
        'Legacy websites that are difficult to read on mobile phones or navigate in local languages',
        'Paper-heavy internal approvals and citizen inquiry routing without clear tracking trails',
        'Multi-department office networks lacking proper segmentation, labeling, and backup discipline',
      ],
      howAfrinoveraHelps: [
        'Build clean, WCAG-accessible public portals supporting multilingual content and clear citizen guidance',
        'Develop role-governed internal request, document tracking, and reporting systems',
        'Design and deploy structured office LANs, VLAN segmentation, and resilient server backup plans',
      ],
      recommendedServiceSlugs: ['web-development-design', 'it-infrastructure-networking', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-ngo',
      slug: 'ngos-nonprofits',
      name: 'NGOs & Nonprofit Organizations',
      summary: 'Community organizations and NGOs stretch every resource further when program reporting, stakeholder portals, and office IT stay dependable.',
      challenges: [
        'Program metrics and beneficiary logs spread across disconnected offline spreadsheets',
        'Limited IT budgets requiring practical, long-lasting tools instead of expensive licensing traps',
        'Field and office teams needing clear cybersecurity habits and responsive remote tech support',
      ],
      howAfrinoveraHelps: [
        'Publish credible, donor-ready websites showcasing programs, resources, and partnership channels',
        'Build practical relational databases for program tracking, inventory, and internal accountability',
        'Provide vendor-neutral technology consulting, workstation upkeep, and staff security awareness',
      ],
      recommendedServiceSlugs: ['technology-consulting-support', 'software-solutions', 'web-development-design'],
      isPublished: true,
    },
    {
      id: 'ind-startups',
      slug: 'startups-entrepreneurs',
      name: 'Startups & Entrepreneurs',
      summary: 'Turn early product ideas into clean, launch-ready web platforms and maintainable APIs without wasting months on fragile prototypes.',
      challenges: [
        'Bridging the gap between a rough product idea and a reliable first version ready for real users',
        'Making a strong first impression with early customers, partners, and accelerator reviewers',
        'Avoiding over-complicated architecture that is costly to change after user feedback arrives',
      ],
      howAfrinoveraHelps: [
        'Engineer modular web applications and clean REST APIs ready to grow with your user base',
        'Design sharp launch websites, product landing pages, and intuitive UI/UX flows',
        'Advise founders on database design, realistic launch scoping, and essential security baselines',
      ],
      recommendedServiceSlugs: ['software-solutions', 'web-development-design', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-smb',
      slug: 'small-medium-businesses',
      name: 'Small & Medium-Sized Businesses',
      summary: 'Growing businesses move faster when their website, customer tracking, office computers, and Wi-Fi are handled by one reliable partner.',
      challenges: [
        'Relying on separate ad-hoc freelancers for your website, software fixes, and office computer repairs',
        'Manual invoicing, customer follow-ups, and stock tracking breaking down as order volume grows',
        'Slow laptops and unstable office Wi-Fi quietly draining hours from your team each week',
      ],
      howAfrinoveraHelps: [
        'Act as your unified technology partner across web presence, custom tools, and hardware care',
        'Build practical business management and CRM software aligned with how your team actually works',
        'Keep laptops, desktops, and office networks healthy with scheduled preventive maintenance',
      ],
      recommendedServiceSlugs: ['web-development-design', 'computer-system-repair', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-mfg',
      slug: 'manufacturing-logistics',
      name: 'Manufacturing & Logistics',
      summary: 'Keep warehouses, production records, dispatch desks, and facility networks aligned with fewer blind spots and less operational downtime.',
      challenges: [
        'Limited visibility across raw materials, warehouse stock transfers, and outbound dispatches',
        'Large warehouse layouts suffering from Wi-Fi dead zones that interrupt scanners and dispatch PCs',
        'Aging floor workstations and inconsistent local backups risking important operational logs',
      ],
      howAfrinoveraHelps: [
        'Develop custom inventory, procurement, and dispatch tracking software tailored to your workflow',
        'Deploy high-coverage wireless access points, structured cabling, and segmented office/warehouse LANs',
        'Establish local server configuration, backup verification routines, and proactive hardware care',
      ],
      recommendedServiceSlugs: ['software-solutions', 'it-infrastructure-networking', 'cybersecurity-solutions'],
      isPublished: true,
    },
    {
      id: 'ind-hospitality',
      slug: 'hospitality-tourism',
      name: 'Hospitality & Tourism',
      summary: 'Deliver a welcoming digital booking experience for travelers while keeping guest Wi-Fi separate from reception and billing systems.',
      challenges: [
        'Slow or outdated websites that miss inquiries from international travelers browsing on mobile',
        'Guest smartphones sharing the exact same Wi-Fi network as reception, POS, and accounting computers',
        'Front-desk computer crashes or printer issues slowing down guest check-in and billing',
      ],
      howAfrinoveraHelps: [
        'Design fast, multilingual hospitality websites with clear room/tour inquiry and booking forms',
        'Configure isolated guest Wi-Fi VLANs alongside dependable multi-floor wireless coverage',
        'Support reception PCs, OS stability, and routine hardware maintenance so teams stay responsive',
      ],
      recommendedServiceSlugs: ['web-development-design', 'it-infrastructure-networking', 'computer-system-repair'],
      isPublished: true,
    },
  ];
}

function createSeedFaqs(): FaqRecord[] {
  return [
    {
      id: 'faq-global-1',
      category: 'General',
      question: { en: 'Who can work with AFRINOVERA Technologies?' },
      answer: { en: 'We work with individuals, startups, small and medium businesses, schools, healthcare clinics, NGOs, and international organizations across all six of our technology practice areas.' },
      isPublished: true,
    },
    {
      id: 'faq-global-2',
      category: 'Quotations & Tracking',
      question: { en: 'How do quotations and project tracking work after I submit a request?' },
      answer: { en: 'Every quote submission receives an instant reference number. Once our team reviews your requirements and prepares an itemized proposal in USD, ETB, or EUR, you can review, accept, request revisions, and track project milestones inside the Client Portal.' },
      isPublished: true,
    },
    {
      id: 'faq-global-3',
      category: 'Cybersecurity',
      question: { en: 'What authorization is required for cybersecurity assessments?' },
      answer: { en: 'AFRINOVERA Technologies only conducts security reviews, configuration audits, or authorized testing after receiving explicit, verifiable written authorization from the system or network owner.' },
      isPublished: true,
    },
    {
      id: 'faq-global-4',
      category: 'International Delivery',
      question: { en: 'Do you support clients outside Ethiopia?' },
      answer: { en: 'Yes. We collaborate internationally across time zones, offer online video and phone consultations, and prepare formal quotations in USD, ETB, or EUR.' },
      isPublished: true,
    },
    {
      id: 'faq-global-5',
      category: 'Support & Maintenance',
      question: { en: 'What happens after my website, software, or network is delivered?' },
      answer: { en: 'You keep full visibility in your Client Portal, where you can download project deliverables, message our team, open priority support tickets, or arrange ongoing maintenance and security reviews.' },
      isPublished: true,
    },
    {
      id: 'faq-global-6',
      category: 'Consultations',
      question: { en: 'Can I book a consultation before requesting a full quotation?' },
      answer: { en: 'Yes. If you are still shaping your requirements or comparing options, schedule a discovery consultation so our engineers and consultants can help clarify the right scope and next steps.' },
      isPublished: true,
    },
  ];
}

function createSeedVacancies(): JobVacancyRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'vac-fullstack',
      slug: 'full-stack-typescript-engineer',
      title: 'Full-Stack TypeScript Engineer (React & Node.js)',
      department: 'Software Engineering',
      employmentType: 'FULL_TIME',
      location: 'Addis Ababa / Hybrid International',
      summary: 'Design and build accessible web platforms, REST APIs, and relational business systems for local and international clients.',
      responsibilities: [
        'Develop modular React + TypeScript interfaces with Tailwind CSS',
        'Build validated Express/Node.js APIs and relational PostgreSQL schemas',
        'Collaborate with project managers on milestone delivery and code reviews',
      ],
      requirements: [
        'Strong command of TypeScript, React, Node.js, and SQL databases',
        'Practical understanding of authentication, RBAC, and web security fundamentals',
        'Clear written technical communication in English',
      ],
      isPublished: true,
      createdAt: now,
    },
    {
      id: 'vac-infra-intern',
      slug: 'it-infrastructure-support-intern',
      title: 'IT Infrastructure & Systems Support Internship',
      department: 'Infrastructure & Hardware Care',
      employmentType: 'INTERNSHIP',
      location: 'Addis Ababa (On-Site)',
      summary: 'Hands-on training alongside senior technicians in structured cabling, router/Wi-Fi configuration, OS deployment, and workstation diagnostics.',
      responsibilities: [
        'Assist with workstation hardware diagnostics, OS installation, and preventive servicing',
        'Support office LAN installations, access-point mounting, and cabling documentation',
        'Log clear diagnostic notes inside internal service ticketing workflows',
      ],
      requirements: [
        'Foundational coursework or demonstrated interest in computer hardware and networking',
        'Methodical troubleshooting mindset and commitment to customer care',
      ],
      isPublished: true,
      createdAt: now,
    },
  ];
}

function createSeedDatabase(): AppDatabase {
  const now = new Date().toISOString();
  return {
    adminClaim: null,
    settings: {
      companyName: 'AFRINOVERA Technologies',
      tagline: 'Innovation Beyond Boundaries.',
      brandStatement: 'Building intelligent solutions. Creating global opportunities. Shaping the future through technology.',
      primaryEmail: 'info@afrinovera.com',
      supportEmail: 'support@afrinovera.com',
      quotesEmail: 'quotes@afrinovera.com',
      privacyEmail: 'privacy@afrinovera.com',
      phone: '+251 911 000 000',
      officeAddress: 'Addis Ababa, Ethiopia (International Digital Operations)',
      businessHours: {
        en: 'Monday – Friday: 8:30 AM – 5:30 PM EAT | Saturday: 9:00 AM – 1:00 PM EAT',
        om: 'Wiixata – Jimaata: 8:30 AM – 5:30 PM EAT | Sanbata: 9:00 AM – 1:00 PM EAT',
        am: 'ሰኞ – አርብ: 2:30 – 11:30 | ቅዳሜ: 3:00 – 7:00',
      },
      socialLinks: {
        linkedin: 'https://www.linkedin.com',
        github: 'https://github.com',
      },
      footerNotice: 'All demonstration showcases are clearly marked. Security assessments require explicit system-owner authorization.',
      showStatsOnHome: false,
      verifiedStats: [
        { label: { en: 'Core Service Disciplines', om: 'Damee Tajaajilaa', am: 'ዋና የአገልግሎት ዘርፎች' }, value: '6' },
        { label: { en: 'Industries Supported', om: 'Dammeewwan Hojii', am: 'የምናገለግላቸው ዘርፎች' }, value: '10' },
        { label: { en: 'Structured Delivery Phases', om: 'Sadarkaalee Hojii', am: 'የአሰራር ደረጃዎች' }, value: '8' },
      ],
      showTestimonials: false,
      showOfficeMap: false,
    },
    users: [],
    services: [
      {
        id: 'svc-web',
        slug: 'web-development-design',
        icon: 'Globe',
        title: {
          en: 'Web Development & Design',
          om: 'Misooma fi Dizaayinii Weebsaayitii',
          am: 'የድረ-ገጽ ልማት እና ዲዛይን',
        },
        summary: {
          en: 'Fast, mobile-ready corporate websites, online storefronts, custom web portals, and intuitive UI/UX built to turn visitors into confident customers.',
          om: 'Weebsaayitoota dhaabbilee, daldala elektirooniksii, fi appilikeeshinii weebii ammayyaa.',
          am: 'ዘመናዊ የድርጅት ድረ-ገጾች፣ የኢ-ኮሜርስ መድረኮች እና የድር መተግበሪያዎች።',
        },
        overview: {
          en: 'Your website is often the first conversation a customer or partner has with your organization. We design and build clear, responsive websites, online stores, and custom web applications that load quickly on every device and connect smoothly to your quotation and support workflows.',
          om: 'Weebsaayitoota saffisaa, mijataa fi appilikeeshinii weebii guutuu hojjenna.',
          am: 'ፈጣን፣ ተደራሽ እና ለፍለጋ ሞተሮች የተመቻቹ ድረ-ገጾችንና የድር መተግበሪያዎችን እንገነባለን።',
        },
        problemsAddressed: {
          en: [
            'Outdated or slow websites that lose customer trust on mobile phones and tablets',
            'Unclear messaging and disconnected contact forms that fail to capture real leads',
            'Rigid templates that cannot grow into multilingual pages, portals, or online catalogs',
          ],
        },
        solutionsOffered: {
          en: [
            'Corporate and organizational website design & full-stack development',
            'E-commerce storefronts and structured product catalog systems',
            'Custom web applications, interactive portals, and REST API integrations',
            'Responsive UI/UX design systems and focused campaign landing pages',
            'Ongoing website maintenance, accessibility checks, and speed optimization',
          ],
        },
        typicalUseCases: {
          en: [
            'Multilingual corporate website with service pages, knowledge center, and quote intake',
            'Custom customer-facing portal for appointments, documents, and status updates',
            'Mobile-friendly online storefront connecting catalog listings to sales inquiries',
          ],
        },
        benefits: {
          en: [
            'Tested across phones, tablets, and desktop screens for effortless navigation',
            'Clean semantic structure and SEO metadata so buyers find you more easily',
            'Maintainable codebase ready to evolve alongside your business',
          ],
        },
        relatedSlugs: ['software-solutions', 'cybersecurity-solutions', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Discovery & Sitemap', description: 'Clarify your audience, goals, language needs, and clear page structure.' },
          { step: 2, title: 'UI/UX Design', description: 'Shape clean, readable layouts and approachable user journeys before coding.' },
          { step: 3, title: 'Full-Stack Build', description: 'Build responsive interfaces, validated forms, and dependable backend APIs.' },
          { step: 4, title: 'QA, Launch & Care', description: 'Verify mobile usability, search metadata, speed, and ongoing maintenance.' },
        ],
        faqs: [
          {
            id: 'faq-web-1',
            question: { en: 'Can you build websites in multiple languages for international visitors?' },
            answer: { en: 'Yes. We design clean multilingual structures supporting English, Afaan Oromo, Amharic, or additional languages with clear SEO metadata.' },
          },
          {
            id: 'faq-web-2',
            question: { en: 'Do you provide website maintenance and performance optimization after launch?' },
            answer: { en: 'Yes. Clients can arrange ongoing updates, speed tuning, content support, and security checks through our Client Portal.' },
          },
        ],
        isPublished: true,
      },
      {
        id: 'svc-soft',
        slug: 'software-solutions',
        icon: 'Cpu',
        title: {
          en: 'Software Solutions',
          om: 'Furmaata Sooftiweerii',
          am: 'የሶፍትዌር መፍትሄዎች',
        },
        summary: {
          en: 'Custom business, inventory, school, and customer management systems designed around your exact daily workflows instead of generic workarounds.',
          om: 'Sirna bulchiinsa daldalaa, kuusaa meeshaa, mana barumsaa fi appilikeeshinii moobaayilaa.',
          am: 'ብጁ የንግድ አስተዳደር ስርዓቶች፣ የእቃ ክምችት፣ የትምህርት ቤት ስርዓቶች እና የሞባይል መተግበሪያዎች።',
        },
        overview: {
          en: 'When spreadsheets and manual notebooks start slowing down approvals, inventory counts, or billing accuracy, custom software brings clarity. We engineer dependable, database-driven applications with clear staff roles, audit trails, and reporting built for your organization.',
        },
        problemsAddressed: {
          en: [
            'Manual paper logs and conflicting spreadsheets causing inventory, fee, or billing errors',
            'Separate teams operating in silos without unified dashboards or accountability',
            'Off-the-shelf software forcing staff into awkward workarounds or recurring license bloat',
          ],
        },
        solutionsOffered: {
          en: [
            'Custom web-based business operations and internal administration platforms',
            'Multi-branch inventory, procurement, and supplier tracking systems',
            'School management systems for admissions, attendance, grading, and fee tracking',
            'Customer management (CRM) and database-backed service workflow software',
            'API development, third-party system integration, and legacy software modernization',
          ],
        },
        typicalUseCases: {
          en: [
            'Multi-branch stock control with low-stock alerts and manager approval workflows',
            'School administration linking student records, academic terms, and fee ledgers',
            'Role-governed staff consoles paired with an external client self-service portal',
          ],
        },
        benefits: {
          en: [
            'Server-enforced role permissions so every user sees only what they should',
            'Accurate relational records and timestamped activity history you can trust',
            'Modular TypeScript and SQL architecture designed for clean future upgrades',
          ],
        },
        relatedSlugs: ['web-development-design', 'cybersecurity-solutions', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Workflow Mapping', description: 'Understand your daily operations, staff roles, and reporting needs.' },
          { step: 2, title: 'Database Modeling', description: 'Design clean relational data structures and role-based access rules.' },
          { step: 3, title: 'Iterative Engineering', description: 'Deliver working milestones with transparent progress updates in your portal.' },
          { step: 4, title: 'Onboarding & Upgrades', description: 'Migrate existing records cleanly, train your team, and support long-term use.' },
        ],
        faqs: [
          {
            id: 'faq-soft-1',
            question: { en: 'Can our existing spreadsheet records be imported into a new system?' },
            answer: { en: 'Yes. We help clean, validate, and migrate your existing spreadsheet records into the new relational database during onboarding.' },
          },
          {
            id: 'faq-soft-2',
            question: { en: 'How do you control who can view or edit sensitive business data?' },
            answer: { en: 'Every application uses server-side authentication and role-based permissions so managers, finance, staff, and clients only access authorized records.' },
          },
        ],
        isPublished: true,
      },
      {
        id: 'svc-cyber',
        slug: 'cybersecurity-solutions',
        icon: 'ShieldCheck',
        title: {
          en: 'Cybersecurity Solutions',
          om: 'Furmaata Nageenya Saayibarii',
          am: 'የሳይበር ደህንነት መፍትሄዎች',
        },
        summary: {
          en: 'Owner-authorized website and application security reviews, vulnerability prioritization, configuration hardening, backup planning, and staff awareness.',
          om: 'Sakatta’iinsa nageenya weebsaayitii, eegumsa daataa, karoora kuusaa fi leenjii hubannoo.',
          am: 'የተፈቀደ የድረ-ገጽ እና የመተግበሪያ ደህንነት ግምገማ፣ የኔትወርክ ጥበቃ እና የመረጃ ደህንነት ስልጠና።',
        },
        overview: {
          en: 'Practical cybersecurity starts with clear fundamentals—knowing where your websites, accounts, networks, and backups are exposed before an incident happens. Every security engagement at AFRINOVERA begins with formal written authorization from the verified system owner and focuses on actionable, understandable remediation.',
        },
        problemsAddressed: {
          en: [
            'Exposed web forms, weak permission checks, or misconfigured servers creating avoidable risk',
            'Absence of tested backup and recovery routines in case of hardware failure or ransomware',
            'Employees lacking practical training to spot phishing links or unsafe credential habits',
          ],
        },
        solutionsOffered: {
          en: [
            'Owner-authorized website and web application security reviews',
            'Vulnerability assessment, risk prioritization, and practical remediation guidance',
            'Access control, HTTPS, and basic server/router security configuration hardening',
            'Backup and disaster recovery planning with real restore verification',
            'Practical cybersecurity awareness sessions for office teams and leadership',
          ],
        },
        typicalUseCases: {
          en: [
            'Pre-launch security checklist and authorization review for a customer portal',
            'Hardening office Wi-Fi, firewall rules, and automated encrypted backup schedules',
            'Hands-on phishing and password-hygiene training for non-technical staff',
          ],
        },
        benefits: {
          en: [
            'Strict ethical governance—verified written owner authorization required upfront',
            'Clear, jargon-free findings prioritized by real business impact',
            'Stronger continuity through verified backups and disciplined access controls',
          ],
        },
        relatedSlugs: ['web-development-design', 'it-infrastructure-networking', 'software-solutions'],
        deliveryProcess: [
          { step: 1, title: 'Owner Authorization', description: 'Confirm written owner consent and define exact authorized review scope.' },
          { step: 2, title: 'Security Review', description: 'Examine access controls, web configurations, and backup preparedness.' },
          { step: 3, title: 'Prioritized Findings', description: 'Deliver clear, practical remediation guidance ordered by severity.' },
          { step: 4, title: 'Hardening & Training', description: 'Verify fixes, establish recovery checks, and brief your team.' },
        ],
        faqs: [
          {
            id: 'faq-cyber-1',
            question: { en: 'What authorization is required before any security assessment?' },
            answer: { en: 'We require formal written confirmation from the verified system or network owner before performing any security review or authorized testing.' },
          },
          {
            id: 'faq-cyber-2',
            question: { en: 'Can small organizations benefit from a security review without a full-time IT team?' },
            answer: { en: 'Yes. We write our recommendations in plain language and can work directly with your team to harden configurations, backups, and staff habits.' },
          },
        ],
        isPublished: true,
      },
      {
        id: 'svc-repair',
        slug: 'computer-system-repair',
        icon: 'Wrench',
        title: {
          en: 'Computer & System Repair',
          om: 'Suphaa Kompiitaraa fi Sirnaa',
          am: 'የኮምፒውተር እና የሲስተም ጥገና',
        },
        summary: {
          en: 'Transparent hardware diagnostics, SSD/RAM upgrades, operating system recovery, data-first backup assistance, and preventive workstation care.',
          om: 'Qorannoo haardiweerii, fe’umsa sirna hojii, fooyya’iinsa saffisaa fi suphaa kompiitaraa.',
          am: 'የሃርድዌር ምርመራ፣ የኦፕሬቲንግ ሲስተም እና ሶፍትዌር ጭነት፣ እና የኮምፒውተር ፍጥነት ማሻሻያ።',
        },
        overview: {
          en: 'Whether a personal laptop stops booting or an entire office fleet feels sluggish, reliable diagnostics save money and protect important work. We inspect hardware and software carefully, protect your files first, explain the issue clearly, and complete repairs or upgrades transparently.',
        },
        problemsAddressed: {
          en: [
            'Slow startups, overheating fans, or sudden crashes interrupting important work',
            'Corrupted operating systems, unstable drivers, or failing storage drives',
            'Fear of losing valuable photos, accounting files, or documents during repairs',
          ],
        },
        solutionsOffered: {
          en: [
            'Methodical hardware diagnostics and thermal/component inspection',
            'Safe data backup assistance prior to operating system repair or reinstallation',
            'Operating system installation, driver tuning, and licensed software setup',
            'Targeted performance upgrades (NVMe SSD migration, RAM expansion, battery replacement)',
            'Scheduled preventive maintenance for offices, clinics, and computer labs',
          ],
        },
        typicalUseCases: {
          en: [
            'Revitalizing aging office laptops with fast SSD storage and clean OS setup',
            'Safely backing up and recovering user folders from unstable systems',
            'Quarterly preventive cleaning and health checks for school or corporate PCs',
          ],
        },
        benefits: {
          en: [
            'Clear diagnostic report and transparent pricing before any parts are replaced',
            'Data-first workflow prioritizing safe file preservation at every step',
            'Longer useful life for personal devices and organizational workstation fleets',
          ],
        },
        relatedSlugs: ['it-infrastructure-networking', 'cybersecurity-solutions', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Diagnostics', description: 'Inspect storage health, thermals, memory, and operating system errors.' },
          { step: 2, title: 'Clear Quotation', description: 'Review findings and approve repair or upgrade costs before work starts.' },
          { step: 3, title: 'Backup & Service', description: 'Safeguard important files, complete hardware/OS work, and tune settings.' },
          { step: 4, title: 'Stability Testing', description: 'Verify speed, temperatures, and system reliability before handover.' },
        ],
        faqs: [
          {
            id: 'faq-repair-1',
            question: { en: 'Do you support recurring preventive maintenance for office computers?' },
            answer: { en: 'Yes. Businesses, clinics, and schools can schedule quarterly health checks, cleaning, and optimization across all workstations.' },
          },
          {
            id: 'faq-repair-2',
            question: { en: 'How do you protect my files before reinstalling an operating system?' },
            answer: { en: 'We prioritize inspecting drive health and assisting with a verified backup of your critical documents before making operating system changes.' },
          },
        ],
        isPublished: true,
      },
      {
        id: 'svc-net',
        slug: 'it-infrastructure-networking',
        icon: 'Network',
        title: {
          en: 'IT Infrastructure & Networking',
          om: 'Bu’uuraalee IT fi Neetworkii',
          am: 'የአይቲ መሰረተ ልማት እና ኔትወርኪንግ',
        },
        summary: {
          en: 'Dependable office LAN cabling, multi-floor Wi-Fi coverage, VLAN segmentation, local server setup, and clean network documentation.',
          om: 'Ijaarsa neetworkii, Wi-Fi dhaabbilee, qindaa’ina raawutaraa fi deeggarsa sarvarii.',
          am: 'የቢሮ ኔትወርክ ዝርጋታ፣ የዋይፋይ እና ራውተር ውቅር፣ የሰርቨር አስተዳደር እና ቀጣይነት ያለው ድጋፍ።',
        },
        overview: {
          en: 'An unstable office network wastes hours every week. We design, cable, and configure clean office networks, multi-floor Wi-Fi, routers, and local file servers—with clear labeling, isolated guest access, and documentation your team can actually understand.',
        },
        problemsAddressed: {
          en: [
            'Wi-Fi dead zones, dropped video calls, and overloaded consumer routers',
            'Tangled unlabeled cabling and flat networks mixing guest phones with internal servers',
            'Infrastructure setups with no diagrams, backup power planning, or clear handover notes',
          ],
        },
        solutionsOffered: {
          en: [
            'Structured office LAN cabling, patch panels, and clean rack organization',
            'Router, managed switch, and multi-access-point Wi-Fi design & setup',
            'Guest vs. corporate VLAN segmentation and firewall policy configuration',
            'Local server setup, file sharing permissions, and scheduled backup architecture',
            'Troubleshooting, bandwidth optimization, and full infrastructure assessments',
          ],
        },
        typicalUseCases: {
          en: [
            'Setting up reliable wired and Wi-Fi connectivity for a new or expanding office',
            'Separating guest, staff, and management traffic on existing hotel or school networks',
            'Deploying a central office file server with structured folder permissions and backups',
          ],
        },
        benefits: {
          en: [
            'Labeled ports, tidy cabinets, and clear topology diagrams included on handover',
            'Consistent speeds for cloud software, VoIP calls, and shared office printers',
            'Reduced exposure by isolating visitor devices from sensitive business systems',
          ],
        },
        relatedSlugs: ['cybersecurity-solutions', 'computer-system-repair', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Site & Load Survey', description: 'Assess floor layout, wall materials, user count, and bandwidth needs.' },
          { step: 2, title: 'Topology Design', description: 'Plan cabling routes, access point placement, VLANs, and IP layout.' },
          { step: 3, title: 'Clean Installation', description: 'Deploy structured cabling, switches, access points, and server configs.' },
          { step: 4, title: 'Testing & Handover', description: 'Verify coverage, throughput, failover behavior, and deliver diagrams.' },
        ],
        faqs: [
          {
            id: 'faq-net-1',
            question: { en: 'Can you troubleshoot and reorganize an existing messy office network?' },
            answer: { en: 'Yes. We inspect your existing cabling, switches, and Wi-Fi coverage, resolve bottlenecks, label connections, and separate guest traffic cleanly.' },
          },
          {
            id: 'faq-net-2',
            question: { en: 'Do you provide documentation after setting up our network or server?' },
            answer: { en: 'Yes. Every infrastructure engagement includes clear port/VLAN notes and operational handover documentation.' },
          },
        ],
        isPublished: true,
      },
      {
        id: 'svc-consult',
        slug: 'technology-consulting-support',
        icon: 'Compass',
        title: {
          en: 'Technology Consulting & Support',
          om: 'Gorsa Teeknoloojii fi Deeggarsa',
          am: 'የቴክኖሎጂ አማካሪነት እና ድጋፍ',
        },
        summary: {
          en: 'Vendor-neutral IT planning, digital transformation roadmaps, build-vs-buy advisory, and ongoing Client Portal technical support.',
          om: 'Karoora teeknoloojii, jijjiirama dijitaalaa, leenjii teeknikaa fi deeggarsa IT itti fufiinsa qabu.',
          am: 'የአይቲ ስትራቴጂክ ምክር፣ የዲጂታል ትራንስፎርሜሽን አማካሪነት፣ የቴክኒክ ስልጠና እና ቀጣይ ድጋፍ።',
        },
        overview: {
          en: 'Investing in the wrong software or hardware costs time and budget. We sit alongside founders, managers, and institutions to assess current systems, map practical digital improvements in clear phases, and provide ongoing technical guidance when you need a trusted engineering partner.',
        },
        problemsAddressed: {
          en: [
            'Uncertainty over whether to customize software, adopt SaaS tools, or upgrade hardware',
            'Digital transformation plans that stall because steps are too broad or unrealistic',
            'Growing teams needing dependable technical support without hiring a large IT department',
          ],
        },
        solutionsOffered: {
          en: [
            'Business IT assessments covering software, hardware, security, and workflows',
            'Phased digital transformation roadmaps matched to real budgets and timelines',
            'Objective build-vs-buy and vendor/architecture recommendations',
            'Staff technical onboarding, workflow training, and ongoing portal support retainers',
          ],
        },
        typicalUseCases: {
          en: [
            'Comparing custom software vs. off-the-shelf systems before making a major investment',
            'Creating a 6-month modernization plan for an expanding business or NGO',
            'Setting up ongoing Client Portal ticketing and advisory support for daily operations',
          ],
        },
        benefits: {
          en: [
            'Clear, plain-language recommendations prioritized by practical return',
            'Vendor-neutral advice focused on reliability, security, and total ownership cost',
            'Direct continuity from discovery consultation through implementation and support',
          ],
        },
        relatedSlugs: ['software-solutions', 'web-development-design', 'cybersecurity-solutions'],
        deliveryProcess: [
          { step: 1, title: 'Technology Audit', description: 'Review current software, hardware, networks, and team pain points.' },
          { step: 2, title: 'Actionable Roadmap', description: 'Prioritize practical improvements with realistic cost and timeline estimates.' },
          { step: 3, title: 'Guided Rollout', description: 'Support implementation across web, software, infrastructure, or security.' },
          { step: 4, title: 'Ongoing Support', description: 'Provide continuous advisory and priority ticketing through the Client Portal.' },
        ],
        faqs: [
          {
            id: 'faq-cons-1',
            question: { en: 'Can we book a consultation before committing to a larger build?' },
            answer: { en: 'Yes. Schedule an online, phone, or in-person discovery consultation to discuss your goals and receive grounded recommendations first.' },
          },
          {
            id: 'faq-cons-2',
            question: { en: 'How does ongoing technical support work for organizations?' },
            answer: { en: 'Clients can open and track support tickets directly inside the Client Portal or arrange scheduled monthly advisory and maintenance.' },
          },
        ],
        isPublished: true,
      },
    ],
    industries: createSeedIndustries(),
    projects: [
      {
        id: 'prj-1',
        referenceNumber: 'AFR-DEMO-2026-101',
        slug: 'horizon-inventory-erp',
        title: {
          en: 'Horizon Multi-Branch Inventory & Operations Blueprint',
          om: 'Moodeela Sirna Kuusaa Horizon',
          am: 'የሆራይዘን የእቃ ክምችት ስርዓት ማሳያ',
        },
        summary: {
          en: 'Internal demonstration architecture illustrating centralized stock control, role-based purchase approvals, and multi-warehouse reconciliation.',
        },
        objectives: {
          en: 'Demonstrate how AFRINOVERA replaces error-prone multi-sheet stock spreadsheets with real-time relational ledger workflows and audit logs.',
        },
        results: {
          en: 'Concept Showcase: Demonstrates live branch stock transfers, low-stock threshold alerts, and role-scoped financial visibility.',
        },
        category: 'business-systems',
        projectType: 'DEMONSTRATION',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'RBAC'],
        liveUrl: '',
        coverImageUrl: '/src/assets/images/portfolio_software_platform_1795542909258.jpg',
        status: 'COMPLETED',
        progressPercent: 100,
        isPublicPortfolio: true,
        clientDisplayConsent: true,
        isFeatured: true,
        milestones: [],
        messages: [],
        files: [],
        updates: [
          {
            id: 'upd-1',
            authorName: 'AFRINOVERA Engineering',
            title: 'Internal Reference Architecture Published',
            message: 'Interactive reference blueprint available for client discovery walkthroughs.',
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'prj-2',
        referenceNumber: 'AFR-DEMO-2026-202',
        slug: 'campus-network-redesign',
        title: {
          en: 'Segmented Institutional LAN & Wi-Fi Reference Topology',
          om: 'Moodeela Ijaarsa Neetworkii fi Sarvarii',
          am: 'የካምፓስ ኔትወርክ መሰረተ ልማት ማሳያ',
        },
        summary: {
          en: 'Internal reference infrastructure design demonstrating VLAN segmentation, multi-floor Wi-Fi roaming, and structured server rack documentation.',
        },
        objectives: {
          en: 'Illustrate best-practice isolation between guest devices, administrative workstations, and internal application servers.',
        },
        results: {
          en: 'Concept Showcase: Blueprint covers labeled patch diagrams, failover uplinks, and scheduled local backup policies.',
        },
        category: 'it-infrastructure',
        projectType: 'DEMONSTRATION',
        technologies: ['VLAN Segmentation', 'Fiber Uplinks', 'Enterprise Wi-Fi', 'Backup Planning'],
        liveUrl: '',
        coverImageUrl: '/src/assets/images/portfolio_network_infra_1795542909186.jpg',
        status: 'COMPLETED',
        progressPercent: 100,
        isPublicPortfolio: true,
        clientDisplayConsent: true,
        isFeatured: true,
        milestones: [],
        messages: [],
        files: [],
        updates: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'prj-3',
        referenceNumber: 'AFR-DEMO-2026-303',
        slug: 'meridian-corporate-portal',
        title: {
          en: 'International Trade Corporate Website & Portal Prototype',
          om: 'Moodeela Weebsaayitii fi Poortaalii Daldalaa',
          am: 'የንግድ ድረ-ገጽ እና የደንበኛ ፖርታል ማሳያ',
        },
        summary: {
          en: 'Internal UI/UX and web application prototype combining multilingual corporate presentation with an authenticated customer quotation and document portal.',
        },
        objectives: {
          en: 'Showcase seamless lead capture with international calling codes, quotation tracking, and controlled document delivery.',
        },
        results: {
          en: 'Prototype Showcase: Demonstrates responsive WCAG AA typography, search indexing, and client/admin RBAC separation.',
        },
        category: 'web-applications',
        projectType: 'CONCEPT',
        technologies: ['React', 'Tailwind CSS', 'Express API', 'UI/UX Design'],
        liveUrl: '',
        coverImageUrl: '/src/assets/images/hero_afrinovera_studio_1795542908967.jpg',
        status: 'COMPLETED',
        progressPercent: 100,
        isPublicPortfolio: true,
        clientDisplayConsent: true,
        isFeatured: true,
        milestones: [],
        messages: [],
        files: [],
        updates: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
    serviceRequests: [],
    quotations: [],
    inquiries: [],
    consultations: [],
    supportTickets: [],
    blogPosts: [
      {
        id: 'post-1',
        slug: 'authorized-web-security-checklist-2026',
        categorySlug: 'cybersecurity-education',
        categoryName: { en: 'Cybersecurity Education', om: 'Nageenya Saayibarii', am: 'የሳይበር ደህንነት' },
        authorName: 'AFRINOVERA Security Practice',
        title: {
          en: 'Five Practical Controls Every Business Web Application Needs Before Launch',
          om: 'To’annoo Nageenyaa Shanan Appilikeeshiniin Weebii Hundi Qabaachuu Qabu',
          am: 'ማንኛውም የንግድ ድር መተግበሪያ ከመለቀቁ በፊት ሊኖሩት የሚገቡ አምስት የደህንነት መቆጣጠሪያዎች',
        },
        excerpt: {
          en: 'From server-side permission checks to file upload limits and backup restore drills, here is a plain-language launch checklist.',
        },
        content: {
          en: 'Launching a business web application without foundational security hygiene creates avoidable operational risk for your customers and staff.\n\n## 1. Enforce Authorization on the Server\nNever rely solely on hiding buttons or menu links in the browser. Every API endpoint must verify the signed-in user and confirm that they own or have permission to access the requested record.\n\n## 2. Protect Credentials & Secrets\nHash passwords using modern salted algorithms such as Argon2id or scrypt, and keep all session keys, API secrets, and database credentials strictly in server environment variables.\n\n## 3. Validate All Incoming Data\nTreat every form submission and query parameter as untrusted until validated against strict schemas on the server, and parameterize every database query.\n\n## 4. Restrict File Uploads\nLimit uploaded files by verified type, maximum file size, and isolated storage paths so unexpected scripts can never execute.\n\n## 5. Test Your Backup Restore Routine\nA backup that has never been restored is only an assumption. Schedule regular restore drills on a test environment so recovery time is predictable.',
        },
        tags: ['Cybersecurity', 'Web Architecture', 'Best Practices'],
        coverImageUrl: '/src/assets/images/insight_cybersecurity_1795542910195.jpg',
        readTime: '5 min read',
        status: 'PUBLISHED',
        isPublished: true,
        seoTitle: '5 Essential Web Application Security Controls | AFRINOVERA Technologies',
        seoDescription: 'Practical server-side authorization, password hashing, validation, and backup verification controls before launching web applications.',
        publishedAt: '2026-11-10T09:00:00.000Z',
      },
      {
        id: 'post-2',
        slug: 'replacing-spreadsheets-with-relational-systems',
        categorySlug: 'software-development',
        categoryName: { en: 'Programming & Software Development', om: 'Misooma Sooftiweerii', am: 'የሶፍትዌር ልማት' },
        authorName: 'AFRINOVERA Engineering',
        title: {
          en: 'When Growing Organizations Outgrow Spreadsheets: Designing Reliable Operations Software',
          om: 'Yoommuu Dhaabbileen Guddachaa Dhufan Sooftiweerii Ammayyaa Barbaadan',
          am: 'በማደግ ላይ ያሉ ድርጅቶች መቼ ከስፕሬድሺት ወደ ብጁ ሶፍትዌር መሸጋገር አለባቸው?',
        },
        excerpt: {
          en: 'How structured relational databases, clear user roles, and activity logs eliminate costly inventory and billing discrepancies.',
        },
        content: {
          en: 'Spreadsheets are wonderful for early-stage planning, but once multiple staff members edit stock levels, invoices, or student records at the same time, version conflicts and silent formula errors quickly appear.\n\n## Clear Warning Signs\n- Staff send files back and forth named "Final_v3_updated.xlsx".\n- Managers wait days to see accurate multi-branch stock or fee totals.\n- Accidental deletions cannot be traced back to a timestamped user action.\n\n## Why Centralized Business Software Helps\nMoving to a web application backed by a relational database ensures every update is validated, timestamped, and linked to an authenticated staff role. Leaders gain real-time visibility while keeping customer and financial records consistent.',
        },
        tags: ['Software Solutions', 'Databases', 'Digital Transformation'],
        coverImageUrl: '/src/assets/images/portfolio_software_platform_1795542909258.jpg',
        readTime: '5 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-11-02T09:00:00.000Z',
      },
      {
        id: 'post-3',
        slug: 'office-network-segmentation-guide',
        categorySlug: 'networking-infrastructure',
        categoryName: { en: 'Networking & Infrastructure', om: 'Bu’uuraalee IT', am: 'የአይቲ መሰረተ ልማት' },
        authorName: 'AFRINOVERA Infrastructure Practice',
        title: {
          en: 'Why Separating Guest Wi-Fi from Corporate Servers Protects Your Entire Office Network',
          om: 'Maaliif Wi-Fi Keessummootaa fi Neetworkii Dhaabbataa Addaan Baasuun Barbaachisa?',
          am: 'የእንግዳ ዋይፋይን ከድርጅት ሰርቨሮች መለየት ለምን አስፈላጊ እንደሆነ',
        },
        excerpt: {
          en: 'A practical overview of VLAN segmentation, router rules, and structured cabling for dependable office connectivity.',
        },
        content: {
          en: 'Many growing offices connect visitor smartphones, accounting workstations, printers, and internal servers onto a single flat Wi-Fi network without isolation.\n\n## Practical Network Segmentation\nBy configuring separate VLANs and clear firewall policies between guest Wi-Fi, staff workstations, and server infrastructure, you dramatically reduce lateral exposure while prioritizing bandwidth for calls, cloud tools, and shared business systems.\n\n## Don’t Skip Documentation\nAlways label wall ports and patch panels clearly and keep an up-to-date diagram of routers, access points, and IP ranges so troubleshooting takes minutes instead of hours.',
        },
        tags: ['Networking', 'Infrastructure', 'Security'],
        coverImageUrl: '/src/assets/images/portfolio_network_infra_1795542909186.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-10-24T09:00:00.000Z',
      },
      {
        id: 'post-4',
        slug: 'workstation-preventive-maintenance-guide',
        categorySlug: 'computer-maintenance',
        categoryName: { en: 'Computer Maintenance', om: 'Suphaa Kompiitaraa', am: 'የኮምፒውተር ጥገና' },
        authorName: 'AFRINOVERA Hardware Support',
        title: {
          en: 'Practical Workstation Maintenance Checklist to Extend Laptop & Desktop Lifespan',
          om: 'Kunuunsa Kompiitaraa Yeroo Tajaajilaa Dheeressu',
          am: 'የኮምፒውተሮችን የአገልግሎት እድሜ ለማራዘም የሚረዱ ተግባራዊ የጥገና እርምጃዎች',
        },
        excerpt: {
          en: 'Thermal cleaning, storage health checks, driver stability, and pre-upgrade backup habits for busy teams.',
        },
        content: {
          en: 'Most sudden workstation failures begin with quiet warning signs: thermal throttling from dust buildup, nearly full SSDs, or outdated system drivers.\n\n## Quarterly Care Routine\n- Inspect cooling vents and fan airflow to prevent thermal throttling.\n- Keep at least 20% free SSD space to maintain write speed and longevity.\n- Verify an independent backup of critical folders before installing major operating system updates.\n\nConsistent preventive maintenance extends hardware life and keeps daily operations predictable.',
        },
        tags: ['Computer Maintenance', 'Guides & Tutorials', 'Hardware'],
        coverImageUrl: '/src/assets/images/hero_afrinovera_studio_1795542908967.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-10-15T09:00:00.000Z',
      },
      {
        id: 'post-5',
        slug: 'how-to-prepare-software-requirements-guide',
        categorySlug: 'guides-tutorials',
        categoryName: { en: 'Guides & Tutorials', om: 'Qajeelfamaa fi Barnoota', am: 'መመሪያዎች እና ትምህርቶች' },
        authorName: 'AFRINOVERA Consulting Practice',
        title: {
          en: 'Step-by-Step Guide: How to Prepare Clear Requirements Before Requesting a Quotation',
          om: 'Qajeelfama: Tilmaama Gatii Osoo Hin Gaafatin Dura Fedhii Pirojektii Qopheessuu',
          am: 'መመሪያ፡ የዋጋ ግምት ከመጠየቅዎ በፊት የፕሮጀክት መስፈርቶችን እንዴት ማዘጋጀት ይቻላል?',
        },
        excerpt: {
          en: 'A simple four-step tutorial for founders and managers to define goals, user roles, and timelines for faster, more accurate proposals.',
        },
        content: {
          en: 'Clear requirements help engineering teams give you realistic timelines and honest pricing from the very first conversation.\n\n## Step 1: State the Core Problem\nSummarize what is slowing your team down today—for example, manual stock reconciliation or a website that does not work cleanly on mobile.\n\n## Step 2: List Every User Type\nWrite down who will use the system (customers, sales staff, managers, administrators) and what each group needs to do.\n\n## Step 3: Separate Must-Haves from Later Ideas\nFocus Phase 1 on features you need on launch day, and list secondary enhancements for Phase 2.\n\n## Step 4: Note Languages, Devices & Deadlines\nLet us know required languages, existing spreadsheets to migrate, and any target dates when submitting your Request a Quote form.',
        },
        tags: ['Guides & Tutorials', 'Project Planning', 'Quotations'],
        coverImageUrl: '/src/assets/images/hero_afrinovera_studio_1795542908967.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-11-18T09:00:00.000Z',
      },
      {
        id: 'post-6',
        slug: 'modern-business-website-clarity-insights',
        categorySlug: 'technology-insights',
        categoryName: { en: 'Technology Insights', om: 'Hubannoo Teeknoloojii', am: 'የቴክኖሎጂ ግንዛቤዎች' },
        authorName: 'AFRINOVERA Web Practice',
        title: {
          en: 'What Makes Visitors Trust a Technology Website in the First 15 Seconds',
          om: 'Maaltu Daawwattoota Weebsaayitii Teeknoloojii Sekondii 15 Keessatti Amansiisa?',
          am: 'ጎብኚዎች በመጀመሪያዎቹ 15 ሰከንዶች ውስጥ የቴክኖሎጂ ድረ-ገጽን እንዲያምኑ የሚያደርገው ምንድን ነው?',
        },
        excerpt: {
          en: 'Why plain language, transparent showcase labels, and fast mobile navigation outperform flashy buzzwords every time.',
        },
        content: {
          en: 'Busy decision-makers rarely spend five minutes decoding vague slogans. Within the first screen, visitors look for three answers:\n\n## 1. Who Do You Help and What Problem Do You Solve?\nClear, customer-focused writing builds immediate trust far better than generic buzzwords.\n\n## 2. Can They Navigate Effortlessly on Mobile?\nReadable typography, generous touch targets, and crisp navigation prevent frustration when buyers browse from a phone.\n\n## 3. Are Your Claims Honest & Verifiable?\nClearly distinguishing internal prototypes from client engagements—and making it easy to request a quote or book a consultation—gives serious organizations confidence to reach out.',
        },
        tags: ['Technology Insights', 'Web Design', 'User Experience'],
        coverImageUrl: '/src/assets/images/portfolio_software_platform_1795542909258.jpg',
        readTime: '3 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-11-22T09:00:00.000Z',
      },
    ],
    faqs: createSeedFaqs(),
    jobVacancies: createSeedVacancies(),
    jobApplications: [],
    partnershipApplications: [],
    consentRecords: [],
    dataSubjectRequests: [],
    notifications: [],
    emailLogs: [],
    verificationTokens: [],
    passwordResetTokens: [],
    activityLogs: [],
  };
}

let cachedDb: AppDatabase | null = null;

export function getDb(): AppDatabase {
  if (cachedDb) return cachedDb;
  const storePath = getStorePath();
  const dataDir = path.dirname(storePath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(storePath)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(storePath, JSON.stringify(seed, null, 2), 'utf8');
    cachedDb = seed;
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AppDatabase>;
    const seed = createSeedDatabase();
    const rawProjects = Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : seed.projects;
    const normalizedProjects: ProjectRecord[] = rawProjects.map((p) => ({
      ...p,
      projectType: p.projectType || (p.id.startsWith('prj-') && !p.clientUserId ? 'DEMONSTRATION' : 'CLIENT_PROJECT'),
      milestones: Array.isArray(p.milestones) ? p.milestones : [],
      messages: Array.isArray(p.messages) ? p.messages : [],
      files: Array.isArray(p.files) ? p.files : [],
      updates: Array.isArray(p.updates) ? p.updates : [],
    }));
    const rawPosts = Array.isArray(parsed.blogPosts) && parsed.blogPosts.length > 0 ? parsed.blogPosts : seed.blogPosts;
    const normalizedPosts: BlogPostRecord[] = rawPosts.map((b) => ({
      ...b,
      status: b.status || (b.isPublished ? 'PUBLISHED' : 'DRAFT'),
      isPublished: b.status ? b.status === 'PUBLISHED' : b.isPublished !== false,
    }));

    cachedDb = {
      adminClaim: parsed.adminClaim ?? null,
      settings: {
        ...seed.settings,
        ...(parsed.settings || {}),
        socialLinks: { ...seed.settings.socialLinks, ...(parsed.settings?.socialLinks || {}) },
      },
      users: Array.isArray(parsed.users)
        ? parsed.users.map((u) => ({
            ...u,
            emailVerified: u.emailVerified ?? true,
            mfaEnabled: Boolean(u.mfaEnabled),
          }))
        : [],
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services.map((svc) => {
              const seedMatch = seed.services.find((s) => s.slug === svc.slug);
              return {
                ...seedMatch,
                ...svc,
                typicalUseCases: svc.typicalUseCases || seedMatch?.typicalUseCases,
                relatedSlugs: svc.relatedSlugs || seedMatch?.relatedSlugs,
              };
            })
          : seed.services,
      industries: Array.isArray(parsed.industries) && parsed.industries.length > 0 ? parsed.industries : seed.industries,
      projects: normalizedProjects,
      serviceRequests: Array.isArray(parsed.serviceRequests) ? parsed.serviceRequests : [],
      quotations: Array.isArray(parsed.quotations) ? parsed.quotations : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      consultations: Array.isArray(parsed.consultations) ? parsed.consultations : [],
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      blogPosts: normalizedPosts,
      faqs: Array.isArray(parsed.faqs) && parsed.faqs.length > 0 ? parsed.faqs : seed.faqs,
      jobVacancies: Array.isArray(parsed.jobVacancies) && parsed.jobVacancies.length > 0 ? parsed.jobVacancies : seed.jobVacancies,
      jobApplications: Array.isArray(parsed.jobApplications) ? parsed.jobApplications : [],
      partnershipApplications: Array.isArray(parsed.partnershipApplications) ? parsed.partnershipApplications : [],
      consentRecords: Array.isArray(parsed.consentRecords) ? parsed.consentRecords : [],
      dataSubjectRequests: Array.isArray(parsed.dataSubjectRequests) ? parsed.dataSubjectRequests : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      emailLogs: Array.isArray(parsed.emailLogs) ? parsed.emailLogs : [],
      verificationTokens: Array.isArray(parsed.verificationTokens) ? parsed.verificationTokens : [],
      passwordResetTokens: Array.isArray(parsed.passwordResetTokens) ? parsed.passwordResetTokens : [],
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    };
    return cachedDb;
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(storePath, JSON.stringify(seed, null, 2), 'utf8');
    cachedDb = seed;
    return cachedDb;
  }
}

export function saveDb(db: AppDatabase): void {
  const storePath = getStorePath();
  const dataDir = path.dirname(storePath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  cachedDb = db;
  const tmpPath = `${storePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, storePath);
}

export function appendAuditLog(
  db: AppDatabase,
  entry: Omit<ActivityLogRecord, 'id' | 'createdAt'>
): void {
  db.activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  if (db.activityLogs.length > 300) {
    db.activityLogs = db.activityLogs.slice(0, 300);
  }
}

export function pushNotification(
  db: AppDatabase,
  entry: Omit<NotificationRecord, 'id' | 'isRead' | 'createdAt'>
): void {
  db.notifications.unshift({
    id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    isRead: false,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  if (db.notifications.length > 250) {
    db.notifications = db.notifications.slice(0, 250);
  }
}

export function recordEmailDispatch(
  db: AppDatabase,
  to: string,
  subject: string,
  template: string
): void {
  db.emailLogs.unshift({
    id: `eml-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    to,
    subject,
    template,
    status: 'DISPATCHED',
    createdAt: new Date().toISOString(),
  });
  if (db.emailLogs.length > 200) {
    db.emailLogs = db.emailLogs.slice(0, 200);
  }
}

export function recordConsent(
  db: AppDatabase,
  email: string,
  purpose: ConsentRecord['purpose'],
  accepted: boolean
): void {
  db.consentRecords.unshift({
    id: `cns-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    email: email.toLowerCase(),
    purpose,
    accepted,
    policyVersion: 'v1.0',
    recordedAt: new Date().toISOString(),
  });
  if (db.consentRecords.length > 500) {
    db.consentRecords = db.consentRecords.slice(0, 500);
  }
}
