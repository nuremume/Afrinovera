import fs from 'node:fs';
import path from 'node:path';

export type Locale = 'en' | 'om' | 'am' | 'ar';

export type LocalizedText = {
  en: string;
  om?: string;
  am?: string;
  ar?: string;
};

export type LocalizedList = {
  en: string[];
  om?: string[];
  am?: string[];
  ar?: string[];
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

export interface ServiceApproachRecord {
  heading: LocalizedText;
  summary: LocalizedText;
  standards: LocalizedList;
  deliverableFocus: LocalizedText;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText;
  icon: string;
  approach?: ServiceApproachRecord;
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
      question: {
        en: 'Who can work with AFRINOVERA Technologies?',
        om: 'Eenyutu AFRINOVERA Technologies waliin hojjechuu danda’a?',
        am: 'ከ AFRINOVERA Technologies ጋር ማን መስራት ይችላል?',
        ar: 'من يمكنه العمل مع شركة AFRINOVERA Technologies؟',
      },
      answer: {
        en: 'We work with individuals, startups, small and medium businesses, schools, healthcare clinics, NGOs, and international organizations across all six of our technology practice areas.',
        om: 'Namoota dhuunfaa, dhaabbilee haaraa (startups), daldaloota xixiqqaa fi giddugaleessaa, manneen barumsaa, kilinikoota fayyaa, dhaabbilee miti-mootummaa (NGO) fi dhaabbilee addunyaa waliin dameewwan teeknoloojii keenya ja’an keessatti hojjenna.',
        am: 'በስድስቱም የቴክኖሎጂ የስራ ዘርፎቻችን ከግለሰቦች፣ ከጀማሪ ድርጅቶች፣ ከአነስተኛና መካከለኛ ንግዶች፣ ከትምህርት ቤቶች፣ ከክሊኒኮች፣ መንግስታዊ ካልሆኑ ድርጅቶች እና ከዓለም አቀፍ ተቋማት ጋር እንሰራለን።',
        ar: 'نعمل مع الأفراد والشركات الناشئة والشركات الصغيرة والمتوسطة والمدارس والعيادات الصحية والمنظمات غير الحكومية والمؤسسات الدولية عبر جميع مجالاتنا التقنية الستة.',
      },
      isPublished: true,
    },
    {
      id: 'faq-global-2',
      category: 'Quotations & Tracking',
      question: {
        en: 'How do quotations and project tracking work after I submit a request?',
        om: 'Erga gaaffii ergee booda tilmaamni gatii fi hordoffiin pirojektii akkamitti hojjeta?',
        am: 'ጥያቄ ካስገባሁ በኋላ የዋጋ ግምት እና የፕሮጀክት ክትትል እንዴት ይሰራል?',
        ar: 'كيف تعمل عروض الأسعار وتتبع المشاريع بعد إرسال الطلب؟',
      },
      answer: {
        en: 'Every quote submission receives an instant reference number. Once our team reviews your requirements and prepares an itemized proposal in USD, ETB, or EUR, you can review, accept, request revisions, and track project milestones inside the Client Portal.',
        om: 'Gaaffiin tilmaama gatii hundi yeruma sana lakkoofsa hordoffii argata. Gareen keenya fedhii keessan qoratee yaada gatii USD, ETB ykn EUR dhaan erga qopheessee booda, Poortaalii Maamilaa keessatti ilaaluu, fudhachuu, sirreeffama gaafachuu fi sadarkaa pirojektii hordofuu dandeessu.',
        am: 'እያንዳንዱ የዋጋ ጥያቄ ወዲያውኑ የመከታተያ ቁጥር ያገኛል። ቡድናችን መስፈርቶችዎን ገምግሞ በ USD፣ ETB ወይም EUR ዝርዝር የዋጋ ሀሳብ ካዘጋጀ በኋላ በደንበኛ ፖርታል ውስጥ ማየት፣ ማጽደቅ፣ ማሻሻያ መጠየቅ እና የፕሮጀክቱን ሂደት መከታተል ይችላሉ።',
        ar: 'يحصل كل طلب عرض سعر على رقم مرجعي فوري. بعد مراجعة فريقنا لمتطلباتكم وإعداد عرض مفصل بالدولار الأمريكي أو البير الإثيوبي أو اليورو، يمكنكم مراجعته والموافقة عليه أو طلب التعديل ومتابعة مراحل المشروع داخل بوابة العملاء.',
      },
      isPublished: true,
    },
    {
      id: 'faq-global-3',
      category: 'Cybersecurity',
      question: {
        en: 'What authorization is required for cybersecurity assessments?',
        om: 'Qorannoo nageenya saayibariif hayyama akkamiitu barbaachisa?',
        am: 'ለሳይበር ደህንነት ግምገማ ምን ዓይነት ፈቃድ ያስፈልጋል?',
        ar: 'ما هو التفويض المطلوب لإجراء تقييمات الأمن السيبراني؟',
      },
      answer: {
        en: 'AFRINOVERA Technologies only conducts security reviews, configuration audits, or authorized testing after receiving explicit, verifiable written authorization from the system or network owner.',
        om: 'AFRINOVERA Technologies sakatta’iinsa nageenyaa, odiitii qindaa’inaa ykn qorannoo hayyamamaa kan gaggeessu abbaa sirnichaa ykn neetworkichaa irraa hayyama barreeffamaa mirkanaa’e erga argatee booda qofa.',
        am: 'AFRINOVERA Technologies የደህንነት ግምገማዎችን፣ የውቅር ፍተሻዎችን ወይም የተፈቀደ ምርመራ የሚያካሂደው ከሲስተሙ ወይም ከኔትወርኩ ባለቤት ግልጽና ሊረጋገጥ የሚችል የጽሑፍ ፈቃድ ከተቀበለ በኋላ ብቻ ነው።',
        ar: 'تُجري AFRINOVERA Technologies مراجعات الأمان وتدقيق الإعدادات والاختبارات المصرح بها فقط بعد استلام تفويض خطي صريح وقابل للتحقق من مالك النظام أو الشبكة.',
      },
      isPublished: true,
    },
    {
      id: 'faq-global-4',
      category: 'International Delivery',
      question: {
        en: 'Do you support clients outside Ethiopia?',
        om: 'Maamiltoota Itoophiyaan alaa jiraniif tajaajila ni kennituu?',
        am: 'ከኢትዮጵያ ውጭ ላሉ ደንበኞች አገልግሎት ትሰጣላችሁ?',
        ar: 'هل تقدمون خدماتكم للعملاء خارج إثيوبيا؟',
      },
      answer: {
        en: 'Yes. We collaborate internationally across time zones, offer online video and phone consultations, and prepare formal quotations in USD, ETB, or EUR.',
        om: 'Eeyyee. Naannoo sa’aatii adda addaa keessatti sadarkaa addunyaatti hojjenna, marii viidiyoo fi bilbilaa toora interneetii irraan kennina, akkasumas tilmaama gatii USD, ETB ykn EUR dhaan qopheessina.',
        am: 'አዎ። በተለያዩ የሰዓት ሰቆች በዓለም አቀፍ ደረጃ እንተባበራለን፣ የመስመር ላይ የቪዲዮ እና የስልክ ምክክር እናቀርባለን፣ እንዲሁም በ USD፣ ETB ወይም EUR መደበኛ የዋጋ ግምቶችን እናዘጋጃለን።',
        ar: 'نعم. نتعاون دولياً عبر مختلف المناطق الزمنية، ونقدم استشارات عبر الفيديو والهاتف، ونُعد عروض أسعار رسمية بالدولار الأمريكي أو البير الإثيوبي أو اليورو.',
      },
      isPublished: true,
    },
    {
      id: 'faq-global-5',
      category: 'Support & Maintenance',
      question: {
        en: 'What happens after my website, software, or network is delivered?',
        om: 'Erga weebsaayitiin, sooftiweeriin ykn neetworkiin koo dhiyaate booda maaltu ta’a?',
        am: 'ድረ-ገጼ፣ ሶፍትዌሬ ወይም ኔትወርኬ ከተረከበ በኋላ ምን ይሆናል?',
        ar: 'ماذا يحدث بعد تسليم موقعي الإلكتروني أو برنامجي أو شبكتي؟',
      },
      answer: {
        en: 'You keep full visibility in your Client Portal, where you can download project deliverables, message our team, open priority support tickets, or arrange ongoing maintenance and security reviews.',
        om: 'Poortaalii Maamilaa keessan keessatti mul’ata guutuu qabaattu; achittis bu’aawwan pirojektii buufachuu, garee keenyaaf ergaa erguu, tikeetii deeggarsaa banuu ykn kunuunsaa fi sakatta’iinsa nageenyaa itti fufaa qindeeffachuu dandeessu.',
        am: 'በደንበኛ ፖርታልዎ ውስጥ ሙሉ ታይነት ይኖርዎታል፤ እዚያም የፕሮጀክት ውጤቶችን ማውረድ፣ ለቡድናችን መልዕክት መላክ፣ የድጋፍ ቲኬቶችን መክፈት ወይም ቀጣይነት ያለው ጥገናና የደህንነት ግምገማ ማዘጋጀት ይችላሉ።',
        ar: 'تحتفظون بمتابعة كاملة عبر بوابة العملاء، حيث يمكنكم تنزيل مخرجات المشروع، ومراسلة فريقنا، وفتح تذاكر دعم ذات أولوية، أو ترتيب الصيانة المستمرة ومراجعات الأمان.',
      },
      isPublished: true,
    },
    {
      id: 'faq-global-6',
      category: 'Consultations',
      question: {
        en: 'Can I book a consultation before requesting a full quotation?',
        om: 'Tilmaama gatii guutuu gaafachuu dura marii qabachuu nan danda’aa?',
        am: 'ሙሉ የዋጋ ግምት ከመጠየቄ በፊት የምክክር ቀጠሮ መያዝ እችላለሁ?',
        ar: 'هل يمكنني حجز استشارة قبل طلب عرض سعر كامل؟',
      },
      answer: {
        en: 'Yes. If you are still shaping your requirements or comparing options, schedule a discovery consultation so our engineers and consultants can help clarify the right scope and next steps.',
        om: 'Eeyyee. Yoo ammallee fedhii keessan qindeessaa jirtan ykn filannoowwan wal bira qabaa jirtan, injiinaroonnii fi gorsitoonni keenya daangaa sirrii fi tarkaanfii itti aanu akka ifa godhan marii jalqabaa qabadhaa.',
        am: 'አዎ። አሁንም መስፈርቶችዎን እያዘጋጁ ወይም አማራጮችን እያነጻጸሩ ከሆነ፣ መሐንዲሶቻችን እና አማካሪዎቻችን ትክክለኛውን ወሰን እና ቀጣይ እርምጃዎችን እንዲያብራሩ የምክክር ቀጠሮ ይያዙ።',
        ar: 'نعم. إذا كنتم لا تزالون تصيغون متطلباتكم أو تقارنون بين الخيارات، فاحجزوا جلسة استشارية استكشافية لكي يساعدكم مهندسونا ومستشارونا في توضيح النطاق المناسب والخطوات التالية.',
      },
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
      phone: '',
      officeAddress: 'Addis Ababa, Ethiopia — Serving Clients Worldwide',
      businessHours: {
        en: 'Monday – Friday: 8:30 AM – 5:30 PM EAT | Saturday: 9:00 AM – 1:00 PM EAT',
        om: 'Wiixata – Jimaata: 8:30 AM – 5:30 PM EAT | Sanbata: 9:00 AM – 1:00 PM EAT',
        am: 'ሰኞ – አርብ: 2:30 – 11:30 | ቅዳሜ: 3:00 – 7:00',
        ar: 'الإثنين – الجمعة: 8:30 ص – 5:30 م (توقيت شرق أفريقيا) | السبت: 9:00 ص – 1:00 م',
      },
      socialLinks: {},
      footerNotice: 'All demonstration showcases are clearly marked. Security assessments require explicit system-owner authorization.',
      showStatsOnHome: false,
      verifiedStats: [
        {
          label: {
            en: 'Core Service Disciplines',
            om: 'Damee Tajaajilaa',
            am: 'ዋና የአገልግሎት ዘርፎች',
            ar: 'مجالات الخدمة الأساسية',
          },
          value: '6',
        },
        {
          label: {
            en: 'Industries Supported',
            om: 'Dammeewwan Hojii',
            am: 'የምናገለግላቸው ዘርፎች',
            ar: 'القطاعات المدعومة',
          },
          value: '10',
        },
        {
          label: {
            en: 'Structured Delivery Phases',
            om: 'Sadarkaalee Hojii',
            am: 'የአሰራር ደረጃዎች',
            ar: 'مراحل التسليم المنظمة',
          },
          value: '8',
        },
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
          ar: 'تطوير وتصميم المواقع الإلكترونية',
        },
        summary: {
          en: 'Fast, mobile-ready corporate websites, online storefronts, custom web portals, and intuitive UI/UX built to turn visitors into confident customers.',
          om: 'Weebsaayitoota dhaabbilee, daldala elektirooniksii, fi appilikeeshinii weebii ammayyaa.',
          am: 'ዘመናዊ የድርጅት ድረ-ገጾች፣ የኢ-ኮሜርስ መድረኮች እና የድር መተግበሪያዎች።',
          ar: 'مواقع مؤسسية سريعة ومتجاوبة مع الجوال، ومتاجر إلكترونية، وبوابات ويب مخصصة، وتجربة مستخدم بديهية تبني ثقة العملاء.',
        },
        overview: {
          en: 'Your website is often the first conversation a customer or partner has with your organization. We design and build clear, responsive websites, online stores, and custom web applications that load quickly on every device and connect smoothly to your quotation and support workflows.',
          om: 'Weebsaayitoota saffisaa, mijataa fi appilikeeshinii weebii guutuu hojjenna.',
          am: 'ፈጣን፣ ተደራሽ እና ለፍለጋ ሞተሮች የተመቻቹ ድረ-ገጾችንና የድር መተግበሪያዎችን እንገነባለን።',
          ar: 'غالباً ما يكون موقعكم الإلكتروني هو الانطباع الأول للعميل أو الشريك عن مؤسستكم. نصمم ونبني مواقع متجاوبة ومتاجر إلكترونية وتطبيقات ويب مخصصة تعمل بسرعة على جميع الأجهزة وتتصل بسلاسة بمسارات عروض الأسعار والدعم الفني.',
        },
        approach: {
          heading: {
            en: 'Human-Centered Web Architecture & Performance Engineering',
            om: 'Arkiitekturaa Weebii Namaaf Mijatu fi Saffisa Olaanaa',
            am: 'ተጠቃሚን ማዕከል ያደረገ የድር አርክቴክቸር እና ከፍተኛ አፈጻጸም',
            ar: 'هندسة الويب المتمحورة حول المستخدم والأداء العالي',
          },
          summary: {
            en: 'We treat every website or web portal as a measurable business touchpoint—pairing clear information hierarchy, mobile ergonomics, semantic SEO metadata, and direct quotation or support workflows.',
            om: 'Weebsaayitii fi poortaala hunda akka qaama daldalaa safaramuutti ilaalla—qindoomina odeeffannoo ifaa, mijaa’ina moobaayilaa, SEO qulqulluu fi adeemsa tilmaama gatii walqabsiisuun.',
            am: 'እያንዳንዱን ድረ-ገጽ ወይም ፖርታል እንደ ዋና የንግድ መገናኛ እንመለከታለን—ግልጽ የመረጃ አደረጃጀትን፣ የሞባይል ምቾትን፣ SEO እና ቀጥታ የዋጋ ግምት ሂደትን እናጣምራለን።',
            ar: 'نتعامل مع كل موقع أو بوابة إلكترونية كنقطة تواصل تجارية قابلة للقياس، عبر دمج تسلسل معلومات واضح وتصميم متجاوب للجوال وبيانات تحسين محركات البحث ومسارات مباشرة لطلبات عروض الأسعار والدعم.',
          },
          standards: {
            en: [
              'WCAG AA readability, contrast, and keyboard navigation',
              'Lightweight bundles tuned for mobile connections',
              'Structured Schema.org & OpenGraph metadata',
              'Validated inquiry forms routed directly to your team',
            ],
            om: [
              'Dubbisummaa WCAG AA, garaagarummaa halluu fi sochii kiiboordii',
              'Qabiyyee salphaa neetworkii moobaayilaaf mijate',
              'Meetaadaataa Schema.org fi OpenGraph qindaa’e',
              'Unkaalee gaaffii mirkanaa’an kallattiin gara garee keessaniitti ergaman',
            ],
            am: [
              'የWCAG AA ተነባቢነት፣ የቀለም ንጽጽር እና የኪቦርድ አጠቃቀም',
              'ለሞባይል ግንኙነት የተመቻቸ ፈጣን አፈጻጸም',
              'የተዋቀረ Schema.org እና OpenGraph ሜታዳታ',
              'በቀጥታ ወደ ቡድንዎ የሚደርሱ የተረጋገጡ የጥያቄ ቅጾች',
            ],
            ar: [
              'سهولة القراءة والتباين والتنقل بلوحة المفاتيح وفق معيار WCAG AA',
              'حزم برمجية خفيفة مهيأة لاتصالات الجوال',
              'بيانات وصفية مهيكلة وفق Schema.org وOpenGraph',
              'نماذج استفسار موثقة تُوجَّه مباشرة إلى فريقكم',
            ],
          },
          deliverableFocus: {
            en: 'Responsive codebase, SEO-ready page templates, validated intake routing, and post-launch maintenance guide.',
            om: 'Koodii moobaayilaaf mijatu, fuulota SEO qophaa’an, adeemsa gaaffii mirkanaa’e fi qajeelfama kunuunsaa.',
            am: 'ምላሽ ሰጪ ኮድ፣ ለSEO ዝግጁ የሆኑ ገጾች፣ የተረጋገጠ የጥያቄ መስመር እና የጥገና መመሪያ።',
            ar: 'شفرة برمجية متجاوبة، قوالب صفحات مهيأة لمحركات البحث، مسارات استقبال طلبات موثقة، ودليل صيانة ما بعد الإطلاق.',
          },
        },
        problemsAddressed: {
          en: [
            'Outdated or slow websites that lose customer trust on mobile phones and tablets',
            'Unclear messaging and disconnected contact forms that fail to capture real leads',
            'Rigid templates that cannot grow into multilingual pages, portals, or online catalogs',
          ],
          om: [
            'Weebsaayitoota moofaa fi suuta hojjetan kan bilbila irratti amantaa maamiltootaa dhabsiisan',
            'Ergaa hin ifne fi unkaalee qunnamtii carraa daldalaa hin qabne',
            'Moodeelota ciccimoos kan gara afaan hedduutti ykn poortaaliitti hin guddanne',
          ],
          am: [
            'በስልኮች ላይ የደንበኞችን እምነት የሚያሳጡ ዘገምተኛ እና ያረጁ ድረ-ገጾች',
            'ግልጽ ያልሆኑ መልዕክቶች እና ትክክለኛ ጥያቄዎችን የማይይዙ የመገኛ ቅጾች',
            'ወደ ብዙ ቋንቋዎች ወይም ፖርታሎች ማደግ የማይችሉ ውስን አብነቶች',
          ],
          ar: [
            'المواقع القديمة أو البطيئة التي تفقد ثقة العملاء على الهواتف الذكية والأجهزة اللوحية',
            'الرسائل غير الواضحة ونماذج التواصل المفككة التي لا تلتقط العملاء المحتملين بفاعلية',
            'القوالب الجامدة التي لا يمكن توسيعها إلى صفحات متعددة اللغات أو بوابات عملاء أو متاجر رقمية',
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
          om: [
            'Dizaayinii fi misooma weebsaayitii dhaabbilee fi daldalaa guutuu',
            'Dukaana elektirooniksii fi sirna kaataalogii oomishaa qindaa’e',
            'Appilikeeshinii weebii, poortaala maamiltootaa fi walitti hidhamiinsa REST API',
            'Sirna dizaayinii UI/UX fi fuulota duula beeksisaaf qophaa’an',
            'Kunuunsa weebsaayitii itti fufiinsa qabuu fi fooyya’iinsa saffisaa',
          ],
          am: [
            'የድርጅት እና የኩባንያ ድረ-ገጽ ዲዛይን እና ሙሉ ልማት',
            'የኢ-ኮሜርስ መደብሮች እና የተደራጁ የምርት ካታሎግ ስርዓቶች',
            'ብጁ የድር መተግበሪያዎች፣ የደንበኛ ፖርታሎች እና የREST API ውህደት',
            'ምላሽ ሰጪ UI/UX ዲዛይን ስርዓቶች እና የዘመቻ ማረፊያ ገጾች',
            'ቀጣይነት ያለው የድረ-ገጽ ጥገና፣ የተደራሽነት ፍተሻ እና የፍጥነት ማሻሻያ',
          ],
          ar: [
            'تصميم وتطوير المواقع المؤسسية والتنظيمية بشكل متكامل',
            'متاجر التجارة الإلكترونية وأنظمة فهرسة المنتجات المنظمة',
            'تطبيقات الويب المخصصة والبوابات التفاعلية وتكاملات REST API',
            'أنظمة تصميم واجهة وتجربة المستخدم UI/UX المتجاوبة وصفحات الحملات المخصصة',
            'صيانة المواقع المستمرة وفحوصات إمكانية الوصول وتحسين السرعة',
          ],
        },
        typicalUseCases: {
          en: [
            'Multilingual corporate website with service pages, knowledge center, and quote intake',
            'Custom customer-facing portal for appointments, documents, and status updates',
            'Mobile-friendly online storefront connecting catalog listings to sales inquiries',
          ],
          om: [
            'Weebsaayitii dhaabbataa afaan hedduu fuula tajaajilaa fi gaaffii tilmaamaa qabu',
            'Poortaala maamilaa beellama, dookumentii fi haala hojii hordofu',
            'Dukaana weebii bilbilaaf mijataa kaataalogii gara gurgurtaatti geessu',
          ],
          am: [
            'የአገልግሎት ገጾች እና የዋጋ መጠየቂያ ያለው ባለብዙ ቋንቋ የድርጅት ድረ-ገጽ',
            'ለቀጠሮዎች፣ ሰነዶች እና የሂደት ክትትል የሚያገለግል የደንበኛ ፖርታል',
            'ካታሎግን ከሽያጭ ጥያቄዎች ጋር የሚያገናኝ ለሞባይል ምቹ የመስመር ላይ መደብር',
          ],
          ar: [
            'موقع مؤسسي متعدد اللغات يضم صفحات الخدمات ومركز المعرفة ونماذج طلب عروض الأسعار',
            'بوابة عملاء مخصصة للمواعيد والمستندات ومتابعة حالة التنفيذ',
            'واجهة متجر إلكتروني متوافقة مع الجوال تربط المنتجات باستفسارات المبيعات',
          ],
        },
        benefits: {
          en: [
            'Tested across phones, tablets, and desktop screens for effortless navigation',
            'Clean semantic structure and SEO metadata so buyers find you more easily',
            'Maintainable codebase ready to evolve alongside your business',
          ],
          om: [
            'Bilbila, taableetii fi kompiitara irratti qoratamee sochii salphaa kenna',
            'Qindoomina SEO qulqulluu maamiltoonni salphaatti akka isin argatan taasisu',
            'Koodii qulqulluu daldala keessan waliin guddachuu danda’u',
          ],
          am: [
            'በስልኮች፣ ታብሌቶች እና ዴስክቶፕ ስክሪኖች ላይ በሚገባ የተሞከረ አሰሳ',
            'ደንበኞች በቀላሉ እንዲያገኙዎት የሚያግዝ ንጹህ SEO መዋቅር',
            'ከንግድዎ እድገት ጋር አብሮ ለመሻሻል የተዘጋጀ ተለዋዋጭ ኮድ',
          ],
          ar: [
            'مختبر عبر الهواتف والأجهزة اللوحية وشاشات سطح المكتب لتصفح سلس',
            'بنية دلالية نظيفة وبيانات SEO تساعد المشترين على الوصول إليكم بسهولة',
            'شفرة برمجية قابلة للصيانة ومستعدة للتطور مع نمو أعمالكم',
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
            question: {
              en: 'Can you build websites in multiple languages for international visitors?',
              om: 'Daawwattoota addunyaatiif weebsaayitii afaan hedduun ijaaruu dandeessuu?',
              am: 'ለዓለም አቀፍ ጎብኚዎች በብዙ ቋንቋዎች ድረ-ገጾችን መገንባት ትችላላችሁ?',
              ar: 'هل يمكنكم بناء مواقع إلكترونية بعدة لغات للزوار الدوليين؟',
            },
            answer: {
              en: 'Yes. We design clean multilingual structures supporting English, Afaan Oromo, Amharic, Arabic (RTL), or additional languages with clear SEO metadata.',
              om: 'Eeyyee. Caasaa afaan hedduu Afaan Ingilizii, Afaan Oromoo, Amaariffaa, Afaan Arabaa (RTL) fi afaanota biroo deeggaru ni ijaarra.',
              am: 'አዎ። እንግሊዝኛ፣ አፋን ኦሮሞ፣ አማርኛ፣ አረብኛ (RTL) እና ሌሎች ቋንቋዎችን የሚደግፉ ዘመናዊ ድረ-ገጾችን ከSEO ጋር እንገነባለን።',
              ar: 'نعم. نصمم هياكل متعددة اللغات تدعم الإنجليزية والأورومو والأمهرية والعربية (من اليمين إلى اليسار RTL) وغيرها مع بيانات SEO منظمة.',
            },
          },
          {
            id: 'faq-web-2',
            question: {
              en: 'Do you provide website maintenance and performance optimization after launch?',
              om: 'Weebsaayitiin erga banamee booda kunuunsaa fi fooyya’iinsa saffisaa ni kennituu?',
              am: 'ድረ-ገጹ ከተለቀቀ በኋላ ጥገና እና የፍጥነት ማሻሻያ ትሰጣላችሁ?',
              ar: 'هل تقدمون صيانة للموقع وتحسين الأداء بعد الإطلاق؟',
            },
            answer: {
              en: 'Yes. Clients can arrange ongoing updates, speed tuning, content support, and security checks through our Client Portal.',
              om: 'Eeyyee. Maamiltoonni poortaalii keenya keessaan haala itti fufiinsa qabuun haaromsaa fi sakatta’iinsa nageenyaa qindeessuu danda’u.',
              am: 'አዎ። ደንበኞች በደንበኛ ፖርታል በኩል ቀጣይነት ያለው ማሻሻያ፣ የፍጥነት ማስተካከያ እና የደህንነት ፍተሻ ማዘጋጀት ይችላሉ።',
              ar: 'نعم. يمكن للعملاء جدولة التحديثات المستمرة وضبط السرعة ودعم المحتوى وفحوصات الأمان عبر بوابة العملاء.',
            },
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
          ar: 'حلول البرمجيات المخصصة',
        },
        summary: {
          en: 'Custom business, inventory, school, and customer management systems designed around your exact daily workflows instead of generic workarounds.',
          om: 'Sirna bulchiinsa daldalaa, kuusaa meeshaa, mana barumsaa fi maamiltootaa hojii guyyaa guyyaa keessan irratti ijaarame.',
          am: 'በዕለታዊ የስራ ፍሰትዎ ላይ የተመሰረቱ ብጁ የንግድ አስተዳደር፣ የእቃ ክምችት፣ የትምህርት ቤት እና የደንበኛ ስርዓቶች።',
          ar: 'أنظمة مخصصة لإدارة الأعمال والمخزون والمدارس والعملاء مصممة لتناسب سير عملكم اليومي بدقة دون حلول ترقيعية.',
        },
        overview: {
          en: 'When spreadsheets and manual notebooks start slowing down approvals, inventory counts, or billing accuracy, custom software brings clarity. We engineer dependable, database-driven applications with clear staff roles, audit trails, and reporting built for your organization.',
          om: 'Yommuu waraqaa fi gabateen hojii hayyama, lakkoofsa kuusaa fi herrega harkifachiisan, sooftiweeriin dhuunfaa iftoomina fida. Appilikeeshinii daataabeezii cimaa, gahee hojjettootaa ifaa fi gabaasa qabu ni ijaarra.',
          am: 'የስፕሬድሺት እና የወረቀት መዝገቦች ማረጋገጫዎችን፣ የእቃ ክምችት ቆጠራን ወይም የክፍያ ትክክለኛነትን ሲያዘገዩ ብጁ ሶፍትዌር ግልጽነትን ያመጣል። ግልጽ የሰራተኛ ሚና እና ሪፖርት ያላቸው አስተማማኝ ስርዓቶችን እንገነባለን።',
          ar: 'عندما تبدأ جداول البيانات والدفاتر الورقية بإبطاء الاعتمادات أو جرد المخزون أو دقة الفواتير، تمنحكم البرمجيات المخصصة الوضوح الكامل. نطور تطبيقات موثوقة مدعومة بقواعد بيانات وأدوار واضحة وسجلات تدقيق وتقارير دقيقة لمؤسستكم.',
        },
        approach: {
          heading: {
            en: 'Domain-Driven Relational Modeling & Role-Governed Engineering',
            om: 'Moodeela Daataabeezii fi Injinariingii Gahee Hojii Irratti Hundaa’e',
            am: 'በስራ ሂደት ላይ የተመሰረተ ዳታቤዝ እና በሚና የሚመራ ኢንጂነሪንግ',
            ar: 'النمذجة العلائقية وهندسة الصلاحيات المرتبطة بواقع العمل',
          },
          summary: {
            en: 'Custom business software begins by mapping real staff approvals, edge cases, and financial reconciliations before writing code—ensuring accurate relational ledgers, strict role permissions, and clean migration from legacy spreadsheets.',
            om: 'Sooftiweeriin daldalaa koodii barreessuun dura adeemsa hayyama hojjettootaa fi herregaa sakatta’uun jalqaba—kuusaa sirrii fi hayyama cimaa mirkaneessuuf.',
            am: 'ብጁ የንግድ ሶፍትዌር ኮድ ከመጻፉ በፊት ትክክለኛ የሰራተኛ ማረጋገጫዎችን እና የሂሳብ ማስታረቂያዎችን በመቅረጽ ይጀምራል።',
            ar: 'تبدأ هندسة البرمجيات المخصصة برسم مسارات الاعتماد الفعلية والحالات الاستثنائية والمطابقات المالية قبل كتابة الشفرة، لضمان سجلات علائقية دقيقة وصلاحيات صارمة وترحيل نظيف للبيانات السابقة.',
          },
          standards: {
            en: [
              'Normalized relational schemas with timestamped audit logs',
              'Server-enforced role-based access control across teams',
              'Structured spreadsheet cleansing & zero-loss data import',
              'Modular TypeScript architecture with automated verification tests',
            ],
            om: [
              'Caasaa daataabeezii qindaa’aa fi galmee gochaa yeroo qabu',
              'To’annoo gahee hojii sarvariin mirkanaa’e',
              'Qulqullina daataa gabatee fi ce’umsa badii malee',
              'Arkiitekturaa TypeScript qoqqoodamaa qorannoo ofumaan mirkanaa’u qabu',
            ],
            am: [
              'የጊዜ ማህተም ያለው የኦዲት መዝገብ ያላቸው የተደራጁ ዳታቤዞች',
              'በሰርቨር ደረጃ የተረጋገጠ በሚና ላይ የተመሰረተ የመዳረሻ ቁጥጥር',
              'የስፕሬድሺት መረጃን ያለብክነት የማስገባት ሂደት',
              'በራስ-ሰር ሙከራዎች የተደገፈ ሞዱላር TypeScript አርክቴክቸር',
            ],
            ar: [
              'مخططات قواعد بيانات علائقية منظمة مع سجلات تدقيق مؤرخة',
              'تحكم بالصلاحيات حسب الدور مفروض على الخادم عبر جميع الفرق',
              'تنظيف واستيراد منظم لجداول البيانات السابقة دون فقدان أي سجل',
              'بنية TypeScript معيارية مدعومة باختبارات تحقق آلية',
            ],
          },
          deliverableFocus: {
            en: 'Production web platform, relational database schema, role permission matrix, migrated records, and team training.',
            om: 'Sirna weebii hojiirra oolu, caasaa daataabeezii, gabatee hayyamaa, daataa ce’e fi leenjii garee.',
            am: 'ለስራ ዝግጁ የድር መድረክ፣ የዳታቤዝ መዋቅር፣ የፈቃድ ሰንጠረዥ፣ የተሸጋገሩ መረጃዎች እና የቡድን ስልጠና።',
            ar: 'منصة ويب إنتاجية، مخطط قاعدة بيانات علائقية، مصفوفة صلاحيات الأدوار، ترحيل السجلات، وتدريب الفريق.',
          },
        },
        problemsAddressed: {
          en: [
            'Manual paper logs and conflicting spreadsheets causing inventory, fee, or billing errors',
            'Separate teams operating in silos without unified dashboards or accountability',
            'Off-the-shelf software forcing staff into awkward workarounds or recurring license bloat',
          ],
          om: [
            'Galmee waraqaa fi gabatee wal faallessan kan dogoggora kuusaa fi kaffaltii uuman',
            'Gareewwan adda addaa daashboordii tokko malee hojjetan',
            'Sooftiweerii qophaa’e kan baasii hayyamaa guddaa fi haala hojii rakkisaa fidu',
          ],
          am: [
            'የክምችት እና የሂሳብ ስህተቶችን የሚያስከትሉ የወረቀት መዝገቦች እና የተዘበራረቁ ስፕሬድሺቶች',
            'ያለ ወጥ ዳሽቦርድ በተናጠል የሚሰሩ ቡድኖች',
            'ለሰራተኞች የማይመች እና ተደጋጋሚ የፈቃድ ወጪ የሚጠይቅ ዝግጁ ሶፍትዌር',
          ],
          ar: [
            'السجلات الورقية وجداول البيانات المتعارضة التي تسبب أخطاء في المخزون أو الرسوم أو الفوترة',
            'عمل الفرق بمعزل عن بعضها دون لوحات متابعة موحدة أو مساءلة واضحة',
            'البرمجيات الجاهزة التي تفرض التواءات غير مريحة في العمل وتكاليف تراخيص متكررة',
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
          om: [
            'Sirna bulchiinsa daldalaa fi hojii keessaa weebii irratti hundaa’e',
            'Sirna kuusaa damee hedduu, bittaa fi hordoffii dhiyeessitootaa',
            'Sirna bulchiinsa mana barumsaa galmee, argama, qabxii fi kaffaltiif',
            'Sirna bulchiinsa maamiltootaa (CRM) fi adeemsa tajaajilaa',
            'Misooma API fi haaromsa sooftiweerii moofaa',
          ],
          am: [
            'በድር ላይ የተመሰረቱ ብጁ የንግድ ስራ እና የውስጥ አስተዳደር መድረኮች',
            'ባለብዙ ቅርንጫፍ የእቃ ክምችት፣ ግዥ እና አቅራቢ መከታተያ ስርዓቶች',
            'ለምዝገባ፣ ለመገኘት፣ ለውጤት እና ለክፍያ ክትትል የትምህርት ቤት አስተዳደር ስርዓቶች',
            'የደንበኛ አስተዳደር (CRM) እና የአገልግሎት ፍሰት ሶፍትዌሮች',
            'የAPI ልማት፣ የሶስተኛ ወገን ስርዓት ውህደት እና የነባር ሶፍትዌር ማዘመን',
          ],
          ar: [
            'منصات إدارة العمليات التجارية والإدارة الداخلية عبر الويب',
            'أنظمة المخزون والمشتريات وتتبع الموردين متعددة الفروع',
            'أنظمة إدارة المدارس للقبول والحضور والدرجات ومتابعة الرسوم',
            'برامج إدارة العملاء (CRM) وسير العمل المعتمدة على قواعد البيانات',
            'تطوير واجهات البرمجة (API) وتكامل الأنظمة وتحديث البرمجيات القديمة',
          ],
        },
        typicalUseCases: {
          en: [
            'Multi-branch stock control with low-stock alerts and manager approval workflows',
            'School administration linking student records, academic terms, and fee ledgers',
            'Role-governed staff consoles paired with an external client self-service portal',
          ],
          om: [
            'To’annoo kuusaa damee hedduu akeekkachiisa xiqqaachuu fi hayyama hogganaa qabu',
            'Bulchiinsa mana barumsaa galmee barataa fi kaffaltii walqabsiisu',
            'Wiirtuu hojjettootaa poortaala tajaajila maamilaa waliin walqabatu',
          ],
          am: [
            'ዝቅተኛ ክምችት ማስጠንቀቂያ እና የአስተዳዳሪ ማረጋገጫ ያለው ባለብዙ ቅርንጫፍ ቁጥጥር',
            'የተማሪ መረጃን፣ የትምህርት ዘመናትን እና የክፍያ መዝገቦችን የሚያገናኝ የትምህርት ቤት ስርዓት',
            'በሚና የሚመራ የሰራተኞች ኮንሶል ከደንበኛ የራስ-አገልግሎት ፖርታል ጋር',
          ],
          ar: [
            'ضبط المخزون متعدد الفروع مع تنبيهات النقص ومسارات اعتماد المديرين',
            'إدارة مدرسية تربط سجلات الطلاب والفصول الدراسية وسجلات الرسوم',
            'لوحات تحكم للموظفين بصلاحيات محددة مقترنة ببوابة خدمة ذاتية للعملاء',
          ],
        },
        benefits: {
          en: [
            'Server-enforced role permissions so every user sees only what they should',
            'Accurate relational records and timestamped activity history you can trust',
            'Modular TypeScript and SQL architecture designed for clean future upgrades',
          ],
          om: [
            'Hayyama gahee hojii sarvariin mirkanaa’e fayyadamaan waan isa ilaallatu qofa akka argu taasisa',
            'Galmee daataa sirrii fi seenaa sochii yeroo qabu kan amanamu',
            'Caasaa TypeScript fi SQL fooyya’iinsa fuulduraaf mijatu',
          ],
          am: [
            'እያንዳንዱ ተጠቃሚ የሚመለከተውን ብቻ እንዲያይ በሰርቨር የተረጋገጠ ፈቃድ',
            'ሊታመኑባቸው የሚችሉ ትክክለኛ መረጃዎች እና የጊዜ ማህተም ያለው የእንቅስቃሴ ታሪክ',
            'ለቀጣይ ማሻሻያ የተዘጋጀ ሞዱላር TypeScript እና SQL አርክቴክቸር',
          ],
          ar: [
            'صلاحيات أدوار محمية على الخادم تضمن اطلاع كل مستخدم على ما يخصه فقط',
            'سجلات علائقية دقيقة وتاريخ أنشطة مؤرخ موثوق',
            'بنية TypeScript وSQL معيارية مصممة للتطوير والترقية المستقبلية بسلاسة',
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
            question: {
              en: 'Can our existing spreadsheet records be imported into a new system?',
              om: 'Galmeen gabatee (spreadsheet) keenya duraanii gara sirna haaraatti galuu danda’aa?',
              am: 'ነባር የስፕሬድሺት መረጃዎቻችን ወደ አዲሱ ስርዓት መግባት ይችላሉ?',
              ar: 'هل يمكن استيراد سجلات جداول البيانات الحالية إلى النظام الجديد؟',
            },
            answer: {
              en: 'Yes. We help clean, validate, and migrate your existing spreadsheet records into the new relational database during onboarding.',
              om: 'Eeyyee. Yeroo jalqabaa galmee keessan qulqulleessinee, mirkaneessinee gara daataabeezii haaraatti ni ceesisna.',
              am: 'አዎ። በሽግግር ወቅት ነባር የስፕሬድሺት መረጃዎችን አጽድተን እና አረጋግጠን ወደ አዲሱ ዳታቤዝ እናስገባለን።',
              ar: 'نعم. نساعد في تنظيف سجلاتكم الحالية والتحقق منها وترحيلها إلى قاعدة البيانات الجديدة أثناء الإطلاق.',
            },
          },
          {
            id: 'faq-soft-2',
            question: {
              en: 'How do you control who can view or edit sensitive business data?',
              om: 'Eenyu akka daataa daldalaa murteessaa argu ykn jijjiiru akkamitti to’attu?',
              am: 'ሚስጥራዊ የንግድ መረጃዎችን ማን ማየት ወይም ማስተካከል እንደሚችል እንዴት ትቆጣጠራላችሁ?',
              ar: 'كيف تتحكمون فيمن يحق له عرض بيانات العمل الحساسة أو تعديلها؟',
            },
            answer: {
              en: 'Every application uses server-side authentication and role-based permissions so managers, finance, staff, and clients only access authorized records.',
              om: 'Appilikeeshiniin hundi mirkaneessa sarvarii fi hayyama gahee hojii fayyadama; kanaaf hojjettoonni fi maamiltoonni waan hayyamame qofa argu.',
              am: 'እያንዳንዱ መተግበሪያ በሰርቨር ደረጃ ማረጋገጫ እና በሚና ላይ የተመሰረተ ፈቃድ ስለሚጠቀም ሁሉም የተፈቀደለትን መረጃ ብቻ ያገኛል።',
              ar: 'يستخدم كل تطبيق مصادقة من جانب الخادم وصلاحيات مبنية على الأدوار بحيث لا يصل المديرون والمالية والموظفون والعملاء إلا إلى السجلات المصرح لهم بها.',
            },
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
          ar: 'حلول الأمن السيبراني',
        },
        summary: {
          en: 'Owner-authorized website and application security reviews, vulnerability prioritization, configuration hardening, backup planning, and staff awareness.',
          om: 'Sakatta’iinsa nageenya weebsaayitii fi appilikeeshinii hayyama abbaa sirnaatiin godhamu, cimsaa qindaa’inaa, karoora kuusaa fi leenjii hubannoo.',
          am: 'በባለቤት ፈቃድ የሚካሄድ የድረ-ገጽ እና የመተግበሪያ ደህንነት ግምገማ፣ የውቅር ማጠናከሪያ፣ የባክአፕ እቅድ እና የሰራተኛ ግንዛቤ።',
          ar: 'مراجعات أمنية للمواقع والتطبيقات بتفويض رسمي من المالك، وترتيب أولويات الثغرات، وتحصين الإعدادات، وتخطيط النسخ الاحتياطي، وتوعية الموظفين.',
        },
        overview: {
          en: 'Practical cybersecurity starts with clear fundamentals—knowing where your websites, accounts, networks, and backups are exposed before an incident happens. Every security engagement at AFRINOVERA begins with formal written authorization from the verified system owner and focuses on actionable, understandable remediation.',
          om: 'Nageenyi saayibarii qabatamaan bu’uura ifaa irraa eegala—bakka weebsaayitiin, herregni, neetworkiin fi kuusaan keessan saaxilaman osoo rakkoon hin uumamin beekuu. Hojii nageenyaa hundi hayyama barreeffamaa abbaa sirnaa mirkanaa’een jalqaba.',
          am: 'ተግባራዊ የሳይበር ደህንነት የሚጀምረው ከግልጽ መሰረታዊ ነገሮች ነው—አደጋ ከመድረሱ በፊት ድረ-ገጾችዎ፣ ኔትወርኮችዎ እና ባክአፖችዎ የት ጋር እንደተጋለጡ ማወቅ። እያንዳንዱ የደህንነት ስራ በተረጋገጠ የባለቤት የጽሁፍ ፈቃድ ይጀምራል።',
          ar: 'يبدأ الأمن السيبراني العملي من الأساسيات الواضحة: معرفة مواضع الانكشاف في المواقع والحسابات والشبكات والنسخ الاحتياطي قبل وقوع أي حادث. يبدأ كل عمل أمني في AFRINOVERA بتفويض كتابي رسمي من مالك النظام ويركز على معالجات عملية وواضحة.',
        },
        approach: {
          heading: {
            en: 'Owner-Authorized Verification & Practical Risk Remediation',
            om: 'Mirkaneessa Hayyama Abbaa Sirnaa fi Furmaata Balaa Qabatamaa',
            am: 'በባለቤት የተፈቀደ ማረጋገጫ እና ተግባራዊ የስጋት ማስወገጃ',
            ar: 'التحقق بتفويض المالك والمعالجة العملية للمخاطر',
          },
          summary: {
            en: 'Every engagement requires formal written authorization from the verified system owner upfront. We inspect real-world exposures—access control gaps, form validation weaknesses, transport configuration, backup recoverability, and staff phishing readiness.',
            om: 'Hojiin hundi duraan hayyama barreeffamaa abbaa sirnaa gaafata. Hanqinaalee hayyama seensaa, unkaalee, qindaa’ina HTTPS, deebi’iinsa kuusaa fi hubannoo hojjettootaa qoranna.',
            am: 'እያንዳንዱ ስራ አስቀድሞ ከባለቤቱ የጽሁፍ ፈቃድ ይጠይቃል። የመዳረሻ ቁጥጥር ክፍተቶችን፣ የቅጽ ማረጋገጫ ድክመቶችን፣ የHTTPS ውቅርን እና የባክአፕ መልሶ ማግኛን እንፈትሻለን።',
            ar: 'يتطلب كل تقييم تفويضاً كتابياً رسمياً مسبقاً من مالك النظام. نفحص نقاط الانكشاف الواقعية مثل ثغرات التحكم بالوصول وضعف التحقق من النماذج وإعدادات النقل واستعادة النسخ الاحتياطي وجاهزية الموظفين ضد التصيد.',
          },
          standards: {
            en: [
              'Written system-owner authorization recorded before review',
              'OWASP-aligned authentication, input & header checks',
              'Encrypted backup & live restore verification drills',
              'Plain-language findings prioritized by operational risk',
            ],
            om: [
              'Hayyama barreeffamaa abbaa sirnaa sakatta’iinsa dura galmaa’u',
              'Sakatta’iinsa mirkaneessaa fi seensaa OWASP waliin walsimu',
              'Qorannoo kuusaa icciteeffamee fi deebisanii dhaabuu',
              'Argannoowwan afaan salphaan tartiiba balaa irratti qindaa’an',
            ],
            am: [
              'ከፍተሻ በፊት የሚመዘገብ የባለቤት የጽሁፍ ፈቃድ',
              'ከOWASP ጋር የተጣጣሙ የማረጋገጫ እና የግቤት ፍተሻዎች',
              'የተመሰጠረ ባክአፕ እና መልሶ የማግኘት ልምምድ',
              'በስጋት ደረጃ የተቀመጡ ግልጽ የማሻሻያ ምክሮች',
            ],
            ar: [
              'توثيق التفويض الكتابي من مالك النظام قبل بدء أي فحص',
              'فحوصات المصادقة والمدخلات وترويسات الأمان وفق معايير OWASP',
              'نسخ احتياطي مشفر وتجارب فعلية للتحقق من الاستعادة',
              'تقارير بلغة واضحة مرتبة حسب الأولوية والمخاطر التشغيلية',
            ],
          },
          deliverableFocus: {
            en: 'Signed scope record, prioritized remediation report, configuration hardening checklist, and team security briefing.',
            om: 'Galmee daangaa mallattaa’e, gabaasa sirreeffamaa, tarree cimsaa qindaa’inaa fi leenjii garee.',
            am: 'የተፈረመ የስራ ወሰን፣ በቅደም ተከተል የተዘጋጀ የማሻሻያ ሪፖርት፣ የውቅር ማጠናከሪያ ዝርዝር እና የቡድን ስልጠና።',
            ar: 'سجل نطاق عمل موقّع، تقرير معالجة مرتب حسب الأولوية، قائمة تحصين الإعدادات، وإحاطة أمنية للفريق.',
          },
        },
        problemsAddressed: {
          en: [
            'Exposed web forms, weak permission checks, or misconfigured servers creating avoidable risk',
            'Absence of tested backup and recovery routines in case of hardware failure or ransomware',
            'Employees lacking practical training to spot phishing links or unsafe credential habits',
          ],
          om: [
            'Unkaalee weebii saaxilamoo fi qindaa’ina sarvarii dogoggoraa balaa uuman',
            'Hanqina kuusaa deebi’iinsaa yeroo badii haardiweerii ykn ransomware',
            'Hojjettoonni liinkii sobaa (phishing) addaan baasuuf leenjii dhabuu',
          ],
          am: [
            'ተገቢ ያልሆኑ የፍቃድ ፍተሻዎች ወይም የተሳሳቱ የሰርቨር ውቅሮች የሚፈጥሩት ስጋት',
            'የሃርድዌር ብልሽት ሲያጋጥም የተፈተሸ የባክአፕ እና መልሶ ማግኛ ሂደት አለመኖር',
            'ሰራተኞች የፊሺንግ አገናኞችን እና ደካማ የይለፍ ቃል ልምዶችን ለመለየት ስልጠና ማጣት',
          ],
          ar: [
            'نماذج الويب المكشوفة أو ضعف التحقق من الصلاحيات أو أخطاء إعداد الخوادم',
            'غياب إجراءات النسخ الاحتياطي المختبرة عند تعطل الأجهزة أو هجمات الفدية',
            'افتقار الموظفين للتدريب العملي على كشف روابط التصيد وممارسات كلمات المرور الآمنة',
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
          om: [
            'Sakatta’iinsa nageenya weebsaayitii fi appilikeeshinii hayyamamaa',
            'Madaallii hanqinaa, tartiiba balaa fi qajeelfama sirreeffamaa',
            'Cimsaa qindaa’ina HTTPS, to’annoo seensaa fi raawutaraa',
            'Karoora kuusaa fi deebi’iinsa balaa mirkaneessa qabatamaa waliin',
            'Leenjii hubannoo nageenya saayibarii hojjettootaa fi hoggantootaaf',
          ],
          am: [
            'በባለቤት የተፈቀደ የድረ-ገጽ እና የድር መተግበሪያ ደህንነት ግምገማ',
            'የተጋላጭነት ግምገማ፣ የስጋት ቅደም ተከተል እና የማሻሻያ መመሪያ',
            'የመዳረሻ ቁጥጥር፣ HTTPS እና የሰርቨር/ራውተር ደህንነት ማጠናከሪያ',
            'የባክአፕ እና የአደጋ ጊዜ መልሶ ማግኛ እቅድ ከእውነተኛ ሙከራ ጋር',
            'ለቢሮ ቡድኖች እና ለአመራሮች ተግባራዊ የሳይበር ደህንነት ግንዛቤ ስልጠና',
          ],
          ar: [
            'مراجعات أمنية للمواقع وتطبيقات الويب بتفويض من المالك',
            'تقييم الثغرات وترتيب المخاطر وتقديم إرشادات معالجة عملية',
            'تحصين إعدادات التحكم بالوصول وHTTPS والخوادم والموجهات الأساسية',
            'تخطيط النسخ الاحتياطي والتعافي من الكوارث مع التحقق الفعلي من الاستعادة',
            'جلسات توعية عملية بالأمن السيبراني لفرق العمل والإدارة',
          ],
        },
        typicalUseCases: {
          en: [
            'Pre-launch security checklist and authorization review for a customer portal',
            'Hardening office Wi-Fi, firewall rules, and automated encrypted backup schedules',
            'Hands-on phishing and password-hygiene training for non-technical staff',
          ],
          om: [
            'Sakatta’iinsa nageenyaa fi hayyamaa poortaala maamilaa tamsaasa duraa',
            'Cimsaa Wi-Fi biiroo, firewall fi sagantaa kuusaa icciteeffamaa',
            'Leenjii qabatamaa phishing fi eegumsa jecha iccitii hojjettootaaf',
          ],
          am: [
            'የደንበኛ ፖርታል ከመለቀቁ በፊት የሚደረግ የደህንነት እና የፈቃድ ፍተሻ',
            'የቢሮ ዋይፋይን፣ ፋየርዎልን እና ራስ-ሰር የተመሰጠረ ባክአፕን ማጠናከር',
            'ቴክኒካል ላልሆኑ ሰራተኞች የፊሺንግ እና የይለፍ ቃል ጥበቃ ስልጠና',
          ],
          ar: [
            'مراجعة قائمة الأمان والصلاحيات لبوابة عملاء قبل الإطلاق الرسمي',
            'تحصين شبكة الواي فاي المكتبية وجدار الحماية وجداول النسخ الاحتياطي المشفر',
            'تدريب عملي للوقاية من التصيد ونظافة كلمات المرور للفرق غير التقنية',
          ],
        },
        benefits: {
          en: [
            'Strict ethical governance—verified written owner authorization required upfront',
            'Clear, jargon-free findings prioritized by real business impact',
            'Stronger continuity through verified backups and disciplined access controls',
          ],
          om: [
            'Bulchiinsa naamusaa cimaa—hayyama barreeffamaa abbaa sirnaa duraan ni gaafata',
            'Argannoo ifaa fi afaan salphaan dhiibbaa daldalaa irratti qindaa’e',
            'Itti fufiinsa hojii cimaa kuusaa mirkanaa’ee fi to’annoo seensaan',
          ],
          am: [
            'ጥብቅ የስነ-ምግባር አሰራር—አስቀድሞ የተረጋገጠ የባለቤት የጽሁፍ ፈቃድ',
            'በንግድ ተጽዕኖ ቅደም ተከተል የተዘጋጁ ግልጽ የማሻሻያ ግኝቶች',
            'በተረጋገጡ ባክአፖች እና ጥብቅ የመዳረሻ ቁጥጥር የተጠናከረ የስራ ቀጣይነት',
          ],
          ar: [
            'حوكمة أخلاقية صارمة تشترط تفويضاً كتابياً موثقاً من المالك مسبقاً',
            'نتائج واضحة خالية من التعقيد ومرتبة وفق التأثير الفعلي على الأعمال',
            'استمرارية أقوى للأعمال عبر نسخ احتياطية مختبرة وضوابط وصول منضبطة',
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
            question: {
              en: 'What authorization is required before any security assessment?',
              om: 'Sakatta’iinsi nageenyaa kamiyyuu osoo hin jalqabin hayyama akkamiitu barbaachisa?',
              am: 'ማንኛውም የደህንነት ግምገማ ከመጀመሩ በፊት ምን ዓይነት ፈቃድ ያስፈልጋል?',
              ar: 'ما التفويض المطلوب قبل البدء في أي تقييم أمني؟',
            },
            answer: {
              en: 'We require formal written confirmation from the verified system or network owner before performing any security review or authorized testing.',
              om: 'Sakatta’iinsa nageenyaa kamiyyuu dura mirkaneessa barreeffamaa abbaa sirnaa ykn neetworkii irraa argamu ni barbaanna.',
              am: 'ማንኛውንም የደህንነት ግምገማ ከማድረጋችን በፊት ከተረጋገጠው የሲስተም ወይም የኔትወርክ ባለቤት ይፋዊ የጽሁፍ ማረጋገጫ እንፈልጋለን።',
              ar: 'نشترط الحصول على تأكيد كتابي رسمي من المالك الموثق للنظام أو الشبكة قبل إجراء أي مراجعة أمنية أو اختبار مصرح به.',
            },
          },
          {
            id: 'faq-cyber-2',
            question: {
              en: 'Can small organizations benefit from a security review without a full-time IT team?',
              om: 'Dhaabbileen xixiqqoon garee IT yeroo guutuu malee sakatta’iinsa nageenyaa irraa fayyadamuu danda’uu?',
              am: 'አነስተኛ ድርጅቶች የሙሉ ጊዜ የአይቲ ቡድን ሳይኖራቸው ከደህንነት ግምገማ መጠቀም ይችላሉ?',
              ar: 'هل تستفيد المؤسسات الصغيرة من المراجعة الأمنية دون وجود فريق تقني متفرغ؟',
            },
            answer: {
              en: 'Yes. We write our recommendations in plain language and can work directly with your team to harden configurations, backups, and staff habits.',
              om: 'Eeyyee. Gorsa keenya afaan salphaan barreessinee garee keessan waliin qindaa’ina, kuusaa fi amala hojii ni cimsina.',
              am: 'አዎ። ምክሮቻችንን በቀላል ቋንቋ እናዘጋጃለን እንዲሁም ውቅሮችን እና ባክአፖችን ለማጠናከር ከቡድንዎ ጋር በቀጥታ እንሰራለን።',
              ar: 'نعم. نصيغ توصياتنا بلغة واضحة ويمكننا العمل مباشرة مع فريقكم لتحصين الإعدادات والنسخ الاحتياطي وعادات الأمان اليومية.',
            },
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
          ar: 'صيانة الحواسيب والأنظمة',
        },
        summary: {
          en: 'Transparent hardware diagnostics, SSD/RAM upgrades, operating system recovery, data-first backup assistance, and preventive workstation care.',
          om: 'Qorannoo haardiweerii ifaa, fooyya’iinsa SSD/RAM, deebi’iinsa sirna hojii, gargaarsa kuusaa daataa fi kunuunsa ittisaa.',
          am: 'ግልጽ የሃርድዌር ምርመራ፣ የSSD/RAM ማሻሻያ፣ የኦፕሬቲንግ ሲስተም መልሶ ማግኛ፣ ዳታ-ቀዳሚ ባክአፕ እና መከላከያ ጥገና።',
          ar: 'تشخيص شفاف للأجهزة، وترقية أقراص SSD والذاكرة، واستعادة أنظمة التشغيل، وحماية البيانات أولاً بالنسخ الاحتياطي، والصيانة الوقائية لمحطات العمل.',
        },
        overview: {
          en: 'Whether a personal laptop stops booting or an entire office fleet feels sluggish, reliable diagnostics save money and protect important work. We inspect hardware and software carefully, protect your files first, explain the issue clearly, and complete repairs or upgrades transparently.',
          om: 'Laaptooppiin dhuunfaa yoo hojii dhaabe ykn kompiitaroonni biiroo yoo suuta jedhan, qorannoon sirriin baasii qusachuu fi hojii barbaachisaa eeguuf gargaara. Faayiloota keessan dura eegnee rakkicha ifatti ibsina.',
          am: 'የግል ላፕቶፕ መስራት ቢያቆምም ሆነ የቢሮ ኮምፒውተሮች ቢዘገዩ ትክክለኛ ምርመራ ገንዘብን ይቆጥባል እና ስራዎን ይጠብቃል። መጀመሪያ ፋይሎችዎን እንጠብቃለን፣ ችግሩን በግልጽ እናስረዳለን።',
          ar: 'سواء توقف حاسوب محمول عن الإقلاع أو تباطأت أجهزة المكتب، يوفر التشخيص الدقيق المال ويحمي أعمالكم المهمة. نفحص العتاد والبرمجيات بعناية، ونؤمّن ملفاتكم أولاً، ونشرح المشكلة بوضوح قبل التنفيذ.',
        },
        approach: {
          heading: {
            en: 'Data-First Diagnostics & Transparent Component Servicing',
            om: 'Qorannoo Daataa-Dursaa fi Suphaa Qaamolee Ifaa',
            am: 'ዳታ-ቀዳሚ ምርመራ እና ግልጽ የክፍል ጥገና',
            ar: 'تشخيص يضع سلامة البيانات أولاً وصيانة شفافة للمكونات',
          },
          summary: {
            en: 'We never guess or wipe storage blindly. Technicians isolate drive health, thermal bottlenecks, power delivery, and OS stability first, assist with critical file backups, and confirm itemized upgrade or repair pricing before replacing parts.',
            om: 'Tilmaamaan kuusaa hin haqnu. Teeknishaanonni fayyaa kuusaa, ho’a, humnaa fi sirna hojii dura qoratanii gatii ifaa mirkaneessu.',
            am: 'በግምት መረጃን አናጠፋም። ባለሙያዎቻችን የድራይቭ ጤናን፣ ሙቀትን እና የሲስተም መረጋጋትን መርምረው ፋይሎችን ካስቀመጡ በኋላ ግልጽ ዋጋ ያረጋግጣሉ።',
            ar: 'لا نعمل بالتخمين ولا نمسح وسائط التخزين عشوائياً. يفحص الفنيون صحة القرص والحرارة والطاقة واستقرار النظام أولاً، ويساعدون في نسخ الملفات الحرجة، ويؤكدون التكلفة التفصيلية قبل استبدال أي قطعة.',
          },
          standards: {
            en: [
              'Pre-repair file backup and SMART drive health inspection',
              'Written fault summary and clear quote before work begins',
              'Thermal cleaning, driver validation & stability load testing',
              'Quarterly preventive care logs for office workstation fleets',
            ],
            om: [
              'Kuusaa faayilii suphaa duraa fi qorannoo fayyaa kuusaa SMART',
              'Ibsa rakkinaa barreeffamaa fi tilmaama gatii hojii duraa',
              'Qulqullina ho’aa, mirkaneessa draayivaraa fi qorannoo jabinaa',
              'Galmee kunuunsa ittisaa kurmaanaa kompiitaroota biiroof',
            ],
            am: [
              'ከጥገና በፊት የፋይል ባክአፕ እና የSMART ድራይቭ ጤና ምርመራ',
              'ስራ ከመጀመሩ በፊት የጽሁፍ የችግር ማጠቃለያ እና ግልጽ ዋጋ',
              'የሙቀት ማጽዳት፣ የድራይቨር ማረጋገጫ እና የመረጋጋት ሙከራ',
              'ለቢሮ ኮምፒውተሮች የሩብ ዓመት መከላከያ ጥገና መዝገብ',
            ],
            ar: [
              'نسخ احتياطي للملفات وفحص صحة القرص SMART قبل الصيانة',
              'ملخص مكتوب للعطل وعرض سعر واضح قبل بدء العمل',
              'تنظيف التبريد والتحقق من التعريفات واختبار الاستقرار تحت الحمل',
              'سجلات صيانة وقائية فصلية لأسطول أجهزة المكاتب',
            ],
          },
          deliverableFocus: {
            en: 'Diagnostic fault sheet, verified data preservation check, stabilized OS/SSD upgrade, and handover health summary.',
            om: 'Waraqaa qorannoo rakkinaa, mirkaneessa eegumsa daataa, fooyya’iinsa SSD/OS fi gabaasa xumuraa.',
            am: 'የምርመራ ውጤት፣ የተረጋገጠ የመረጃ ጥበቃ፣ የተሻሻለ OS/SSD እና የርክክብ ሪፖርት።',
            ar: 'تقرير تشخيص الأعطال، تحقق من سلامة البيانات، ترقية مستقرة للنظام أو القرص، وملخص تسليم لحالة الجهاز.',
          },
        },
        problemsAddressed: {
          en: [
            'Slow startups, overheating fans, or sudden crashes interrupting important work',
            'Corrupted operating systems, unstable drivers, or failing storage drives',
            'Fear of losing valuable photos, accounting files, or documents during repairs',
          ],
          om: [
            'Ka’umsa suutaa, ho’a guddaa ykn dhaabbachuu tasaa hojii barbaachisaa addaan kutu',
            'Sirna hojii manca’e, draayivara tasgabbii hin qabne ykn kuusaa dadhabe',
            'Sodaa faayilootaa fi galmee herregaa suphaa irratti dhabuu',
          ],
          am: [
            'ዘገምተኛ አጀማመር፣ ከመጠን ያለፈ ሙቀት ወይም ድንገተኛ መቆም',
            'የተበላሸ ኦፕሬቲንግ ሲስተም፣ ያልተረጋጋ ድራይቨር ወይም እየደከመ ያለ ሃርድ ድራይቭ',
            'በጥገና ወቅት ጠቃሚ ፎቶዎችን እና የሂሳብ ሰነዶችን የማጣት ስጋት',
          ],
          ar: [
            'بطء الإقلاع أو ارتفاع الحرارة أو التوقف المفاجئ أثناء العمل المهم',
            'تلف أنظمة التشغيل أو عدم استقرار التعريفات أو تعطل أقراص التخزين',
            'القلق من فقدان الصور والملفات المحاسبية والوثائق أثناء الصيانة',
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
          om: [
            'Qorannoo haardiweerii fi sakatta’iinsa qaamolee toora qabu',
            'Gargaarsa kuusaa daataa sirna hojii deebisanii fe’uun dura',
            'Fe’umsa sirna hojii, qindaa’ina draayivaraa fi sooftiweerii hayyamamaa',
            'Fooyya’iinsa saffisaa (ce’umsa NVMe SSD, dabala RAM, jijjiirraa baatirii)',
            'Kunuunsa ittisaa sagantaa qabu biiroo, kilinikaa fi laabii kompiitaraaf',
          ],
          am: [
            'ስልታዊ የሃርድዌር ምርመራ እና የሙቀት/ክፍል ፍተሻ',
            'ኦፕሬቲንግ ሲስተም ከመጫን በፊት ደህንነቱ የተጠበቀ የዳታ ባክአፕ እገዛ',
            'የኦፕሬቲንግ ሲስተም ጭነት፣ የድራይቨር ማስተካከያ እና ህጋዊ ሶፍትዌር ማዋቀር',
            'የፍጥነት ማሻሻያዎች (NVMe SSD፣ RAM ማሳደግ፣ የባትሪ መተካት)',
            'ለቢሮዎች፣ ክሊኒኮች እና የኮምፒውተር ላቦች የታቀደ መከላከያ ጥገና',
          ],
          ar: [
            'تشخيص منهجي للأجهزة وفحص التبريد والمكونات الداخلية',
            'مساعدة آمنة في النسخ الاحتياطي قبل إصلاح نظام التشغيل أو إعادة تثبيته',
            'تثبيت أنظمة التشغيل وضبط التعريفات وإعداد البرمجيات المرخصة',
            'ترقيات أداء مستهدفة (الترحيل إلى NVMe SSD وتوسعة الذاكرة واستبدال البطاريات)',
            'صيانة وقائية مجدولة للمكاتب والعيادات ومعامل الحاسوب',
          ],
        },
        typicalUseCases: {
          en: [
            'Revitalizing aging office laptops with fast SSD storage and clean OS setup',
            'Safely backing up and recovering user folders from unstable systems',
            'Quarterly preventive cleaning and health checks for school or corporate PCs',
          ],
          om: [
            'Laaptooppii biiroo moofaa SSD saffisaa fi sirna hojii qulqulluun haaressuu',
            'Faayiloota fayyadamaa sirna tasgabbii hin qabne irraa nageenyaan baraaruu',
            'Qulqullinaa fi sakatta’iinsa fayyaa kurmaanaa kompiitaroota mana barumsaa',
          ],
          am: [
            'ያረጁ የቢሮ ላፕቶፖችን በፈጣን SSD እና ንጹህ OS ማደስ',
            'ካልተረጋጉ ስርዓቶች የተጠቃሚ ፋይሎችን በደህንነት መልሶ ማግኘት',
            'ለትምህርት ቤት ወይም ድርጅት ኮምፒውተሮች የሩብ ዓመት ጽዳት እና ፍተሻ',
          ],
          ar: [
            'تحديث الحواسيب المحمولة القديمة بأقراص SSD سريعة وتثبيت نظيف للنظام',
            'النسخ الاحتياطي الآمن واستعادة مجلدات المستخدمين من الأنظمة غير المستقرة',
            'التنظيف الوقائي وفحوصات الصحة الفصلية لأجهزة المدارس والشركات',
          ],
        },
        benefits: {
          en: [
            'Clear diagnostic report and transparent pricing before any parts are replaced',
            'Data-first workflow prioritizing safe file preservation at every step',
            'Longer useful life for personal devices and organizational workstation fleets',
          ],
          om: [
            'Gabaasa qorannoo ifaa fi gatii ifa ta’e qaamni kamiyyuu osoo hin jijjiiramin',
            'Adeemsa eegumsa faayilii sadarkaa hundatti dursa kennu',
            'Yeroo tajaajilaa dheeraa meeshaalee dhuunfaa fi kan dhaabbataaf',
          ],
          am: [
            'ማንኛውም ክፍል ከመተካቱ በፊት ግልጽ የምርመራ ሪፖርት እና ዋጋ',
            'በእያንዳንዱ እርምጃ ለፋይሎች ደህንነት ቅድሚያ የሚሰጥ አሰራር',
            'ለግል መሳሪያዎች እና ለድርጅት ኮምፒውተሮች ረጅም የአገልግሎት ዘመን',
          ],
          ar: [
            'تقرير تشخيصي واضح وتسعير شفاف قبل استبدال أي قطعة',
            'مسار عمل يضع حماية الملفات أولاً في كل خطوة',
            'إطالة العمر التشغيلي للأجهزة الشخصية ومحطات العمل المؤسسية',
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
            question: {
              en: 'Do you support recurring preventive maintenance for office computers?',
              om: 'Kompiitaroota biiroof kunuunsa ittisaa yeroo yeroo ni deeggartuu?',
              am: 'ለቢሮ ኮምፒውተሮች ተደጋጋሚ መከላከያ ጥገና ትሰጣላችሁ?',
              ar: 'هل توفرون صيانة وقائية دورية لحواسيب المكاتب؟',
            },
            answer: {
              en: 'Yes. Businesses, clinics, and schools can schedule quarterly health checks, cleaning, and optimization across all workstations.',
              om: 'Eeyyee. Daldaloonni, kilinikoonni fi manneen barumsaa kurmaana kurmaanaan sakatta’iinsaa fi qulqullina qindeessuu danda’u.',
              am: 'አዎ። ንግዶች፣ ክሊኒኮች እና ትምህርት ቤቶች በየሩብ ዓመቱ የፍተሻ፣ የጽዳት እና የፍጥነት ማስተካከያ ፕሮግራም ማስያዝ ይችላሉ።',
              ar: 'نعم. يمكن للشركات والعيادات والمدارس جدولة فحوصات فصلية وتنظيف وتحسين أداء لجميع محطات العمل.',
            },
          },
          {
            id: 'faq-repair-2',
            question: {
              en: 'How do you protect my files before reinstalling an operating system?',
              om: 'Sirna hojii deebisanii fe’uun dura faayiloota koo akkamitti eegdu?',
              am: 'ኦፕሬቲንግ ሲስተም ከመጫንዎ በፊት ፋይሎቼን እንዴት ይጠብቃሉ?',
              ar: 'كيف تحمون ملفاتي قبل إعادة تثبيت نظام التشغيل؟',
            },
            answer: {
              en: 'We prioritize inspecting drive health and assisting with a verified backup of your critical documents before making operating system changes.',
              om: 'Jijjiirama sirna hojii kamiyyuu dura fayyaa kuusaa qorannee faayiloota murteessoo gara kuusaa biraatti nageenyaan ni eegna.',
              am: 'ማንኛውንም የኦፕሬቲንግ ሲስተም ለውጥ ከማድረጋችን በፊት የድራይቭን ጤና መርምረን አስፈላጊ ሰነዶችን በተረጋገጠ ባክአፕ እናስቀምጣለን።',
              ar: 'نبدأ بفحص صحة القرص ومساعدتكم في إنشاء نسخة احتياطية موثقة للمستندات المهمة قبل إجراء أي تغيير على نظام التشغيل.',
            },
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
          ar: 'البنية التحتية لتقنية المعلومات والشبكات',
        },
        summary: {
          en: 'Dependable office LAN cabling, multi-floor Wi-Fi coverage, VLAN segmentation, local server setup, and clean network documentation.',
          om: 'Keebilii LAN biiroo amanamaa, Wi-Fi darbii hedduu, qoqqoodinsa VLAN, qindaa’ina sarvarii fi galmee neetworkii qulqulluu.',
          am: 'አስተማማኝ የቢሮ LAN ኬብል ዝርጋታ፣ ባለብዙ ወለል ዋይፋይ፣ የVLAN መለያየት፣ የአካባቢ ሰርቨር እና ግልጽ የኔትወርክ ሰነድ።',
          ar: 'تمديدات شبكات المكاتب الموثوقة، وتغطية الواي فاي متعددة الطوابق، وتقسيم VLAN، وإعداد الخوادم المحلية، وتوثيق الشبكات بوضوح.',
        },
        overview: {
          en: 'An unstable office network wastes hours every week. We design, cable, and configure clean office networks, multi-floor Wi-Fi, routers, and local file servers—with clear labeling, isolated guest access, and documentation your team can actually understand.',
          om: 'Neetworkiin biiroo tasgabbii hin qabne torbanitti sa’aatii hedduu qisaasessa. Neetworkii biiroo qulqulluu, Wi-Fi darbii hedduu, raawutaraa fi sarvarii faayilii maqaa ifaa fi qajeelfama waliin ni ijaarra.',
          am: 'ያልተረጋጋ የቢሮ ኔትወርክ በየሳምንቱ ብዙ ሰዓታትን ያባክናል። ግልጽ መለያ ያላቸው፣ የተነጠለ የእንግዳ መዳረሻ እና ለቡድንዎ የሚገባ ሰነድ ያላቸው ንጹህ የቢሮ ኔትወርኮችን እንገነባለን።',
          ar: 'تستهلك شبكات المكاتب غير المستقرة ساعات ثمينة كل أسبوع. نصمم ونمدد ونضبط شبكات مكتبية منظمة وواي فاي متعدد الطوابق وموجهات وخوادم ملفات محلية، مع ترقيم واضح وعزل لشبكة الضيوف وتوثيق يسهل على فريقكم فهمه.',
        },
        approach: {
          heading: {
            en: 'Segmented Network Topology & Documented Infrastructure Handover',
            om: 'Caasaa Neetworkii Qoqqoodamee fi Walharkaa Fuudhinsa Galmaa’e',
            am: 'የተከፋፈለ የኔትወርክ አወቃቀር እና የተሰነደ ርክክብ',
            ar: 'طوبولوجيا شبكات مقسّمة وتسليم موثّق للبنية التحتية',
          },
          summary: {
            en: 'Dependable office connectivity comes from physical cabling discipline, interference-aware access-point placement, strict VLAN separation between guests and internal servers, and clear rack documentation your staff can maintain.',
            om: 'Walqunnamtiin amanamaan keebilii qulqulluu, bakka access point sirrii, addaan baasinsa VLAN fi galmee raakii ifaa irraa dhufa.',
            am: 'አስተማማኝ የቢሮ ግንኙነት የሚመጣው ከንጹህ የኬብል ዝርጋታ፣ ከተመረጠ የAccess Point አቀማመጥ፣ ከVLAN መለያየት እና ከግልጽ ሰነድ ነው።',
            ar: 'ينبع الاتصال المكتبي الموثوق من دقة التمديدات وتوزيع نقاط الوصول بعيداً عن التداخل وعزل VLAN الصارم بين الضيوف والخوادم الداخلية وتوثيق الخزانة الشبكية بوضوح.',
          },
          standards: {
            en: [
              'Guest, staff, and server VLAN traffic segmentation',
              'Labeled Cat6 patch panels and tidy rack dressing',
              'Multi-room Wi-Fi coverage & failover throughput checks',
              'As-built port maps, IP tables, and backup power planning',
            ],
            om: [
              'Qoqqoodinsa tiraafikii VLAN keessummaa, hojjettaa fi sarvarii',
              'Paach paanelii Cat6 maqaa qabuu fi raakii qindaa’e',
              'Uwwisa Wi-Fi kutaa hedduu fi qorannoo saffisaa',
              'Kaartaa poortii, gabatee IP fi karoora humna backup',
            ],
            am: [
              'የእንግዳ፣ የሰራተኛ እና የሰርቨር VLAN ትራፊክ መለያየት',
              'መለያ የተሰጣቸው Cat6 ፓች ፓነሎች እና የተደራጀ ራክ',
              'ባለብዙ ክፍል የዋይፋይ ሽፋን እና የፍጥነት ሙከራ',
              'የፖርት ካርታዎች፣ የIP ሰንጠረዦች እና የመጠባበቂያ ሃይል እቅድ',
            ],
            ar: [
              'تقسيم حركة الشبكة عبر VLAN للضيوف والموظفين والخوادم',
              'لوحات ربط Cat6 مرقّمة وتنظيم احترافي لخزانات الشبكة',
              'تغطية واي فاي متعددة الغرف واختبار الأداء والبديل الاحتياطي',
              'خرائط المنافذ وجداول عناوين IP وتخطيط الطاقة الاحتياطية',
            ],
          },
          deliverableFocus: {
            en: 'Labeled structured cabling, configured switches/APs, firewall isolation policies, and complete network topology diagram.',
            om: 'Keebilii maqaa qabu, switch/AP qindaa’e, seera firewall fi kaartaa neetworkii guutuu.',
            am: 'መለያ ያለው ኬብል ዝርጋታ፣ የተዋቀሩ ስዊቾች/APs፣ የፋየርዎል ፖሊሲዎች እና ሙሉ የኔትወርክ ዲያግራም።',
            ar: 'تمديدات مهيكلة مرقمة، ومبدلات ونقاط وصول مضبوطة، وسياسات عزل جدار الحماية، ومخطط شبكة كامل.',
          },
        },
        problemsAddressed: {
          en: [
            'Wi-Fi dead zones, dropped video calls, and overloaded consumer routers',
            'Tangled unlabeled cabling and flat networks mixing guest phones with internal servers',
            'Infrastructure setups with no diagrams, backup power planning, or clear handover notes',
          ],
          om: [
            'Bakka Wi-Fi hin geenye, marii viidiyoo addaan citu fi raawutara dhiphate',
            'Keebilii walxaxaa maqaa hin qabnee fi bilbila keessummootaa sarvarii waliin makuu',
            'Bu’uuraalee kaartaa, humna backup ykn galmee walharkaa fuudhinsaa hin qabne',
          ],
          am: [
            'የዋይፋይ መቋረጥ፣ የሚቆራረጡ የቪዲዮ ጥሪዎች እና የተጨናነቁ ራውተሮች',
            'ያለመለያ የተዘበራረቁ ኬብሎች እና እንግዶችን ከሰርቨሮች ጋር የሚቀላቅሉ ኔትወርኮች',
            'ዲያግራም፣ የመጠባበቂያ ሃይል እቅድ ወይም ግልጽ ሰነድ የሌላቸው መሰረተ ልማቶች',
          ],
          ar: [
            'المناطق الميتة في الواي فاي وتقطع مكالمات الفيديو وازدحام الموجهات المنزلية',
            'الكابلات المتشابكة غير المرقمة والشبكات المسطحة التي تخلط هواتف الزوار بالخوادم الداخلية',
            'بنى تحتية تفتقر إلى المخططات وتخطيط الطاقة الاحتياطية وملاحظات التسليم',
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
          om: [
            'Keebilii LAN biiroo qindaa’e, patch panel fi qindoomina raakii',
            'Dizaayinii fi qindaa’ina raawutaraa, switch fi Wi-Fi access point hedduu',
            'Qoqqoodinsa VLAN keessummaa fi dhaabbataa akkasumas firewall',
            'Qindaa’ina sarvarii naannoo, hayyama faayilii fi sagantaa kuusaa',
            'Suphaa, fooyya’iinsa saffisaa fi madaallii bu’uuraalee guutuu',
          ],
          am: [
            'የተደራጀ የቢሮ LAN ኬብል ዝርጋታ፣ ፓች ፓነል እና የራክ አደረጃጀት',
            'የራውተር፣ ማኔጅድ ስዊች እና ባለብዙ ኤክሰስ ፖይንት ዋይፋይ ዲዛይን እና ማዋቀር',
            'የእንግዳ እና የድርጅት VLAN መለያየት እና የፋየርዎል ፖሊሲ ውቅር',
            'የአካባቢ ሰርቨር ማዋቀር፣ የፋይል ፍቃዶች እና የታቀደ የባክአፕ አርክቴክቸር',
            'ችግር ፈቺ ድጋፍ፣ የባንድዊድዝ ማሻሻያ እና ሙሉ የመሰረተ ልማት ግምገማ',
          ],
          ar: [
            'تمديدات LAN مكتبية مهيكلة ولوحات ربط وتنظيم نظيف لخزانات الشبكة',
            'تصميم وإعداد الموجهات والمبدلات المُدارة وشبكات الواي فاي متعددة النقاط',
            'تقسيم شبكات VLAN بين الضيوف والشركة وضبط سياسات جدار الحماية',
            'إعداد الخوادم المحلية وصلاحيات مشاركة الملفات وبنية النسخ الاحتياطي المجدول',
            'إصلاح الأعطال وتحسين النطاق الترددي وتقييم البنية التحتية بالكامل',
          ],
        },
        typicalUseCases: {
          en: [
            'Setting up reliable wired and Wi-Fi connectivity for a new or expanding office',
            'Separating guest, staff, and management traffic on existing hotel or school networks',
            'Deploying a central office file server with structured folder permissions and backups',
          ],
          om: [
            'Biiroo haaraa ykn guddachaa jiruuf neetworkii keebilii fi Wi-Fi amanamaa ijaaruu',
            'Neetworkii hoteelaa ykn mana barumsaa irratti tiraafikii keessummaa fi hojjettaa addaan baasuu',
            'Sarvarii faayilii giddugaleessaa hayyama qindaa’aa fi kuusaa qabu dhaabuu',
          ],
          am: [
            'ለአዲስ ወይም ለሚሰፋ ቢሮ አስተማማኝ የኬብል እና የዋይፋይ ግንኙነት መዘርጋት',
            'በሆቴል ወይም ትምህርት ቤት ኔትወርኮች የእንግዳ፣ የሰራተኛ እና የአስተዳደር ትራፊክ መለየት',
            'የተደራጀ የፎልደር ፍቃድ እና ባክአፕ ያለው ማዕከላዊ የቢሮ ፋይል ሰርቨር ማዋቀር',
          ],
          ar: [
            'تجهيز اتصال سلكي ولاسلكي موثوق لمكتب جديد أو قيد التوسع',
            'عزل حركة الضيوف والموظفين والإدارة في شبكات الفنادق أو المدارس الحالية',
            'نشر خادم ملفات مكتبي مركزي بصلاحيات مجلدات منظمة ونسخ احتياطي',
          ],
        },
        benefits: {
          en: [
            'Labeled ports, tidy cabinets, and clear topology diagrams included on handover',
            'Consistent speeds for cloud software, VoIP calls, and shared office printers',
            'Reduced exposure by isolating visitor devices from sensitive business systems',
          ],
          om: [
            'Poortiiwwan maqaa qaban, kaabineetii qulqulluu fi kaartaa ifaa walharkaa fuudhinsa irratti',
            'Saffisa dhaabbataa sooftiweerii cloud, bilbila VoIP fi maxxansituu biiroof',
            'Balaa hir’isuu meeshaalee daawwattootaa sirna murteessaa irraa addaan baasuun',
          ],
          am: [
            'በርክክብ ወቅት መለያ ያላቸው ፖርቶች፣ ንጹህ ካቢኔቶች እና ግልጽ የኔትወርክ ዲያግራም',
            'ለክላውድ ሶፍትዌር፣ ለVoIP ጥሪዎች እና ለቢሮ አታሚዎች ወጥ የሆነ ፍጥነት',
            'የእንግዳ መሳሪያዎችን ከንግድ ስርዓቶች በመለየት ተጋላጭነትን መቀነስ',
          ],
          ar: [
            'منافذ مرقمة وخزانات مرتبة ومخططات شبكة واضحة تُسلّم عند الإنجاز',
            'سرعات ثابتة لبرامج السحابة ومكالمات الصوت والطابعات المكتبية المشتركة',
            'تقليل المخاطر عبر عزل أجهزة الزوار عن أنظمة العمل الحساسة',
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
            question: {
              en: 'Can you troubleshoot and reorganize an existing messy office network?',
              om: 'Neetworkii biiroo duraan walxaxaa ture qorattanii qindeessuu dandeessuu?',
              am: 'ያለውን የተዘበራረቀ የቢሮ ኔትወርክ መመርመር እና ማደራጀት ትችላላችሁ?',
              ar: 'هل يمكنكم فحص وإعادة تنظيم شبكة مكتبية قائمة وغير مرتبة؟',
            },
            answer: {
              en: 'Yes. We inspect your existing cabling, switches, and Wi-Fi coverage, resolve bottlenecks, label connections, and separate guest traffic cleanly.',
              om: 'Eeyyee. Keebilii, switch fi Wi-Fi keessan qorannee rakkina hiikna, maqaa itti laanna, tiraafikii keessummaas addaan baasna.',
              am: 'አዎ። ያለውን ኬብል፣ ስዊች እና የዋይፋይ ሽፋን እንመረምራለን፣ መጨናነቅን እንፈታለን፣ መለያ እንሰጣለን እንዲሁም የእንግዳ ትራፊክን እንለያለን።',
              ar: 'نعم. نفحص التمديدات والمبدلات وتغطية الواي فاي الحالية، ونعالج الاختناقات، ونرقّم الوصلات، ونفصل شبكة الضيوف بوضوح.',
            },
          },
          {
            id: 'faq-net-2',
            question: {
              en: 'Do you provide documentation after setting up our network or server?',
              om: 'Neetworkii ykn sarvarii erga dhaabdanii booda galmee qajeelfamaa ni kennituu?',
              am: 'ኔትወርካችንን ወይም ሰርቨራችንን ካዋቀሩ በኋላ የሰነድ መረጃ ትሰጣላችሁ?',
              ar: 'هل تسلمون توثيقاً بعد إعداد الشبكة أو الخادم؟',
            },
            answer: {
              en: 'Yes. Every infrastructure engagement includes clear port/VLAN notes and operational handover documentation.',
              om: 'Eeyyee. Hojiin bu’uuraalee hundi ibsa poortii/VLAN fi galmee walharkaa fuudhinsaa ifaa dabalata.',
              am: 'አዎ። እያንዳንዱ የመሰረተ ልማት ስራ ግልጽ የፖርት/VLAN ማስታወሻዎችን እና የርክክብ ሰነድን ያካትታል።',
              ar: 'نعم. يتضمن كل مشروع بنية تحتية ملاحظات واضحة للمنافذ وVLAN وتوثيقاً تشغيلياً عند التسليم.',
            },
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
          ar: 'الاستشارات التقنية والدعم المستمر',
        },
        summary: {
          en: 'Vendor-neutral IT planning, digital transformation roadmaps, build-vs-buy advisory, and ongoing Client Portal technical support.',
          om: 'Karoora IT loogii hin qabne, kaartaa jijjiirama dijitaalaa, gorsa ijaarsa-vs-bittaa fi deeggarsa teeknikaa poortaala keessatti.',
          am: 'ገለልተኛ የአይቲ እቅድ፣ የዲጂታል ትራንስፎርሜሽን ፍኖተ ካርታ፣ የግንባታ-ወይም-ግዥ ምክር እና ቀጣይ የደንበኛ ፖርታል ድጋፍ።',
          ar: 'تخطيط تقني محايد، وخرائط طريق للتحول الرقمي، واستشارات البناء مقابل الشراء، ودعم فني مستمر عبر بوابة العملاء.',
        },
        overview: {
          en: 'Investing in the wrong software or hardware costs time and budget. We sit alongside founders, managers, and institutions to assess current systems, map practical digital improvements in clear phases, and provide ongoing technical guidance when you need a trusted engineering partner.',
          om: 'Sooftiweerii ykn haardiweerii dogoggoraa irratti baasii gochuun yeroo fi maallaqa balleessa. Hojii keessan qorannee tarkaanfii dijitaalaa sadarkaa ifaan karoorsinee deeggarsa itti fufiinsa qabu kennina.',
          am: 'በተሳሳተ ሶፍትዌር ወይም ሃርድዌር ላይ ኢንቨስት ማድረግ ጊዜና በጀት ያባክናል። ነባር ስርዓቶችን ገምግመን በግልጽ ደረጃዎች የሚተገበሩ የዲጂታል ማሻሻያዎችን በመቅረጽ ቀጣይ ድጋፍ እንሰጣለን።',
          ar: 'الاستثمار في البرمجيات أو الأجهزة غير المناسبة يستهلك الوقت والميزانية. نعمل جنباً إلى جنب مع المؤسسين والمديرين لتقييم الأنظمة الحالية ورسم خطط تحسين رقمي على مراحل واضحة وتقديم الإرشاد التقني المستمر.',
        },
        approach: {
          heading: {
            en: 'Vendor-Neutral Advisory & Phased Modernization Roadmaps',
            om: 'Gorsa Loogii Malee fi Kaartaa Haaromsaa Sadarkaa Qabu',
            am: 'ገለልተኛ አማካሪነት እና በደረጃ የተከፋፈለ የማዘመን ፍኖተ ካርታ',
            ar: 'استشارات محايدة وخرائط تحديث مرحلية',
          },
          summary: {
            en: 'We align every technology recommendation with operational readiness and real budget constraints—evaluating build-vs-buy trade-offs objectively, sequencing rollouts into manageable phases, and staying accountable through Client Portal support.',
            om: 'Gorsa teeknoloojii hunda qophii hojii fi baajata dhugaa waliin walsimsiisna—filannoo ijaaruu fi bituu madaallee sadarkaa qabatamaan hojiirra oolchina.',
            am: 'እያንዳንዱን የቴክኖሎጂ ምክር ከስራ ዝግጁነት እና ከእውነተኛ በጀት ጋር እናጣጥማለን—በደረጃ የተከፋፈሉ ፕሮጀክቶችን በፖርታል ድጋፍ እንከታተላለን።',
            ar: 'نوائم كل توصية تقنية مع الجاهزية التشغيلية والقيود الفعلية للميزانية، مع تقييم موضوعي لخيار البناء مقابل الشراء، وجدولة التنفيذ في مراحل عملية مدعومة ببوابة العملاء.',
          },
          standards: {
            en: [
              'Objective build-vs-buy and total ownership cost analysis',
              'Phased 3-to-12-month modernization roadmaps',
              'Cross-practice alignment across software, IT, and security',
              'Ongoing staff onboarding & priority portal advisory retainers',
            ],
            om: [
              'Xiinxala loogii malee ijaaruu-vs-bituu fi baasii guutuu',
              'Kaartaa haaromsaa ji’a 3 hanga 12 sadarkaa qabu',
              'Walsimannaa sooftiweerii, IT fi nageenyaa',
              'Leenjii hojjettootaa fi deeggarsa gorsaa poortaala keessatti',
            ],
            am: [
              'ገለልተኛ የግንባታ-ወይም-ግዥ እና አጠቃላይ ወጪ ትንተና',
              'ከ3 እስከ 12 ወራት በደረጃ የተከፋፈለ የማዘመን ፍኖተ ካርታ',
              'በሶፍትዌር፣ በአይቲ እና በደህንነት መካከል የተቀናጀ አሰራር',
              'ቀጣይ የሰራተኛ ስልጠና እና ቅድሚያ የሚሰጠው የፖርታል ድጋፍ',
            ],
            ar: [
              'تحليل موضوعي للبناء مقابل الشراء وإجمالي تكلفة الملكية',
              'خرائط تحديث مرحلية تمتد من 3 إلى 12 شهراً',
              'مواءمة شاملة بين البرمجيات والبنية التحتية والأمن السيبراني',
              'تأهيل مستمر للموظفين واستشارات ذات أولوية عبر البوابة',
            ],
          },
          deliverableFocus: {
            en: 'Systems audit summary, prioritized implementation roadmap, architecture guidance, and recurring portal support.',
            om: 'Gabaasa qorannoo sirnaa, kaartaa hojiirra oolmaa, gorsa arkiitekturaa fi deeggarsa poortaalaa itti fufiinsa qabu.',
            am: 'የስርዓት ኦዲት ማጠቃለያ፣ ቅድሚያ የተሰጠው የትግበራ ፍኖተ ካርታ፣ የአርክቴክቸር መመሪያ እና ቀጣይ የፖርታል ድጋፍ።',
            ar: 'ملخص تدقيق الأنظمة، خارطة تنفيذ مرتبة بالأولوية، إرشاد معماري، ودعم متكرر عبر بوابة العملاء.',
          },
        },
        problemsAddressed: {
          en: [
            'Uncertainty over whether to customize software, adopt SaaS tools, or upgrade hardware',
            'Digital transformation plans that stall because steps are too broad or unrealistic',
            'Growing teams needing dependable technical support without hiring a large IT department',
          ],
          om: [
            'Shakkii sooftiweerii dhuunfaa ijaaruu, meeshaa SaaS bituu ykn haardiweerii fooyyessuu irratti',
            'Karoora jijjiirama dijitaalaa tarkaanfii guddaa irraa kan ka’e dhaabbate',
            'Gareewwan guddachaa jiran kutaa IT guddaa osoo hin qacarin deeggarsa amanamaa barbaadan',
          ],
          am: [
            'ብጁ ሶፍትዌር መገንባት፣ የSaaS መሳሪያ መጠቀም ወይም ሃርድዌር ማሻሻል ላይ ያለ ጥርጣሬ',
            'እርምጃዎቹ ግልጽ ባለመሆናቸው የሚቆሙ የዲጂታል ትራንስፎርሜሽን እቅዶች',
            'ትልቅ የአይቲ ክፍል ሳይቀጥሩ አስተማማኝ የቴክኒክ ድጋፍ የሚፈልጉ ቡድኖች',
          ],
          ar: [
            'الحيرة بين تطوير برمجيات مخصصة أو اعتماد أدوات جاهزة أو ترقية الأجهزة',
            'خطط التحول الرقمي التي تتعثر بسبب اتساع نطاقها أو عدم واقعيتها',
            'الفرق النامية التي تحتاج دعماً تقنياً موثوقاً دون توظيف قسم تقني كبير',
          ],
        },
        solutionsOffered: {
          en: [
            'Business IT assessments covering software, hardware, security, and workflows',
            'Phased digital transformation roadmaps matched to real budgets and timelines',
            'Objective build-vs-buy and vendor/architecture recommendations',
            'Staff technical onboarding, workflow training, and ongoing portal support retainers',
          ],
          om: [
            'Madaallii IT daldalaa sooftiweerii, haardiweerii, nageenyaa fi adeemsa hojii haguugu',
            'Kaartaa jijjiirama dijitaalaa baajataa fi yeroo dhugaa waliin walsimu',
            'Gorsa loogii malee ijaaruu-vs-bituu fi filannoo arkiitekturaa',
            'Leenjii hojjettootaa fi deeggarsa poortaalaa itti fufiinsa qabu',
          ],
          am: [
            'ሶፍትዌርን፣ ሃርድዌርን፣ ደህንነትን እና የስራ ፍሰቶችን የሚሸፍን የአይቲ ግምገማ',
            'ከእውነተኛ በጀት እና ጊዜ ጋር የተጣጣሙ የዲጂታል ትራንስፎርሜሽን ፍኖተ ካርታዎች',
            'ገለልተኛ የግንባታ-ወይም-ግዥ እና የአርክቴክቸር ምክሮች',
            'የሰራተኞች የቴክኒክ ስልጠና እና ቀጣይ የፖርታል ድጋፍ አገልግሎት',
          ],
          ar: [
            'تقييمات تقنية للأعمال تشمل البرمجيات والعتاد والأمن وسير العمل',
            'خرائط تحول رقمي مرحلية متوافقة مع الميزانيات والجداول الزمنية الواقعية',
            'توصيات موضوعية لخيارات البناء مقابل الشراء والمعمارية المناسبة',
            'تأهيل الموظفين تقنياً وتدريبهم على سير العمل وباقات الدعم المستمر عبر البوابة',
          ],
        },
        typicalUseCases: {
          en: [
            'Comparing custom software vs. off-the-shelf systems before making a major investment',
            'Creating a 6-month modernization plan for an expanding business or NGO',
            'Setting up ongoing Client Portal ticketing and advisory support for daily operations',
          ],
          om: [
            'Invastimantii guddaa dura sooftiweerii dhuunfaa fi kan qophaa’e walbira qabuun madaaluu',
            'Daldala ykn NGO guddachaa jiruuf karoora haaromsaa ji’a 6 qopheessuu',
            'Deeggarsa tikkeettii fi gorsa hojii guyyaa guyyaa poortaala keessatti hundeessuu',
          ],
          am: [
            'ትልቅ ኢንቨስትመንት ከማድረግ በፊት ብጁ ሶፍትዌርን ከዝግጁ ስርዓቶች ጋር ማወዳደር',
            'ለሚያድግ ንግድ ወይም NGO የ6 ወር የማዘመን እቅድ ማዘጋጀት',
            'ለዕለታዊ ስራ ቀጣይ የደንበኛ ፖርታል ትኬት እና የምክር ድጋፍ ማቋቋም',
          ],
          ar: [
            'مقارنة البرمجيات المخصصة بالأنظمة الجاهزة قبل اتخاذ قرار استثماري كبير',
            'إعداد خطة تحديث لمدة 6 أشهر لشركة متوسعة أو منظمة غير ربحية',
            'إطلاق نظام تذاكر ودعم استشاري مستمر للعمليات اليومية عبر بوابة العملاء',
          ],
        },
        benefits: {
          en: [
            'Clear, plain-language recommendations prioritized by practical return',
            'Vendor-neutral advice focused on reliability, security, and total ownership cost',
            'Direct continuity from discovery consultation through implementation and support',
          ],
          om: [
            'Gorsa ifaa afaan salphaan faayidaa qabatamaa irratti tartiibeffame',
            'Gorsa loogii malee amanamummaa, nageenyaa fi baasii guutuu irratti xiyyeeffatu',
            'Walitti fufiinsa kallattii marii jalqabaa irraa hanga hojiirra oolmaa fi deeggarsaatti',
          ],
          am: [
            'በተግባራዊ ጥቅም ቅደም ተከተል የተዘጋጁ ግልጽ የሆኑ ምክሮች',
            'በአስተማማኝነት፣ በደህንነት እና በአጠቃላይ ወጪ ላይ ያተኮረ ገለልተኛ ምክር',
            'ከመጀመሪያው ምክክር እስከ ትግበራ እና ድጋፍ ድረስ ያለ ቀጥተኛ ቀጣይነት',
          ],
          ar: [
            'توصيات واضحة بلغة مبسطة مرتبة وفق العائد العملي',
            'استشارة محايدة تركز على الاعتمادية والأمان والتكلفة الإجمالية للملكية',
            'استمرارية مباشرة من جلسة الاستشارة الأولية حتى التنفيذ والدعم المستمر',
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
            question: {
              en: 'Can we book a consultation before committing to a larger build?',
              om: 'Pirojektii guddaa osoo hin jalqabin dura marii qabsiisuu dandeenyaa?',
              am: 'ወደ ትልቅ ግንባታ ከመግባታችን በፊት የምክር ቀጠሮ መያዝ እንችላለን?',
              ar: 'هل يمكننا حجز جلسة استشارة قبل الالتزام بمشروع تطوير كبير؟',
            },
            answer: {
              en: 'Yes. Schedule an online, phone, or in-person discovery consultation to discuss your goals and receive grounded recommendations first.',
              om: 'Eeyyee. Kaayyoo keessan irratti mari’achuufi gorsa qabatamaa argachuuf marii onlaayinii, bilbilaa ykn qaamaa qabsiisuu dandeessu.',
              am: 'አዎ። ግቦችዎን ለመወያየት እና ተግባራዊ ምክሮችን ለማግኘት የመስመር ላይ፣ የስልክ ወይም የአካል የምክር ቀጠሮ መያዝ ይችላሉ።',
              ar: 'نعم. احجزوا جلسة استشارة استكشافية عبر الإنترنت أو الهاتف أو حضورياً لمناقشة أهدافكم والحصول على توصيات عملية أولاً.',
            },
          },
          {
            id: 'faq-cons-2',
            question: {
              en: 'How does ongoing technical support work for organizations?',
              om: 'Deeggarsi teeknikaa itti fufiinsa qabu dhaabbileef akkamitti hojjeta?',
              am: 'ለድርጅቶች ቀጣይነት ያለው የቴክኒክ ድጋፍ እንዴት ይሰራል?',
              ar: 'كيف يعمل الدعم التقني المستمر للمؤسسات؟',
            },
            answer: {
              en: 'Clients can open and track support tickets directly inside the Client Portal or arrange scheduled monthly advisory and maintenance.',
              om: 'Maamiltoonni poortaalii keessatti tikkeettii deeggarsaa banuu fi hordofuu ykn gorsaa fi kunuunsa ji’aa qindeessuu danda’u.',
              am: 'ደንበኞች በደንበኛ ፖርታል ውስጥ የድጋፍ ትኬቶችን መክፈትና መከታተል ወይም ወርሃዊ የምክርና የጥገና አገልግሎት ማዘጋጀት ይችላሉ።',
              ar: 'يمكن للعملاء فتح تذاكر الدعم ومتابعتها مباشرة داخل بوابة العملاء أو ترتيب باقات استشارة وصيانة شهرية مجدولة.',
            },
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
          om: 'Moodeela Sirna Kuusaa Damee Hedduu Horizon',
          am: 'የሆራይዘን ባለብዙ ቅርንጫፍ የእቃ ክምችት ስርዓት ማሳያ',
          ar: 'مخطط هورايزون لإدارة المخزون والعمليات متعدد الفروع',
        },
        summary: {
          en: 'Internal demonstration architecture illustrating centralized stock control, role-based purchase approvals, and multi-warehouse reconciliation.',
          om: 'Arkiitekturaa agarsiisaa keessaa to’annoo kuusaa giddugaleessaa, hayyama bittaa gahee hojii irratti hundaa’ee fi walmadaalchisa kuusaa agarsiisu.',
          am: 'ማዕከላዊ የእቃ ቁጥጥርን፣ በሚና ላይ የተመሰረተ የግዥ ማረጋገጫን እና የመጋዘን ማስታረቅን የሚያሳይ የውስጥ ማሳያ አርክቴክቸር።',
          ar: 'بنية عرض توضيحية داخلية تجسّد التحكم المركزي بالمخزون واعتمادات الشراء حسب الصلاحيات ومطابقة المستودعات المتعددة.',
        },
        objectives: {
          en: 'Demonstrate how AFRINOVERA replaces error-prone multi-sheet stock spreadsheets with real-time relational ledger workflows and audit logs.',
          om: 'Akkaataa AFRINOVERA gabatee kuusaa dogoggora qabu gara sirna daataabeezii yeroo dhugaa fi galmee hordoffii qabuutti jijjiiru agarsiisuu.',
          am: 'AFRINOVERA ስህተት የሚበዛባቸውን ስፕሬድሺቶች በቀጥታ በሚሰሩ የዳታቤዝ ስርዓቶች እና የኦዲት መዝገቦች እንዴት እንደሚተካ ማሳየት።',
          ar: 'توضيح كيفية استبدال AFRINOVERA لجداول المخزون المعرّضة للأخطاء بسجلات علائقية فورية وسجلات تدقيق متكاملة.',
        },
        results: {
          en: 'Concept Showcase: Demonstrates live branch stock transfers, low-stock threshold alerts, and role-scoped financial visibility.',
          om: 'Agarsiisa Moodeelaa: Daddabarsa kuusaa dameewwanii, akeekkachiisa xiqqaachuu fi mul’ina herregaa gahee hojiin agarsiisa.',
          am: 'የጽንሰ-ሃሳብ ማሳያ፡ የቀጥታ የቅርንጫፍ እቃ ዝውውሮችን፣ የዝቅተኛ ክምችት ማስጠንቀቂያዎችን እና በሚና የተወሰነ የፋይናንስ እይታን ያሳያል።',
          ar: 'عرض مفاهيمي: يوضح تحويلات المخزون المباشرة بين الفروع وتنبيهات الحد الأدنى والشفافية المالية حسب الدور.',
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
          om: 'Moodeela Ijaarsa Neetworkii LAN fi Wi-Fi Dhaabbilee',
          am: 'የተከፋፈለ የተቋም LAN እና ዋይፋይ ማሳያ መሰረተ ልማት',
          ar: 'طوبولوجيا مرجعية لشبكة LAN وواي فاي مؤسسية مقسّمة',
        },
        summary: {
          en: 'Internal reference infrastructure design demonstrating VLAN segmentation, multi-floor Wi-Fi roaming, and structured server rack documentation.',
          om: 'Dizaayinii bu’uuraalee agarsiisaa qoqqoodinsa VLAN, Wi-Fi darbii hedduu fi galmee raakii sarvarii agarsiisu.',
          am: 'የVLAN መለያየትን፣ ባለብዙ ወለል የዋይፋይ ሽፋንን እና የተደራጀ የሰርቨር ራክ ሰነድን የሚያሳይ የመሰረተ ልማት ማሳያ።',
          ar: 'تصميم بنية تحتية مرجعي داخلي يوضح تقسيم VLAN والتجوال اللاسلكي متعدد الطوابق وتوثيق خزانات الخوادم.',
        },
        objectives: {
          en: 'Illustrate best-practice isolation between guest devices, administrative workstations, and internal application servers.',
          om: 'Addaan baasinsa sirrii meeshaalee keessummootaa, kompiitaroota bulchiinsaa fi sarvaroota keessaa agarsiisuu.',
          am: 'በእንግዳ መሳሪያዎች፣ በአስተዳደር ኮምፒውተሮች እና በውስጥ ሰርቨሮች መካከል ያለውን ምርጥ የመለያየት አሰራር ማሳየት።',
          ar: 'توضيح أفضل ممارسات العزل بين أجهزة الضيوف ومحطات العمل الإدارية وخوادم التطبيقات الداخلية.',
        },
        results: {
          en: 'Concept Showcase: Blueprint covers labeled patch diagrams, failover uplinks, and scheduled local backup policies.',
          om: 'Agarsiisa Moodeelaa: Kaartaa paachii maqaa qabu, walqunnamtii ittisaa fi karoora kuusaa naannoo agarsiisa.',
          am: 'የጽንሰ-ሃሳብ ማሳያ፡ መለያ ያላቸው የፓች ዲያግራሞችን፣ ተለዋጭ መስመሮችን እና የታቀዱ ባክአፕ ፖሊሲዎችን ያካትታል።',
          ar: 'عرض مفاهيمي: يشمل مخططات المنافذ المرقمة وروابط الطوارئ وسياسات النسخ الاحتياطي المحلي المجدول.',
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
          om: 'Moodeela Weebsaayitii Daldala Idil-Addunyaa fi Poortaalii',
          am: 'የዓለም አቀፍ ንግድ ድረ-ገጽ እና የደንበኛ ፖርታል ማሳያ',
          ar: 'نموذج أولي لموقع شركة تجارة دولية وبوابة عملاء',
        },
        summary: {
          en: 'Internal UI/UX and web application prototype combining multilingual corporate presentation with an authenticated customer quotation and document portal.',
          om: 'Moodeela UI/UX fi appilikeeshinii weebii afaan hedduu poortaala tilmaama gatii fi dookumentii mirkanaa’e waliin walqabsiisu.',
          am: 'ባለብዙ ቋንቋ የድርጅት ገጽታን ከተረጋገጠ የደንበኛ የዋጋ ግምት እና ሰነድ ፖርታል ጋር የሚያጣምር የUI/UX ማሳያ።',
          ar: 'نموذج أولي لواجهة وتطبيق ويب يجمع بين العرض المؤسسي متعدد اللغات وبوابة موثقة لعروض الأسعار والمستندات.',
        },
        objectives: {
          en: 'Showcase seamless lead capture with international calling codes, quotation tracking, and controlled document delivery.',
          om: 'Qabannaa gaaffii koodii bilbila addunyaa, hordoffii tilmaama gatii fi kenninsa dookumentii too’atame agarsiisuu.',
          am: 'ከዓለም አቀፍ የስልክ ኮዶች ጋር እንከን የለሽ የጥያቄ አቀባበል፣ የዋጋ ክትትል እና የተቆጣጠረ የሰነድ አቅርቦትን ማሳየት።',
          ar: 'إبراز التقاط الطلبات مع رموز الاتصال الدولية وتتبع عروض الأسعار وتسليم المستندات بصلاحيات محكومة.',
        },
        results: {
          en: 'Prototype Showcase: Demonstrates responsive WCAG AA typography, search indexing, and client/admin RBAC separation.',
          om: 'Agarsiisa Moodeelaa: Barreeffama WCAG AA, barbaacha saffisaa fi addaan baasinsa gahee maamilaa/bulchaa agarsiisa.',
          am: 'የፕሮቶታይፕ ማሳያ፡ ምላሽ ሰጪ የWCAG AA ጽሁፍ፣ የፍለጋ መረጃ ጠቋሚ እና የደንበኛ/አስተዳዳሪ ሚና መለያየትን ያሳያል።',
          ar: 'عرض أولي: يبرهن وضوح الخطوط وفق WCAG AA وفهرسة البحث والفصل التام لصلاحيات العميل والإدارة.',
        },
        category: 'web-applications',
        projectType: 'CONCEPT',
        technologies: ['React', 'Tailwind CSS', 'Express API', 'UI/UX Design'],
        liveUrl: '',
        coverImageUrl: '/src/assets/images/portfolio_corporate_portal_1796025258853.jpg',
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
        categoryName: {
          en: 'Cybersecurity Education',
          om: 'Nageenya Saayibarii',
          am: 'የሳይበር ደህንነት',
          ar: 'التوعية بالأمن السيبراني',
        },
        authorName: 'AFRINOVERA Security Practice',
        title: {
          en: 'Five Practical Controls Every Business Web Application Needs Before Launch',
          om: 'To’annoo Nageenyaa Shanan Appilikeeshiniin Weebii Hundi Qabaachuu Qabu',
          am: 'ማንኛውም የንግድ ድር መተግበሪያ ከመለቀቁ በፊት ሊኖሩት የሚገቡ አምስት የደህንነት መቆጣጠሪያዎች',
          ar: 'خمسة ضوابط عملية يحتاجها كل تطبيق ويب تجاري قبل الإطلاق',
        },
        excerpt: {
          en: 'From server-side permission checks to file upload limits and backup restore drills, here is a plain-language launch checklist.',
          om: 'To’annoo hayyama sarvarii irraa hanga daangaa olkaa’insa faayilii fi yaalii deebi’iinsa kuusaatti tarreeffama ifaa.',
          am: 'ከሰርቨር ፈቃድ ፍተሻ እስከ ፋይል መጫኛ ገደብ እና የባክአፕ መልሶ ማግኛ ልምምድ ድረስ ግልጽ የማረጋገጫ ዝርዝር።',
          ar: 'من التحقق من الصلاحيات على الخادم إلى قيود رفع الملفات وتجارب استعادة النسخ الاحتياطي، إليكم قائمة إطلاق بلغة مبسطة.',
        },
        content: {
          en: 'Launching a business web application without foundational security hygiene creates avoidable operational risk for your customers and staff.\n\n## 1. Enforce Authorization on the Server\nNever rely solely on hiding buttons or menu links in the browser. Every API endpoint must verify the signed-in user and confirm that they own or have permission to access the requested record.\n\n## 2. Protect Credentials & Secrets\nHash passwords using modern salted algorithms such as Argon2id or scrypt, and keep all session keys, API secrets, and database credentials strictly in server environment variables.\n\n## 3. Validate All Incoming Data\nTreat every form submission and query parameter as untrusted until validated against strict schemas on the server, and parameterize every database query.\n\n## 4. Restrict File Uploads\nLimit uploaded files by verified type, maximum file size, and isolated storage paths so unexpected scripts can never execute.\n\n## 5. Test Your Backup Restore Routine\nA backup that has never been restored is only an assumption. Schedule regular restore drills on a test environment so recovery time is predictable.',
          om: 'Appilikeeshinii weebii nageenya bu’uuraa malee tamsaasuun maamiltootaa fi hojjettootaaf balaa fida.\n\n## 1. Hayyama Sarvarii Irratti Mirkaneessaa\nBiraawuzara qofa irratti qabduu dhoksuun gahaa miti; daandiin API hundi fayyadamaa seenetti hayyama qabaachuu isaa mirkaneessuu qaba.\n\n## 2. Iccitii fi Furtuu Eegaa\nJechoota iccitii Argon2id ykn scrypt tiin eegaa, furtuuwwanis sarvarii qofa keessatti eegaa.\n\n## 3. Daataa Seenu Hunda Mirkaneessaa\nGaaffii unkaa hunda sarvarii irratti qulqulleessaa.\n\n## 4. Olkaa’insa Faayilii Daangessaa\nGosa faayilii fi hanga isaa mirkaneessaa.\n\n## 5. Deebi’iinsa Kuusaa Qoraa\nKuusaan hin qoratamne yaada qofa; yeroo yerootti yaalaa.',
          am: 'መሰረታዊ የደህንነት ጥንቃቄ ሳይደረግ የድር መተግበሪያ መልቀቅ ለደንበኞችና ለሰራተኞች ስጋት ይፈጥራል።\n\n## 1. ፈቃድን በሰርቨር ላይ ያረጋግጡ\nበብራውዘር ውስጥ ቁልፎችን መደበቅ በቂ አይደለም፤ እያንዳንዱ API የገባውን ተጠቃሚ ፈቃድ ማረጋገጥ አለበት።\n\n## 2. የይለፍ ቃሎችን እና ሚስጥሮችን ይጠብቁ\nየይለፍ ቃሎችን በArgon2id ወይም scrypt ያመስጥሩ እና ሚስጥራዊ ቁልፎችን በሰርቨር ውስጥ ብቻ ያስቀምጡ።\n\n## 3. ሁሉንም ግብዓቶች ያረጋግጡ\nእያንዳንዱን የቅጽ መረጃ በሰርቨር ላይ ያጣሩ።\n\n## 4. የፋይል መጫንን ይገድቡ\nየፋይል አይነትንና መጠንን ይገድቡ።\n\n## 5. የባክአፕ መልሶ ማግኛን ይሞክሩ\nያልተሞከረ ባክአፕ አስተማማኝ ስላልሆነ በየጊዜው ይፈትሹ።',
          ar: 'إطلاق تطبيق ويب تجاري دون ضوابط أمنية أساسية يعرّض العملاء والموظفين لمخاطر تشغيلية يمكن تفاديها.\n\n## 1. فرض الصلاحيات على الخادم\nلا تعتمد أبداً على إخفاء الأزرار في المتصفح فقط؛ يجب أن يتحقق كل مسار API من هوية المستخدم وصلاحيته.\n\n## 2. حماية بيانات الاعتماد والأسرار\nشفّر كلمات المرور بخوارزميات حديثة مثل Argon2id أو scrypt، واحفظ مفاتيح الجلسات وقواعد البيانات في متغيرات الخادم فقط.\n\n## 3. التحقق من جميع المدخلات\nافحص كل نموذج ومعامل استعلام وفق مخطط صارم على الخادم.\n\n## 4. تقييد رفع الملفات\nحدّد الأنواع والحجم الأقصى ومسار التخزين المعزول للملفات المرفوعة.\n\n## 5. اختبار استعادة النسخ الاحتياطي\nالنسخة الاحتياطية غير المختبرة مجرد افتراض؛ جدول اختبارات استعادة دورية في بيئة اختبارية.',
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
        categoryName: {
          en: 'Programming & Software Development',
          om: 'Misooma Sooftiweerii',
          am: 'የሶፍትዌር ልማት',
          ar: 'البرمجة وتطوير البرمجيات',
        },
        authorName: 'AFRINOVERA Engineering',
        title: {
          en: 'When Growing Organizations Outgrow Spreadsheets: Designing Reliable Operations Software',
          om: 'Yoommuu Dhaabbileen Guddachaa Dhufan Sooftiweerii Ammayyaa Barbaadan',
          am: 'በማደግ ላይ ያሉ ድርጅቶች መቼ ከስፕሬድሺት ወደ ብጁ ሶፍትዌር መሸጋገር አለባቸው?',
          ar: 'متى تتجاوز المؤسسات النامية جداول البيانات: تصميم برمجيات عمليات موثوقة',
        },
        excerpt: {
          en: 'How structured relational databases, clear user roles, and activity logs eliminate costly inventory and billing discrepancies.',
          om: 'Akkaataa daataabeeziin qindaa’e, gaheen hojii ifaan fi galmeen gochaa dogoggora kuusaa fi kaffaltii hambisu.',
          am: 'የተደራጁ ዳታቤዞች፣ ግልጽ የተጠቃሚ ሚናዎች እና የእንቅስቃሴ መዝገቦች የክምችት እና የክፍያ ስህተቶችን እንዴት እንደሚያስወግዱ።',
          ar: 'كيف تقضي قواعد البيانات العلائقية والأدوار الواضحة وسجلات الأنشطة على أخطاء المخزون والفوترة المكلفة.',
        },
        content: {
          en: 'Spreadsheets are wonderful for early-stage planning, but once multiple staff members edit stock levels, invoices, or student records at the same time, version conflicts and silent formula errors quickly appear.\n\n## Clear Warning Signs\n- Staff send files back and forth named "Final_v3_updated.xlsx".\n- Managers wait days to see accurate multi-branch stock or fee totals.\n- Accidental deletions cannot be traced back to a timestamped user action.\n\n## Why Centralized Business Software Helps\nMoving to a web application backed by a relational database ensures every update is validated, timestamped, and linked to an authenticated staff role. Leaders gain real-time visibility while keeping customer and financial records consistent.',
          om: 'Gabateen hojii jalqabaaf gaarii ta’us, yommuu hojjettoonni hedduun al tokkotti kuusaa fi herrega gulaalan dogoggorri uumama.\n\n## Mallattoolee Akeekkachiisaa\n- Faayiloota maqaa "Final_v3" jedhuun walitti erguu.\n- Hoggantoonni gabaasa damee hedduu guyyaa hedduu eeguu.\n\n## Faayidaa Sooftiweerii Giddugaleessaa\nSirni daataabeeriin deeggarame jijjiirama hunda mirkaneessuun yeroo fi abbaa gochaa galmeessa.',
          am: 'ስፕሬድሺቶች ለመጀመሪያ እቅድ ጥሩ ቢሆኑም ብዙ ሰራተኞች በአንድ ጊዜ ሲያስተካክሏቸው የስህተት ምንጭ ይሆናሉ።\n\n## የማስጠንቀቂያ ምልክቶች\n- "Final_v3" የሚሉ ፋይሎችን መላላክ።\n- ትክክለኛ የቅርንጫፍ ሪፖርቶችን ለቀናት መጠበቅ።\n\n## ማዕከላዊ ሶፍትዌር ለምን ይረዳል\nበዳታቤዝ የተደገፈ የድር ስርዓት እያንዳንዱን ለውጥ በጊዜ ማህተም እና በሰራተኛ ሚና ያረጋግጣል።',
          ar: 'تعد جداول البيانات ممتازة للتخطيط الأولي، لكن بمجرد أن يعدل عدة موظفين المخزون أو الفواتير في الوقت نفسه تظهر تعارضات النسخ وأخطاء المعادلات.\n\n## مؤشرات واضحة للتحول\n- تبادل ملفات بأسماء مثل "Final_v3.xlsx".\n- انتظار المديرين أياماً لمعرفة أرصدة الفروع بدقة.\n\n## فائدة البرمجيات المركزية\nالانتقال إلى تطبيق ويب بقاعدة بيانات علائقية يضمن التحقق من كل تحديث وتأريخه وربطه بصلاحية الموظف.',
        },
        tags: ['Software Solutions', 'Databases', 'Digital Transformation'],
        coverImageUrl: '/src/assets/images/insight_software_systems_1796025259474.jpg',
        readTime: '5 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-11-02T09:00:00.000Z',
      },
      {
        id: 'post-3',
        slug: 'office-network-segmentation-guide',
        categorySlug: 'networking-infrastructure',
        categoryName: {
          en: 'Networking & Infrastructure',
          om: 'Bu’uuraalee IT',
          am: 'የአይቲ መሰረተ ልማት',
          ar: 'الشبكات والبنية التحتية',
        },
        authorName: 'AFRINOVERA Infrastructure Practice',
        title: {
          en: 'Why Separating Guest Wi-Fi from Corporate Servers Protects Your Entire Office Network',
          om: 'Maaliif Wi-Fi Keessummootaa fi Neetworkii Dhaabbataa Addaan Baasuun Barbaachisa?',
          am: 'የእንግዳ ዋይፋይን ከድርጅት ሰርቨሮች መለየት ለምን አስፈላጊ እንደሆነ',
          ar: 'لماذا يحمي فصل واي فاي الضيوف عن خوادم الشركة شبكتكم المكتبية بالكامل',
        },
        excerpt: {
          en: 'A practical overview of VLAN segmentation, router rules, and structured cabling for dependable office connectivity.',
          om: 'Ibsa qabatamaa qoqqoodinsa VLAN, seera raawutaraa fi keebilii qindaa’aa walqunnamtii amanamaaf.',
          am: 'ለአስተማማኝ የቢሮ ግንኙነት የVLAN መለያየት፣ የራውተር ህጎች እና የተደራጀ ኬብል ዝርጋታ ተግባራዊ ማብራሪያ።',
          ar: 'نظرة عملية على تقسيم VLAN وقواعد الموجهات والتمديدات المهيكلة لضمان اتصال مكتبي موثوق.',
        },
        content: {
          en: 'Many growing offices connect visitor smartphones, accounting workstations, printers, and internal servers onto a single flat Wi-Fi network without isolation.\n\n## Practical Network Segmentation\nBy configuring separate VLANs and clear firewall policies between guest Wi-Fi, staff workstations, and server infrastructure, you dramatically reduce lateral exposure while prioritizing bandwidth for calls, cloud tools, and shared business systems.\n\n## Don’t Skip Documentation\nAlways label wall ports and patch panels clearly and keep an up-to-date diagram of routers, access points, and IP ranges so troubleshooting takes minutes instead of hours.',
          om: 'Biiroowwan hedduun bilbila keessummaa fi sarvarii herregaa neetworkii tokkotti maku.\n\n## Qoqqoodinsa VLAN Qabatamaa\nVLAN addaa fi firewall qindeessuun balaa hir’isee saffisa hojii dabala.\n\n## Galmee Hin Dagatinaa\nPoortii hunda maqaa itti kennaa, kaartaa IP qabaadhaa.',
          am: 'ብዙ ቢሮዎች የእንግዳ ስልኮችን እና የውስጥ ሰርቨሮችን ያለመለያየት በአንድ ዋይፋይ ያገናኛሉ።\n\n## ተግባራዊ የኔትወርክ መለያየት\nየተለዩ VLAN እና ፋየርዎል በማዋቀር ተጋላጭነትን መቀነስ እና ለስራ ትራፊክ ቅድሚያ መስጠት ይቻላል።\n\n## ሰነድ አይርሱ\nፖርቶችን ሁሉ መለያ ይስጡ እና ወቅታዊ የኔትወርክ ዲያግራም ያስቀምጡ።',
          ar: 'تربط العديد من المكاتب هواتف الزوار ومحطات العمل المحاسبية والخوادم الداخلية في شبكة واي فاي واحدة دون عزل.\n\n## التقسيم العملي للشبكة\nإعداد شبكات VLAN منفصلة وسياسات جدار حماية واضحة يقلل المخاطر الجانبية ويعطي أولوية السرعة لأدوات العمل.\n\n## لا تهملوا التوثيق\nرقّموا المنافذ ولوحات الربط واحتفظوا بمخطط محدث لتسريع استكشاف الأعطال.',
        },
        tags: ['Networking', 'Infrastructure', 'Security'],
        coverImageUrl: '/src/assets/images/insight_office_network_1796025259388.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-10-24T09:00:00.000Z',
      },
      {
        id: 'post-4',
        slug: 'workstation-preventive-maintenance-guide',
        categorySlug: 'computer-maintenance',
        categoryName: {
          en: 'Computer Maintenance',
          om: 'Suphaa Kompiitaraa',
          am: 'የኮምፒውተር ጥገና',
          ar: 'صيانة الحواسيب',
        },
        authorName: 'AFRINOVERA Hardware Support',
        title: {
          en: 'Practical Workstation Maintenance Checklist to Extend Laptop & Desktop Lifespan',
          om: 'Kunuunsa Kompiitaraa Yeroo Tajaajilaa Dheeressu',
          am: 'የኮምፒውተሮችን የአገልግሎት እድሜ ለማራዘም የሚረዱ ተግባራዊ የጥገና እርምጃዎች',
          ar: 'قائمة صيانة عملية لإطالة عمر الحواسيب المحمولة والمكتبية',
        },
        excerpt: {
          en: 'Thermal cleaning, storage health checks, driver stability, and pre-upgrade backup habits for busy teams.',
          om: 'Qulqullina ho’aa, sakatta’iinsa fayyaa kuusaa, tasgabbii draayivaraa fi amala kuusaa gareewwaniif.',
          am: 'የሙቀት ማጽዳት፣ የድራይቭ ጤና ፍተሻ፣ የድራይቨር መረጋጋት እና ከማሻሻያ በፊት ባክአፕ የመውሰድ ልምዶች።',
          ar: 'تنظيف التبريد، وفحص صحة التخزين، واستقرار التعريفات، وعادات النسخ الاحتياطي قبل التحديثات لفرق العمل.',
        },
        content: {
          en: 'Most sudden workstation failures begin with quiet warning signs: thermal throttling from dust buildup, nearly full SSDs, or outdated system drivers.\n\n## Quarterly Care Routine\n- Inspect cooling vents and fan airflow to prevent thermal throttling.\n- Keep at least 20% free SSD space to maintain write speed and longevity.\n- Verify an independent backup of critical folders before installing major operating system updates.\n\nConsistent preventive maintenance extends hardware life and keeps daily operations predictable.',
          om: 'Badiin kompiitaraa hedduun mallattoo cal’isaan jalqaba: awwaara ho’a dabalu, SSD guutuu fi draayivara moofaa.\n\n## Kunuunsa Kurmaanaa\n- Qaawwa qilleensaa qulqulleessaa.\n- SSD irraa yoo xiqqaate %20 duwwaa dhiisaa.\n- Haaromsa sirna hojii dura kuusaa mirkaneessaa.',
          am: 'አብዛኛው ድንገተኛ የኮምፒውተር ብልሽት በአቧራ መከማቸት፣ በሞላ SSD ወይም በያረጁ ድራይቨሮች ይጀምራል።\n\n## የሩብ ዓመት እንክብካቤ\n- የማቀዝቀዣ ክፍተቶችን ያጽዱ።\n- ቢያንስ 20% ነጻ የSSD ቦታ ይተዉ።\n- ትልቅ ማሻሻያ ከመጫንዎ በፊት ባክአፕ ያረጋግጡ።',
          ar: 'تبدأ معظم الأعطال المفاجئة بمؤشرات هادئة مثل تراكم الغبار وامتلاء أقراص SSD أو قدم التعريفات.\n\n## روتين العناية الفصلي\n- فحص منافذ التبريد وتدفق الهواء.\n- إبقاء 20% على الأقل مساحة فارغة على SSD.\n- التحقق من نسخة احتياطية مستقلة قبل التحديثات الكبرى للنظام.',
        },
        tags: ['Computer Maintenance', 'Guides & Tutorials', 'Hardware'],
        coverImageUrl: '/src/assets/images/insight_workstation_repair_1796025260556.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-10-15T09:00:00.000Z',
      },
      {
        id: 'post-5',
        slug: 'how-to-prepare-software-requirements-guide',
        categorySlug: 'guides-tutorials',
        categoryName: {
          en: 'Guides & Tutorials',
          om: 'Qajeelfamaa fi Barnoota',
          am: 'መመሪያዎች እና ትምህርቶች',
          ar: 'الأدلة والشروحات',
        },
        authorName: 'AFRINOVERA Consulting Practice',
        title: {
          en: 'Step-by-Step Guide: How to Prepare Clear Requirements Before Requesting a Quotation',
          om: 'Qajeelfama: Tilmaama Gatii Osoo Hin Gaafatin Dura Fedhii Pirojektii Qopheessuu',
          am: 'መመሪያ፡ የዋጋ ግምት ከመጠየቅዎ በፊት የፕሮጀክት መስፈርቶችን እንዴት ማዘጋጀት ይቻላል?',
          ar: 'دليل خطوة بخطوة: كيف تعدّ متطلبات واضحة قبل طلب عرض سعر',
        },
        excerpt: {
          en: 'A simple four-step tutorial for founders and managers to define goals, user roles, and timelines for faster, more accurate proposals.',
          om: 'Tarkaanfii afur salphaa hundeessitootaa fi hoggantootaaf kaayyoo, gahee fayyadamaa fi yeroo murteessuuf gargaaru.',
          am: 'መስራቾች እና ስራ አስኪያጆች ግቦችን፣ የተጠቃሚ ሚናዎችን እና የጊዜ ሰሌዳን በግልጽ ለማስቀመጥ የሚረዳ የአራት ደረጃ መመሪያ።',
          ar: 'شرح مبسط من أربع خطوات للمؤسسين والمديرين لتحديد الأهداف والأدوار والجداول الزمنية للحصول على عروض أدق وأسرع.',
        },
        content: {
          en: 'Clear requirements help engineering teams give you realistic timelines and honest pricing from the very first conversation.\n\n## Step 1: State the Core Problem\nSummarize what is slowing your team down today—for example, manual stock reconciliation or a website that does not work cleanly on mobile.\n\n## Step 2: List Every User Type\nWrite down who will use the system (customers, sales staff, managers, administrators) and what each group needs to do.\n\n## Step 3: Separate Must-Haves from Later Ideas\nFocus Phase 1 on features you need on launch day, and list secondary enhancements for Phase 2.\n\n## Step 4: Note Languages, Devices & Deadlines\nLet us know required languages, existing spreadsheets to migrate, and any target dates when submitting your Request a Quote form.',
          om: 'Fedhiin ifaan garee injinariingiif yeroo fi gatii dhugaa kennuuf gargaara.\n\n## 1. Rakkoo Ijoo Ibsaa\nWaan garee keessan harkifachiisaa jiru gabaabsaa barreessaa.\n\n## 2. Fayyadamtoota Tarreessaa\nEenyu akka sirnicha fayyadamu addaan baasaa.\n\n## 3. Waan Jalqabaa Adda Baasaa\nBoqonnaa 1ffaa fi 2ffaa addaan baasaa.\n\n## 4. Afaanotaa fi Yeroo Ibsaa\nAfaan barbaadamuu fi yeroo galma keessanii unka irratti barreessaa.',
          am: 'ግልጽ መስፈርቶች ከመጀመሪያው ውይይት ጀምሮ ትክክለኛ የጊዜ ሰሌዳ እና ዋጋ ለማግኘት ይረዳሉ።\n\n## 1. ዋናውን ችግር ይግለጹ\nቡድንዎን እያዘገየ ያለውን ጉዳይ በአጭሩ ያስቀምጡ።\n\n## 2. ተጠቃሚዎችን ይዘርዝሩ\nስርዓቱን ማን እንደሚጠቀም እና ምን ማድረግ እንዳለበት ይጻፉ።\n\n## 3. አስፈላጊ ነገሮችን ይለዩ\nለመጀመሪያ ምዕራፍ የሚያስፈልጉትን ከቀጣይ ሃሳቦች ይለዩ።\n\n## 4. ቋንቋዎችን እና ቀነ-ገደቦችን ያካትቱ\nየሚፈለጉ ቋንቋዎችን እና የዒላማ ቀናትን በዋጋ መጠየቂያ ቅጹ ላይ ይጥቀሱ።',
          ar: 'تساعد المتطلبات الواضحة الفرق الهندسية على تقديم جداول زمنية واقعية وتسعير شفاف منذ المحادثة الأولى.\n\n## 1. حدّد المشكلة الأساسية\nلخّص ما يبطئ فريقك حالياً.\n\n## 2. اذكر جميع فئات المستخدمين\nدوّن من سيستخدم النظام وما يحتاج كل دور إلى تنفيذه.\n\n## 3. افصل الأساسيات عن الإضافات اللاحقة\nركّز المرحلة الأولى على المزايا الضرورية عند الإطلاق.\n\n## 4. اذكر اللغات والأجهزة والمواعيد\nأضف اللغات المطلوبة والبيانات المراد ترحيلها عند تقديم نموذج طلب عرض السعر.',
        },
        tags: ['Guides & Tutorials', 'Project Planning', 'Quotations'],
        coverImageUrl: '/src/assets/images/insight_planning_guide_1796025260068.jpg',
        readTime: '4 min read',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-11-18T09:00:00.000Z',
      },
      {
        id: 'post-6',
        slug: 'modern-business-website-clarity-insights',
        categorySlug: 'technology-insights',
        categoryName: {
          en: 'Technology Insights',
          om: 'Hubannoo Teeknoloojii',
          am: 'የቴክኖሎጂ ግንዛቤዎች',
          ar: 'رؤى تقنية',
        },
        authorName: 'AFRINOVERA Web Practice',
        title: {
          en: 'What Makes Visitors Trust a Technology Website in the First 15 Seconds',
          om: 'Maaltu Daawwattoota Weebsaayitii Teeknoloojii Sekondii 15 Keessatti Amansiisa?',
          am: 'ጎብኚዎች በመጀመሪያዎቹ 15 ሰከንዶች ውስጥ የቴክኖሎጂ ድረ-ገጽን እንዲያምኑ የሚያደርገው ምንድን ነው?',
          ar: 'ما الذي يجعل الزوار يثقون بموقع شركة تقنية خلال أول 15 ثانية',
        },
        excerpt: {
          en: 'Why plain language, transparent showcase labels, and fast mobile navigation outperform flashy buzzwords every time.',
          om: 'Maaliif afaan ifaan, ibsi agarsiisaa dhugaa fi sochiin moobaayilaa saffisaan jechoota arbeeffamoo caalaa hojjetu.',
          am: 'ግልጽ ቋንቋ፣ እውነተኛ የማሳያ መግለጫዎች እና ፈጣን የሞባይል አሰሳ ከተጋነኑ ቃላት ለምን እንደሚበልጡ።',
          ar: 'لماذا تتفوق اللغة الواضحة والتسميات الشفافة وتصفح الجوال السريع على الشعارات الرنانة في كل مرة.',
        },
        content: {
          en: 'Busy decision-makers rarely spend five minutes decoding vague slogans. Within the first screen, visitors look for three answers:\n\n## 1. Who Do You Help and What Problem Do You Solve?\nClear, customer-focused writing builds immediate trust far better than generic buzzwords.\n\n## 2. Can They Navigate Effortlessly on Mobile?\nReadable typography, generous touch targets, and crisp navigation prevent frustration when buyers browse from a phone.\n\n## 3. Are Your Claims Honest & Verifiable?\nClearly distinguishing internal prototypes from client engagements—and making it easy to request a quote or book a consultation—gives serious organizations confidence to reach out.',
          om: 'Murteessitoonni yeroo dheeraa jecha hin ifne hiikuuf hin qaban. Fuula jalqabaa irratti deebii sadii barbaadu:\n\n## 1. Eenyu Gargaartu fi Rakkoo Maal Hiiktu?\nBarreeffamni ifaa fi maamilaaf xiyyeeffate amantaa dafee uuma.\n\n## 2. Bilbila Irratti Salphaatti Socho’uu Danda’uu?\nBarreeffamni dubbifamuu fi qabduun guddaan gammachuu kenna.\n\n## 3. Himannaan Keessan Dhugaa dhaa?\nMoodeela keessaa fi hojii maamilaa ifatti addaan baasuun amantaa jabeessa.',
          am: 'ውሳኔ ሰጪዎች ግልጽ ያልሆኑ መፈክሮችን ለመተርጎም ጊዜ የላቸውም። በመጀመሪያው ገጽ ላይ ሶስት መልሶችን ይፈልጋሉ፡\n\n## 1. ማንን ይረዳሉ እና ምን ችግር ይፈታሉ?\nግልጽ ጽሁፍ ከተጋነኑ ቃላት በላይ እምነት ይገነባል።\n\n## 2. በሞባይል ላይ በቀላሉ መጠቀም ይቻላል?\nተነባቢ ፊደል እና ፈጣን አሰሳ አስፈላጊ ናቸው።\n\n## 3. መግለጫዎችዎ እውነተኛ ናቸው?\nየውስጥ ማሳያዎችን ከደንበኛ ፕሮጀክቶች መለየት እምነትን ያጠናክራል።',
          ar: 'نادراً ما يقضي صانعو القرار وقتاً في فك رموز الشعارات الغامضة؛ ففي الشاشة الأولى يبحث الزائر عن ثلاث إجابات:\n\n## 1. من تخدمون وما المشكلة التي تحلونها؟\nالكتابة الواضحة الموجهة للعميل تبني الثقة فوراً.\n\n## 2. هل التصفح سلس على الجوال؟\nالخطوط المقروءة والأزرار المريحة تمنع الإحباط.\n\n## 3. هل الوعود صادقة وقابلة للتحقق؟\nالتمييز الواضح بين النماذج التوضيحية ومشاريع العملاء يمنح المؤسسات ثقة حقيقية للتواصل.',
        },
        tags: ['Technology Insights', 'Web Design', 'User Experience'],
        coverImageUrl: '/src/assets/images/insight_web_clarity_1796025260715.jpg',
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
    const normalizedProjects: ProjectRecord[] = rawProjects.map((p) => {
      const seedProject = seed.projects.find((sp) => sp.id === p.id);
      const shouldUpgradeCover =
        p.id === 'prj-3' &&
        p.coverImageUrl === '/src/assets/images/hero_afrinovera_studio_1795542908967.jpg' &&
        seedProject?.coverImageUrl;
      return {
        ...p,
        coverImageUrl: shouldUpgradeCover ? seedProject.coverImageUrl : p.coverImageUrl,
        projectType: p.projectType || (p.id.startsWith('prj-') && !p.clientUserId ? 'DEMONSTRATION' : 'CLIENT_PROJECT'),
        milestones: Array.isArray(p.milestones) ? p.milestones : [],
        messages: Array.isArray(p.messages) ? p.messages : [],
        files: Array.isArray(p.files) ? p.files : [],
        updates: Array.isArray(p.updates) ? p.updates : [],
      };
    });
    const rawPosts = Array.isArray(parsed.blogPosts) && parsed.blogPosts.length > 0 ? parsed.blogPosts : seed.blogPosts;
    const legacyDupCovers = new Set([
      '/src/assets/images/portfolio_software_platform_1795542909258.jpg',
      '/src/assets/images/portfolio_network_infra_1795542909186.jpg',
      '/src/assets/images/hero_afrinovera_studio_1795542908967.jpg',
    ]);
    const normalizedPosts: BlogPostRecord[] = rawPosts.map((b) => {
      const seedPost = seed.blogPosts.find((sb) => sb.id === b.id);
      const shouldUpgradePostCover =
        ['post-2', 'post-3', 'post-4', 'post-5', 'post-6'].includes(b.id) &&
        b.coverImageUrl &&
        legacyDupCovers.has(b.coverImageUrl) &&
        seedPost?.coverImageUrl;
      return {
        ...b,
        coverImageUrl: shouldUpgradePostCover ? seedPost.coverImageUrl : b.coverImageUrl,
        status: b.status || (b.isPublished ? 'PUBLISHED' : 'DRAFT'),
        isPublished: b.status ? b.status === 'PUBLISHED' : b.isPublished !== false,
      };
    });

    const rawSocial = { ...seed.settings.socialLinks, ...(parsed.settings?.socialLinks || {}) };
    if (rawSocial.linkedin === 'https://www.linkedin.com') delete rawSocial.linkedin;
    if (rawSocial.github === 'https://github.com') delete rawSocial.github;

    cachedDb = {
      adminClaim: parsed.adminClaim ?? null,
      settings: {
        ...seed.settings,
        ...(parsed.settings || {}),
        phone: parsed.settings?.phone === '+251 911 000 000' ? '' : (parsed.settings?.phone ?? seed.settings.phone),
        officeAddress:
          parsed.settings?.officeAddress === 'Addis Ababa, Ethiopia (International Digital Operations)'
            ? seed.settings.officeAddress
            : (parsed.settings?.officeAddress ?? seed.settings.officeAddress),
        businessHours: {
          ...seed.settings.businessHours,
          ...(parsed.settings?.businessHours || {}),
        },
        verifiedStats: (Array.isArray(parsed.settings?.verifiedStats) && parsed.settings.verifiedStats.length > 0
          ? parsed.settings.verifiedStats
          : seed.settings.verifiedStats
        ).map((stat, idx) => {
          const seedStat = seed.settings.verifiedStats[idx];
          return seedStat
            ? { ...stat, label: { ...seedStat.label, ...stat.label } }
            : stat;
        }),
        socialLinks: rawSocial,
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
              if (!seedMatch) return svc;
              return {
                ...seedMatch,
                ...svc,
                title: { ...seedMatch.title, ...svc.title },
                summary: { ...seedMatch.summary, ...svc.summary },
                overview: { ...seedMatch.overview, ...svc.overview },
                approach: svc.approach
                  ? {
                      heading: { ...seedMatch.approach?.heading, ...svc.approach.heading },
                      summary: { ...seedMatch.approach?.summary, ...svc.approach.summary },
                      standards: { ...seedMatch.approach?.standards, ...svc.approach.standards },
                      deliverableFocus: { ...seedMatch.approach?.deliverableFocus, ...svc.approach.deliverableFocus },
                    }
                  : seedMatch.approach,
                problemsAddressed: { ...seedMatch.problemsAddressed, ...svc.problemsAddressed },
                solutionsOffered: { ...seedMatch.solutionsOffered, ...svc.solutionsOffered },
                typicalUseCases: seedMatch.typicalUseCases
                  ? { ...seedMatch.typicalUseCases, ...(svc.typicalUseCases || {}) }
                  : svc.typicalUseCases,
                benefits: { ...seedMatch.benefits, ...svc.benefits },
                relatedSlugs: svc.relatedSlugs || seedMatch.relatedSlugs,
                faqs: (svc.faqs || seedMatch.faqs).map((faq) => {
                  const seedFaq = seedMatch.faqs.find((sf) => sf.id === faq.id);
                  return seedFaq
                    ? {
                        ...faq,
                        question: { ...seedFaq.question, ...faq.question },
                        answer: { ...seedFaq.answer, ...faq.answer },
                      }
                    : faq;
                }),
              };
            })
          : seed.services,
      industries: Array.isArray(parsed.industries) && parsed.industries.length > 0 ? parsed.industries : seed.industries,
      projects: normalizedProjects.map((p) => {
        const seedProj = seed.projects.find((sp) => sp.id === p.id);
        return seedProj
          ? {
              ...p,
              title: { ...seedProj.title, ...p.title },
              summary: { ...seedProj.summary, ...p.summary },
              objectives: seedProj.objectives ? { ...seedProj.objectives, ...(p.objectives || {}) } : p.objectives,
              results: seedProj.results ? { ...seedProj.results, ...(p.results || {}) } : p.results,
            }
          : p;
      }),
      serviceRequests: Array.isArray(parsed.serviceRequests) ? parsed.serviceRequests : [],
      quotations: Array.isArray(parsed.quotations) ? parsed.quotations : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      consultations: Array.isArray(parsed.consultations) ? parsed.consultations : [],
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      blogPosts: normalizedPosts.map((b) => {
        const seedPost = seed.blogPosts.find((sb) => sb.id === b.id);
        return seedPost
          ? {
              ...b,
              categoryName: { ...seedPost.categoryName, ...b.categoryName },
              title: { ...seedPost.title, ...b.title },
              excerpt: { ...seedPost.excerpt, ...b.excerpt },
              content: { ...seedPost.content, ...b.content },
            }
          : b;
      }),
      faqs:
        Array.isArray(parsed.faqs) && parsed.faqs.length > 0
          ? parsed.faqs.map((faq) => {
              const seedFaq = seed.faqs.find((sf) => sf.id === faq.id);
              return seedFaq
                ? {
                    ...faq,
                    question: { ...seedFaq.question, ...faq.question },
                    answer: { ...seedFaq.answer, ...faq.answer },
                  }
                : faq;
            })
          : seed.faqs,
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
