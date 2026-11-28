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

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'afrinovera-store.json');

function createSeedIndustries(): IndustryRecord[] {
  return [
    {
      id: 'ind-edu',
      slug: 'education-elearning',
      name: 'Education & E-Learning',
      summary: 'Digital campuses, student record platforms, and reliable classroom connectivity for schools, colleges, and training institutes.',
      challenges: [
        'Manual paper-based admissions, attendance, and exam grading workflows',
        'Outdated institutional websites without parent or student portals',
        'Unsegmented campus Wi-Fi unable to support digital classrooms',
      ],
      howAfrinoveraHelps: [
        'Custom school management systems covering admissions, grading, and fee tracking',
        'Accessible institutional websites and multilingual learning portals',
        'Structured campus LAN, VLAN segmentation, and workstation maintenance',
      ],
      recommendedServiceSlugs: ['software-solutions', 'web-development-design', 'it-infrastructure-networking'],
      isPublished: true,
    },
    {
      id: 'ind-health',
      slug: 'healthcare-medical',
      name: 'Healthcare & Medical Organizations',
      summary: 'Reliable clinical appointment portals, internal coordination software, and strong data-protection practices for clinics and medical centers.',
      challenges: [
        'Fragmented patient scheduling and diagnostic communication',
        'Sensitive operational records exposed to weak workstation or network security',
        'Frequent hardware or network downtime disrupting front-desk operations',
      ],
      howAfrinoveraHelps: [
        'Role-based clinic workflow and appointment scheduling software',
        'Owner-authorized web and network security reviews with backup planning',
        'Preventive workstation maintenance and resilient office network setup',
      ],
      recommendedServiceSlugs: ['cybersecurity-solutions', 'software-solutions', 'computer-system-repair'],
      isPublished: true,
    },
    {
      id: 'ind-finance',
      slug: 'finance-professional',
      name: 'Finance & Professional Services',
      summary: 'High-trust corporate websites, client document portals, and security-first architectures for accounting, legal, and advisory firms.',
      challenges: [
        'Unencrypted email attachments for sensitive client proposals and reports',
        'Lack of a professional international web presence to build partner confidence',
        'Difficulty tracking multi-stage client engagements across advisory teams',
      ],
      howAfrinoveraHelps: [
        'Authenticated Client Portals for controlled document and proposal exchange',
        'Corporate website engineering aligned with international brand expectations',
        'Authorized application security assessments and staff awareness training',
      ],
      recommendedServiceSlugs: ['web-development-design', 'cybersecurity-solutions', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-retail',
      slug: 'retail-ecommerce',
      name: 'Retail & E-Commerce',
      summary: 'Conversion-ready online storefronts and multi-branch inventory systems connecting warehouses, suppliers, and buyers.',
      challenges: [
        'Stock discrepancies between physical stores and spreadsheets',
        'Slow mobile storefronts that lose shoppers before inquiry or checkout',
        'Manual purchase order and supplier reconciliation bottlenecks',
      ],
      howAfrinoveraHelps: [
        'Responsive e-commerce and product catalog web platforms',
        'Real-time multi-branch inventory and stock movement software',
        'Reliable point-of-sale workstation support and branch connectivity',
      ],
      recommendedServiceSlugs: ['web-development-design', 'software-solutions', 'computer-system-repair'],
      isPublished: true,
    },
    {
      id: 'ind-gov',
      slug: 'government-public',
      name: 'Government & Public Institutions',
      summary: 'Accessible public information portals, citizen service workflows, and resilient internal network infrastructure.',
      challenges: [
        'Legacy websites that fail accessibility or mobile usability requirements',
        'Manual departmental document routing with limited audit visibility',
        'Complex multi-office networking requiring strict traffic isolation',
      ],
      howAfrinoveraHelps: [
        'WCAG-accessible multilingual portals with clean information architecture',
        'Structured document workflow and role-based administrative tools',
        'Enterprise switching, VLAN configuration, and backup architecture',
      ],
      recommendedServiceSlugs: ['web-development-design', 'it-infrastructure-networking', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-ngo',
      slug: 'ngos-nonprofits',
      name: 'NGOs & Nonprofit Organizations',
      summary: 'Transparent stakeholder portals, program tracking databases, and dependable field-office IT support.',
      challenges: [
        'Dispersed program data stored across disconnected spreadsheets',
        'Tight technology budgets requiring practical, long-lasting architecture',
        'Remote and hybrid teams needing reliable security awareness and support',
      ],
      howAfrinoveraHelps: [
        'Impact and program reporting websites tailored for international donors',
        'Custom relational databases for beneficiary and grant tracking',
        'Cost-effective IT advisory, security hygiene, and computer maintenance',
      ],
      recommendedServiceSlugs: ['technology-consulting-support', 'software-solutions', 'web-development-design'],
      isPublished: true,
    },
    {
      id: 'ind-startups',
      slug: 'startups-entrepreneurs',
      name: 'Startups & Entrepreneurs',
      summary: 'Modular MVPs, product UI/UX systems, and scalable API foundations designed to launch fast and grow cleanly.',
      challenges: [
        'Turning product concepts into maintainable full-stack applications',
        'Establishing credible brand identity for early customers and partners',
        'Selecting practical technology stacks without over-engineering',
      ],
      howAfrinoveraHelps: [
        'Rapid custom web application & REST API engineering',
        'Cohesive brand landing pages and responsive UI/UX design systems',
        'Technical advisory for architecture, database modeling, and launch security',
      ],
      recommendedServiceSlugs: ['software-solutions', 'web-development-design', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-smb',
      slug: 'small-medium-businesses',
      name: 'Small & Medium-Sized Businesses',
      summary: 'End-to-end digital modernization—from your first corporate website and office network to business operations software.',
      challenges: [
        'Coordinating multiple unreliable freelancers for web, software, and repairs',
        'Growing operational complexity outpacing manual billing and stock tracking',
        'Recurring workstation slowdowns and office Wi-Fi instability',
      ],
      howAfrinoveraHelps: [
        'One accountable partner across websites, custom systems, and IT hardware',
        'Tailored business and customer management software',
        'Scheduled preventive IT maintenance and staff support plans',
      ],
      recommendedServiceSlugs: ['web-development-design', 'computer-system-repair', 'technology-consulting-support'],
      isPublished: true,
    },
    {
      id: 'ind-mfg',
      slug: 'manufacturing-logistics',
      name: 'Manufacturing & Logistics',
      summary: 'Supply-chain visibility software, warehouse tracking, and rugged facility networking engineered for continuous operations.',
      challenges: [
        'Blind spots across raw materials, production batches, and dispatch schedules',
        'Warehouse dead zones disrupting barcode and dispatch terminals',
        'Hardware wear and lack of standardized local backup routines',
      ],
      howAfrinoveraHelps: [
        'Custom inventory, dispatch, and supplier operations platforms',
        'High-coverage industrial Wi-Fi and structured cabling installations',
        'Server configuration, automated backup planning, and fleet servicing',
      ],
      recommendedServiceSlugs: ['software-solutions', 'it-infrastructure-networking', 'cybersecurity-solutions'],
      isPublished: true,
    },
    {
      id: 'ind-hospitality',
      slug: 'hospitality-tourism',
      name: 'Hospitality & Tourism',
      summary: 'Multilingual booking-ready websites, isolated guest/staff Wi-Fi infrastructure, and dependable front-desk IT operations.',
      challenges: [
        'Slow websites that fail to convert international travelers',
        'Guest Wi-Fi sharing the same flat network as reception and billing PCs',
        'Front-desk computer issues impacting guest check-in experience',
      ],
      howAfrinoveraHelps: [
        'Fast, multilingual hospitality websites with inquiry & booking flows',
        'VLAN-isolated guest Wi-Fi and dependable property-wide access points',
        'Rapid workstation repair, OS configuration, and ongoing IT care',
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
      answer: { en: 'We serve individuals, startups, SMEs, educational institutions, healthcare providers, NGOs, and international businesses across our six core service areas.' },
      isPublished: true,
    },
    {
      id: 'faq-global-2',
      category: 'Quotations & Tracking',
      question: { en: 'How does the Request a Quote and Client Portal workflow work?' },
      answer: { en: 'Every quotation request generates a unique reference number immediately. Once our engineering team prepares an itemized proposal in USD, ETB, or EUR, you can review, accept, or request clarification directly inside your /client portal.' },
      isPublished: true,
    },
    {
      id: 'faq-global-3',
      category: 'Cybersecurity',
      question: { en: 'What authorization is required for cybersecurity assessments?' },
      answer: { en: 'Every security assessment, vulnerability review, or configuration audit requires explicit, verifiable authorization from the system or network owner before work begins.' },
      isPublished: true,
    },
    {
      id: 'faq-global-4',
      category: 'International Delivery',
      question: { en: 'Do you collaborate with clients outside Ethiopia?' },
      answer: { en: 'Yes. All forms, consultations, quotations, and project portals support international time zones, country calling codes, and multi-currency pricing.' },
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
          en: 'Corporate websites, e-commerce platforms, custom web applications, landing pages, UI/UX design, and performance optimization.',
          om: 'Weebsaayitoota dhaabbilee, daldala elektirooniksii, fi appilikeeshinii weebii ammayyaa.',
          am: 'ዘመናዊ የድርጅት ድረ-ገጾች፣ የኢ-ኮሜርስ መድረኮች እና የድር መተግበሪያዎች።',
        },
        overview: {
          en: 'We design and engineer responsive corporate websites, e-commerce platforms, custom web applications, and accessible UI/UX systems built for international clarity, speed, and ongoing maintainability.',
          om: 'Weebsaayitoota saffisaa, mijataa fi appilikeeshinii weebii guutuu hojjenna.',
          am: 'ፈጣን፣ ተደራሽ እና ለፍለጋ ሞተሮች የተመቻቹ ድረ-ገጾችንና የድር መተግበሪያዎችን እንገነባለን።',
        },
        problemsAddressed: {
          en: [
            'Slow, outdated websites that lose visitor credibility on smartphones and tablets',
            'Poor search visibility and disconnected inquiry or quotation workflows',
            'Rigid templates unable to scale into custom portals or international languages',
          ],
        },
        solutionsOffered: {
          en: [
            'Corporate & business website development',
            'E-commerce website development & catalog architecture',
            'Custom web application development & API integrations',
            'Responsive website design, UI/UX design & landing page design',
            'Website maintenance & website performance optimization',
          ],
        },
        typicalUseCases: {
          en: [
            'International corporate presence with multilingual support and lead capture',
            'Custom customer-facing service portals and appointment booking sites',
            'Online product catalogs and e-commerce ordering workflows',
          ],
        },
        benefits: {
          en: [
            'Responsive layouts verified across mobile, tablet, and desktop viewports',
            'Semantic HTML, structured data, and fast loading for search discovery',
            'Clean component design ready for future portal and business integrations',
          ],
        },
        relatedSlugs: ['software-solutions', 'cybersecurity-solutions', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Discovery & Sitemap', description: 'Define audience, page hierarchy, and multilingual requirements.' },
          { step: 2, title: 'UI/UX Design', description: 'Craft responsive layouts and accessible user journeys.' },
          { step: 3, title: 'Full-Stack Build', description: 'Engineer frontend components, validated forms, and backend APIs.' },
          { step: 4, title: 'QA, SEO & Maintenance', description: 'Verify performance, accessibility, and ongoing site updates.' },
        ],
        faqs: [
          {
            id: 'faq-web-1',
            question: { en: 'Can you support multiple languages and international visitors?' },
            answer: { en: 'Yes. Our web architecture supports multilingual copy, global contact formatting, and clean SEO metadata.' },
          },
          {
            id: 'faq-web-2',
            question: { en: 'Do you provide website maintenance and performance optimization?' },
            answer: { en: 'Yes. Clients can manage ongoing updates, speed optimization, and security reviews via our Client Portal.' },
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
          en: 'Custom software, business, inventory, school, and customer management systems, database applications, and API integration.',
          om: 'Sirna bulchiinsa daldalaa, kuusaa meeshaa, mana barumsaa fi appilikeeshinii moobaayilaa.',
          am: 'ብጁ የንግድ አስተዳደር ስርዓቶች፣ የእቃ ክምችት፣ የትምህርት ቤት ስርዓቶች እና የሞባይል መተግበሪያዎች።',
        },
        overview: {
          en: 'Replace fragmented spreadsheets with secure, database-driven software engineered around your organization’s operational rules, permissions, and reporting needs.',
        },
        problemsAddressed: {
          en: [
            'Manual paper or spreadsheet tracking causing inventory losses and billing errors',
            'Departments working in silos without unified executive reporting',
            'Generic off-the-shelf tools that fail to match institutional workflows',
          ],
        },
        solutionsOffered: {
          en: [
            'Custom software development tailored to domain workflows',
            'Business management, inventory management & school management systems',
            'Customer management (CRM) & database-driven applications',
            'REST API development, third-party integration, and software upgrades',
          ],
        },
        typicalUseCases: {
          en: [
            'Multi-branch stock control, procurement approvals, and supplier ledgers',
            'School admissions, grading, attendance, and student fee management',
            'Internal administrative consoles connecting staff roles and customer portals',
          ],
        },
        benefits: {
          en: [
            'Strict server-side role permissions and immutable audit trails',
            'Relational data integrity with automated reporting accuracy',
            'Modular codebase engineered for long-term maintenance and upgrades',
          ],
        },
        relatedSlugs: ['web-development-design', 'cybersecurity-solutions', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Workflow Mapping', description: 'Document operational rules, approvals, and user roles.' },
          { step: 2, title: 'Database Modeling', description: 'Design normalized relational schemas and access controls.' },
          { step: 3, title: 'Iterative Engineering', description: 'Deliver tested modules with milestone tracking in the Client Portal.' },
          { step: 4, title: 'Training & Upgrades', description: 'Train staff, migrate data cleanly, and maintain uptime.' },
        ],
        faqs: [
          {
            id: 'faq-soft-1',
            question: { en: 'Can existing spreadsheet records be imported into a new system?' },
            answer: { en: 'Yes. We validate, clean, and migrate existing data into your relational database during onboarding.' },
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
          en: 'Owner-authorized security assessments, website security reviews, vulnerability management, configuration, and backup planning.',
          om: 'Sakatta’iinsa nageenya weebsaayitii, eegumsa daataa, karoora kuusaa fi leenjii hubannoo.',
          am: 'የተፈቀደ የድረ-ገጽ እና የመተግበሪያ ደህንነት ግምገማ፣ የኔትወርክ ጥበቃ እና የመረጃ ደህንነት ስልጠና።',
        },
        overview: {
          en: 'Strengthen application and infrastructure resilience through practical, owner-authorized security reviews, configuration hardening, vulnerability management, and tested backup recovery planning.',
        },
        problemsAddressed: {
          en: [
            'Exposed web vulnerabilities, weak access controls, or misconfigured services',
            'Lack of structured vulnerability remediation and backup/recovery procedures',
            'Staff exposure to phishing and avoidable operational security gaps',
          ],
        },
        solutionsOffered: {
          en: [
            'Authorized security assessments & website security reviews',
            'Vulnerability management & remediation prioritization',
            'Application security guidance & basic security configuration',
            'Security awareness support & backup and recovery planning',
          ],
        },
        typicalUseCases: {
          en: [
            'Pre-launch security review of a corporate website or client portal',
            'Hardening office routers, access policies, and automated backup schedules',
            'Practical security hygiene workshops for non-technical office staff',
          ],
        },
        benefits: {
          en: [
            '100% ethical compliance—written system-owner authorization verified first',
            'Actionable remediation guidance written clearly for developers and IT staff',
            'Lower operational risk of downtime, misconfiguration, and data loss',
          ],
        },
        relatedSlugs: ['web-development-design', 'it-infrastructure-networking', 'software-solutions'],
        deliveryProcess: [
          { step: 1, title: 'Owner Authorization', description: 'Verify written owner consent and define safe review boundaries.' },
          { step: 2, title: 'Security Review', description: 'Assess web controls, configurations, and backup readiness.' },
          { step: 3, title: 'Prioritized Findings', description: 'Deliver clear risk notes and practical remediation steps.' },
          { step: 4, title: 'Hardening & Awareness', description: 'Verify fixes, establish backups, and support staff training.' },
        ],
        faqs: [
          {
            id: 'faq-cyber-1',
            question: { en: 'What authorization is required before any security assessment?' },
            answer: { en: 'We require explicit written authorization from the verified system or network owner before performing any assessment or testing.' },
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
          en: 'Computer troubleshooting, hardware diagnostics, OS & software installation, system optimization, data backup, and upgrades.',
          om: 'Qorannoo haardiweerii, fe’umsa sirna hojii, fooyya’iinsa saffisaa fi suphaa kompiitaraa.',
          am: 'የሃርድዌር ምርመራ፣ የኦፕሬቲንግ ሲስተም እና ሶፍትዌር ጭነት፣ እና የኮምፒውተር ፍጥነት ማሻሻያ።',
        },
        overview: {
          en: 'Keep personal laptops and organizational workstation fleets dependable, responsive, and backed up with transparent diagnostics and careful hardware servicing.',
        },
        problemsAddressed: {
          en: [
            'Sluggish computers slowing down daily productivity and team operations',
            'Corrupted operating systems, driver conflicts, or failing storage drives',
            'Risk of losing vital business files without safe pre-repair backup assistance',
          ],
        },
        solutionsOffered: {
          en: [
            'Computer troubleshooting & hardware diagnostics',
            'Operating system installation & licensed software installation',
            'System optimization & preventive computer maintenance',
            'Data backup assistance & hardware upgrade support (RAM, SSD, batteries)',
          ],
        },
        typicalUseCases: {
          en: [
            'Upgrading office workstations to NVMe SSDs and fresh OS deployments',
            'Rescuing and backing up critical user files prior to hardware service',
            'Scheduled preventive maintenance for school labs or corporate offices',
          ],
        },
        benefits: {
          en: [
            'Upfront diagnostic findings before parts or repair work begin',
            'Data-first procedures prioritizing safe backup before OS changes',
            'Extended hardware lifespan for individuals and office fleets',
          ],
        },
        relatedSlugs: ['it-infrastructure-networking', 'cybersecurity-solutions', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Diagnostics', description: 'Isolate hardware, thermal, storage, or software issues.' },
          { step: 2, title: 'Clear Quotation', description: 'Approve repair scope and component upgrades transparently.' },
          { step: 3, title: 'Backup & Service', description: 'Protect user data, service hardware, and configure OS/software.' },
          { step: 4, title: 'Verification', description: 'Run stability and speed checks before handover.' },
        ],
        faqs: [
          {
            id: 'faq-repair-1',
            question: { en: 'Do you support recurring maintenance for office computers?' },
            answer: { en: 'Yes. Businesses and schools can arrange quarterly preventive diagnostics and optimization.' },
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
          en: 'Network installation, router & access point setup, LAN & Wi-Fi solutions, troubleshooting, server setup, and infrastructure audits.',
          om: 'Ijaarsa neetworkii, Wi-Fi dhaabbilee, qindaa’ina raawutaraa fi deeggarsa sarvarii.',
          am: 'የቢሮ ኔትወርክ ዝርጋታ፣ የዋይፋይ እና ራውተር ውቅር፣ የሰርቨር አስተዳደር እና ቀጣይነት ያለው ድጋፍ።',
        },
        overview: {
          en: 'Design, install, and stabilize office LANs, multi-floor Wi-Fi coverage, routers, and local servers with documented topology and clean security segmentation.',
        },
        problemsAddressed: {
          en: [
            'Wi-Fi dead zones, frequent disconnects, and congested office switches',
            'Unorganized cabling and flat networks mixing guest devices with internal servers',
            'Unassessed infrastructure lacking clear documentation or maintenance routines',
          ],
        },
        solutionsOffered: {
          en: [
            'Network installation and configuration (structured LAN & cabling)',
            'Router, switch & enterprise access point configuration',
            'LAN and Wi-Fi solutions & rapid network troubleshooting',
            'Server setup, maintenance, IT infrastructure assessment & network security config',
          ],
        },
        typicalUseCases: {
          en: [
            'New office buildouts requiring structured ports, patch panels, and Wi-Fi roaming',
            'Reorganizing legacy office networks with VLANs separating guest and staff access',
            'Setting up local file/application servers with documented maintenance plans',
          ],
        },
        benefits: {
          en: [
            'Cleanly labeled racks and documented network diagrams',
            'Consistent connectivity for cloud services, internal software, and VoIP',
            'Isolated guest vs. corporate VLAN segments for stronger network hygiene',
          ],
        },
        relatedSlugs: ['cybersecurity-solutions', 'computer-system-repair', 'technology-consulting-support'],
        deliveryProcess: [
          { step: 1, title: 'Infrastructure Assessment', description: 'Survey floor plans, cabling paths, and bandwidth demands.' },
          { step: 2, title: 'Architecture Design', description: 'Plan VLANs, IP addressing, access points, and server layout.' },
          { step: 3, title: 'Deployment', description: 'Install structured cabling, routers, switches, Wi-Fi, and servers.' },
          { step: 4, title: 'Testing & Handover', description: 'Validate throughput, failover, and deliver documentation.' },
        ],
        faqs: [
          {
            id: 'faq-net-1',
            question: { en: 'Can you troubleshoot and clean up an existing unstable office network?' },
            answer: { en: 'Yes. We conduct an IT infrastructure assessment, isolate bottlenecks, and reconfigure switches/Wi-Fi cleanly.' },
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
          en: 'IT consulting, technology planning, digital transformation guidance, business IT assessments, recommendations, and ongoing care.',
          om: 'Karoora teeknoloojii, jijjiirama dijitaalaa, leenjii teeknikaa fi deeggarsa IT itti fufiinsa qabu.',
          am: 'የአይቲ ስትራቴጂክ ምክር፣ የዲጂታል ትራንስፎርሜሽን አማካሪነት፣ የቴክኒክ ስልጠና እና ቀጣይ ድጋፍ።',
        },
        overview: {
          en: 'Make grounded technology decisions with structured business technology assessments, practical digital transformation roadmaps, software/infrastructure recommendations, and ongoing support arrangements.',
        },
        problemsAddressed: {
          en: [
            'Costly software or hardware purchases that fail to fit daily operations',
            'Lack of a clear roadmap when modernizing manual processes',
            'No dedicated technical advisor to review vendors, security, and scalability',
          ],
        },
        solutionsOffered: {
          en: [
            'IT consulting & strategic technology planning',
            'Digital transformation guidance & business technology assessments',
            'Software and infrastructure recommendations',
            'Technical support & ongoing maintenance arrangements',
          ],
        },
        typicalUseCases: {
          en: [
            'Evaluating build-vs-buy options before investing in company software',
            'Phased digital transformation planning for growing SMEs or NGOs',
            'Retainer-based technical support and advisory for organizations without full-time IT',
          ],
        },
        benefits: {
          en: [
            'Practical phased recommendations prioritized by operational impact',
            'Vendor-neutral guidance focused on maintainability and total cost',
            'Continuous support channel via our Client Portal ticketing system',
          ],
        },
        relatedSlugs: ['software-solutions', 'web-development-design', 'cybersecurity-solutions'],
        deliveryProcess: [
          { step: 1, title: 'Technology Assessment', description: 'Review current software, hardware, network, and pain points.' },
          { step: 2, title: 'Strategic Planning', description: 'Deliver prioritized recommendations and realistic milestones.' },
          { step: 3, title: 'Guided Rollout', description: 'Coordinate software, infrastructure, and security execution.' },
          { step: 4, title: 'Ongoing Support', description: 'Provide ongoing advisory and portal-tracked technical support.' },
        ],
        faqs: [
          {
            id: 'faq-cons-1',
            question: { en: 'Can we book a consultation before starting a larger project?' },
            answer: { en: 'Yes. Schedule an online, phone, or in-person consultation to review your goals and get clear recommendations.' },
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
          en: 'From server-side authorization checks to strict file upload rules and backup verification, here is a grounded launch checklist.',
        },
        content: {
          en: 'Launching a business web application without foundational security hygiene creates avoidable operational risk.\n\n1. Enforce server-side authorization on every API route—never rely solely on hiding buttons in the frontend UI.\n\n2. Hash user credentials using modern salted algorithms such as Argon2id or scrypt, and keep all private secrets strictly in server environment variables.\n\n3. Validate every incoming request payload with strict schemas and parameterize all database queries.\n\n4. Restrict uploaded files by MIME type, size limit, and isolated storage keys.\n\n5. Test your backup restore procedure regularly—a backup that has never been restored is only an assumption.',
        },
        tags: ['Cybersecurity', 'Web Architecture', 'Best Practices'],
        coverImageUrl: '/src/assets/images/insight_cybersecurity_1795542910195.jpg',
        readTime: '4 min read',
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
          en: 'How structured relational databases, role permissions, and audit logs eliminate costly inventory and billing discrepancies.',
        },
        content: {
          en: 'Spreadsheets are wonderful for early-stage planning, but once multiple staff members edit stock levels, invoices, or student records simultaneously, version conflicts and silent formula errors quickly appear.\n\nMoving to a centralized web application backed by a relational database ensures every transaction is validated, timestamped, and linked to an authenticated user role. Leaders gain real-time accuracy without chasing weekly file attachments.',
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
          en: 'Many growing offices connect visitor smartphones, accounting workstations, printers, and internal servers onto a single flat Wi-Fi network.\n\nBy configuring dedicated VLANs and firewall policies between guest access, staff workstations, and server infrastructure, you dramatically limit lateral exposure while improving traffic prioritization for business-critical tools.',
        },
        tags: ['Networking', 'Infrastructure', 'Security'],
        coverImageUrl: '/src/assets/images/portfolio_network_infra_1795542909186.jpg',
        readTime: '3 min read',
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
          en: 'Most sudden workstation failures begin with silent warning signs: thermal throttling from dust buildup, near-full SSDs, or unpatched system drivers.\n\nScheduling quarterly inspections, keeping at least 20% free SSD capacity, and verifying backups before any OS update dramatically reduces unexpected downtime across office teams.',
        },
        tags: ['Computer Maintenance', 'Guides & Tutorials', 'Hardware'],
        coverImageUrl: '/src/assets/images/hero_afrinovera_studio_1795542908967.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-10-15T09:00:00.000Z',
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
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    cachedDb = seed;
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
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
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    cachedDb = seed;
    return cachedDb;
  }
}

export function saveDb(db: AppDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  cachedDb = db;
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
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
