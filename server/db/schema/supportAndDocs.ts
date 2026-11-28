import { boolean, index, integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { users } from './auth.ts';
import { jobApplications } from './cmsAndOps.ts';
import { serviceRequests } from './crm.ts';
import {
  documentCategoryEnum,
  ticketCategoryEnum,
  ticketPriorityEnum,
  ticketStatusEnum,
} from './enums.ts';
import { projects } from './projects.ts';

export const supportTickets = pgTable(
  'support_tickets',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    clientUserId: text('client_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    clientName: text('client_name').notNull(),
    category: ticketCategoryEnum('category').notNull().default('TECHNICAL_ISSUE'),
    priority: ticketPriorityEnum('priority').notNull().default('MEDIUM'),
    subject: text('subject').notNull(),
    status: ticketStatusEnum('status').notNull().default('OPEN'),
    assignedStaffName: text('assigned_staff_name'),
    attachmentNames: jsonb('attachment_names').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('support_tickets_client_user_idx').on(table.clientUserId),
    index('support_tickets_status_created_idx').on(table.status, table.createdAt),
  ]
);

export const supportTicketMessages = pgTable(
  'support_ticket_messages',
  {
    id: text('id').primaryKey(),
    ticketId: text('ticket_id')
      .notNull()
      .references(() => supportTickets.id, { onDelete: 'cascade' }),
    senderUserId: text('sender_user_id').references(() => users.id, { onDelete: 'set null' }),
    senderName: text('sender_name').notNull(),
    senderRole: text('sender_role').notNull(),
    body: text('body').notNull(),
    isInternalNote: boolean('is_internal_note').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('support_ticket_msgs_ticket_idx').on(table.ticketId, table.createdAt)]
);

export const documents = pgTable(
  'documents',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').references(() => projects.id, { onDelete: 'cascade' }),
    serviceRequestId: text('service_request_id').references(() => serviceRequests.id, {
      onDelete: 'set null',
    }),
    supportTicketId: text('support_ticket_id').references(() => supportTickets.id, {
      onDelete: 'set null',
    }),
    jobApplicationId: text('job_application_id').references(() => jobApplications.id, {
      onDelete: 'set null',
    }),
    uploadedByUserId: text('uploaded_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    uploadedByName: text('uploaded_by_name').notNull(),
    name: text('name').notNull(),
    category: documentCategoryEnum('category').notNull().default('TECHNICAL_DOC'),
    mimeType: text('mime_type'),
    sizeBytes: integer('size_bytes'),
    sizeLabel: text('size_label').notNull(),
    storageKey: text('storage_key'),
    sha256: text('sha256'),
    summary: text('summary').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('documents_project_idx').on(table.projectId),
    index('documents_service_request_idx').on(table.serviceRequestId),
    index('documents_support_ticket_idx').on(table.supportTicketId),
    index('documents_job_application_idx').on(table.jobApplicationId),
  ]
);
