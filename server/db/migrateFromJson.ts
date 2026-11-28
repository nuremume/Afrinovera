import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { eq } from 'drizzle-orm';
import type { AppDatabase } from '../store.ts';
import { closePool, getDbClient } from './index.ts';
import { seedDatabase } from './seed.ts';
import {
  auditLogs,
  clientProfiles,
  consentRecords,
  consultations,
  dataSubjectRequests,
  documents,
  emailLogs,
  inquiries,
  jobApplications,
  notifications,
  partnershipApplications,
  passwordResetTokens,
  projectMessages,
  projectMilestones,
  projectUpdates,
  projects,
  quotationItems,
  quotations,
  roles,
  serviceRequests,
  supportTicketMessages,
  supportTickets,
  userRoles,
  users,
  verificationTokens,
} from './schema/index.ts';

function digestToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export interface JsonMigrationSummary {
  usersMigrated: number;
  serviceRequestsMigrated: number;
  quotationsMigrated: number;
  projectsMigrated: number;
  inquiriesMigrated: number;
  consultationsMigrated: number;
  supportTicketsMigrated: number;
  auditLogsMigrated: number;
}

export async function migrateJsonStoreToPostgres(
  jsonPath = path.resolve(process.cwd(), 'data', 'afrinovera-store.json')
): Promise<JsonMigrationSummary> {
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`JSON store not found at ${jsonPath}`);
  }

  const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as AppDatabase;
  await seedDatabase();
  const db = getDbClient();

  const summary: JsonMigrationSummary = {
    usersMigrated: 0,
    serviceRequestsMigrated: 0,
    quotationsMigrated: 0,
    projectsMigrated: 0,
    inquiriesMigrated: 0,
    consultationsMigrated: 0,
    supportTicketsMigrated: 0,
    auditLogsMigrated: 0,
  };

  await db.transaction(async (tx) => {
    const roleRows = await tx.select().from(roles);
    const roleIdByName = new Map(roleRows.map((r) => [r.name, r.id]));

    if (parsed.adminClaim) {
      const claimEmail = parsed.adminClaim.email.toLowerCase();
      await tx
        .insert(users)
        .values({
          id: 'super-admin',
          email: claimEmail,
          fullName: parsed.adminClaim.fullName,
          passwordHash: parsed.adminClaim.passwordHash,
          status: 'ACTIVE',
          emailVerified: true,
          mfaEnabled: false,
          createdAt: new Date(parsed.adminClaim.claimedAt),
          updatedAt: new Date(parsed.adminClaim.claimedAt),
        })
        .onConflictDoNothing();

      const superAdminRoleId = roleIdByName.get('SUPER_ADMIN');
      if (superAdminRoleId) {
        await tx
          .insert(userRoles)
          .values({ userId: 'super-admin', roleId: superAdminRoleId })
          .onConflictDoNothing();
      }
      summary.usersMigrated += 1;
    }

    for (const user of parsed.users || []) {
      await tx
        .insert(users)
        .values({
          id: user.id,
          email: user.email.toLowerCase(),
          fullName: user.fullName,
          passwordHash: user.passwordHash,
          department: user.department,
          status: user.status,
          emailVerified: Boolean(user.emailVerified),
          mfaEnabled: Boolean(user.mfaEnabled),
          createdAt: new Date(user.createdAt),
          updatedAt: new Date(user.createdAt),
        })
        .onConflictDoNothing();

      await tx
        .insert(clientProfiles)
        .values({
          userId: user.id,
          phone: user.phone,
          country: user.country || 'Ethiopia',
          organizationName: user.organizationName,
          preferredLocale: 'en',
        })
        .onConflictDoNothing();

      for (const roleName of user.roles || ['CLIENT']) {
        const roleId = roleIdByName.get(roleName);
        if (roleId) {
          await tx.insert(userRoles).values({ userId: user.id, roleId }).onConflictDoNothing();
        }
      }
      summary.usersMigrated += 1;
    }

    for (const sr of parsed.serviceRequests || []) {
      await tx
        .insert(serviceRequests)
        .values({
          id: sr.id,
          referenceNumber: sr.referenceNumber,
          clientUserId: sr.clientUserId || null,
          fullName: sr.fullName,
          email: sr.email.toLowerCase(),
          phone: sr.phone,
          country: sr.country || 'Ethiopia',
          organizationName: sr.organizationName,
          serviceSlug: sr.serviceSlug,
          title: sr.title,
          description: sr.description,
          additionalRequirements: sr.additionalRequirements,
          estimatedBudget: sr.estimatedBudget,
          desiredCompletionDate: sr.desiredCompletionDate,
          securityAuthorizationConfirmed: Boolean(sr.securityAuthorizationConfirmed),
          consentAccepted: Boolean(sr.consentAccepted),
          attachmentNames: sr.attachmentNames || [],
          status: sr.status,
          assignedStaffName: sr.assignedStaffName,
          internalNotes: sr.internalNotes,
          followUpDate: sr.followUpDate,
          createdAt: new Date(sr.createdAt),
        })
        .onConflictDoNothing();
      summary.serviceRequestsMigrated += 1;
    }

    for (const q of parsed.quotations || []) {
      await tx
        .insert(quotations)
        .values({
          id: q.id,
          referenceNumber: q.referenceNumber,
          clientUserId: q.clientUserId || null,
          clientEmail: q.clientEmail?.toLowerCase(),
          serviceRequestId: q.serviceRequestId || null,
          title: q.title,
          currency: q.currency,
          subtotal: q.subtotal.toFixed(2),
          taxAmount: q.taxAmount.toFixed(2),
          discountAmount: q.discountAmount.toFixed(2),
          totalAmount: q.totalAmount.toFixed(2),
          validUntil: q.validUntil,
          notes: q.notes,
          internalNotes: q.internalNotes,
          clarificationNote: q.clarificationNote,
          revisionCount: q.revisionCount ?? 1,
          acceptedAt: q.acceptedAt ? new Date(q.acceptedAt) : null,
          acceptedByEmail: q.acceptedByEmail,
          status: q.status,
          createdAt: new Date(q.createdAt),
        })
        .onConflictDoNothing();

      const existingItems = await tx
        .select({ id: quotationItems.id })
        .from(quotationItems)
        .where(eq(quotationItems.quotationId, q.id));

      if (existingItems.length === 0) {
        for (const [idx, item] of (q.items || []).entries()) {
          await tx.insert(quotationItems).values({
            quotationId: q.id,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice.toFixed(2),
            lineTotal: item.lineTotal.toFixed(2),
            sortOrder: idx,
          });
        }
      }
      summary.quotationsMigrated += 1;
    }

    for (const prj of parsed.projects || []) {
      await tx
        .insert(projects)
        .values({
          id: prj.id,
          referenceNumber: prj.referenceNumber,
          clientUserId: prj.clientUserId || null,
          clientName: prj.clientName,
          slug: prj.slug,
          title: prj.title,
          summary: prj.summary,
          objectives: prj.objectives,
          results: prj.results,
          category: prj.category,
          projectType: prj.projectType,
          technologies: prj.technologies || [],
          liveUrl: prj.liveUrl,
          coverImageUrl: prj.coverImageUrl,
          status: prj.status,
          progressPercent: prj.progressPercent,
          deadline: prj.deadline,
          assignedTeam: prj.assignedTeam || [],
          isPublicPortfolio: prj.isPublicPortfolio,
          clientDisplayConsent: prj.clientDisplayConsent,
          isFeatured: prj.isFeatured,
          createdAt: new Date(prj.createdAt),
          updatedAt: new Date(prj.updatedAt),
        })
        .onConflictDoNothing();

      for (const [idx, ms] of (prj.milestones || []).entries()) {
        await tx
          .insert(projectMilestones)
          .values({
            id: ms.id,
            projectId: prj.id,
            title: ms.title,
            dueDate: ms.dueDate,
            status: ms.status,
            sortOrder: idx,
          })
          .onConflictDoNothing();
      }

      for (const msg of prj.messages || []) {
        await tx
          .insert(projectMessages)
          .values({
            id: msg.id,
            projectId: prj.id,
            senderName: msg.senderName,
            senderRole: msg.senderRole,
            body: msg.body,
            isInternalNote: msg.isInternalNote,
            createdAt: new Date(msg.createdAt),
          })
          .onConflictDoNothing();
      }

      for (const upd of prj.updates || []) {
        await tx
          .insert(projectUpdates)
          .values({
            id: upd.id,
            projectId: prj.id,
            authorName: upd.authorName,
            title: upd.title,
            message: upd.message,
            createdAt: new Date(upd.createdAt),
          })
          .onConflictDoNothing();
      }

      for (const file of prj.files || []) {
        await tx
          .insert(documents)
          .values({
            id: file.id,
            projectId: prj.id,
            uploadedByName: file.uploadedBy,
            name: file.name,
            category: file.category,
            sizeLabel: file.sizeLabel,
            summary: file.summary,
            createdAt: new Date(file.createdAt),
          })
          .onConflictDoNothing();
      }
      summary.projectsMigrated += 1;
    }

    for (const inq of parsed.inquiries || []) {
      await tx
        .insert(inquiries)
        .values({
          id: inq.id,
          referenceNumber: inq.referenceNumber,
          fullName: inq.fullName,
          email: inq.email.toLowerCase(),
          phone: inq.phone,
          country: inq.country || 'Ethiopia',
          organizationName: inq.organizationName,
          inquiryCategory: inq.inquiryCategory || 'General Inquiry',
          subject: inq.subject,
          message: inq.message,
          consentAccepted: Boolean(inq.consentAccepted),
          status: inq.status,
          assignedStaffName: inq.assignedStaffName,
          internalNotes: inq.internalNotes,
          followUpDate: inq.followUpDate,
          createdAt: new Date(inq.createdAt),
        })
        .onConflictDoNothing();
      summary.inquiriesMigrated += 1;
    }

    for (const c of parsed.consultations || []) {
      await tx
        .insert(consultations)
        .values({
          id: c.id,
          referenceNumber: c.referenceNumber,
          fullName: c.fullName,
          email: c.email.toLowerCase(),
          phone: c.phone,
          country: c.country || 'Ethiopia',
          organizationName: c.organizationName,
          preferredDate: c.preferredDate,
          timezone: c.timezone,
          meetingMode: c.meetingMode,
          topic: c.topic,
          notes: c.notes,
          assignedStaffName: c.assignedStaffName,
          status: c.status,
          createdAt: new Date(c.createdAt),
        })
        .onConflictDoNothing();
      summary.consultationsMigrated += 1;
    }

    for (const tkt of parsed.supportTickets || []) {
      await tx
        .insert(supportTickets)
        .values({
          id: tkt.id,
          referenceNumber: tkt.referenceNumber,
          clientUserId: tkt.clientUserId,
          clientName: tkt.clientName,
          category: tkt.category,
          priority: tkt.priority,
          subject: tkt.subject,
          status: tkt.status,
          assignedStaffName: tkt.assignedStaffName,
          attachmentNames: tkt.attachmentNames || [],
          createdAt: new Date(tkt.createdAt),
          updatedAt: new Date(tkt.updatedAt),
        })
        .onConflictDoNothing();

      for (const msg of tkt.messages || []) {
        await tx
          .insert(supportTicketMessages)
          .values({
            id: msg.id,
            ticketId: tkt.id,
            senderName: msg.senderName,
            senderRole: msg.senderRole,
            body: msg.body,
            isInternalNote: msg.isInternalNote,
            createdAt: new Date(msg.createdAt),
          })
          .onConflictDoNothing();
      }
      summary.supportTicketsMigrated += 1;
    }

    for (const app of parsed.jobApplications || []) {
      await tx
        .insert(jobApplications)
        .values({
          id: app.id,
          referenceNumber: app.referenceNumber,
          vacancyId: app.vacancyId || null,
          vacancyTitle: app.vacancyTitle,
          fullName: app.fullName,
          email: app.email.toLowerCase(),
          phone: app.phone,
          country: app.country,
          portfolioUrl: app.portfolioUrl,
          coverNote: app.coverNote,
          attachmentName: app.attachmentName,
          status: app.status,
          internalNotes: app.internalNotes,
          createdAt: new Date(app.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const ptr of parsed.partnershipApplications || []) {
      await tx
        .insert(partnershipApplications)
        .values({
          id: ptr.id,
          referenceNumber: ptr.referenceNumber,
          organizationName: ptr.organizationName,
          contactName: ptr.contactName,
          email: ptr.email.toLowerCase(),
          phone: ptr.phone,
          country: ptr.country,
          partnershipType: ptr.partnershipType,
          proposalSummary: ptr.proposalSummary,
          assignedStaffName: ptr.assignedStaffName,
          status: ptr.status,
          internalNotes: ptr.internalNotes,
          createdAt: new Date(ptr.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const cns of parsed.consentRecords || []) {
      await tx
        .insert(consentRecords)
        .values({
          id: cns.id,
          email: cns.email.toLowerCase(),
          purpose: cns.purpose,
          accepted: cns.accepted,
          policyVersion: cns.policyVersion,
          recordedAt: new Date(cns.recordedAt),
        })
        .onConflictDoNothing();
    }

    for (const dsr of parsed.dataSubjectRequests || []) {
      await tx
        .insert(dataSubjectRequests)
        .values({
          id: dsr.id,
          referenceNumber: dsr.referenceNumber,
          fullName: dsr.fullName,
          email: dsr.email.toLowerCase(),
          country: dsr.country,
          requestType: dsr.requestType,
          details: dsr.details,
          status: dsr.status,
          createdAt: new Date(dsr.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const ntf of parsed.notifications || []) {
      await tx
        .insert(notifications)
        .values({
          id: ntf.id,
          recipientUserId: ntf.recipientUserId,
          title: ntf.title,
          message: ntf.message,
          category: ntf.category,
          isRead: ntf.isRead,
          link: ntf.link,
          createdAt: new Date(ntf.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const eml of parsed.emailLogs || []) {
      await tx
        .insert(emailLogs)
        .values({
          id: eml.id,
          toEmail: eml.to.toLowerCase(),
          subject: eml.subject,
          template: eml.template,
          status: eml.status,
          createdAt: new Date(eml.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const vt of parsed.verificationTokens || []) {
      await tx
        .insert(verificationTokens)
        .values({
          id: `vt-${digestToken(vt.token).slice(0, 12)}`,
          userId: vt.userId,
          email: vt.email.toLowerCase(),
          tokenHash: digestToken(vt.token),
          expiresAt: new Date(vt.expiresAt),
        })
        .onConflictDoNothing();
    }

    for (const prt of parsed.passwordResetTokens || []) {
      await tx
        .insert(passwordResetTokens)
        .values({
          id: `prt-${digestToken(prt.token).slice(0, 12)}`,
          userId: prt.userId,
          email: prt.email.toLowerCase(),
          tokenHash: digestToken(prt.token),
          expiresAt: new Date(prt.expiresAt),
        })
        .onConflictDoNothing();
    }

    for (const log of parsed.activityLogs || []) {
      await tx
        .insert(auditLogs)
        .values({
          id: log.id,
          actorName: log.actorName,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          summary: log.summary,
          createdAt: new Date(log.createdAt),
        })
        .onConflictDoNothing();
      summary.auditLogsMigrated += 1;
    }
  });

  return summary;
}

const isDirectCli =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectCli) {
  migrateJsonStoreToPostgres()
    .then(async (summary) => {
      console.log('JSON-to-PostgreSQL migration complete:', summary);
      await closePool();
    })
    .catch(async (err) => {
      console.error('JSON-to-PostgreSQL migration failed:', err);
      await closePool();
      process.exit(1);
    });
}
