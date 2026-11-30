import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  FileText,
  Globe,
  History,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { CompanySettings, Locale } from '../types';
import { pickText, t } from '../i18n/translations';
import { getDirectionForLocale } from '../lib/locale';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, Modal, PageHeroBanner } from '../components/ui';
import { SeoHead } from '../lib/seo';

const EIGHT_VALUES = [
  {
    title: 'Innovation',
    desc: 'Applying practical engineering and intelligent systems to remove real operational bottlenecks.',
  },
  {
    title: 'Professionalism',
    desc: 'Structured communication, honest scope estimation, and disciplined execution from start to handover.',
  },
  {
    title: 'Reliability',
    desc: 'Building maintainable software, resilient networks, and systems that work dependably every day.',
  },
  {
    title: 'Integrity',
    desc: 'Transparent pricing, truthful reporting, and never overstating capabilities or demonstration showcases.',
  },
  {
    title: 'Security',
    desc: 'Embedding access control, owner-authorized security reviews, and tested backup habits from day one.',
  },
  {
    title: 'Customer Satisfaction',
    desc: 'Supporting every client with clear milestone tracking, direct communication, and post-launch care.',
  },
  {
    title: 'Continuous Improvement',
    desc: 'Iteratively refining architecture, workflows, and engineering standards as client needs grow.',
  },
  {
    title: 'International Collaboration',
    desc: 'Serving individuals and organizations worldwide across time zones, currencies, and languages.',
  },
];

const WHY_CHOOSE_POINTS = [
  {
    title: 'Six Disciplines Under One Accountable Team',
    desc: 'Coordinate web design, custom software, owner-authorized security, hardware repair, office networking, and consulting without vendor handoff gaps.',
  },
  {
    title: 'Clear Milestone & Quotation Visibility',
    desc: 'Every quotation, project stage, deliverable file, and support conversation stays organized inside your private Client Portal.',
  },
  {
    title: 'Honest Scoping & Ethical Safeguards',
    desc: 'We provide itemized proposals before work begins, verify system-owner permission before any security check, and clearly mark internal prototypes.',
  },
  {
    title: 'Built for Long-Term Ownership',
    desc: 'Clean documentation, maintainable code, staff onboarding, and ongoing support ensure your team can depend on what we build.',
  },
];

const COMPANY_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'story', label: 'Our Story' },
  { id: 'vision-mission', label: 'Vision & Mission' },
  { id: 'values', label: 'Our Values' },
  { id: 'approach', label: 'Our Approach' },
  { id: 'why-afrinovera', label: 'Why Choose Us' },
  { id: 'governance', label: 'Governance & Quality' },
  { id: 'profile', label: 'Company Profile' },
] as const;

const SECTION_ALIASES: Record<string, string> = {
  'our-story': 'story',
  'our-approach': 'approach',
  'why-choose-us': 'why-afrinovera',
  history: 'history',
  'quality-security': 'quality-security',
};

const PRACTICE_AREAS = [
  {
    name: 'Web Development & Design',
    focus: 'Responsive corporate sites, storefronts, multilingual web portals, and UI/UX systems.',
  },
  {
    name: 'Software Solutions',
    focus: 'Custom business operations, inventory, school, and role-governed CRM software.',
  },
  {
    name: 'Cybersecurity Solutions',
    focus: 'Owner-authorized security assessments, hardening, backup planning, and awareness training.',
  },
  {
    name: 'Computer & System Repair',
    focus: 'Transparent diagnostics, SSD/RAM upgrades, OS recovery, and preventive fleet care.',
  },
  {
    name: 'IT Infrastructure & Networking',
    focus: 'Structured office LANs, multi-floor Wi-Fi, VLAN segmentation, and local server setup.',
  },
  {
    name: 'Technology Consulting & Support',
    focus: 'Vendor-neutral IT roadmaps, build-vs-buy advisory, and Client Portal support.',
  },
];

function escapeProfileHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function CompanyPages({
  settings = null,
  locale = 'en',
}: {
  settings?: CompanySettings | null;
  locale?: Locale;
}) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const [downloaded, setDownloaded] = useState(false);
  const [profilePreviewOpen, setProfilePreviewOpen] = useState(false);

  const normalizedSection = section ? SECTION_ALIASES[section] || section : 'overview';

  const companyName = settings?.companyName || 'AFRINOVERA Technologies';
  const tagline = settings?.tagline || 'Innovation Beyond Boundaries.';
  const brandStatement =
    settings?.brandStatement ||
    'Building intelligent solutions. Creating global opportunities. Shaping the future through technology.';
  const primaryEmail = settings?.primaryEmail || 'info@afrinovera.com';
  const quotesEmail = settings?.quotesEmail || 'quotes@afrinovera.com';
  const supportEmail = settings?.supportEmail || 'support@afrinovera.com';
  const privacyEmail = settings?.privacyEmail || 'privacy@afrinovera.com';
  const phone = settings?.phone?.trim() || '';
  const officeAddress = settings?.officeAddress?.trim() || 'Addis Ababa, Ethiopia — Serving Clients Worldwide';
  const businessHoursText = settings?.businessHours
    ? pickText(settings.businessHours, locale)
    : 'Monday – Friday: 8:30 AM – 5:30 PM EAT | Saturday: 9:00 AM – 1:00 PM EAT';

  useEffect(() => {
    if (!section) return;
    const targetId = SECTION_ALIASES[section] || section;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [section]);

  function handleSectionNav(id: string) {
    if (id === 'overview') {
      navigate('/company');
      document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate(`/company/${id}`);
  }

  function handleDownloadProfile() {
    const profileDir = getDirectionForLocale(locale);
    const generatedDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const html = `<!doctype html>
<html lang="${escapeProfileHtml(locale)}" dir="${profileDir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeProfileHtml(companyName)} — Corporate Profile</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif; color: #0b1f3a; background: #eef2f7; line-height: 1.55; }
  .toolbar { max-width: 820px; margin: 20px auto 0; padding: 0 16px; display: flex; justify-content: flex-end; }
  .print-btn { background: #1d4ed8; color: #fff; border: 0; border-radius: 6px; padding: 10px 18px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .print-btn:hover { background: #1e40af; }
  .sheet { max-width: 820px; margin: 16px auto 40px; background: #ffffff; border: 1px solid #d7e0eb; border-radius: 10px; overflow: hidden; box-shadow: 0 10px 30px rgba(7, 20, 38, 0.06); }
  .hero { background: #071426; color: #ffffff; padding: 32px 36px; border-bottom: 4px solid #22d3ee; }
  .brand-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .brand-lockup { display: flex; align-items: center; gap: 14px; }
  .brand-name { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; margin: 0; }
  .brand-sub { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #22d3ee; margin-top: 2px; }
  .doc-tag { font-size: 11px; font-weight: 600; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.12em; }
  .tagline { margin: 18px 0 4px; font-size: 22px; font-weight: 700; color: #ffffff; }
  .statement { margin: 0; font-size: 14px; color: #cbd5e1; max-width: 640px; }
  .content { padding: 32px 36px; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.12em; color: #1d4ed8; margin: 26px 0 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  h2:first-child { margin-top: 0; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
  .box h3 { margin: 0 0 6px; font-size: 15px; color: #071426; }
  .box p { margin: 0; font-size: 13px; color: #334155; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
  th, td { text-align: start; padding: 9px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  th { background: #f8fafc; font-weight: 700; color: #071426; width: 34%; }
  .values-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; margin-top: 8px; }
  .val-item { font-size: 13px; color: #334155; padding: 6px 0; border-bottom: 1px dashed #e2e8f0; }
  .val-item strong { color: #071426; }
  .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 36px; font-size: 12px; color: #475569; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .footer strong { color: #071426; }
  @media (max-width: 640px) { .two-col, .values-grid, .footer { grid-template-columns: 1fr; } .hero, .content, .footer { padding: 22px 20px; } }
  @media print { body { background: #fff; } .toolbar { display: none; } .sheet { box-shadow: none; border: 0; margin: 0; max-width: 100%; } }
</style>
</head>
<body>
<div class="toolbar no-print">
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
</div>
<div class="sheet">
  <div class="hero">
    <div class="brand-row">
      <div class="brand-lockup">
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#0F294A"/>
          <path d="M18 48L32 14L46 48H39L32 30L25 48H18Z" fill="#FFFFFF"/>
          <circle cx="32" cy="40" r="4" fill="#22D3EE"/>
        </svg>
        <div>
          <p class="brand-name">${escapeProfileHtml(companyName)}</p>
          <p class="brand-sub">Corporate Profile Dossier</p>
        </div>
      </div>
      <span class="doc-tag">Issued ${escapeProfileHtml(generatedDate)}</span>
    </div>
    <p class="tagline">${escapeProfileHtml(tagline)}</p>
    <p class="statement">${escapeProfileHtml(brandStatement)}</p>
  </div>

  <div class="content">
    <h2>Vision &amp; Mission</h2>
    <div class="two-col">
      <div class="box">
        <h3>Our Vision</h3>
        <p>To become a globally recognized technology company delivering innovative, reliable and accessible digital solutions that contribute to a connected and technology-driven future.</p>
      </div>
      <div class="box">
        <h3>Our Mission</h3>
        <p>To provide professional technology services, develop effective software solutions and empower individuals and organizations through reliable, secure and innovative technology.</p>
      </div>
    </div>

    <h2>Six Core Practice Areas</h2>
    <table>
      <tbody>
      ${PRACTICE_AREAS.map(
        (area, index) =>
          `<tr><th><span dir="ltr">0${index + 1}.</span> ${escapeProfileHtml(area.name)}</th><td>${escapeProfileHtml(area.focus)}</td></tr>`
      ).join('')}
      </tbody>
    </table>

    <h2>Eight Core Values</h2>
    <div class="values-grid">
      ${EIGHT_VALUES.map(
        (v, idx) =>
          `<div class="val-item"><strong><span dir="ltr">0${idx + 1}.</span> ${escapeProfileHtml(v.title)}:</strong> ${escapeProfileHtml(v.desc)}</div>`
      ).join('')}
    </div>

    <h2>Ethical &amp; Delivery Standards</h2>
    <div class="box">
      <p>Every engagement follows an eight-step delivery discipline: consultation, requirements analysis, itemized quotation (USD, ETB, or EUR), architecture design, implementation, thorough QA testing, controlled handover, and Client Portal support. Security assessments are conducted strictly with formal written system-owner authorization.</p>
    </div>
  </div>

  <div class="footer">
    <div>
      <div><strong>General:</strong> <span dir="ltr">${escapeProfileHtml(primaryEmail)}</span></div>
      <div><strong>Quotations:</strong> <span dir="ltr">${escapeProfileHtml(quotesEmail)}</span></div>
      <div><strong>Support:</strong> <span dir="ltr">${escapeProfileHtml(supportEmail)}</span></div>
      <div><strong>Privacy:</strong> <span dir="ltr">${escapeProfileHtml(privacyEmail)}</span></div>
    </div>
    <div>
      ${phone ? `<div><strong>Phone:</strong> <span dir="ltr">${escapeProfileHtml(phone)}</span></div>` : ''}
      <div><strong>Location:</strong> ${escapeProfileHtml(officeAddress)}</div>
      <div><strong>Business Hours:</strong> ${escapeProfileHtml(businessHoursText)}</div>
    </div>
  </div>
</div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AFRINOVERA-Technologies-Company-Profile.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  }

  function isTabActive(tabId: string) {
    if (normalizedSection === tabId) return true;
    if (tabId === 'governance' && (normalizedSection === 'history' || normalizedSection === 'quality-security')) {
      return true;
    }
    return false;
  }

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="About AFRINOVERA Technologies | Our Story, Vision, Approach & Values"
        description="Learn about AFRINOVERA Technologies: our story, brand statement, vision, mission, eight core values, delivery approach, governance model, and downloadable company profile."
        path={section ? `/company/${section}` : '/company'}
      />

      <PageHeroBanner
        eyebrow={t(locale, 'company.eyebrow')}
        title={locale === 'en' ? tagline : t(locale, 'hero.tagline')}
        description={locale === 'en' ? brandStatement : t(locale, 'hero.statement')}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={handleDownloadProfile}>
            <Download className="h-4 w-4" />
            {downloaded ? 'Profile Downloaded' : t(locale, 'company.downloadProfile')}
          </Button>
          <Button variant="secondaryDark" onClick={() => setProfilePreviewOpen(true)}>
            <FileText className="h-4 w-4" />
            Preview Profile
          </Button>
          <Button variant="secondaryDark" onClick={() => navigate('/services')}>
            {t(locale, 'hero.ctaPrimary')}
          </Button>
          <Button variant="secondaryDark" onClick={() => navigate('/contact')}>
            {t(locale, 'hero.ctaContact')}
          </Button>
        </div>
      </PageHeroBanner>

      {/* Section Sub-Navigation */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className={`${SPACING.container} py-3 overflow-x-auto flex items-center gap-2`}>
          {COMPANY_SECTIONS.map((item) => {
            const active = isTabActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleSectionNav(item.id)}
                className={`${UI.tabButtonBase} ${active ? 'bg-navy-900 text-white' : UI.tabInactive}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Company Overview */}
      <section id="overview" className={`scroll-mt-24 ${SPACING.sectionY} bg-[var(--color-surface)]`}>
        <div className={`${SPACING.container} grid gap-10 lg:grid-cols-12 items-start`}>
          <div className="lg:col-span-7 space-y-4">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Who We Are</p>
            <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
              One Accountable Technology Partner for Growing Organizations
            </h2>
            <p className={TYPOGRAPHY.scale.leadLight}>
              AFRINOVERA Technologies helps individuals, startups, businesses, and institutions build reliable digital systems—from public websites and internal software to authorized security checks, computer servicing, and office networking.
            </p>
            <p className={TYPOGRAPHY.scale.body}>
              Instead of coordinating disconnected freelancers or vendors who blame each other when something breaks, our clients work with one cohesive team and follow every quotation, project stage, deliverable, and support ticket inside a dedicated Client Portal.
            </p>
          </div>

          <Card variant="muted" padding="lg" className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-navy-900">
              <Building2 className="h-5 w-5 text-blue-700 shrink-0" />
              <span>How Our Platform Works for You</span>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Clear online scope intake, discovery calls, and multi-currency quotations</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Dedicated Client Portal for approving quotes, milestones, deliverables, and support</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Role-governed operations and documented accountability from consultation to support</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* Our Story */}
      <section id="story" className={`scroll-mt-24 ${SPACING.sectionY} bg-[var(--color-surface-muted)] border-t border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-8 lg:grid-cols-12 items-start`}>
          <div className="lg:col-span-5">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Our Story</p>
            <h2 className={`mt-1 ${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
              Why AFRINOVERA Exists
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className={TYPOGRAPHY.scale.leadLight}>
              Too many promising organizations lose time and budget coordinating separate contractors—one person for a website, another for office computers, someone else for Wi-Fi, and no one looking at how security and maintainability fit together.
            </p>
            <p className={TYPOGRAPHY.scale.body}>
              AFRINOVERA Technologies was created to close that gap. Guided by our tagline, <strong>“Innovation Beyond Boundaries.”</strong>, we bring practical software engineering, responsive web design, owner-authorized security discipline, hardware servicing, and structured IT infrastructure together so technology actively supports your mission instead of slowing you down.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section id="vision-mission" className={`scroll-mt-24 ${SPACING.sectionY} bg-[var(--color-surface)] border-y border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-6 md:grid-cols-2`}>
          <Card variant="muted" padding="lg" className="space-y-3">
            <div className="flex items-center gap-2.5 text-lg font-bold text-navy-900">
              <Eye className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>Our Vision</h2>
            </div>
            <p className={TYPOGRAPHY.scale.leadLight}>
              To become a globally recognized technology company delivering innovative, reliable and accessible digital solutions that contribute to a connected and technology-driven future.
            </p>
          </Card>

          <Card variant="muted" padding="lg" className="space-y-3">
            <div className="flex items-center gap-2.5 text-lg font-bold text-navy-900">
              <Target className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>Our Mission</h2>
            </div>
            <p className={TYPOGRAPHY.scale.leadLight}>
              To provide professional technology services, develop effective software solutions and empower individuals and organizations through reliable, secure and innovative technology.
            </p>
          </Card>
        </div>
      </section>

      {/* Eight Core Values */}
      <section id="values" className={`scroll-mt-24 ${SPACING.sectionY} bg-[var(--color-surface-muted)]`}>
        <div className={SPACING.container}>
          <div className="max-w-2xl">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Guiding Principles</p>
            <h2 className={`mt-1 ${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Our Eight Core Values</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EIGHT_VALUES.map((val, idx) => (
              <Card key={val.title} padding="md">
                <span dir="ltr" className={TYPOGRAPHY.scale.monoIndex}>0{idx + 1}.</span>
                <h3 className="mt-2 font-display text-base font-bold text-navy-900">{val.title}</h3>
                <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{val.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach & Why Choose AFRINOVERA */}
      <section id="approach" className={`scroll-mt-24 ${SPACING.sectionY} bg-[var(--color-surface)] border-t border-[var(--color-border)]`}>
        <div className={SPACING.container}>
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <Card variant="dark" padding="lg" className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-400">
                <Compass className="h-5 w-5 shrink-0" /> Our Approach
              </div>
              <h2 className="text-xl sm:text-2xl font-bold">
                Listen First. Scope Honestly. Build for Real Use.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Every engagement follows our eight-step delivery process—starting with listening carefully to how your organization operates, documenting clear requirements, issuing an itemized proposal, building in verifiable stages, testing thoroughly across devices, and standing behind our work with ongoing support.
              </p>
              <Button variant="secondaryDark" onClick={() => navigate('/process')}>
                {t(locale, 'section.exploreProcess')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            </Card>

            <div id="why-afrinovera" className="scroll-mt-24 lg:col-span-7 space-y-5">
              <div>
                <p className={TYPOGRAPHY.scale.eyebrowLight}>Why AFRINOVERA</p>
                <h2 className={`mt-1 ${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
                  Why Clients Choose to Work With Us
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {WHY_CHOOSE_POINTS.map((point) => (
                  <Card key={point.title} variant="muted" padding="md">
                    <div className="flex items-center gap-2 text-blue-700">
                      <Sparkles className="h-4 w-4 shrink-0" />
                      <h3 className="font-display text-sm font-bold text-navy-900">{point.title}</h3>
                    </div>
                    <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{point.desc}</p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership & Governance + History + Quality & Security */}
      <section id="governance" className={`scroll-mt-24 ${SPACING.sectionY} bg-[var(--color-surface-muted)] border-t border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-6 lg:grid-cols-3`}>
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <Users className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>Leadership & Accountability</h2>
            </div>
            <p className={TYPOGRAPHY.scale.body}>
              AFRINOVERA is organized around clear operational accountability across Executive Leadership, Project Management, Software & Web Engineering, Security & Infrastructure Practices, and Client Support—ensuring every client engagement has a dedicated owner from scoping through handover.
            </p>
          </Card>

          <div id="history" className="scroll-mt-24">
            <Card padding="lg" className="h-full space-y-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
                <History className="h-5 w-5 text-blue-700 shrink-0" />
                <h2>History & Responsibility</h2>
              </div>
              <p className={TYPOGRAPHY.scale.body}>
                Founded to connect practical digital engineering with dependable everyday IT support, AFRINOVERA prioritizes accessible cybersecurity awareness, reliable systems for schools, clinics, and NGOs, and transparent long-term client relationships.
              </p>
            </Card>
          </div>

          <div id="quality-security" className="scroll-mt-24">
            <Card padding="lg" className="h-full space-y-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
                <Lock className="h-5 w-5 text-blue-700 shrink-0" />
                <h2>Quality & Security Commitment</h2>
              </div>
              <p className={TYPOGRAPHY.scale.body}>
                Every project follows rigorous permission controls, data validation, auditable change history, and verified backup procedures. Security reviews begin only after written system-owner authorization, and reference blueprints in our showcase are always marked transparently.
              </p>
            </Card>
          </div>
        </div>

        <div id="profile" className={`scroll-mt-24 ${SPACING.container} mt-8 grid gap-6 md:grid-cols-2`}>
          <Card variant="dark" padding="lg" className="flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
                <Globe className="h-4 w-4" /> Strategic Collaboration
              </div>
              <h3 className="font-display text-xl font-bold">Partnerships & Careers</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Explore technology alliances, regional collaborations, engineering roles, and structured internships with AFRINOVERA Technologies.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate('/partnerships')}>
                Partner With Us <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
              <Button variant="secondaryDark" onClick={() => navigate('/careers')}>
                {t(locale, 'nav.careers')}
              </Button>
            </div>
          </Card>

          <Card padding="lg" className="flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
                <ShieldCheck className="h-4 w-4" /> Corporate Profile Document
              </div>
              <h3 className="font-display text-xl font-bold text-navy-900">Download AFRINOVERA Overview</h3>
              <p className={TYPOGRAPHY.scale.body}>
                Download or preview a branded, print/PDF-ready corporate dossier summarizing AFRINOVERA Technologies’ vision, mission, eight core values, six practice areas, and verified contact channels.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="navy" onClick={handleDownloadProfile}>
                <Download className="h-4 w-4" /> {downloaded ? 'Downloaded' : t(locale, 'company.downloadProfile')}
              </Button>
              <Button variant="secondaryLight" onClick={() => setProfilePreviewOpen(true)}>
                <FileText className="h-4 w-4" /> Preview & Print
              </Button>
              <Button variant="secondaryLight" onClick={() => navigate('/quote')}>
                {t(locale, 'cta.requestQuotation')}
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <Modal
        open={profilePreviewOpen}
        onClose={() => setProfilePreviewOpen(false)}
        eyebrow="Corporate Profile Dossier"
        title={companyName}
        footer={
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleDownloadProfile}>
              <Download className="h-4 w-4" /> Download Printable HTML
            </Button>
            <Button variant="secondaryLight" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Page
            </Button>
          </div>
        }
      >
        <div className="space-y-5 text-sm">
          <div className="rounded-lg bg-navy-900 p-4 text-white">
            <p className="font-display text-base font-bold">{tagline}</p>
            <p className="mt-1 text-xs text-slate-300">{brandStatement}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-navy-900">Our Vision</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                To become a globally recognized technology company delivering innovative, reliable and accessible digital solutions that contribute to a connected and technology-driven future.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-navy-900">Our Mission</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                To provide professional technology services, develop effective software solutions and empower individuals and organizations through reliable, secure and innovative technology.
              </p>
            </div>
          </div>
          <div>
            <p className="font-bold text-navy-900 mb-2">Six Core Practice Areas</p>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {PRACTICE_AREAS.map((area, idx) => (
                <li key={area.name}>
                  <strong><span dir="ltr">0{idx + 1}.</span> {area.name}:</strong> {area.focus}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-slate-200 pt-3 text-xs text-slate-600 space-y-1">
            <p>
              <strong>{t(locale, 'footer.general')}:</strong> <span dir="ltr">{primaryEmail}</span> ·{' '}
              <strong>{t(locale, 'footer.quotes')}:</strong> <span dir="ltr">{quotesEmail}</span> ·{' '}
              <strong>{t(locale, 'footer.support')}:</strong> <span dir="ltr">{supportEmail}</span>
            </p>
            {phone && (
              <p>
                <strong>{t(locale, 'footer.phone')}:</strong> <span dir="ltr">{phone}</span>
              </p>
            )}
            <p><strong>Operations:</strong> {officeAddress} · {businessHoursText}</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
