import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Locale, LocalizedText } from '../types';
import { pickText, t } from '../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, PageHeroBanner } from '../components/ui';
import { SeoHead } from '../lib/seo';

interface ProcessStepItem {
  step: string;
  titleKey: string;
  desc: LocalizedText;
  deliverable: LocalizedText;
}

const EIGHT_STEPS: ProcessStepItem[] = [
  {
    step: '01',
    titleKey: 'process.step1',
    desc: {
      en: 'We meet with you to understand your operational goals, target audience, and constraints.',
      om: 'Kaayyoo hojii keessan, maamiltoota keessan fi daangaa jiru hubachuuf isin waliin mari’anna.',
      am: 'የስራ ግቦችዎን፣ ተጠቃሚዎችዎን እና ሁኔታዎችን ለመረዳት ከእርስዎ ጋር እንገናኛለን።',
      ar: 'نجتمع بكم لفهم أهدافكم التشغيلية والجمهور المستهدف والقيود التقنية والميزانية.',
    },
    deliverable: {
      en: 'Discovery summary and scope direction',
      om: 'Cuunfaa marii fi kallattii daangaa hojii',
      am: 'የምክክር ማጠቃለያ እና የስራ አቅጣጫ',
      ar: 'ملخص الاستكشاف وتوجيه النطاق',
    },
  },
  {
    step: '02',
    titleKey: 'process.step2',
    desc: {
      en: 'Our analysts and engineers document user roles, functional workflows, security requirements, and dependencies.',
      om: 'Xiinxaltoonni fi injinaroonni keenya gahee fayyadamaa, adeemsa hojii fi fedhii nageenyaa galmeessu.',
      am: 'ተንታኞቻችን እና መሐንዲሶቻችን የተጠቃሚ ሚናዎችን፣ የስራ ፍሰቶችን እና የደህንነት መስፈርቶችን ይሰንዳሉ።',
      ar: 'يوثّق محللونا ومهندسونا أدوار المستخدمين ومسارات العمل ومتطلبات الأمان والاعتماديات.',
    },
    deliverable: {
      en: 'Validated technical specification',
      om: 'Ibsa teeknikaa mirkanaa’e',
      am: 'የተረጋገጠ ቴክኒካዊ መስፈርት',
      ar: 'مواصفات تقنية معتمدة',
    },
  },
  {
    step: '03',
    titleKey: 'process.step3',
    desc: {
      en: 'You receive an itemized quotation detailing deliverables, timeline, and pricing directly in the Client Portal.',
      om: 'Tilmaama gatii tarreeffame bu’aa hojii, yeroo fi gatii ibsu Poortaala Maamilaa keessatti argattu.',
      am: 'ውጤቶችን፣ የጊዜ ሰሌዳን እና ዋጋን የሚዘረዝር የዋጋ ግምት በቀጥታ በደንበኛ ፖርታል ያገኛሉ።',
      ar: 'تستلمون عرض سعر مفصل يوضح المخرجات والجدول الزمني والتكلفة مباشرة في بوابة العملاء.',
    },
    deliverable: {
      en: 'Formal quotation with reference number',
      om: 'Tilmaama gatii idilee lakkoofsa hordoffii qabu',
      am: 'የመከታተያ ቁጥር ያለው መደበኛ የዋጋ ግምት',
      ar: 'عرض سعر رسمي برقم مرجعي',
    },
  },
  {
    step: '04',
    titleKey: 'process.step4',
    desc: {
      en: 'We design relational database schemas, system architecture, and responsive UI wireframes prior to build.',
      om: 'Ijaarsa dura caasaa daataabeezii, arkiitekturaa sirnaa fi dizaayinii UI moobaayilaaf mijatu qopheessina.',
      am: 'ከግንባታ በፊት የዳታቤዝ መዋቅር፣ የሲስተም አርክቴክቸር እና ምላሽ ሰጪ UI ዲዛይን እንሰራለን።',
      ar: 'نصمم مخططات قواعد البيانات وبنية النظام ونماذج واجهة المستخدم المتجاوبة قبل البدء بالتنفيذ.',
    },
    deliverable: {
      en: 'Architecture blueprint and UI sign-off',
      om: 'Moodeela arkiitekturaa fi mirkaneessa UI',
      am: 'የአርክቴክቸር ንድፍ እና የUI ማረጋገጫ',
      ar: 'مخطط البنية واعتماد واجهة المستخدم',
    },
  },
  {
    step: '05',
    titleKey: 'process.step5',
    desc: {
      en: 'Websites, software modules, security hardening, or office networks are built with transparent stage updates.',
      om: 'Weebsaayitiin, sooftiweeriin, cimsaa nageenyaa ykn neetworkiin hordoffii ifaan ijaaramu.',
      am: 'ድረ-ገጾች፣ ሶፍትዌሮች፣ የደህንነት ማጠናከሪያ ወይም ኔትወርኮች በግልጽ የሂደት መረጃ ይገነባሉ።',
      ar: 'تُبنى المواقع أو الوحدات البرمجية أو التحصينات الأمنية أو الشبكات مع تحديثات مرحلية شفافة.',
    },
    deliverable: {
      en: 'Working milestones and staging reviews',
      om: 'Boqonnaalee hojjetan fi sakatta’iinsa yaalii',
      am: 'የሚሰሩ የፕሮጀክት ምዕራፎች እና የሙከራ ግምገማዎች',
      ar: 'معالم تسليم عملية ومراجعات في بيئة الاختبار',
    },
  },
  {
    step: '06',
    titleKey: 'process.step6',
    desc: {
      en: 'Functional, security, responsiveness, and performance checks are completed across desktop and mobile devices.',
      om: 'Qorannoon hojii, nageenyaa, moobaayilaa fi saffisaa meeshaalee hunda irratti ni raawwatama.',
      am: 'በዴስክቶፕ እና በሞባይል መሳሪያዎች ላይ የተግባር፣ የደህንነት እና የአፈጻጸም ሙከራዎች ይካሄዳሉ።',
      ar: 'تُستكمل اختبارات الوظائف والأمان والتجاوب والأداء عبر أجهزة سطح المكتب والجوال.',
    },
    deliverable: {
      en: 'QA sign-off and user acceptance',
      om: 'Mirkaneessa qulqullinaa fi fudhatama fayyadamaa',
      am: 'የጥራት ማረጋገጫ እና የተጠቃሚ ተቀባይነት',
      ar: 'اعتماد ضمان الجودة وقبول المستخدم',
    },
  },
  {
    step: '07',
    titleKey: 'process.step7',
    desc: {
      en: 'Production launch with HTTPS, backup configuration, documentation, and hands-on team onboarding.',
      om: 'Tamsaasa hojii HTTPS, qindaa’ina kuusaa, galmee fi leenjii garee waliin.',
      am: 'ከHTTPS፣ ከባክአፕ ውቅር፣ ከሰነድ እና ከቡድን ስልጠና ጋር ወደ ስራ ማስገባት።',
      ar: 'الإطلاق الإنتاجي مع HTTPS وإعداد النسخ الاحتياطي والتوثيق وتدريب الفريق عملياً.',
    },
    deliverable: {
      en: 'Live deployment and documentation',
      om: 'Tamsaasa hojiirra ooluu fi galmee qajeelfamaa',
      am: 'ቀጥታ ስራ ማስጀመር እና ሰነድ',
      ar: 'إطلاق مباشر وتوثيق كامل',
    },
  },
  {
    step: '08',
    titleKey: 'process.step8',
    desc: {
      en: 'Continuous monitoring, updates, hardware care, and priority Client Portal support ticketing.',
      om: 'Hordoffii itti fufiinsa qabu, haaromsaa, kunuunsa kompiitaraa fi deeggarsa tikkeettii poortaalaa.',
      am: 'ቀጣይነት ያለው ክትትል፣ ማሻሻያዎች፣ የሃርድዌር እንክብካቤ እና የደንበኛ ፖርታል ድጋፍ።',
      ar: 'مراقبة مستمرة وتحديثات وصيانة للأجهزة ونظام تذاكر دعم ذو أولوية عبر بوابة العملاء.',
    },
    deliverable: {
      en: 'Ongoing reliability and support access',
      om: 'Amanamummaa itti fufiinsa qabuu fi deeggarsa yeroo hunda',
      am: 'ቀጣይ አስተማማኝነት እና የድጋፍ አገልግሎት',
      ar: 'استقرار مستمر ووصول مباشر للدعم الفني',
    },
  },
];

