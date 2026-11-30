import type {
  ActivityLogItem,
  BlogPostItem,
  CompanySettings,
  ConsultationItem,
  DataSubjectRequestItem,
  FaqItem,
  InquiryItem,
  JobApplicationItem,
  JobVacancyItem,
  NotificationItem,
  PartnershipApplicationItem,
  ProjectItem,
  ProjectStatus,
  QuotationItem,
  ServiceItem,
  ServiceRequestItem,
  SupportTicketItem,
} from '../types';

export type AdminSection =
  | 'overview'
  | 'requests'
  | 'quotations'
  | 'projects'
  | 'support'
  | 'cms'
  | 'recruitment'
  | 'settings';

export const ALL_PROJECT_STATUSES: ProjectStatus[] = [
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
];

export const STAFF_ROLES = [
  'CEO_EXECUTIVE',
  'OPERATIONS_MANAGER',
  'PROJECT_MANAGER',
  'SALES_BD',
  'TECHNICAL_STAFF',
  'SUPPORT_STAFF',
  'CONTENT_EDITOR',
  'CLIENT',
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  country?: string;
  organizationName?: string;
  department?: string;
  roles: string[];
  status: 'ACTIVE' | 'SUSPENDED';
  emailVerified: boolean;
}

export interface EmailLogItem {
  id: string;
  to: string;
  subject: string;
  template: string;
  status: string;
  createdAt: string;
}

export interface AdminOverviewResponse {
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
  requests: ServiceRequestItem[];
  inquiries: InquiryItem[];
  consultations: ConsultationItem[];
  quotations: QuotationItem[];
  projects: ProjectItem[];
  tickets: SupportTicketItem[];
  clients: AdminUserRow[];
  blogPosts: BlogPostItem[];
  faqs: FaqItem[];
  vacancies: JobVacancyItem[];
  jobApplications: JobApplicationItem[];
  partnershipApplications: PartnershipApplicationItem[];
  dataSubjectRequests: DataSubjectRequestItem[];
  notifications: NotificationItem[];
  emailLogs: EmailLogItem[];
  settings: CompanySettings;
  services: ServiceItem[];
  recentLogs: ActivityLogItem[];
}
