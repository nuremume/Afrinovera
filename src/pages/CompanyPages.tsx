import { useState } from 'react';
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
  Target,
  Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, PageHeroBanner } from '../components/ui';
import { SeoHead } from '../lib/seo';

const EIGHT_VALUES = [
  { title: 'Innovation', desc: 'Applying practical engineering and modern technology to solve operational bottlenecks.' },
  { title: 'Professionalism', desc: 'Structured communication, honest scope estimation, and disciplined execution.' },
  { title: 'Reliability', desc: 'Building maintainable software, resilient networks, and systems that perform consistently.' },
  { title: 'Integrity', desc: 'Transparent pricing, accurate reporting, and never misrepresenting capabilities or showcases.' },
  { title: 'Security', desc: 'Embedding access control, owner-authorized security reviews, and backup planning from day one.' },
  { title: 'Customer Satisfaction', desc: 'Supporting every client engagement with portal visibility and post-delivery care.' },
  { title: 'Continuous Improvement', desc: 'Iteratively refining architecture, workflows, and technical skills as standards evolve.' },
  { title: 'International Collaboration', desc: 'Supporting organizations globally across time zones, currencies, and languages.' },
];

const COMPANY_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'vision-mission', label: 'Vision & Mission' },
  { id: 'values', label: 'Our Values' },
  { id: 'governance', label: 'Leadership & Governance' },
  { id: 'history', label: 'History & Responsibility' },
  { id: 'quality-security', label: 'Quality & Security' },
  { id: 'profile', label: 'Company Profile' },
];

export function CompanyPages() {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const [downloaded, setDownloaded] = useState(false);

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

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="About AFRINOVERA Technologies | Company Overview, Vision & Values"
        description="Learn about AFRINOVERA Technologies: our brand statement, vision, mission, eight core values, governance model, quality and security commitment, and downloadable company profile."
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
          <Button variant="secondaryDark" onClick={() => navigate('/business')}>
            Business & Partnerships
          </Button>
        </div>
      </PageHeroBanner>

      {/* Section Sub-Navigation */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className={`${SPACING.container} py-3 overflow-x-auto flex items-center gap-2`}>
          {COMPANY_SECTIONS.map((item) => {
            const active = (section || 'overview') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id === 'overview' ? '/company' : `/company/${item.id}`)}
                className={`${UI.tabButtonBase} ${active ? 'bg-navy-900 text-white' : UI.tabInactive}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Company Overview */}
      <section className={`${SPACING.sectionY} bg-[var(--color-surface)]`}>
        <div className={`${SPACING.container} grid gap-10 lg:grid-cols-12 items-start`}>
          <div className="lg:col-span-7 space-y-4">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Company Overview</p>
            <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
              Unified Technology Services for International Organizations
            </h2>
            <p className={TYPOGRAPHY.scale.leadLight}>
              AFRINOVERA Technologies is a technology services and digital solutions company focused on helping individuals, growing businesses, and institutions solve operational technology challenges and deploy reliable digital systems.
            </p>
            <p className={TYPOGRAPHY.scale.body}>
              Instead of coordinating separate vendors for web engineering, internal business software, cybersecurity assessments, computer repair, and office networking, clients partner with one structured team connected through an authenticated Client Portal.
            </p>
          </div>

          <Card variant="muted" padding="lg" className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-navy-900">
              <Building2 className="h-5 w-5 text-blue-700 shrink-0" />
              <span>Integrated Digital Platform</span>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Public Corporate Website serving international audiences</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Customer Portal (/client) for quotations, projects, files & support</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Role-Based Operations System (/admin) for controlled execution</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* Vision & Mission */}
      <section id="vision-mission" className={`${SPACING.sectionY} bg-[var(--color-surface-muted)] border-y border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-6 md:grid-cols-2`}>
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2.5 text-lg font-bold text-navy-900">
              <Eye className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>Our Vision</h2>
            </div>
            <p className={TYPOGRAPHY.scale.leadLight}>
              To become a globally recognized technology company delivering innovative, reliable and accessible digital solutions that contribute to a connected and technology-driven future.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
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
      <section id="values" className={`${SPACING.sectionY} bg-[var(--color-surface)]`}>
        <div className={SPACING.container}>
          <div className="max-w-2xl">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Guiding Principles</p>
            <h2 className={`mt-1 ${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Our Eight Core Values</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EIGHT_VALUES.map((val, idx) => (
              <Card key={val.title} variant="muted" padding="md">
                <span className={TYPOGRAPHY.scale.monoIndex}>0{idx + 1}.</span>
                <h3 className="mt-2 font-display text-base font-bold text-navy-900">{val.title}</h3>
                <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{val.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Governance + History + Quality & Security */}
      <section className={`${SPACING.sectionY} bg-[var(--color-surface-muted)] border-t border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-6 lg:grid-cols-3`}>
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <Users className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>Leadership & Governance</h2>
            </div>
            <p className={TYPOGRAPHY.scale.body}>
              AFRINOVERA operates through structured functional accountability across Executive Leadership, Operations & Project Management, Software & Web Engineering, Security & Infrastructure Practices, and Customer Support—enforced internally via server-side RBAC.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <History className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>History & Corporate Responsibility</h2>
            </div>
            <p className={TYPOGRAPHY.scale.body}>
              Founded to bridge fragmented IT delivery with international engineering discipline, AFRINOVERA prioritizes accessible education on cybersecurity hygiene, reliable infrastructure for schools and NGOs, and transparent long-term partnerships.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <Lock className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>Quality & Security Commitment</h2>
            </div>
            <p className={TYPOGRAPHY.scale.body}>
              We enforce server-side authorization, strict input validation, auditable workflow logs, and explicit system-owner authorization prior to any security review. Demonstration showcases are always labeled transparently.
            </p>
          </Card>
        </div>

        <div className={`${SPACING.container} mt-8 grid gap-6 md:grid-cols-2`}>
          <Card variant="dark" padding="lg" className="flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
                <Globe className="h-4 w-4" /> Strategic Collaboration
              </div>
              <h3 className="font-display text-xl font-bold">Partnerships & Careers</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Explore technology alliances, reseller collaborations, engineering roles, and structured internships with AFRINOVERA Technologies.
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
                <Compass className="h-4 w-4" /> Corporate Profile Document
              </div>
              <h3 className="font-display text-xl font-bold text-navy-900">Download AFRINOVERA Overview</h3>
              <p className={TYPOGRAPHY.scale.body}>
                Download a clean, printable corporate overview summarizing AFRINOVERA Technologies’ identity, vision, mission, values, and six practice areas.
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