export function ProcessPage({ locale = 'en' }: { locale?: Locale }) {
  const navigate = useNavigate();

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title={`${t(locale, 'section.process')} | AFRINOVERA Technologies`}
        description={t(locale, 'process.heroSub')}
        path="/process"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'process.eyebrow')}
        title={t(locale, 'section.process')}
        description={t(locale, 'process.heroSub')}
      />

      <div className={`${SPACING.containerNarrow} ${SPACING.contentPadY} space-y-5`}>
        {EIGHT_STEPS.map((item) => (
          <Card
            key={item.step}
            className="flex flex-col sm:flex-row gap-4 sm:gap-6 p-6 sm:p-7"
          >
            <div dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-2xl text-blue-700 shrink-0`}>
              {item.step}.
            </div>
            <div className="flex-1 min-w-0">
              <h2 className={`${TYPOGRAPHY.scale.cardTitle} text-navy-900`}>
                {t(locale, item.titleKey)}
              </h2>
              <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{pickText(item.desc, locale)}</p>
              <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{pickText(item.deliverable, locale)}</span>
              </p>
            </div>
          </Card>
        ))}

        <Card
          variant="dark"
          padding="lg"
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
        >
          <div>
            <h3 className="text-xl font-bold">{t(locale, 'cta.bannerTitle')}</h3>
            <p className="mt-1 text-sm text-slate-300">{t(locale, 'cta.bannerSub')}</p>
          </div>
          <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-3 shrink-0">
            <Button variant="secondaryDark" onClick={() => navigate('/consultation')}>
              {t(locale, 'footer.bookConsultation')}
            </Button>
            <Button onClick={() => navigate('/quote')}>
              {t(locale, 'nav.quote')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
