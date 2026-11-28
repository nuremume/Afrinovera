import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  Globe,
  History,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, PageHeroBanner } from '../components/ui';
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

export function CompanyPages() {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const [downloaded, setDownloaded] = useState(false);

  const normalizedSection = section ? SECTION_ALIASES[section] || section : 'overview';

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
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AFRINOVERA Technologies — Corporate Profile</title>
<style>body{font-family:system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 24px;color:#071426;line-height:1.6}h1,h2{color:#0B1F3A}hr{border:none;border-top:1px solid #dce4ee;margin:24px 0}</style></head>
<body>
<h1>AFRINOVERA Technologies</h1>
<p><strong>Tagline:</strong> Innovation Beyond Boundaries.</p>
<p><strong>Brand Statement:</strong> Building intelligent solutions. Creating global opportunities. Shaping the future through technology.</p>
<hr/>
<h2>Vision</h2>
<p>To become a globally recognized technology company delivering innovative, reliable and accessible digital solutions that contribute to a connected and technology-driven future.</p>
<h2>Mission</h2>
<p>To provide professional technology services, develop effective software solutions and empower individuals and organizations through reliable, secure and innovative technology.</p>
<h2>Core Values</h2>
<ul>${EIGHT_VALUES.map((v) => `<li><strong>${v.title}:</strong> ${v.desc}</li>`).join('')}</ul>
<h2>Core Practice Areas</h2>
<ol>
<li>Web Development & Design</li>
<li>Software Solutions</li>
<li>Cybersecurity Solutions (Strictly System-Owner Authorized)</li>
<li>Computer & System Repair</li>
<li>IT Infrastructure & Networking</li>
<li>Technology Consulting & Support</li>
</ol>
<hr/>
<p>Contact: info@afrinovera.com | Quotes: quotes@afrinovera.com | Support: support@afrinovera.com</p>
</body></html>`;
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
        eyebrow="About AFRINOVERA Technologies"
        title="Innovation Beyond Boundaries."
        description="Building intelligent solutions. Creating global opportunities. Shaping the future through technology."
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={handleDownloadProfile}>
            <Download className="h-4 w-4" />
            {downloaded ? 'Profile Downloaded' : 'Download Company Profile'}
          </Button>
          <Button variant="secondaryDark" onClick={() => navigate('/services')}>
            Explore Our Services
          </Button>
          <Button variant="secondaryDark" onClick={() => navigate('/contact')}>
            Contact Our Team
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
                <span className={TYPOGRAPHY.scale.monoIndex}>0{idx + 1}.</span>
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
                See Our 8-Step Process <ArrowRight className="h-4 w-4" />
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
              <h2>Leadership & Governance</h2>
            </div>
            <p className={TYPOGRAPHY.scale.body}>
              AFRINOVERA operates through structured functional accountability across Executive Leadership, Operations & Project Management, Software & Web Engineering, Security & Infrastructure Practices, and Client Support—enforced internally via server-side role permissions. Individual team profiles are published only as verified staff details are approved.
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
                We enforce server-side authorization, strict input validation, auditable workflow logs, and explicit written owner authorization before any security review. Demonstration showcases are always clearly labeled as prototypes or reference designs.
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
                Partner With Us <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondaryDark" onClick={() => navigate('/careers')}>
                View Open Careers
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
                Download a clean, printable overview summarizing AFRINOVERA Technologies’ identity, vision, mission, eight core values, and six practice areas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="navy" onClick={handleDownloadProfile}>
                <Download className="h-4 w-4" /> Download Profile (.html)
              </Button>
              <Button variant="secondaryLight" onClick={() => navigate('/quote')}>
                Request a Quotation
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
