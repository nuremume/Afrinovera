import { Globe } from 'lucide-react';
import type { CompanySettings, Locale } from '../types';
import { SPACING, TYPOGRAPHY } from '../DesignSystem';
import { useNavigate } from 'react-router-dom';

export function Footer({
  locale,
  onLocaleChange,
  settings,
}: {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  settings: CompanySettings | null;
}) {
  const navigate = useNavigate();

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className={`${SPACING.container} py-12 sm:py-14`}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <img
              src="/brand/logo-dark.svg"
              alt="AFRINOVERA Technologies"
              className="h-10 w-auto"
              referrerPolicy="no-referrer"
            />
            <p className="text-sm leading-relaxed text-slate-400">
              {settings?.brandStatement ||
                'Building intelligent solutions. Creating global opportunities. Shaping the future through technology.'}
            </p>
            <p className={TYPOGRAPHY.scale.eyebrowDark}>
              {settings?.tagline || 'Innovation Beyond Boundaries.'}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Core Services</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {[
                { label: 'Web Development & Design', href: '/services/web-development-design' },
                { label: 'Software Solutions', href: '/services/software-solutions' },
                { label: 'Cybersecurity Solutions', href: '/services/cybersecurity-solutions' },
                { label: 'Computer & System Repair', href: '/services/computer-system-repair' },
                { label: 'IT Infrastructure & Networking', href: '/services/it-infrastructure-networking' },
                { label: 'Technology Consulting & Support', href: '/services/technology-consulting-support' },
              ].map((item) => (
                <li key={item.href}>
                  <button type="button" onClick={() => navigate(item.href)} className="hover:text-white transition-colors text-left py-0.5">
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Company, Work & Portals</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {[
                { label: 'Company Overview & Values', href: '/company' },
                { label: 'Industries We Serve', href: '/industries' },
                { label: 'Our Work & Demonstrations', href: '/portfolio' },
                { label: 'Resources & Knowledge Center', href: '/resources' },
                { label: 'Business & Partnerships', href: '/partnerships' },
                { label: 'Careers & Internships', href: '/careers' },
                { label: 'Client Portal (/client)', href: '/client' },
                { label: 'Administration Console', href: '/admin' },
              ].map((item) => (
                <li key={item.href}>
                  <button type="button" onClick={() => navigate(item.href)} className="hover:text-white transition-colors text-left py-0.5">
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white">Contact & Language</h4>
            <ul className="space-y-2 text-sm text-slate-400 break-words">
              <li>
                General:{' '}
                <a href={`mailto:${settings?.primaryEmail || 'info@afrinovera.com'}`} className="text-slate-200 hover:underline break-all">
                  {settings?.primaryEmail || 'info@afrinovera.com'}
                </a>
              </li>
              <li>
                Quotes:{' '}
                <a href={`mailto:${settings?.quotesEmail || 'quotes@afrinovera.com'}`} className="text-slate-200 hover:underline break-all">
                  {settings?.quotesEmail || 'quotes@afrinovera.com'}
                </a>
              </li>
              <li>
                Support:{' '}
                <a href={`mailto:${settings?.supportEmail || 'support@afrinovera.com'}`} className="text-slate-200 hover:underline break-all">
                  {settings?.supportEmail || 'support@afrinovera.com'}
                </a>
              </li>
              {settings?.phone && <li>Phone: <span className="text-slate-200">{settings.phone}</span></li>}
            </ul>

            <div className="pt-2">
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-navy-800 bg-navy-900 p-1">
                <Globe className="ml-2 h-3.5 w-3.5 text-slate-400 shrink-0" />
                {(
                  [
                    { code: 'en', label: 'EN' },
                    { code: 'om', label: 'OM' },
                    { code: 'am', label: 'AM' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onLocaleChange(item.code)}
                    className={`min-h-[34px] min-w-[36px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      locale === item.code ? 'bg-blue-700 text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-navy-800 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} AFRINOVERA Technologies. All rights reserved.</p>
            {settings?.footerNotice && <p className="text-slate-500">{settings.footerNotice}</p>}
          </div>
          <div className="flex flex-wrap gap-5">
            <button type="button" onClick={() => navigate('/privacy-policy')} className="py-1 hover:text-slate-200">
              Privacy Policy
            </button>
            <button type="button" onClick={() => navigate('/terms-of-service')} className="py-1 hover:text-slate-200">
              Terms of Service
            </button>
            <button type="button" onClick={() => navigate('/privacy-requests')} className="py-1 hover:text-slate-200">
              Privacy Requests
            </button>
            <button type="button" onClick={() => navigate('/consultation')} className="py-1 hover:text-slate-200">
              Book Consultation
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
