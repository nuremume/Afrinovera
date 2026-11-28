import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { users } from './auth.ts';
import {
  consultationStatusEnum,
  currencyCodeEnum,
  inquiryStatusEnum,
  meetingModeEnum,
  projectStatusEnum,
  quotationStatusEnum,
} from './enums.ts';

export const serviceRequests = pgTable(
  'service_requests',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    clientUserId: text('client_user_id').references(() => users.id, { onDelete: 'set null' }),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    country: text('country').notNull().default('Ethiopia'),
    organizationName: text('organization_name'),
    serviceSlug: text('service_slug').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    additionalRequirements: text('additional_requirements'),
    estimatedBudget: text('estimated_budget'),
    desiredCompletionDate: text('desired_completion_date'),
    securityAuthorizationConfirmed: boolean('security_authorization_confirmed')
      .notNull()
      .default(false),
    consentAccepted: boolean('consent_accepted').notNull().default(false),
    attachmentNames: jsonb('attachment_names').$type<string[]>().notNull().default([]),
    status: projectStatusEnum('status').notNull().default('SUBMITTED'),
    assignedStaffName: text('assigned_staff_name'),
    internalNotes: text('internal_notes'),
    followUpDate: text('follow_up_date'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('service_requests_client_user_idx').on(table.clientUserId),
    index('service_requests_email_idx').on(table.email),
    index('service_requests_status_created_idx').on(table.status, table.createdAt),
  ]
);

export const quotations = pgTable(
  'quotations',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    clientUserId: text('client_user_id').references(() => users.id, { onDelete: 'set null' }),
    clientEmail: text('client_email'),
    serviceRequestId: text('service_request_id').references(() => serviceRequests.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    currency: currencyCodeEnum('currency').notNull().default('USD'),
    subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0.00'),
    taxAmount: numeric('tax_amount', { precision: 12, scale: 2 }).notNull().default('0.00'),
    discountAmount: numeric('discount_amount', { precision: 12, scale: 2 })
      .notNull()
      .default('0.00'),
    totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull().default('0.00'),
    validUntil: text('valid_until'),
    notes: text('notes'),
    internalNotes: text('internal_notes'),
    clarificationNote: text('clarification_note'),
    revisionCount: integer('revision_count').notNull().default(1),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    acceptedByEmail: text('accepted_by_email'),
    status: quotationStatusEnum('status').notNull().default('QUOTATION_PREPARED'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('quotations_total_non_negative', sql`${table.totalAmount} >= 0`),
    index('quotations_client_user_idx').on(table.clientUserId),
    index('quotations_client_email_idx').on(table.clientEmail),
    index('quotations_service_request_idx').on(table.serviceRequestId),
    index('quotations_status_created_idx').on(table.status, table.createdAt),
  ]
);

export const quotationItems = pgTable(
  'quotation_items',
  {
    id: serial('id').primaryKey(),
    quotationId: text('quotation_id')
      .notNull()
      .references(() => quotations.id, { onDelete: 'cascade' }),
    description: text('description').notNull(),
    quantity: integer('quantity').notNull(),
    unitPrice: numeric('unit_price', { precision: 12, scale: 2 }).notNull(),
    lineTotal: numeric('line_total', { precision: 12, scale: 2 }).notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [
    check('quotation_items_qty_positive', sql`${table.quantity} > 0`),
    index('quotation_items_quotation_idx').on(table.quotationId),
  ]
);

export const inquiries = pgTable(
  'inquiries',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    country: text('country').notNull().default('Ethiopia'),
    organizationName: text('organization_name'),
    inquiryCategory: text('inquiry_category').notNull().default('General Inquiry'),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    consentAccepted: boolean('consent_accepted').notNull().default(false),
    status: inquiryStatusEnum('status').notNull().default('NEW'),
    assignedStaffName: text('assigned_staff_name'),
    internalNotes: text('internal_notes'),
    followUpDate: text('follow_up_date'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('inquiries_email_idx').on(table.email),
    index('inquiries_status_created_idx').on(table.status, table.createdAt),
  ]
);

export const consultations = pgTable(
  'consultations',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    country: text('country').notNull().default('Ethiopia'),
    organizationName: text('organization_name'),
    preferredDate: text('preferred_date').notNull(),
    timezone: text('timezone').notNull().default('Africa/Addis_Ababa'),
    meetingMode: meetingModeEnum('meeting_mode').notNull().default('ONLINE'),
    topic: text('topic').notNull(),
    notes: text('notes'),
    assignedStaffName: text('assigned_staff_name'),
    status: consultationStatusEnum('status').notNull().default('REQUESTED'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('consultations_email_idx').on(table.email),
    index('consultations_status_created_idx').on(table.status, table.createdAt),
  ]
);
