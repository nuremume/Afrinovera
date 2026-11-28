import type {
  ActivityLogItem,
  ConsultationItem,
  NotificationItem,
  ProjectItem,
  QuotationItem,
  ServiceRequestItem,
  SupportTicketItem,
} from '../types';

export const PROJECT_STAGES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'QUOTATION_SENT',
  'AWAITING_APPROVAL',
  'APPROVED',
  'PLANNING',
  'IN_PROGRESS',
  'TESTING',
  'COMPLETED',
] as const;

export type ClientPortalTab =
  | 'overview'
  | 'requests'
  | 'quotations'
  | 'projects'
  | 'documents'
  | 'support'
  | 'notifications'
  | 'profile';

export interface ClientDocumentItem {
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

export interface ClientDashboardData {
  emailVerified: boolean;
  mfaEnabled: boolean;
  requests: ServiceRequestItem[];
  quotations: QuotationItem[];
  projects: ProjectItem[];
  tickets: SupportTicketItem[];
  consultations: ConsultationItem[];
  documents: ClientDocumentItem[];
  notifications: NotificationItem[];
  recentActivity: ActivityLogItem[];
}
