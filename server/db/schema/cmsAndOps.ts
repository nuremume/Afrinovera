import { boolean, index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import type { LocalizedList, LocalizedText } from '../../store.ts';
import { users } from './auth.ts';
import {
  applicationStatusEnum,
  consentPurposeEnum,
  dsrStatusEnum,
  dsrTypeEnum,
  emailStatusEnum,
  employmentTypeEnum,
  notificationCategoryEnum,
  partnershipStatusEnum,
  partnershipTypeEnum,
  postStatusEnum,
} from './enums.ts';

export const companySettings = pgTable('company_settings', {
  id: text('id').primaryKey().default('default'),
  companyName: text('company_name').notNull(),
  tagline: text('tagline').notNull(),
  brandStatement: text('brand_statement').notNull(),
  primaryEmail: text('primary_email').notNull(),
  supportEmail: text('support_email').notNull(),
  quotesEmail: text('quotes_email').notNull(),
  privacyEmail: text('privacy_email').notNull(),
  phone: text('phone').notNull(),
  officeAddress: text('office_address').notNull(),
  businessHours: jsonb('business_hours').$type<LocalizedText>().notNull(),
  socialLinks: jsonb('social_links')
    .$type<{ linkedin?: string; github?: string; x?: string }>()
    .notNull(),
  footerNotice: text('footer_notice').notNull(),
  showStatsOnHome: boolean('show_stats_on_home').notNull().default(false),
  verifiedStats: jsonb('verified_stats')
    .$type<Array<{ label: LocalizedText; value: string }>>()
    .notNull()
    .default([]),
  showTestimonials: boolean('show_testimonials').notNull().default(false),
  showOfficeMap: boolean('show_office_map').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const services = pgTable('services', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  icon: text('icon').notNull(),
  title: jsonb('title').$type<LocalizedText>().notNull(),
  summary: jsonb('summary').$type<LocalizedText>().notNull(),
  overview: jsonb('overview').$type<LocalizedText>().notNull(),
  problemsAddressed: jsonb('problems_addressed').$type<LocalizedList>().notNull(),
  solutionsOffered: jsonb('solutions_offered').$type<LocalizedList>().notNull(),
  typicalUseCases: jsonb('typical_use_cases').$type<LocalizedList>(),
  benefits: jsonb('benefits').$type<LocalizedList>().notNull(),
  relatedSlugs: jsonb('related_slugs').$type<string[]>().notNull().default([]),
  deliveryProcess: jsonb('delivery_process')
    .$type<Array<{ step: number; title: string; description: string }>>()
    .notNull()
    .default([]),
  faqs: jsonb('faqs')
    .$type<Array<{ id: string; question: LocalizedText; answer: LocalizedText }>>()
    .notNull()
    .default([]),
  isPublished: boolean('is_published').notNull().default(true),
});

export const industries = pgTable('industries', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  summary: text('summary').notNull(),
  challenges: jsonb('challenges').$type<string[]>().notNull().default([]),
  howAfrinoveraHelps: jsonb('how_afrinovera_helps').$type<string[]>().notNull().default([]),
  recommendedServiceSlugs: jsonb('recommended_service_slugs')
    .$type<string[]>()
    .notNull()
    .default([]),
  isPublished: boolean('is_published').notNull().default(true),
});

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    categorySlug: text('category_slug').notNull(),
    categoryName: jsonb('category_name').$type<LocalizedText>().notNull(),
    authorName: text('author_name').notNull(),
    title: jsonb('title').$type<LocalizedText>().notNull(),
    excerpt: jsonb('excerpt').$type<LocalizedText>().notNull(),
    content: jsonb('content').$type<LocalizedText>().notNull(),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    coverImageUrl: text('cover_image_url'),
    readTime: text('read_time').notNull(),
    status: postStatusEnum('status').notNull().default('PUBLISHED'),
    isPublished: boolean('is_published').notNull().default(true),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('blog_posts_status_pub_idx').on(table.status, table.isPublished)]
);

export const faqs = pgTable('faqs', {
  id: text('id').primaryKey(),
  category: text('category').notNull(),
  question: jsonb('question').$type<LocalizedText>().notNull(),
  answer: jsonb('answer').$type<LocalizedText>().notNull(),
  isPublished: boolean('is_published').notNull().default(true),
});

export const jobVacancies = pgTable('job_vacancies', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  department: text('department').notNull(),
  employmentType: employmentTypeEnum('employment_type').notNull().default('FULL_TIME'),
  location: text('location').notNull(),
  summary: text('summary').notNull(),
  responsibilities: jsonb('responsibilities').$type<string[]>().notNull().default([]),
  requirements: jsonb('requirements').$type<string[]>().notNull().default([]),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const jobApplications = pgTable(
  'job_applications',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    vacancyId: text('vacancy_id').references(() => jobVacancies.id, { onDelete: 'set null' }),
    vacancyTitle: text('vacancy_title').notNull(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    country: text('country').notNull(),
    portfolioUrl: text('portfolio_url'),
    coverNote: text('cover_note').notNull(),
    attachmentName: text('attachment_name'),
    status: applicationStatusEnum('status').notNull().default('SUBMITTED'),
    internalNotes: text('internal_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('job_applications_vacancy_idx').on(table.vacancyId),
    index('job_applications_status_idx').on(table.status),
  ]
);

export const partnershipApplications = pgTable(
  'partnership_applications',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    organizationName: text('organization_name').notNull(),
    contactName: text('contact_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    country: text('country').notNull(),
    partnershipType: partnershipTypeEnum('partnership_type').notNull(),
    proposalSummary: text('proposal_summary').notNull(),
    assignedStaffName: text('assigned_staff_name'),
    status: partnershipStatusEnum('status').notNull().default('SUBMITTED'),
    internalNotes: text('internal_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('partnership_apps_status_idx').on(table.status)]
);

export const consentRecords = pgTable(
  'consent_records',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    purpose: consentPurposeEnum('purpose').notNull(),
    accepted: boolean('accepted').notNull(),
    policyVersion: text('policy_version').notNull().default('v1.0'),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('consent_records_email_idx').on(table.email)]
);

export const dataSubjectRequests = pgTable(
  'data_subject_requests',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    country: text('country').notNull(),
    requestType: dsrTypeEnum('request_type').notNull(),
    details: text('details').notNull(),
    status: dsrStatusEnum('status').notNull().default('RECEIVED'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('dsr_status_idx').on(table.status)]
);

export const notifications = pgTable(
  'notifications',
  {
    id: text('id').primaryKey(),
    recipientUserId: text('recipient_user_id').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    category: notificationCategoryEnum('category').notNull(),
    isRead: boolean('is_read').notNull().default(false),
    link: text('link'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('notifications_recipient_read_created_idx').on(
      table.recipientUserId,
      table.isRead,
      table.createdAt
    ),
  ]
);

export const emailLogs = pgTable(
  'email_logs',
  {
    id: text('id').primaryKey(),
    toEmail: text('to_email').notNull(),
    subject: text('subject').notNull(),
    template: text('template').notNull(),
    status: emailStatusEnum('status').notNull().default('QUEUED'),
    providerMessageId: text('provider_message_id'),
    errorMessage: text('error_message'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('email_logs_created_at_idx').on(table.createdAt)]
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: text('id').primaryKey(),
    actorUserId: text('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    actorName: text('actor_name').notNull(),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    summary: text('summary').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('audit_logs_created_at_idx').on(table.createdAt),
    index('audit_logs_entity_idx').on(table.entityType, table.entityId),
  ]
);
