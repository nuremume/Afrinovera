import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  RepositoryError,
  createJsonStoreRepositories,
  resetRepositoriesForTests,
} from '../server/repositories/index.ts';
import { hashPassword } from '../server/security.ts';
import { resetStoreCacheForTests } from '../server/store.ts';

describe('server/repositories/jsonStoreRepository', () => {
  let tmpDir = '';
  let previousStorePath: string | undefined;

  before(() => {
    previousStorePath = process.env.AFRINOVERA_STORE_PATH;
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'afrinovera-repo-test-'));
    process.env.AFRINOVERA_STORE_PATH = path.join(tmpDir, 'store.json');
    resetStoreCacheForTests();
    resetRepositoriesForTests();
  });

  after(() => {
    resetStoreCacheForTests();
    resetRepositoriesForTests();
    if (previousStorePath === undefined) {
      delete process.env.AFRINOVERA_STORE_PATH;
    } else {
      process.env.AFRINOVERA_STORE_PATH = previousStorePath;
    }
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('loads bootstrap catalog and filters public portfolio items', () => {
    const repos = createJsonStoreRepositories();
    assert.equal(repos.driverName, 'json-store');

    const bootstrap = repos.catalog.getBootstrap();
    assert.equal(bootstrap.services.length, 6);
    assert.ok(
      bootstrap.services.every(
        (s) => Boolean(s.title.ar?.trim()) && Boolean(s.summary.ar?.trim()) && Boolean(s.overview.ar?.trim())
      )
    );
    assert.ok(bootstrap.faqs.length >= 6);
    assert.ok(bootstrap.faqs.every((f) => Boolean(f.question.ar?.trim()) && Boolean(f.answer.ar?.trim())));
    assert.ok(Boolean(bootstrap.settings.businessHours?.ar?.trim()));
    assert.ok(bootstrap.featuredProjects.every((p) => Boolean(p.title.ar?.trim()) && Boolean(p.summary.ar?.trim())));
    assert.ok(bootstrap.latestPosts.every((p) => Boolean(p.title.ar?.trim()) && Boolean(p.excerpt.ar?.trim())));
    const headings = new Set(bootstrap.services.map((s) => s.approach?.heading.en).filter(Boolean));
    assert.equal(headings.size, 6);
    assert.ok(bootstrap.services.every((s) => (s.approach?.standards.en.length || 0) >= 4));
    assert.ok(bootstrap.industries.length >= 4);
    assert.ok(bootstrap.settings.companyName.includes('AFRINOVERA'));
    assert.equal(bootstrap.settings.phone, '');
    assert.deepEqual(bootstrap.settings.socialLinks, {});

    const portfolio = repos.catalog.listPublicPortfolio();
    assert.ok(portfolio.every((p) => p.isPublicPortfolio && p.clientDisplayConsent));
    const portfolioCovers = new Set(portfolio.map((p) => p.coverImageUrl).filter(Boolean));
    assert.equal(portfolioCovers.size, portfolio.length);

    const insights = repos.catalog.listVisibleBlogPosts();
    const insightCovers = new Set(insights.map((p) => p.coverImageUrl).filter(Boolean));
    assert.equal(insightCovers.size, insights.length);
  });

  it('registers client user, verifies email token, and rejects invalid tokens', () => {
    const repos = createJsonStoreRepositories();
    const user = repos.auth.registerClientUser({
      email: 'Client.Test@example.com',
      fullName: 'Client Test',
      country: 'Ethiopia',
      passwordHash: hashPassword('StrongPass123!'),
      verificationToken: 'verify-token-123456',
      consentAccepted: true,
    });

    assert.equal(user.email, 'client.test@example.com');
    assert.equal(user.emailVerified, false);

    assert.throws(
      () => repos.auth.verifyEmailByToken('non-existent-token'),
      (err: unknown) => err instanceof RepositoryError && err.statusCode === 400
    );

    const verified = repos.auth.verifyEmailByToken('verify-token-123456');
    assert.equal(verified.emailVerified, true);
  });

  it('handles CRM requests, quotation approval, project auto-creation, and strips internal notes for clients', () => {
    const repos = createJsonStoreRepositories();
    const client = repos.auth.findUserByEmail('client.test@example.com');
    assert.ok(client);

    const quoteReq = repos.crm.createQuoteRequest({
      clientUserId: client.id,
      fullName: client.fullName,
      email: client.email,
      phone: '+251911000000',
      country: 'Ethiopia',
      serviceSlug: 'software-solutions',
      title: 'Inventory & Reporting Portal',
      description: 'Need a multi-branch inventory portal with role-based reporting.',
    });
    assert.match(quoteReq.referenceNumber, /^AFR-REQ-/);

    const inq = repos.crm.createInquiry({
      fullName: 'Visitor One',
      email: 'visitor@example.com',
      country: 'Kenya',
      inquiryCategory: 'Partnership',
      subject: 'Regional collaboration',
      message: 'Interested in collaborating on enterprise web projects.',
    });
    assert.match(inq.referenceNumber, /^AFR-INQ-/);

    const quotation = repos.admin.createQuotation('Admin Lead', {
      serviceRequestId: quoteReq.request.id,
      clientEmail: client.email,
      title: 'Inventory & Reporting Portal Phase 1',
      currency: 'USD',
      taxAmount: 100,
      discountAmount: 50,
      notes: '50% upfront, 50% at milestone acceptance.',
      internalNotes: 'CONFIDENTIAL MARGIN NOTE: 32% buffer',
      sendImmediately: true,
      items: [{ description: 'Core Platform Delivery', quantity: 1, unitPrice: 2000 }],
    });
    assert.equal(quotation.totalAmount, 2050);

    const snapshotBefore = repos.client.getDashboard(client.id, client.email, client.fullName);
    assert.equal(snapshotBefore.quotations.length, 1);
    assert.equal('internalNotes' in snapshotBefore.quotations[0], false);

    const accepted = repos.client.respondToQuotation(
      quotation.id,
      { userId: client.id, email: client.email, fullName: client.fullName },
      { decision: 'ACCEPTED' }
    );
    assert.equal(accepted.status, 'ACCEPTED');

    const projects = repos.client.listProjects(client.id);
    assert.equal(projects.length, 1);
    assert.equal(projects[0].title.en, 'Inventory & Reporting Portal Phase 1');
    assert.equal(projects[0].status, 'APPROVED');

    // Phase B: Staff project replies & internal note stripping + CMS CRUD checks
    repos.admin.postProjectMessage(
      projects[0].id,
      { fullName: 'Project Lead', role: 'PROJECT_MANAGER' },
      { body: 'Client-visible architecture kickoff update.', isInternalNote: false }
    );
    repos.admin.postProjectMessage(
      projects[0].id,
      { fullName: 'Project Lead', role: 'PROJECT_MANAGER' },
      { body: 'Internal budget risk check.', isInternalNote: true }
    );

    const clientVisible = repos.client.listProjects(client.id)[0];
    assert.ok(clientVisible.messages?.some((m) => m.body === 'Client-visible architecture kickoff update.'));
    assert.equal(
      clientVisible.messages?.some((m) => m.body === 'Internal budget risk check.'),
      false
    );

    const post = repos.admin.createBlogPost('Editor', {
      slug: 'repo-cms-test',
      categorySlug: 'software-engineering',
      titleEn: 'Repo CMS Test',
      excerptEn: 'Short summary for repository test coverage.',
      contentEn: 'Full content longer than twenty characters for validation.',
      tags: ['Testing'],
      status: 'DRAFT',
    });
    const updatedPost = repos.admin.updateBlogPost(post.id, 'Editor', {
      titleEn: 'Repo CMS Test Updated',
      status: 'PUBLISHED',
    });
    assert.equal(updatedPost.title.en, 'Repo CMS Test Updated');
    assert.equal(updatedPost.isPublished, true);

    repos.admin.deleteBlogPost(post.id, 'Editor');
    assert.throws(
      () => repos.admin.deleteBlogPost(post.id, 'Editor'),
      (err: unknown) => err instanceof RepositoryError && err.statusCode === 404
    );

    const faq = repos.admin.createFaq('Editor', {
      category: 'General',
      questionEn: 'Can FAQs be edited cleanly?',
      answerEn: 'Yes, repository updates question, answer, and visibility.',
    });
    const updatedFaq = repos.admin.updateFaq(faq.id, 'Editor', { isPublished: false });
    assert.equal(updatedFaq.isPublished, false);
    repos.admin.deleteFaq(faq.id, 'Editor');
  });
});
