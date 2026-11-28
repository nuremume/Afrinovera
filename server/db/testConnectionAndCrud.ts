import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { closePool, getDbClient, getPool } from './index.ts';
import {
  clientProfiles,
  inquiries,
  projectMilestones,
  projects,
  roles,
  supportTicketMessages,
  supportTickets,
  userRoles,
  users,
} from './schema/index.ts';

async function runDatabaseCrudSmokeTest(): Promise<void> {
  const pool = getPool();
  const db = getDbClient();

  const suffix = crypto.randomBytes(4).toString('hex');
  const testUserId = `test-usr-${suffix}`;
  const testEmail = `crud-test-${suffix}@afrinovera.local`;
  const testProjectId = `test-prj-${suffix}`;
  const testMilestoneId = `test-ms-${suffix}`;
  const testInquiryId = `test-inq-${suffix}`;
  const testTicketId = `test-tkt-${suffix}`;
  const testMsgId = `test-tmsg-${suffix}`;

  try {
    // 1. Connectivity & PostgreSQL version
    const ping = await pool.query<{ ok: number; pg_version: string }>(
      'SELECT 1 AS ok, version() AS pg_version'
    );
    assert.equal(ping.rows[0]?.ok, 1, 'Expected SELECT 1 to return 1');
    console.log('[1/5] Connectivity OK:', ping.rows[0]?.pg_version.split(',')[0]);

    // 2. Schema table verification
    const tablesRes = await pool.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
    );
    const tableNames = tablesRes.rows.map((r) => r.table_name);
    for (const required of [
      'users',
      'roles',
      'permissions',
      'role_permissions',
      'user_roles',
      'client_profiles',
      'projects',
      'project_milestones',
      'quotations',
      'quotation_items',
      'service_requests',
      'inquiries',
      'support_tickets',
      'support_ticket_messages',
      'documents',
      'notifications',
      'email_logs',
      'audit_logs',
    ]) {
      assert.ok(tableNames.includes(required), `Missing required table: ${required}`);
    }
    console.log(`[2/5] Schema check OK: ${tableNames.length} public tables present.`);

    // 3. CREATE across users, client_profiles, user_roles, projects, milestones, inquiries, tickets
    await db.insert(users).values({
      id: testUserId,
      email: testEmail,
      fullName: 'CRUD Verification Client',
      status: 'ACTIVE',
      emailVerified: true,
    });

    await db.insert(clientProfiles).values({
      userId: testUserId,
      phone: '+251900000000',
      country: 'Ethiopia',
      organizationName: 'AFRINOVERA Test Org',
    });

    const clientRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'CLIENT'))
      .limit(1);
    if (clientRole[0]) {
      await db.insert(userRoles).values({ userId: testUserId, roleId: clientRole[0].id });
    }

    await db.insert(projects).values({
      id: testProjectId,
      referenceNumber: `AFR-TEST-${suffix}`,
      clientUserId: testUserId,
      clientName: 'CRUD Verification Client',
      slug: `crud-test-project-${suffix}`,
      title: { en: 'CRUD Verification Project' },
      summary: { en: 'Temporary integration test project' },
      category: 'software-solutions',
      projectType: 'CLIENT_PROJECT',
      status: 'PLANNING',
      progressPercent: 10,
    });

    await db.insert(projectMilestones).values({
      id: testMilestoneId,
      projectId: testProjectId,
      title: 'Database Verification Milestone',
      status: 'PENDING',
    });

    await db.insert(inquiries).values({
      id: testInquiryId,
      referenceNumber: `AFR-INQ-T-${suffix}`,
      fullName: 'CRUD Verification Client',
      email: testEmail,
      subject: 'CRUD Test Inquiry',
      message: 'Automated connectivity and CRUD test payload.',
      consentAccepted: true,
    });

    await db.insert(supportTickets).values({
      id: testTicketId,
      referenceNumber: `AFR-TKT-T-${suffix}`,
      clientUserId: testUserId,
      clientName: 'CRUD Verification Client',
      subject: 'CRUD Test Ticket',
    });

    await db.insert(supportTicketMessages).values({
      id: testMsgId,
      ticketId: testTicketId,
      senderUserId: testUserId,
      senderName: 'CRUD Verification Client',
      senderRole: 'CLIENT',
      body: 'Initial test ticket message.',
      isInternalNote: false,
    });
    console.log('[3/5] CREATE OK across relational tables.');

    // 4. READ & UPDATE with Drizzle relations
    const fetchedUser = await db.query.users.findFirst({
      where: eq(users.id, testUserId),
      with: {
        profile: true,
        projects: { with: { milestones: true } },
        supportTickets: { with: { messages: true } },
      },
    });
    assert.equal(fetchedUser?.email, testEmail);
    assert.equal(fetchedUser?.profile?.organizationName, 'AFRINOVERA Test Org');
    assert.equal(fetchedUser?.projects[0]?.milestones[0]?.title, 'Database Verification Milestone');
    assert.equal(fetchedUser?.supportTickets[0]?.messages.length, 1);

    await db
      .update(projects)
      .set({ status: 'IN_PROGRESS', progressPercent: 55 })
      .where(eq(projects.id, testProjectId));

    await db
      .update(projectMilestones)
      .set({ status: 'COMPLETED' })
      .where(eq(projectMilestones.id, testMilestoneId));

    const updatedProject = await db.query.projects.findFirst({
      where: eq(projects.id, testProjectId),
      with: { milestones: true },
    });
    assert.equal(updatedProject?.status, 'IN_PROGRESS');
    assert.equal(updatedProject?.progressPercent, 55);
    assert.equal(updatedProject?.milestones[0]?.status, 'COMPLETED');
    console.log('[4/5] READ & UPDATE OK (relational joins + updates verified).');

    // 5. DELETE & cascade verification
    await db.delete(inquiries).where(eq(inquiries.id, testInquiryId));
    await db.delete(projects).where(eq(projects.id, testProjectId));
    await db.delete(users).where(eq(users.id, testUserId));

    const remainingUser = await db
      .select()
      .from(users)
      .where(eq(users.id, testUserId));
    const remainingMilestones = await db
      .select()
      .from(projectMilestones)
      .where(eq(projectMilestones.projectId, testProjectId));
    const remainingTickets = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.id, testTicketId));

    assert.equal(remainingUser.length, 0);
    assert.equal(remainingMilestones.length, 0, 'Expected ON DELETE CASCADE on project_milestones');
    assert.equal(remainingTickets.length, 0, 'Expected ON DELETE CASCADE on support_tickets');
    console.log('[5/5] DELETE & ON DELETE CASCADE cleanup OK.');
  } finally {
    // Defensive cleanup in case of an assertion failure midway
    await db.delete(inquiries).where(eq(inquiries.id, testInquiryId)).catch(() => {});
    await db.delete(projects).where(eq(projects.id, testProjectId)).catch(() => {});
    await db.delete(users).where(eq(users.id, testUserId)).catch(() => {});
    await closePool();
  }
}

runDatabaseCrudSmokeTest()
  .then(() => {
    console.log('All local PostgreSQL connectivity & CRUD tests passed.');
  })
  .catch((err) => {
    console.error('Database connectivity/CRUD test failed:', err);
    process.exit(1);
  });
