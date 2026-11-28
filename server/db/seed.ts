import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { eq } from 'drizzle-orm';
import { getDb, ROLE_PERMISSIONS } from '../store.ts';
import { closePool, getDbClient } from './index.ts';
import {
  blogPosts,
  companySettings,
  faqs,
  industries,
  jobVacancies,
  permissions,
  projects,
  projectUpdates,
  rolePermissions,
  roles,
  services,
} from './schema/index.ts';

export async function seedDatabase(): Promise<void> {
  const source = getDb();
  const db = getDbClient();

  await db.transaction(async (tx) => {
    const roleNames = Object.keys(ROLE_PERMISSIONS);
    const permissionCodes = Array.from(new Set(Object.values(ROLE_PERMISSIONS).flat()));

    for (const code of permissionCodes) {
      await tx.insert(permissions).values({ code }).onConflictDoNothing();
    }

    for (const name of roleNames) {
      await tx.insert(roles).values({ name }).onConflictDoNothing();
    }

    const allRoles = await tx.select().from(roles);
    const allPerms = await tx.select().from(permissions);
    const roleMap = new Map(allRoles.map((r) => [r.name, r.id]));
    const permMap = new Map(allPerms.map((p) => [p.code, p.id]));

    for (const [roleName, codes] of Object.entries(ROLE_PERMISSIONS)) {
      const roleId = roleMap.get(roleName);
      if (!roleId) continue;
      for (const code of codes) {
        const permissionId = permMap.get(code);
        if (!permissionId) continue;
        await tx
          .insert(rolePermissions)
          .values({ roleId, permissionId })
          .onConflictDoNothing();
      }
    }

    const existingSettings = await tx
      .select({ id: companySettings.id })
      .from(companySettings)
      .where(eq(companySettings.id, 'default'));

    if (existingSettings.length === 0) {
      await tx
        .insert(companySettings)
        .values({
          id: 'default',
          companyName: source.settings.companyName,
          tagline: source.settings.tagline,
          brandStatement: source.settings.brandStatement,
          primaryEmail: source.settings.primaryEmail,
          supportEmail: source.settings.supportEmail,
          quotesEmail: source.settings.quotesEmail,
          privacyEmail: source.settings.privacyEmail,
          phone: source.settings.phone,
          officeAddress: source.settings.officeAddress,
          businessHours: source.settings.businessHours,
          socialLinks: source.settings.socialLinks,
          footerNotice: source.settings.footerNotice,
          showStatsOnHome: source.settings.showStatsOnHome,
          verifiedStats: source.settings.verifiedStats,
          showTestimonials: source.settings.showTestimonials,
          showOfficeMap: source.settings.showOfficeMap,
        })
        .onConflictDoNothing();
    }

    for (const svc of source.services) {
      await tx
        .insert(services)
        .values({
          id: svc.id,
          slug: svc.slug,
          icon: svc.icon,
          title: svc.title,
          summary: svc.summary,
          overview: svc.overview,
          problemsAddressed: svc.problemsAddressed,
          solutionsOffered: svc.solutionsOffered,
          typicalUseCases: svc.typicalUseCases,
          benefits: svc.benefits,
          relatedSlugs: svc.relatedSlugs || [],
          deliveryProcess: svc.deliveryProcess,
          faqs: svc.faqs,
          isPublished: svc.isPublished,
        })
        .onConflictDoNothing();
    }

    for (const ind of source.industries) {
      await tx
        .insert(industries)
        .values({
          id: ind.id,
          slug: ind.slug,
          name: ind.name,
          summary: ind.summary,
          challenges: ind.challenges,
          howAfrinoveraHelps: ind.howAfrinoveraHelps,
          recommendedServiceSlugs: ind.recommendedServiceSlugs,
          isPublished: ind.isPublished,
        })
        .onConflictDoNothing();
    }

    for (const prj of source.projects.filter((p) => !p.clientUserId)) {
      await tx
        .insert(projects)
        .values({
          id: prj.id,
          referenceNumber: prj.referenceNumber,
          clientUserId: null,
          clientName: prj.clientName,
          slug: prj.slug,
          title: prj.title,
          summary: prj.summary,
          objectives: prj.objectives,
          results: prj.results,
          category: prj.category,
          projectType: prj.projectType,
          technologies: prj.technologies,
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
    }

    for (const post of source.blogPosts) {
      await tx
        .insert(blogPosts)
        .values({
          id: post.id,
          slug: post.slug,
          categorySlug: post.categorySlug,
          categoryName: post.categoryName,
          authorName: post.authorName,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          tags: post.tags,
          coverImageUrl: post.coverImageUrl,
          readTime: post.readTime,
          status: post.status,
          isPublished: post.isPublished,
          scheduledFor: post.scheduledFor ? new Date(post.scheduledFor) : null,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          publishedAt: new Date(post.publishedAt),
        })
        .onConflictDoNothing();
    }

    for (const faq of source.faqs) {
      await tx
        .insert(faqs)
        .values({
          id: faq.id,
          category: faq.category,
          question: faq.question,
          answer: faq.answer,
          isPublished: faq.isPublished,
        })
        .onConflictDoNothing();
    }

    for (const vac of source.jobVacancies) {
      await tx
        .insert(jobVacancies)
        .values({
          id: vac.id,
          slug: vac.slug,
          title: vac.title,
          department: vac.department,
          employmentType: vac.employmentType,
          location: vac.location,
          summary: vac.summary,
          responsibilities: vac.responsibilities,
          requirements: vac.requirements,
          isPublished: vac.isPublished,
          createdAt: new Date(vac.createdAt),
        })
        .onConflictDoNothing();
    }
  });
}

const isDirectCli =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectCli) {
  seedDatabase()
    .then(async () => {
      console.log('Seeded RBAC roles, permissions, and AFRINOVERA catalog successfully.');
      await closePool();
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await closePool();
      process.exit(1);
    });
}
