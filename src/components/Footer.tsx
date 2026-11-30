import { Clock, MapPin } from 'lucide-react';
import type { CompanySettings, Locale, ServiceItem } from '../types';
import { pickText, t } from '../i18n/translations';
import { SPACING, TYPOGRAPHY } from '../DesignSystem';
import { useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from './LanguageSwitcher';

function isValidHttpUrl(url?: string): url is string {
  return Boolean(url && /^https?:\/\/.+/i.test(url.trim()));
}

const DEFAULT_FOOTER_SERVICES = [
  {
    href: '/services/web-development-design',
    label: {
      en: 'Web Development & Design',
      om: 'Misooma fi Dizaayinii Weebsaayitii',
      am: 'የድረ-ገጽ ልማት እና ዲዛይን',
      ar: 'تطوير وتصميم المواقع الإلكترونية',
    },
  },
  {
    href: '/services/software-solutions',
    label: {
      en: 'Software Solutions',
      om: 'Furmaata Sooftiweerii',
      am: 'የሶፍትዌር መፍትሄዎች',
      ar: 'حلول البرمجيات المخصصة',
    },
  },
  {
    href: '/services/cybersecurity-solutions',
    label: {
      en: 'Cybersecurity Solutions',
      om: 'Furmaata Nageenya Saayibarii',
      am: 'የሳይበር ደህንነት መፍትሄዎች',
      ar: 'حلول الأمن السيبراني',
    },
  },
  {
    href: '/services/computer-system-repair',
    label: {
      en: 'Computer & System Repair',
      om: 'Suphaa Kompiitaraa fi Sirnaa',
      am: 'የኮምፒውተር እና የሲስተም ጥገና',
      ar: 'صيانة الحواسيب والأنظمة',
    },
  },
  {
    href: '/services/it-infrastructure-networking',
    label: {
      en: 'IT Infrastructure & Networking',
      om: 'Bu’uuraalee IT fi Neetworkii',
      am: 'የአይቲ መሰረተ ልማት እና ኔትወርኪንግ',
      ar: 'البنية التحتية لتقنية المعلومات والشبكات',
    },
  },
  {
    href: '/services/technology-consulting-support',
    label: {
      en: 'Technology Consulting & Support',
      om: 'Gorsa Teeknoloojii fi Deeggarsa',
      am: 'የቴክኖሎጂ አማካሪነት እና ድጋፍ',
      ar: 'الاستشارات التقنية والدعم المستمر',
    },
  },
];

export function Footer({
  locale,
  onLocaleChange,
  settings,
  services = [],
}: {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  settings: CompanySettings | null;
  services?: ServiceItem[];
}) {
  const navigate = useNavigate();

  const socialEntries = [
    { key: 'linkedin', label: 'LinkedIn', url: settings?.socialLinks?.linkedin },
    { key: 'github', label: 'GitHub', url: settings?.socialLinks?.github },
    { key: 'x', label: 'X', url: settings?.socialLinks?.x },
  ].filter((item): item is { key: string; label: string; url: string } => isValidHttpUrl(item.url));

  const serviceLinks =
    services.length > 0
      ? services.map((svc) => ({
          href: `/services/${svc.slug}`,
          label: pickText(svc.title, locale),
        }))
      : DEFAULT_FOOTER_SERVICES.map((item) => ({
          href: item.href,
          label: pickText(item.label, locale),
        }));

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className={`${SPACING.container} py-12 sm:py-14`}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div dir="ltr" className="inline-block">
              <img
                src="/brand/logo-dark.svg"
                alt="AFRINOVERA Technologies"
                className="h-10 w-auto"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {locale === 'en' && settings?.brandStatement
                ? settings.brandStatement
                : t(locale, 'hero.statement')}
            </p>
            <p className={TYPOGRAPHY.scale.eyebrowDark}>
              {locale === 'en' && settings?.tagline
                ? settings.tagline
                : t(locale, 'hero.tagline')}
            </p>
            {settings?.officeAddress && (
              <p className="flex items-start gap-2 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.officeAddress}</span>
              </p>
            )}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              {t(locale, 'footer.coreServices')}
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {serviceLinks.map((item) => (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="hover:text-white transition-colors text-start py-0.5"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              {t(locale, 'footer.companyPortals')}
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {[
                { label: t(locale, 'nav.companyVision'), href: '/company' },
                { label: t(locale, 'nav.industries'), href: '/industries' },
                { label: t(locale, 'nav.workDemo'), href: '/portfolio' },
                { label: t(locale, 'nav.quickResources'), href: '/resources' },
                { label: t(locale, 'nav.mobileBusiness'), href: '/partnerships' },
                { label: t(locale, 'nav.careers'), href: '/careers' },
                { label: t(locale, 'nav.portal'), href: '/client' },
                { label: t(locale, 'footer.adminConsole'), href: '/admin' },
              ].map((item) => (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="hover:text-white transition-colors text-start py-0.5"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white">
              {t(locale, 'footer.contactLanguage')}
            </h4>
            <ul className="space-y-2 text-sm text-slate-400 break-words">
              <li>
                {t(locale, 'footer.general')}:{' '}
                <a
                  dir="ltr"
                  href={`mailto:${settings?.primaryEmail || 'info@afrinovera.com'}`}
                  className="text-slate-200 hover:underline break-all inline-block"
                >
                  {settings?.primaryEmail || 'info@afrinovera.com'}
                </a>
              </li>
              <li>
                {t(locale, 'footer.quotes')}:{' '}
                <a
                  dir="ltr"
                  href={`mailto:${settings?.quotesEmail || 'quotes@afrinovera.com'}`}
                  className="text-slate-200 hover:underline break-all inline-block"
                >
                  {settings?.quotesEmail || 'quotes@afrinovera.com'}
                </a>
              </li>
              <li>
                {t(locale, 'footer.support')}:{' '}
                <a
                  dir="ltr"
                  href={`mailto:${settings?.supportEmail || 'support@afrinovera.com'}`}
                  className="text-slate-200 hover:underline break-all inline-block"
                >
                  {settings?.supportEmail || 'support@afrinovera.com'}
                </a>
              </li>
              {settings?.privacyEmail && (
                <li>
                  {t(locale, 'footer.privacy')}:{' '}
                  <a
                    dir="ltr"
                    href={`mailto:${settings.privacyEmail}`}
                    className="text-slate-200 hover:underline break-all inline-block"
                  >
                    {settings.privacyEmail}
                  </a>
                </li>
              )}
              {settings?.phone && (
                <li>
                  {t(locale, 'footer.phone')}:{' '}
                  <span dir="ltr" className="text-slate-200 inline-block tabular-nums">
                    {settings.phone}
                  </span>
                </li>
              )}
            </ul>

            {settings?.businessHours && (
              <p className="flex items-start gap-2 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{pickText(settings.businessHours, locale)}</span>
              </p>
            )}

            {socialEntries.length > 0 && (
              <div className="flex flex-wrap gap-3 text-xs">
                {socialEntries.map((item) => (
                  <a
                    key={item.key}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-white underline underline-offset-4"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}

            <div className="pt-1">
              <LanguageSwitcher
                locale={locale}
                onLocaleChange={onLocaleChange}
                variant="dark"
                align="start"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-navy-800 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>
              <span dir="ltr">© {new Date().getFullYear()}</span> {t(locale, 'footer.rightsReserved')}
            </p>
            {settings?.footerNotice && <p className="text-slate-500">{settings.footerNotice}</p>}
          </div>
          <div className="flex flex-wrap gap-5">
            <button type="button" onClick={() => navigate('/privacy-policy')} className="py-1 hover:text-slate-200">
              {t(locale, 'footer.privacyPolicy')}
            </button>
            <button type="button" onClick={() => navigate('/terms-of-service')} className="py-1 hover:text-slate-200">
              {t(locale, 'footer.termsService')}
            </button>
            <button type="button" onClick={() => navigate('/privacy-requests')} className="py-1 hover:text-slate-200">
              {t(locale, 'footer.privacyRequests')}
            </button>
            <button type="button" onClick={() => navigate('/consultation')} className="py-1 hover:text-slate-200">
              {t(locale, 'footer.bookConsultation')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
