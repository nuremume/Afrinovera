import { relations } from 'drizzle-orm';

export * from './enums.ts';
export * from './auth.ts';
export * from './crm.ts';
export * from './projects.ts';
export * from './cmsAndOps.ts';
export * from './supportAndDocs.ts';

import {
  clientProfiles,
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from './auth.ts';
import { jobApplications, jobVacancies } from './cmsAndOps.ts';
import { quotationItems, quotations, serviceRequests } from './crm.ts';
import {
  projectMessages,
  projectMilestones,
  projectUpdates,
  projects,
} from './projects.ts';
import { documents, supportTicketMessages, supportTickets } from './supportAndDocs.ts';

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(clientProfiles, {
    fields: [users.id],
    references: [clientProfiles.userId],
  }),
  userRoles: many(userRoles),
  serviceRequests: many(serviceRequests),
  quotations: many(quotations),
  projects: many(projects),
  supportTickets: many(supportTickets),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  rolePermissions: many(rolePermissions),
  userRoles: many(userRoles),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  rolePermissions: many(rolePermissions),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, { fields: [rolePermissions.roleId], references: [roles.id] }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
  }),
}));

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, { fields: [userRoles.userId], references: [users.id] }),
  role: one(roles, { fields: [userRoles.roleId], references: [roles.id] }),
}));

export const clientProfilesRelations = relations(clientProfiles, ({ one }) => ({
  user: one(users, { fields: [clientProfiles.userId], references: [users.id] }),
}));

export const serviceRequestsRelations = relations(serviceRequests, ({ one, many }) => ({
  client: one(users, { fields: [serviceRequests.clientUserId], references: [users.id] }),
  quotations: many(quotations),
  documents: many(documents),
}));

export const quotationsRelations = relations(quotations, ({ one, many }) => ({
  client: one(users, { fields: [quotations.clientUserId], references: [users.id] }),
  serviceRequest: one(serviceRequests, {
    fields: [quotations.serviceRequestId],
    references: [serviceRequests.id],
  }),
  items: many(quotationItems),
}));

export const quotationItemsRelations = relations(quotationItems, ({ one }) => ({
  quotation: one(quotations, {
    fields: [quotationItems.quotationId],
    references: [quotations.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  client: one(users, { fields: [projects.clientUserId], references: [users.id] }),
  milestones: many(projectMilestones),
  messages: many(projectMessages),
  updates: many(projectUpdates),
  documents: many(documents),
}));

export const projectMilestonesRelations = relations(projectMilestones, ({ one }) => ({
  project: one(projects, {
    fields: [projectMilestones.projectId],
    references: [projects.id],
  }),
}));

export const projectMessagesRelations = relations(projectMessages, ({ one }) => ({
  project: one(projects, {
    fields: [projectMessages.projectId],
    references: [projects.id],
  }),
}));

export const projectUpdatesRelations = relations(projectUpdates, ({ one }) => ({
  project: one(projects, {
    fields: [projectUpdates.projectId],
    references: [projects.id],
  }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one, many }) => ({
  client: one(users, { fields: [supportTickets.clientUserId], references: [users.id] }),
  messages: many(supportTicketMessages),
  documents: many(documents),
}));

export const supportTicketMessagesRelations = relations(supportTicketMessages, ({ one }) => ({
  ticket: one(supportTickets, {
    fields: [supportTicketMessages.ticketId],
    references: [supportTickets.id],
  }),
}));

export const jobVacanciesRelations = relations(jobVacancies, ({ many }) => ({
  applications: many(jobApplications),
}));

export const jobApplicationsRelations = relations(jobApplications, ({ one, many }) => ({
  vacancy: one(jobVacancies, {
    fields: [jobApplications.vacancyId],
    references: [jobVacancies.id],
  }),
  documents: many(documents),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  project: one(projects, { fields: [documents.projectId], references: [projects.id] }),
  serviceRequest: one(serviceRequests, {
    fields: [documents.serviceRequestId],
    references: [serviceRequests.id],
  }),
  supportTicket: one(supportTickets, {
    fields: [documents.supportTicketId],
    references: [supportTickets.id],
  }),
  jobApplication: one(jobApplications, {
    fields: [documents.jobApplicationId],
    references: [jobApplications.id],
  }),
}));
