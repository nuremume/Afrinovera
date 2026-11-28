import { pgEnum } from 'drizzle-orm/pg-core';

export const userStatusEnum = pgEnum('user_status', ['ACTIVE', 'SUSPENDED']);

export const projectTypeEnum = pgEnum('project_type', [
  'DEMONSTRATION',
  'CONCEPT',
  'CLIENT_PROJECT',
]);

export const projectStatusEnum = pgEnum('project_status', [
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
]);

export const milestoneStatusEnum = pgEnum('milestone_status', [
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
]);

export const quotationStatusEnum = pgEnum('quotation_status', [
  'DRAFT',
  'INFORMATION_REQUIRED',
  'QUOTATION_PREPARED',
  'SENT',
  'APPROVED',
  'ACCEPTED',
  'REVISION_REQUESTED',
  'REJECTED',
  'EXPIRED',
  'CLOSED',
]);

export const currencyCodeEnum = pgEnum('currency_code', ['USD', 'ETB', 'EUR']);

export const inquiryStatusEnum = pgEnum('inquiry_status', [
  'NEW',
  'REVIEWED',
  'CONVERTED',
  'ARCHIVED',
]);

export const meetingModeEnum = pgEnum('meeting_mode', ['ONLINE', 'IN_PERSON', 'PHONE']);

export const consultationStatusEnum = pgEnum('consultation_status', [
  'REQUESTED',
  'CONFIRMED',
  'RESCHEDULED',
  'COMPLETED',
  'CANCELLED',
]);

export const ticketCategoryEnum = pgEnum('ticket_category', [
  'GENERAL',
  'TECHNICAL_ISSUE',
  'BILLING_QUOTATION',
  'SECURITY_INCIDENT',
  'FEATURE_REQUEST',
]);

export const ticketPriorityEnum = pgEnum('ticket_priority', [
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT',
]);

export const ticketStatusEnum = pgEnum('ticket_status', [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'WAITING_ON_CLIENT',
  'RESOLVED',
  'CLOSED',
]);

export const documentCategoryEnum = pgEnum('document_category', [
  'PROPOSAL',
  'QUOTATION',
  'TECHNICAL_DOC',
  'DELIVERABLE',
  'ATTACHMENT',
]);

export const notificationCategoryEnum = pgEnum('notification_category', [
  'INQUIRY',
  'QUOTATION',
  'PROJECT',
  'APPOINTMENT',
  'SUPPORT',
  'SECURITY',
]);

export const emailStatusEnum = pgEnum('email_status', [
  'QUEUED',
  'DISPATCHED',
  'SENT',
  'FAILED',
]);

export const postStatusEnum = pgEnum('post_status', ['DRAFT', 'PUBLISHED', 'SCHEDULED']);

export const employmentTypeEnum = pgEnum('employment_type', [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
]);

export const applicationStatusEnum = pgEnum('application_status', [
  'SUBMITTED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'ARCHIVED',
]);

export const partnershipTypeEnum = pgEnum('partnership_type', [
  'TECHNOLOGY',
  'RESELLER',
  'STRATEGIC_ALLIANCE',
  'ACADEMIC_NGO',
  'SUPPLIER',
]);

export const partnershipStatusEnum = pgEnum('partnership_status', [
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'DECLINED',
]);

export const consentPurposeEnum = pgEnum('consent_purpose', [
  'CONTACT_INQUIRY',
  'QUOTE_REQUEST',
  'ACCOUNT_REGISTRATION',
  'RECRUITMENT',
  'PARTNERSHIP',
]);

export const dsrTypeEnum = pgEnum('dsr_type', [
  'ACCESS',
  'CORRECTION',
  'DELETION',
  'EXPORT',
  'OBJECTION',
]);

export const dsrStatusEnum = pgEnum('dsr_status', ['RECEIVED', 'IN_REVIEW', 'COMPLETED']);
