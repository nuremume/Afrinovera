import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { LocalizedText } from '../../store.ts';
import { users } from './auth.ts';
import { milestoneStatusEnum, projectStatusEnum, projectTypeEnum } from './enums.ts';

export const projects = pgTable(
  'projects',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    clientUserId: text('client_user_id').references(() => users.id, { onDelete: 'set null' }),
    clientName: text('client_name'),
    slug: text('slug').notNull().unique(),
    title: jsonb('title').$type<LocalizedText>().notNull(),
    summary: jsonb('summary').$type<LocalizedText>().notNull(),
    objectives: jsonb('objectives').$type<LocalizedText>(),
    results: jsonb('results').$type<LocalizedText>(),
    category: text('category').notNull(),
    projectType: projectTypeEnum('project_type').notNull().default('CLIENT_PROJECT'),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    liveUrl: text('live_url'),
    coverImageUrl: text('cover_image_url'),
    status: projectStatusEnum('status').notNull().default('PLANNING'),
    progressPercent: integer('progress_percent').notNull().default(0),
    deadline: text('deadline'),
    assignedTeam: jsonb('assigned_team').$type<string[]>().notNull().default([]),
    isPublicPortfolio: boolean('is_public_portfolio').notNull().default(false),
    clientDisplayConsent: boolean('client_display_consent').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'projects_progress_range',
      sql`${table.progressPercent} >= 0 AND ${table.progressPercent} <= 100`
    ),
    index('projects_client_user_idx').on(table.clientUserId),
    index('projects_status_created_idx').on(table.status, table.createdAt),
    index('projects_public_portfolio_idx').on(table.isPublicPortfolio, table.isFeatured),
  ]
);

export const projectMilestones = pgTable(
  'project_milestones',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    dueDate: text('due_date'),
    status: milestoneStatusEnum('status').notNull().default('PENDING'),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [index('project_milestones_project_idx').on(table.projectId)]
);

export const projectMessages = pgTable(
  'project_messages',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    senderUserId: text('sender_user_id').references(() => users.id, { onDelete: 'set null' }),
    senderName: text('sender_name').notNull(),
    senderRole: text('sender_role').notNull(),
    body: text('body').notNull(),
    isInternalNote: boolean('is_internal_note').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('project_messages_project_created_idx').on(table.projectId, table.createdAt)]
);

export const projectUpdates = pgTable(
  'project_updates',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    authorName: text('author_name').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('project_updates_project_created_idx').on(table.projectId, table.createdAt)]
);
