import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import { createJsonStoreRepositories, resetRepositoriesForTests } from '../server/repositories/index.ts';
import { createAdminRouter } from '../server/routes/adminRoutes.ts';
import { createAuthRouter } from '../server/routes/authRoutes.ts';
import { createClientRouter } from '../server/routes/clientRoutes.ts';
import { createPublicRouter } from '../server/routes/publicRoutes.ts';
import { resetStoreCacheForTests } from '../server/store.ts';

async function jsonFetch<T>(
  baseUrl: string,
  routePath: string,
  init: RequestInit & { token?: string } = {}
): Promise<{ status: number; body: T }> {
  const { token, headers, ...rest } = init;
  const reqHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> | undefined),
  };
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${baseUrl}${routePath}`, {
    ...rest,
    headers: reqHeaders,
  });
  const body = (await response.json()) as T;
  return { status: response.status, body };
}

describe('Express API route integration (isolated temp store)', () => {
  let tmpDir = '';
  let previousStorePath: string | undefined;
  let previousAdminPasscode: string | undefined;
  let server: http.Server;
  let baseUrl = '';

  before(async () => {
    previousStorePath = process.env.AFRINOVERA_STORE_PATH;
    previousAdminPasscode = process.env.ADMIN_PASSCODE;
    delete process.env.ADMIN_PASSCODE;

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'afrinovera-api-test-'));
    process.env.AFRINOVERA_STORE_PATH = path.join(tmpDir, 'store.json');
    resetStoreCacheForTests();
    resetRepositoriesForTests();

    const repos = createJsonStoreRepositories();
    const app = express();
    app.use(express.json());
    app.use('/api/v1', createPublicRouter(repos));
    app.use('/api/v1/auth', createAuthRouter(repos));
    app.use('/api/v1/client', createClientRouter(repos));
    app.use('/api/v1/admin', createAdminRouter(repos));

    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    resetStoreCacheForTests();
    resetRepositoriesForTests();
    if (previousStorePath === undefined) delete process.env.AFRINOVERA_STORE_PATH;
    else process.env.AFRINOVERA_STORE_PATH = previousStorePath;

    if (previousAdminPasscode === undefined) delete process.env.ADMIN_PASSCODE;
    else process.env.ADMIN_PASSCODE = previousAdminPasscode;

    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('serves public bootstrap catalog and enforces cybersecurity authorization confirmation', async () => {
    const boot = await jsonFetch<{ services: Array<{ slug: string }> }>(baseUrl, '/api/v1/bootstrap');
    assert.equal(boot.status, 200);
    assert.equal(boot.body.services.length, 6);

    const rejectedQuote = await jsonFetch<{ error: string }>(baseUrl, '/api/v1/quote-requests', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Security Client',
        email: 'sec@example.com',
        phone: '+251911223344',
        country: 'Ethiopia',
        serviceSlug: 'cybersecurity-solutions',
        title: 'Security Assessment',
        description: 'Requesting security testing without owner confirmation flag.',
        consentAccepted: true,
      }),
    });
    assert.equal(rejectedQuote.status, 400);
    assert.match(rejectedQuote.body.error, /owner authorization/i);

    const acceptedQuote = await jsonFetch<{ referenceNumber: string }>(baseUrl, '/api/v1/quote-requests', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Security Client',
        email: 'sec@example.com',
        phone: '+251911223344',
        country: 'Ethiopia',
        serviceSlug: 'cybersecurity-solutions',
        title: 'Authorized Security Assessment',
        description: 'Requesting authorized security testing on our staging application.',
        securityAuthorizationConfirmed: true,
        consentAccepted: true,
      }),
    });
    assert.equal(acceptedQuote.status, 201);
    assert.match(acceptedQuote.body.referenceNumber, /^AFR-REQ-/);
  });

  it('enforces auth & RBAC boundaries and completes end-to-end quotation, project, and ticket isolation', async () => {
    const unauthClient = await jsonFetch<{ error: string }>(baseUrl, '/api/v1/client/dashboard');
    assert.equal(unauthClient.status, 401);

    const registerRes = await jsonFetch<{
      token: string;
      user: { id: string; email: string };
    }>(baseUrl, '/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Portal User',
        email: 'portal.user@example.com',
        password: 'ClientPassword!99',
        country: 'Ethiopia',
        consentAccepted: true,
      }),
    });
    assert.equal(registerRes.status, 201);
    const clientToken = registerRes.body.token;

    const clientForbiddenOnAdmin = await jsonFetch<{ error: string }>(baseUrl, '/api/v1/admin/overview', {
      token: clientToken,
    });
    assert.equal(clientForbiddenOnAdmin.status, 403);

    const adminClaim = await jsonFetch<{ token: string }>(baseUrl, '/api/v1/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Lead Admin',
        email: 'admin@afrinovera.test',
        password: 'AdminPassword!99',
      }),
    });
    assert.equal(adminClaim.status, 201);
    const adminToken = adminClaim.body.token;

    const overview = await jsonFetch<{ stats: { totalClients: number } }>(baseUrl, '/api/v1/admin/overview', {
      token: adminToken,
    });
    assert.equal(overview.status, 200);
    assert.equal(overview.body.stats.totalClients, 1);

    const createQuote = await jsonFetch<{ quotation: { id: string; referenceNumber: string } }>(
      baseUrl,
      '/api/v1/admin/quotations',
      {
        method: 'POST',
        token: adminToken,
        body: JSON.stringify({
          clientEmail: 'portal.user@example.com',
          title: 'Custom Web Platform',
          currency: 'USD',
          taxAmount: 0,
          discountAmount: 0,
          internalNotes: 'INTERNAL ONLY RATE DETAILS',
          sendImmediately: true,
          items: [{ description: 'Architecture & Delivery', quantity: 1, unitPrice: 1500 }],
        }),
      }
    );
    assert.equal(createQuote.status, 201);

    const clientQuotes = await jsonFetch<{ quotations: Array<{ id: string; internalNotes?: string }> }>(
      baseUrl,
      '/api/v1/client/quotations',
      { token: clientToken }
    );
    assert.equal(clientQuotes.status, 200);
    assert.equal(clientQuotes.body.quotations.length, 1);
    assert.equal('internalNotes' in clientQuotes.body.quotations[0], false);

    const acceptQuote = await jsonFetch<{ quotation: { status: string } }>(
      baseUrl,
      `/api/v1/client/quotations/${createQuote.body.quotation.id}/respond`,
      {
        method: 'POST',
        token: clientToken,
        body: JSON.stringify({ decision: 'ACCEPTED' }),
      }
    );
    assert.equal(acceptQuote.status, 200);
    assert.equal(acceptQuote.body.quotation.status, 'ACCEPTED');

    const clientProjects = await jsonFetch<{ projects: Array<{ title: { en: string } }> }>(
      baseUrl,
      '/api/v1/client/projects',
      { token: clientToken }
    );
    assert.equal(clientProjects.status, 200);
    assert.equal(clientProjects.body.projects.length, 1);
    assert.equal(clientProjects.body.projects[0].title.en, 'Custom Web Platform');

    // Support ticket public reply vs internal staff note visibility
    const createTicket = await jsonFetch<{ ticket: { id: string } }>(baseUrl, '/api/v1/client/tickets', {
      method: 'POST',
      token: clientToken,
      body: JSON.stringify({
        category: 'TECHNICAL_ISSUE',
        priority: 'HIGH',
        subject: 'Deployment environment check',
        message: 'Please verify SSL configuration on staging domain.',
      }),
    });
    assert.equal(createTicket.status, 201);
    const ticketId = createTicket.body.ticket.id;

    await jsonFetch(baseUrl, `/api/v1/admin/support/${ticketId}/reply`, {
      method: 'POST',
      token: adminToken,
      body: JSON.stringify({ body: 'Private engineer escalation note', isInternalNote: true }),
    });
    await jsonFetch(baseUrl, `/api/v1/admin/support/${ticketId}/reply`, {
      method: 'POST',
      token: adminToken,
      body: JSON.stringify({
        body: 'We verified your SSL certificate chain.',
        isInternalNote: false,
        status: 'WAITING_ON_CLIENT',
      }),
    });

    const clientTickets = await jsonFetch<{
      tickets: Array<{ messages: Array<{ body: string; isInternalNote: boolean }> }>;
    }>(baseUrl, '/api/v1/client/tickets', { token: clientToken });
    assert.equal(clientTickets.status, 200);
    const visibleBodies = clientTickets.body.tickets[0].messages.map((m) => m.body);
    assert.ok(visibleBodies.includes('We verified your SSL certificate chain.'));
    assert.equal(visibleBodies.includes('Private engineer escalation note'), false);

    // Branded print-ready quotation document export
    const quoteDocRes = await fetch(
      `${baseUrl}/api/v1/client/quotations/${createQuote.body.quotation.id}/document`,
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    assert.equal(quoteDocRes.status, 200);
    assert.match(quoteDocRes.headers.get('content-type') || '', /text\/html/i);
    const quoteHtml = await quoteDocRes.text();
    assert.match(quoteHtml, /AFRINOVERA Technologies/);
    assert.match(quoteHtml, /@media print/);
    assert.match(quoteHtml, /Architecture &amp; Delivery/);

    // Branded print-ready project deliverable export
    const projectsDetail = await jsonFetch<{
      projects: Array<{ id: string; files: Array<{ id: string }> }>;
    }>(baseUrl, '/api/v1/client/projects', { token: clientToken });
    const projId = projectsDetail.body.projects[0].id;
    const fileId = projectsDetail.body.projects[0].files[0]?.id;
    assert.ok(fileId);

    const fileDocRes = await fetch(
      `${baseUrl}/api/v1/client/documents/${projId}/${fileId}/download`,
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    assert.equal(fileDocRes.status, 200);
    assert.match(fileDocRes.headers.get('content-type') || '', /text\/html/i);
    assert.match(fileDocRes.headers.get('content-disposition') || '', /\.html"/i);
    const fileHtml = await fileDocRes.text();
    assert.match(fileHtml, /AFRINOVERA Technologies/);
    assert.match(fileHtml, /@media print/);
    assert.match(fileHtml, /Custom Web Platform/);
  });

  it('enforces server-side RBAC on Phase B staff assignment, project threads, CMS workflows, and recruitment', async () => {
    const adminLogin = await jsonFetch<{ token: string }>(baseUrl, '/api/v1/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@afrinovera.test',
        password: 'AdminPassword!99',
      }),
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.body.token;

    const clientLogin = await jsonFetch<{ token: string }>(baseUrl, '/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'portal.user@example.com',
        password: 'ClientPassword!99',
      }),
    });
    assert.equal(clientLogin.status, 200);
    const clientToken = clientLogin.body.token;

    // Create a read-only CEO_EXECUTIVE staff account and verify RBAC enforcement
    const createExec = await jsonFetch<{ user: { id: string } }>(baseUrl, '/api/v1/admin/users', {
      method: 'POST',
      token: adminToken,
      body: JSON.stringify({
        fullName: 'Executive Observer',
        email: 'exec.observer@afrinovera.test',
        password: 'ExecPassword!99',
        role: 'CEO_EXECUTIVE',
      }),
    });
    assert.equal(createExec.status, 201);

    const execLogin = await jsonFetch<{ token: string }>(baseUrl, '/api/v1/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'exec.observer@afrinovera.test',
        password: 'ExecPassword!99',
      }),
    });
    assert.equal(execLogin.status, 200);
    const execToken = execLogin.body.token;

    // 1. Staff assignment on an incoming request + RBAC check
    const overviewRes = await jsonFetch<{
      requests: Array<{ id: string }>;
      projects: Array<{ id: string }>;
    }>(baseUrl, '/api/v1/admin/overview', { token: adminToken });
    const reqId = overviewRes.body.requests[0]?.id;
    const projId = overviewRes.body.projects[0]?.id;
    assert.ok(reqId && projId);

    const execDeniedAssign = await jsonFetch<{ error: string }>(
      baseUrl,
      `/api/v1/admin/requests/${reqId}/assign`,
      {
        method: 'PATCH',
        token: execToken,
        body: JSON.stringify({ assignedStaffName: 'Lead Admin' }),
      }
    );
    assert.equal(execDeniedAssign.status, 403);

    const clientDeniedAssign = await jsonFetch<{ error: string }>(
      baseUrl,
      `/api/v1/admin/requests/${reqId}/assign`,
      {
        method: 'PATCH',
        token: clientToken,
        body: JSON.stringify({ assignedStaffName: 'Lead Admin' }),
      }
    );
    assert.equal(clientDeniedAssign.status, 403);

    const assignRes = await jsonFetch<{
      request: { assignedStaffName?: string; internalNotes?: string; followUpDate?: string; status: string };
    }>(baseUrl, `/api/v1/admin/requests/${reqId}/assign`, {
      method: 'PATCH',
      token: adminToken,
      body: JSON.stringify({
        assignedStaffName: 'Lead Admin',
        status: 'UNDER_REVIEW',
        internalNotes: 'Scoped for Q3 security architecture review.',
        followUpDate: '2026-12-15',
      }),
    });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.body.request.assignedStaffName, 'Lead Admin');
    assert.equal(assignRes.body.request.internalNotes, 'Scoped for Q3 security architecture review.');
    assert.equal(assignRes.body.request.followUpDate, '2026-12-15');
    assert.equal(assignRes.body.request.status, 'UNDER_REVIEW');

    // 2. Project messages & internal note isolation
    const execDeniedMsg = await jsonFetch<{ error: string }>(
      baseUrl,
      `/api/v1/admin/projects/${projId}/messages`,
      {
        method: 'POST',
        token: execToken,
        body: JSON.stringify({ body: 'Unauthorized reply', isInternalNote: false }),
      }
    );
    assert.equal(execDeniedMsg.status, 403);

    const publicReply = await jsonFetch<{ project: { messages: Array<{ body: string }> } }>(
      baseUrl,
      `/api/v1/admin/projects/${projId}/messages`,
      {
        method: 'POST',
        token: adminToken,
        body: JSON.stringify({ body: 'Sprint 1 architecture blueprint uploaded.', isInternalNote: false }),
      }
    );
    assert.equal(publicReply.status, 201);

    const internalNote = await jsonFetch<{ project: { messages: Array<{ body: string; isInternalNote: boolean }> } }>(
      baseUrl,
      `/api/v1/admin/projects/${projId}/messages`,
      {
        method: 'POST',
        token: adminToken,
        body: JSON.stringify({ body: 'Internal QA escalation note only', isInternalNote: true }),
      }
    );
    assert.equal(internalNote.status, 201);

    const clientProjRes = await jsonFetch<{
      projects: Array<{ messages: Array<{ body: string; isInternalNote: boolean }> }>;
    }>(baseUrl, '/api/v1/client/projects', { token: clientToken });
    assert.equal(clientProjRes.status, 200);
    const clientMsgBodies = clientProjRes.body.projects[0].messages.map((m) => m.body);
    assert.ok(clientMsgBodies.includes('Sprint 1 architecture blueprint uploaded.'));
    assert.equal(clientMsgBodies.includes('Internal QA escalation note only'), false);

    // 3. CMS Article & FAQ edit/delete workflows
    const createPost = await jsonFetch<{ post: { id: string; slug: string } }>(
      baseUrl,
      '/api/v1/admin/cms/blog-posts',
      {
        method: 'POST',
        token: adminToken,
        body: JSON.stringify({
          slug: 'phase-b-cms-article',
          categorySlug: 'software-engineering',
          titleEn: 'Phase B CMS Article',
          excerptEn: 'Short summary for testing Phase B CMS management.',
          contentEn: 'Detailed architectural article content exceeding twenty characters.',
          status: 'DRAFT',
        }),
      }
    );
    assert.equal(createPost.status, 201);
    const postId = createPost.body.post.id;

    const editPost = await jsonFetch<{ post: { title: { en: string }; isPublished: boolean } }>(
      baseUrl,
      `/api/v1/admin/cms/blog-posts/${postId}`,
      {
        method: 'PATCH',
        token: adminToken,
        body: JSON.stringify({
          titleEn: 'Phase B Updated Article Title',
          status: 'PUBLISHED',
          tags: ['Architecture', 'QA'],
        }),
      }
    );
    assert.equal(editPost.status, 200);
    assert.equal(editPost.body.post.title.en, 'Phase B Updated Article Title');
    assert.equal(editPost.body.post.isPublished, true);

    const execDeniedDelPost = await jsonFetch<{ error: string }>(
      baseUrl,
      `/api/v1/admin/cms/blog-posts/${postId}`,
      { method: 'DELETE', token: execToken }
    );
    assert.equal(execDeniedDelPost.status, 403);

    const delPost = await jsonFetch<{ ok: boolean }>(baseUrl, `/api/v1/admin/cms/blog-posts/${postId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delPost.status, 200);
    assert.equal(delPost.body.ok, true);

    const createFaq = await jsonFetch<{ faq: { id: string } }>(baseUrl, '/api/v1/admin/cms/faqs', {
      method: 'POST',
      token: adminToken,
      body: JSON.stringify({
        category: 'General',
        questionEn: 'How are Phase B revisions tracked?',
        answerEn: 'All quotation revisions and staff assignments are logged cleanly.',
      }),
    });
    assert.equal(createFaq.status, 201);
    const faqId = createFaq.body.faq.id;

    const patchFaq = await jsonFetch<{ faq: { isPublished: boolean; question: { en: string } } }>(
      baseUrl,
      `/api/v1/admin/cms/faqs/${faqId}`,
      {
        method: 'PATCH',
        token: adminToken,
        body: JSON.stringify({
          questionEn: 'How are project revisions tracked?',
          isPublished: false,
        }),
      }
    );
    assert.equal(patchFaq.status, 200);
    assert.equal(patchFaq.body.faq.isPublished, false);
    assert.equal(patchFaq.body.faq.question.en, 'How are project revisions tracked?');

    const delFaq = await jsonFetch<{ ok: boolean }>(baseUrl, `/api/v1/admin/cms/faqs/${faqId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delFaq.status, 200);

    // 4. Recruitment vacancy management, job applications, and partnerships
    const createVacancy = await jsonFetch<{ vacancy: { id: string } }>(
      baseUrl,
      '/api/v1/admin/recruitment/vacancies',
      {
        method: 'POST',
        token: adminToken,
        body: JSON.stringify({
          title: 'Systems Reliability Engineer',
          department: 'Infrastructure',
          employmentType: 'FULL_TIME',
          location: 'Addis Ababa / Remote',
          summary: 'Lead reliability engineering and automated observability.',
        }),
      }
    );
    assert.equal(createVacancy.status, 201);
    const vacancyId = createVacancy.body.vacancy.id;

    const applyJob = await jsonFetch<{ referenceNumber: string }>(baseUrl, '/api/v1/job-applications', {
      method: 'POST',
      body: JSON.stringify({
        vacancyId,
        vacancyTitle: 'Systems Reliability Engineer',
        fullName: 'Candidate Tester',
        email: 'candidate@example.com',
        phone: '+251911778899',
        country: 'Ethiopia',
        portfolioUrl: 'https://github.com/candidate-test',
        coverNote: 'Experienced Linux, networking, and TypeScript engineer.',
        attachmentName: 'candidate-cv.pdf',
        consentAccepted: true,
      }),
    });
    assert.equal(applyJob.status, 201);

    const applyPartner = await jsonFetch<{ referenceNumber: string }>(baseUrl, '/api/v1/partnership-applications', {
      method: 'POST',
      body: JSON.stringify({
        organizationName: 'Horizon Tech Partners',
        contactName: 'Partner Lead',
        email: 'partner@horizon.example',
        phone: '+251911334455',
        country: 'Kenya',
        partnershipType: 'TECHNOLOGY',
        proposalSummary: 'Regional cloud & systems integration joint delivery proposal.',
        consentAccepted: true,
      }),
    });
    assert.equal(applyPartner.status, 201);

    const adminApps = await jsonFetch<{
      vacancies: Array<{ id: string; isPublished: boolean }>;
      jobApplications: Array<{ id: string }>;
      partnershipApplications: Array<{ id: string }>;
    }>(baseUrl, '/api/v1/admin/overview', { token: adminToken });
    const appId = adminApps.body.jobApplications[0]?.id;
    const partnerId = adminApps.body.partnershipApplications[0]?.id;
    assert.ok(appId && partnerId);

    const reviewApp = await jsonFetch<{ application: { status: string; internalNotes?: string } }>(
      baseUrl,
      `/api/v1/admin/recruitment/applications/${appId}`,
      {
        method: 'PATCH',
        token: adminToken,
        body: JSON.stringify({
          status: 'SHORTLISTED',
          internalNotes: 'Strong architecture background; schedule technical interview.',
        }),
      }
    );
    assert.equal(reviewApp.status, 200);
    assert.equal(reviewApp.body.application.status, 'SHORTLISTED');
    assert.equal(
      reviewApp.body.application.internalNotes,
      'Strong architecture background; schedule technical interview.'
    );

    const reviewPartner = await jsonFetch<{
      partnership: { status: string; assignedStaffName?: string; internalNotes?: string };
    }>(baseUrl, `/api/v1/admin/partnerships/${partnerId}`, {
      method: 'PATCH',
      token: adminToken,
      body: JSON.stringify({
        status: 'UNDER_REVIEW',
        assignedStaffName: 'Lead Admin',
        internalNotes: 'Commercial alliance review initiated.',
      }),
    });
    assert.equal(reviewPartner.status, 200);
    assert.equal(reviewPartner.body.partnership.assignedStaffName, 'Lead Admin');
    assert.equal(reviewPartner.body.partnership.internalNotes, 'Commercial alliance review initiated.');

    const hideVacancy = await jsonFetch<{ vacancy: { isPublished: boolean } }>(
      baseUrl,
      `/api/v1/admin/recruitment/vacancies/${vacancyId}`,
      {
        method: 'PATCH',
        token: adminToken,
        body: JSON.stringify({ isPublished: false }),
      }
    );
    assert.equal(hideVacancy.status, 200);
    assert.equal(hideVacancy.body.vacancy.isPublished, false);

    const delVacancy = await jsonFetch<{ ok: boolean }>(
      baseUrl,
      `/api/v1/admin/recruitment/vacancies/${vacancyId}`,
      { method: 'DELETE', token: adminToken }
    );
    assert.equal(delVacancy.status, 200);
  });
});
