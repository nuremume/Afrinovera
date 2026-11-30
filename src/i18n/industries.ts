import type { IndustryItem, Locale } from '../types';

export interface LocalizedIndustryCopy {
  name: string;
  summary: string;
  challenges: string[];
  howAfrinoveraHelps: string[];
}

export const INDUSTRY_TRANSLATIONS: Record<string, Record<Locale, LocalizedIndustryCopy>> = {
  'education-elearning': {
    en: {
      name: 'Education & E-Learning',
      summary: 'Admissions portals, student records, academic fee ledgers, e-learning tools, and campus Wi-Fi infrastructure.',
      challenges: [
        'Paper-based admissions and fragmented grade/fee spreadsheets',
        'Slow or unreliable campus Wi-Fi for computer labs and faculty',
        'Outdated institutional websites that frustrate prospective parents and students',
      ],
      howAfrinoveraHelps: [
        'Custom school management and parent/student portal software',
        'Structured campus LAN, multi-building Wi-Fi, and lab workstation care',
        'Accessible institutional websites and e-learning portals',
      ],
    },
    om: {
      name: 'Barnootaa fi E-Learning',
      summary: 'Poortaala galmee barattootaa, galmee qabxii fi kaffaltii, meeshaalee barnoota dijitaalaa fi Wi-Fi kaampasii.',
      challenges: [
        'Galmee waraqaa irratti hundaa’ee fi gabatee qabxii/kaffaltii walxaxaa',
        'Wi-Fi kaampasii dadhabaa laabii kompiitaraa fi barsiisota rakkisu',
        'Weebsaayitii dhaabbataa moofaa maatii fi barattoota haaraa hin harkifne',
      ],
      howAfrinoveraHelps: [
        'Sooftiweerii bulchiinsa mana barumsaa fi poortaala maatii/barataa',
        'Neetworkii kaampasii qindaa’aa, Wi-Fi fi kunuunsa kompiitara laabii',
        'Weebsaayitoota barnootaa fi madalii e-learning salphaatti banaman',
      ],
    },
    am: {
      name: 'ትምህርት እና ኢ-ለርኒንግ',
      summary: 'የምዝገባ ፖርታሎች፣ የተማሪ መረጃዎች፣ የትምህርት ክፍያ መዝገቦች፣ የመማሪያ መሳሪያዎች እና የካምፓስ ዋይፋይ።',
      challenges: [
        'በወረቀት ላይ የተመሰረተ ምዝገባ እና የተበታተኑ የውጤት/ክፍያ ስፕሬድሺቶች',
        'ለኮምፒውተር ላቦች እና ለመምህራን የማያስተማምን የካምፓስ ዋይፋይ',
        'ወላጆችን እና አዳዲስ ተማሪዎችን የሚያስቸግሩ ያረጁ የተቋም ድረ-ገጾች',
      ],
      howAfrinoveraHelps: [
        'ብጁ የትምህርት ቤት አስተዳደር እና የወላጅ/ተማሪ ፖርታል ሶፍትዌር',
        'የተደራጀ የካምፓስ LAN፣ ዋይፋይ እና የላብ ኮምፒውተሮች ጥገና',
        'ተደራሽ የትምህርት ተቋም ድረ-ገጾች እና የኢ-ለርኒንግ መድረኮች',
      ],
    },
    ar: {
      name: 'التعليم والتعلم الإلكتروني',
      summary: 'بوابات القبول، وسجلات الطلاب، ودفاتر الرسوم الدراسية، وأدوات التعلم الإلكتروني، وشبكات الواي فاي الجامعية.',
      challenges: [
        'عمليات قبول ورقية وجداول متفرقة للدرجات والرسوم الدراسية',
        'شبكات واي فاي بطيئة أو غير مستقرة لمعامل الحاسوب وأعضاء هيئة التدريس',
        'مواقع مؤسسية قديمة تصعّب تجربة أولياء الأمور والطلاب المحتملين',
      ],
      howAfrinoveraHelps: [
        'برمجيات مخصصة لإدارة المدارس وبوابات أولياء الأمور والطلاب',
        'شبكات LAN مهيكلة وواي فاي متعدد المباني وصيانة أجهزة المعامل',
        'مواقع تعليمية متاحة للجميع ومنصات تعلم إلكتروني متكاملة',
      ],
    },
  },
  'healthcare-medical': {
    en: {
      name: 'Healthcare & Medical Clinics',
      summary: 'Dependable clinic booking portals, appointment records, secure office networks, and reliable workstation support.',
      challenges: [
        'Disorganized patient appointment scheduling and paper follow-ups',
        'Workstations slowing down reception and billing desks',
        'Unisolated clinic Wi-Fi networks putting sensitive records at risk',
      ],
      howAfrinoveraHelps: [
        'Clinic appointment websites and internal record-tracking software',
        'Network segmentation, automated backups, and authorized security hardening',
        'Rapid workstation repair, SSD upgrades, and preventive maintenance',
      ],
    },
    om: {
      name: 'Fayyaa fi Kilinikoota',
      summary: 'Poortaala beellama yaalaa amanamaa, galmee dhukkubsataa, neetworkii nageenya qabuu fi deeggarsa kompiitaraa.',
      challenges: [
        'Sagantaa beellama dhukkubsataa hin qindoomnee fi hordoffii waraqaa',
        'Kompiitaroota suuta hojjetan kan kutaa simannaa fi kaffaltii harkifachiisan',
        'Wi-Fi kilinikaa addaan hin baane kan daataa dhukkubsataa balaaf saaxilu',
      ],
      howAfrinoveraHelps: [
        'Weebsaayitii beellamaa fi sooftiweerii hordoffii galmee kilinikaa',
        'Qoqqoodinsa neetworkii, kuusaa ofumaa fi cimsaa nageenyaa hayyamamaa',
        'Suphaa kompiitaraa saffisaa, fooyya’iinsa SSD fi kunuunsa ittisaa',
      ],
    },
    am: {
      name: 'ጤና እና የህክምና ክሊኒኮች',
      summary: 'አስተማማኝ የክሊኒክ ቀጠሮ ፖርታሎች፣ የታካሚ መዝገቦች፣ ደህንነቱ የተጠበቀ ኔትወርክ እና የኮምፒውተር ድጋፍ።',
      challenges: [
        'ያልተደራጀ የታካሚ ቀጠሮ አያያዝ እና የወረቀት ክትትል',
        'የእንግዳ መቀበያ እና የክፍያ ክፍሎችን የሚያዘገዩ ዘገምተኛ ኮምፒውተሮች',
        'ሚስጥራዊ መረጃዎችን ለአደጋ የሚያጋልጥ ያልተነጠለ የክሊኒክ ዋይፋይ',
      ],
      howAfrinoveraHelps: [
        'የክሊኒክ ቀጠሮ ድረ-ገጾች እና የውስጥ መዝገብ መከታተያ ሶፍትዌር',
        'የኔትወርክ መለያየት፣ ራስ-ሰር ባክአፕ እና የተፈቀደ የደህንነት ማጠናከሪያ',
        'ፈጣን የኮምፒውተር ጥገና፣ የSSD ማሻሻያ እና መከላከያ ጥገና',
      ],
    },
    ar: {
      name: 'الرعاية الصحية والعيادات الطبية',
      summary: 'بوابات حجز موثوقة للعيادات، وسجلات المواعيد، وشبكات مكتبية آمنة، ودعم فني مستقر لمحطات العمل.',
      challenges: [
        'فوضى جدولة مواعيد المرضى والمتابعة عبر السجلات الورقية',
        'تباطؤ الحواسيب في مكاتب الاستقبال والفوترة الطبية',
        'شبكات واي فاي غير معزولة تعرّض سجلات العيادة الحساسة للخطر',
      ],
      howAfrinoveraHelps: [
        'مواقع لحجز مواعيد العيادات وبرمجيات داخلية لتتبع السجلات',
        'تقسيم الشبكات والنسخ الاحتياطي التلقائي وتحصين الأمان بتفويض رسمي',
        'صيانة سريعة لمحطات العمل وترقيات SSD وصيانة وقائية دورية',
      ],
    },
  },
  'finance-professional': {
    en: {
      name: 'Finance & Professional Services',
      summary: 'Credible corporate websites, secure document portals, role-governed workflows, and authorized security assessments.',
      challenges: [
        'Lack of clear audit trails and access controls across internal reports',
        'Outdated online presence failing to convey trust to institutional clients',
        'Risk of phishing or weak endpoint and server configurations',
      ],
      howAfrinoveraHelps: [
        'Executive-grade websites paired with authenticated client document portals',
        'Owner-authorized web security reviews and staff awareness sessions',
        'Role-governed operations dashboards and structured data backups',
      ],
    },
    om: {
      name: 'Faayinaansii fi Tajaajila Ogummaa',
      summary: 'Weebsaayitii dhaabbilee amanamaa, poortaala dookumentii nageenya qabu, adeemsa gahee hojii fi sakatta’iinsa nageenyaa.',
      challenges: [
        'Hanqina galmee hordoffii fi to’annoo seensaa gabaasa keessaa irratti',
        'Fuula intarneetii moofaa maamiltoota gurguddaa biratti amantaa hin uumne',
        'Balaa phishing ykn qindaa’ina sarvarii dadhabaa',
      ],
      howAfrinoveraHelps: [
        'Weebsaayitii sadarkaa olaanaa poortaala dookumentii mirkanaa’e waliin',
        'Sakatta’iinsa nageenya weebii hayyamamaa fi leenjii hubannoo hojjettootaa',
        'Daashboordii hojii gahee hojiin to’atamuu fi kuusaa daataa qindaa’e',
      ],
    },
    am: {
      name: 'ፋይናንስ እና የሙያ አገልግሎቶች',
      summary: 'ታማኝ የድርጅት ድረ-ገጾች፣ ደህንነታቸው የተጠበቀ የሰነድ ፖርታሎች፣ በሚና የሚመሩ ስራዎች እና የደህንነት ግምገማ።',
      challenges: [
        'በውስጥ ሪፖርቶች ላይ ግልጽ የኦዲት መዝገብ እና የመዳረሻ ቁጥጥር አለመኖር',
        'ለተቋማዊ ደንበኞች እምነት የማይፈጥር ያረጀ የመስመር ላይ ገጽታ',
        'የፊሺንግ ስጋት ወይም ደካማ የሰርቨር እና የኮምፒውተር ውቅር',
      ],
      howAfrinoveraHelps: [
        'ከተረጋገጠ የደንበኛ ሰነድ ፖርታል ጋር የተጣመሩ ዘመናዊ ድረ-ገጾች',
        'በባለቤት የተፈቀደ የድር ደህንነት ግምገማ እና የሰራተኞች ስልጠና',
        'በሚና የሚመሩ የስራ ዳሽቦርዶች እና የተደራጀ የመረጃ ባክአፕ',
      ],
    },
    ar: {
      name: 'الخدمات المالية والمهنية',
      summary: 'مواقع مؤسسية موثوقة، وبوابات مستندات محمية، ومسارات عمل مقسّمة بالصلاحيات، وتقييمات أمنية مفوضة.',
      challenges: [
        'غياب سجلات التدقيق الواضحة وضوابط الوصول في التقارير الداخلية',
        'حضور رقمي قديم لا يعكس الثقة المطلوبة أمام العملاء المؤسسيين',
        'مخاطر التصيد الاحتيالي أو ضعف إعدادات الأجهزة والخوادم',
      ],
      howAfrinoveraHelps: [
        'مواقع احترافية رفيعة المستوى مقترنة ببوابات مستندات موثقة للعملاء',
        'مراجعات أمنية للويب بتفويض المالك وجلسات توعية للموظفين',
        'لوحات تشغيلية مضبوطة بالصلاحيات مع نسخ احتياطي منظم للبيانات',
      ],
    },
  },
  'retail-ecommerce': {
    en: {
      name: 'Retail & E-Commerce',
      summary: 'Online product catalogs, mobile-first storefronts, multi-branch inventory tracking, and point-of-sale reliability.',
      challenges: [
        'Manual stock spreadsheets causing overselling or missing items',
        'Websites that load poorly on mobile phones or lack clear inquiry flows',
        'Unreliable store connectivity disrupting daily transactions',
      ],
      howAfrinoveraHelps: [
        'Fast, searchable e-commerce storefronts and structured product catalogs',
        'Custom multi-branch inventory & supplier management systems',
        'Dependable store network setup and POS workstation support',
      ],
    },
    om: {
      name: 'Daldala Qajeelaa fi E-Commerce',
      summary: 'Kaataalogii oomishaa onlaayinii, dukaana bilbilaaf mijataa, hordoffii kuusaa damee hedduu fi deeggarsa POS.',
      challenges: [
        'Gabatee kuusaa harkaan qabamu kan hanqina ykn dogoggora gurgurtaa fidu',
        'Weebsaayitoota bilbila irratti suuta hojjetan fi karaa gaaffii hin qabne',
        'Walqunnamtii dukaanaa addaan citu kan bittaa fi gurgurtaa gufachiisu',
      ],
      howAfrinoveraHelps: [
        'Dukaana e-commerce saffisaa fi kaataalogii oomishaa salphaatti barbaadamu',
        'Sirna bulchiinsa kuusaa damee hedduu fi dhiyeessitootaa',
        'Neetworkii dukaanaa amanamaa fi suphaa/deeggarsa kompiitara POS',
      ],
    },
    am: {
      name: 'ችርቻሮ እና ኢ-ኮሜርስ',
      summary: 'የመስመር ላይ የምርት ካታሎጎች፣ ለሞባይል ምቹ መደብሮች፣ ባለብዙ ቅርንጫፍ የእቃ ክምችት እና የPOS አስተማማኝነት።',
      challenges: [
        'ከመጠን በላይ ሽያጭ ወይም የእቃ መጥፋት የሚያስከትሉ በእጅ የሚሰሩ የክምችት ሰንጠረዦች',
        'በሞባይል ስልኮች በዝግታ የሚከፍቱ እና ግልጽ የጥያቄ ፍሰት የሌላቸው ድረ-ገጾች',
        'የዕለት ተዕለት ግብይትን የሚያስተጓጉል ያልተረጋጋ የሱቅ ኢንተርኔት',
      ],
      howAfrinoveraHelps: [
        'ፈጣን እና በቀላሉ የሚፈለጉ የኢ-ኮሜርስ መደብሮች እና የምርት ካታሎጎች',
        'ብጁ ባለብዙ ቅርንጫፍ የእቃ ክምችት እና አቅራቢ አስተዳደር ስርዓቶች',
        'አስተማማኝ የመደብር ኔትወርክ እና የPOS ኮምፒውተር ድጋፍ',
      ],
    },
    ar: {
      name: 'التجزئة والتجارة الإلكترونية',
      summary: 'كتالوجات منتجات رقمية، ومتاجر مهيأة للجوال، وتتبع مخزون متعدد الفروع، واستقرار أنظمة نقاط البيع.',
      challenges: [
        'جداول المخزون اليدوية التي تسبب نفاداً غير متوقع أو أخطاء في الجرد',
        'مواقع بطيئة على الهواتف الذكية تفتقر لمسارات واضحة لاستفسارات الشراء',
        'تقطع الشبكة في المتاجر مما يعطل المعاملات والمبيعات اليومية',
      ],
      howAfrinoveraHelps: [
        'متاجر إلكترونية سريعة وقابلة للبحث مع كتالوجات منتجات منظمة',
        'أنظمة مخصصة لإدارة المخزون والموردين عبر عدة فروع',
        'تجهيز شبكات المتاجر الموثوقة ودعم محطات نقاط البيع',
      ],
    },
  },
  'government-public': {
    en: {
      name: 'Government & Public Sector',
      summary: 'Accessible citizen service websites, internal records workflows, structured office networks, and security hygiene.',
      challenges: [
        'Legacy document processes slowing down public service delivery',
        'Unstructured cabling and unmanaged shared office networks',
        'Need for clear WCAG accessibility and secure role separation',
      ],
      howAfrinoveraHelps: [
        'WCAG-aware bilingual/multilingual public information portals',
        'Auditable internal workflow and archival management software',
        'VLAN-segmented networks, backup routines, and staff IT training',
      ],
    },
    om: {
      name: 'Mootummaa fi Tajaajila Uummataa',
      summary: 'Weebsaayitoota tajaajila lammilee hundaaf mijatan, adeemsa galmee keessaa, neetworkii qindaa’aa fi nageenya sirnaa.',
      challenges: [
        'Adeemsa galmee waraqaa moofaa kan kenninsa tajaajila uummataa harkifachiisu',
        'Keebilii walxaxaa fi neetworkii biiroo qindoomina hin qabne',
        'Barbaachisummaa teessuma WCAG fi addaan baasinsa gahee hojii cimaa',
      ],
      howAfrinoveraHelps: [
        'Poortaala odeeffannoo uummataa afaan hedduu WCAG eeggate',
        'Sooftiweerii bulchiinsa galmee fi adeemsa hojii hordoffii qabu',
        'Neetworkii VLAN qoqqoodame, kuusaa itti fufiinsa qabuu fi leenjii hojjettootaa',
      ],
    },
    am: {
      name: 'መንግስት እና የህዝብ አገልግሎት',
      summary: 'ለሁሉም ተደራሽ የዜጎች አገልግሎት ድረ-ገጾች፣ የውስጥ መዝገብ ስራዎች፣ የተደራጀ ኔትወርክ እና የደህንነት ጥበቃ።',
      challenges: [
        'የህዝብ አገልግሎት አሰጣጥን የሚያዘገዩ ባህላዊ የሰነድ ሂደቶች',
        'ያልተደራጀ የኬብል ዝርጋታ እና ቁጥጥር የሌለው የቢሮ ኔትወርክ',
        'የWCAG ተደራሽነት እና ጥብቅ የስራ ሚና መለያየት አስፈላጊነት',
      ],
      howAfrinoveraHelps: [
        'በWCAG መስፈርት የተገነቡ ባለብዙ ቋንቋ የህዝብ መረጃ ፖርታሎች',
        'ኦዲት የሚደረግባቸው የውስጥ ስራ እና የመዝገብ አስተዳደር ሶፍትዌሮች',
        'በVLAN የተከፋፈሉ ኔትወርኮች፣ የባክአፕ ስርዓት እና የሰራተኛ አይቲ ስልጠና',
      ],
    },
    ar: {
      name: 'القطاع الحكومي والخدمات العامة',
      summary: 'مواقع خدمات عامة سهلة الوصول، ومسارات إلكترونية للسجلات الداخلية، وشبكات مكتبية مهيكلة، وضوابط أمان موثوقة.',
      challenges: [
        'إجراءات المستندات التقليدية التي تبطئ تقديم الخدمات للمواطنين',
        'التمديدات غير المنظمة وشبكات المكاتب المشتركة دون إدارة محكمة',
        'الحاجة لمعايير إتاحة WCAG والفصل الواضح للصلاحيات والأدوار',
      ],
      howAfrinoveraHelps: [
        'بوابات معلومات عامة متعددة اللغات متوافقة مع معايير WCAG',
        'برمجيات داخلية لتدفق العمل والأرشفة مع سجلات مراجعة كاملة',
        'شبكات مقسّمة بـ VLAN وإجراءات نسخ احتياطي وتدريب تقني للكوادر',
      ],
    },
  },
  'ngos-nonprofits': {
    en: {
      name: 'NGOs & Non-Profits',
      summary: 'Transparent impact reporting websites, program beneficiary databases, reliable field IT, and budget-conscious consulting.',
      challenges: [
        'Reporting project outcomes to donors across scattered files',
        'Limited internal IT staff for security, backups, and laptop care',
        'Need for cost-effective, maintainable digital tools',
      ],
      howAfrinoveraHelps: [
        'Clear program storytelling websites and stakeholder portals',
        'Structured project monitoring databases and report exports',
        'Cost-effective IT advisory, security reviews, and workstation upkeep',
      ],
    },
    om: {
      name: 'Dhaabbilee Mit-Mootummaa (NGOs)',
      summary: 'Weebsaayitoota gabaasa dhiibbaa ifaa, daataabeezii sagantaa, IT amanamaa fi gorsa baajata waliin walsimu.',
      challenges: [
        'Bu’aa pirojektii arjoomtotaaf faayiloota bittinnaa’an irraa gabaasuu',
        'Hanqina ogeessa IT keessaa nageenya, kuusaa fi suphaa laaptooppiif',
        'Barbaachisummaa meeshaalee dijitaalaa baasii madaalawaa fi salphaatti kunuunfaman',
      ],
      howAfrinoveraHelps: [
        'Weebsaayitoota seenaa sagantaa ifaa fi poortaala qooda fudhattootaa',
        'Daataabeezii hordoffii pirojektii fi baasinsa gabaasa qindaa’aa',
        'Gorsa IT baasii qusatu, sakatta’iinsa nageenyaa fi kunuunsa kompiitaraa',
      ],
    },
    am: {
      name: 'መንግስታዊ ያልሆኑ ድርጅቶች (NGO)',
      summary: 'ግልጽ የውጤት ሪፖርት ድረ-ገጾች፣ የፕሮግራም ተጠቃሚዎች ዳታቤዝ፣ አስተማማኝ የመስክ አይቲ እና በጀት-ተኮር ምክር።',
      challenges: [
        'ከተበታተኑ ፋይሎች የፕሮጀክት ውጤቶችን ለለጋሾች ሪፖርት ማድረግ',
        'ለደህንነት፣ ባክአፕ እና የላፕቶፕ እንክብካቤ ውስን የውስጥ አይቲ ባለሙያ',
        'ወጪ ቆጣቢ እና በቀላሉ የሚጠገኑ ዲጂታል መሳሪያዎች አስፈላጊነት',
      ],
      howAfrinoveraHelps: [
        'ግልጽ የፕሮግራም አቀራረብ ድረ-ገጾች እና የባለድርሻ አካላት ፖርታሎች',
        'የተደራጁ የፕሮጀክት ክትትል ዳታቤዞች እና የሪፖርት ማውጫዎች',
        'ወጪ ቆጣቢ የአይቲ ምክር፣ የደህንነት ግምገማ እና የኮምፒውተር እንክብካቤ',
      ],
    },
    ar: {
      name: 'المنظمات غير الحكومية وغير الربحية',
      summary: 'مواقع تقارير أثر شفافة، وقواعد بيانات المستفيدين، وتجهيزات تقنية ميدانية موثوقة، واستشارات تراعي الميزانية.',
      challenges: [
        'إعداد تقارير نتائج المشاريع للمانحين من ملفات متفرقة',
        'محدودية الكوادر التقنية الداخلية للأمان والنسخ الاحتياطي وصيانة الأجهزة',
        'الحاجة لأدوات رقمية اقتصادية وسهلة الصيانة على المدى الطويل',
      ],
      howAfrinoveraHelps: [
        'مواقع واضحة لعرض أثر البرامج وبوابات للشركاء وأصحاب المصلحة',
        'قواعد بيانات منظمة لمتابعة المشاريع وتصدير التقارير',
        'استشارات تقنية اقتصادية ومراجعات أمنية وصيانة مستمرة لمحطات العمل',
      ],
    },
  },
  'startups-entrepreneurs': {
    en: {
      name: 'Startups & Entrepreneurs',
      summary: 'Focused MVP engineering, credible launch websites, scalable architecture planning, and technical co-piloting.',
      challenges: [
        'Turning product ideas into a clean, testable MVP without overbuilding',
        'Balancing speed to market with clean code and security basics',
        'Uncertainty around stack choices and early infrastructure costs',
      ],
      howAfrinoveraHelps: [
        'Pragmatic MVP web and software builds with modular TypeScript codebases',
        'Launch-ready brand websites designed to convert early adopters and partners',
        'Zero-bloat architecture guidance and clear phase-two roadmaps',
      ],
    },
    om: {
      name: 'Startups fi Hojii Uumtota',
      summary: 'Ijaarsa MVP xiyyeeffataa, weebsaayitii eegalaa amanamaa, karoora arkiitekturaa guddatu fi gorsa teeknikaa.',
      challenges: [
        'Yaada oomishaa gara MVP qoratamuu danda’uutti baasii hin barbaachisne malee jijjiiruu',
        'Saffisa gabaa koodii qulqulluu fi bu’uura nageenyaa waliin madaalchisuu',
        'Filannoo teeknoloojii fi baasii bu’uuraalee jalqabaa irratti shakkii qabaachuu',
      ],
      howAfrinoveraHelps: [
        'Ijaarsa MVP weebii fi sooftiweerii koodii TypeScript qulqulluun',
        'Weebsaayitii jalqabaa maamiltootaa fi michoota jalqabaa amansiisu',
        'Gorsa arkiitekturaa qulqulluu fi kaartaa boqonnaa lammaffaa ifaa',
      ],
    },
    am: {
      name: 'ስታርትአፖች እና ስራ ፈጣሪዎች',
      summary: 'ያተኮረ የMVP ግንባታ፣ ታማኝ የመጀመሪያ ድረ-ገጾች፣ ሊሰፋ የሚችል አርክቴክቸር እቅድ እና የቴክኒክ አጋርነት።',
      challenges: [
        'የምርት ሃሳቦችን ከመጠን ሳያልፉ ወደሚሞከር MVP መቀየር',
        'ወደ ገበያ የመግባት ፍጥነትን ከንጹህ ኮድ እና የደህንነት መሰረቶች ጋር ማመጣጠን',
        'በቴክኖሎጂ ምርጫ እና የመጀመሪያ መሰረተ ልማት ወጪዎች ላይ ያለ ጥርጣሬ',
      ],
      howAfrinoveraHelps: [
        'በሞዱላር TypeScript የተገነቡ ተግባራዊ የMVP ድር እና ሶፍትዌር ስርዓቶች',
        'ቀደምት ተጠቃሚዎችን እና አጋሮችን የሚስቡ ለመልቀቅ ዝግጁ ድረ-ገጾች',
        'ያለተጨማሪ ወጪ የአርክቴክቸር መመሪያ እና ግልጽ የሁለተኛ ምዕራፍ ፍኖተ ካርታ',
      ],
    },
    ar: {
      name: 'الشركات الناشئة ورواد الأعمال',
      summary: 'هندسة منتجات أولية (MVP) مركزة، ومواقع إطلاق موثوقة، وتخطيط معماري قابل للتوسع، ومرافقة تقنية متخصصة.',
      challenges: [
        'تحويل فكرة المنتج إلى نموذج أولي عملي قابل للاختبار دون تعقيد مفرط',
        'الموازنة بين سرعة الوصول إلى السوق وجودة الشفرة وأساسيات الأمان',
        'الحيرة في اختيار التقنيات المناسبة وتكاليف البنية التحتية الأولية',
      ],
      howAfrinoveraHelps: [
        'بناء نماذج MVP عملية للويب والبرمجيات بشفرة TypeScript معيارية',
        'مواقع إطلاق احترافية مصممة لإقناع العملاء الأوائل والشركاء',
        'إرشاد معماري خالٍ من التعقيد مع خارطة طريق واضحة للمرحلة التالية',
      ],
    },
  },
  'small-medium-businesses': {
    en: {
      name: 'Small & Medium Businesses (SMBs)',
      summary: 'All-in-one digital foundations—from business websites and custom tracking software to office Wi-Fi and PC maintenance.',
      challenges: [
        'Managing multiple uncoordinated freelancers for website, IT, and PC repair',
        'Manual customer tracking and missed follow-ups',
        'Office connectivity issues and unexpected computer downtime',
      ],
      howAfrinoveraHelps: [
        'Single accountable technology partner across all six core practices',
        'Transparent project quotations, milestones, and Client Portal tracking',
        'Practical computer repair, networking, and gradual digitization plans',
      ],
    },
    om: {
      name: 'Daldala Xixiqqaa fi Giddugaleessaa (SMBs)',
      summary: 'Bu’uura dijitaalaa guutuu—weebsaayitii daldalaa fi sooftiweerii hordoffii irraa hanga Wi-Fi biiroo fi suphaa PCtti.',
      challenges: [
        'Weebsaayitii, IT fi suphaa PCf ogeessota adda addaa wal hin qunnamne bulchuu',
        'Hordoffii maamiltootaa harkaan godhamuu fi hordoffii darbu',
        'Rakkoo walqunnamtii biiroo fi dhaabbachuu kompiitaraa tasaa',
      ],
      howAfrinoveraHelps: [
        'Michuu teeknoloojii itti gaafatamummaa qabu tokko tajaajiloota ja’an hundaaf',
        'Tilmaama gatii ifaa, boqonnaalee hojii fi hordoffii poortaala maamilaa',
        'Suphaa kompiitaraa qabatamaa, neetworkii fi karoora dijitaalaa suuta suutaa',
      ],
    },
    am: {
      name: 'አነስተኛ እና መካከለኛ ንግዶች (SMBs)',
      summary: 'ሁሉን-አቀፍ ዲጂታል መሰረት—ከንግድ ድረ-ገጾች እና ብጁ ሶፍትዌር እስከ ቢሮ ዋይፋይ እና የኮምፒውተር ጥገና።',
      challenges: [
        'ለድረ-ገጽ፣ ለአይቲ እና ለኮምፒውተር ጥገና የተለያዩ ያልተቀናጁ ባለሙያዎችን ማስተዳደር',
        'በእጅ የሚሰራ የደንበኛ ክትትል እና የሚያመልጡ የሽያጭ እድሎች',
        'የቢሮ ኢንተርኔት መቆራረጥ እና ያልተጠበቀ የኮምፒውተር መበላሸት',
      ],
      howAfrinoveraHelps: [
        'በሁሉም ስድስት ዋና ዘርፎች አንድ ተጠያቂ የቴክኖሎጂ አጋር',
        'ግልጽ የፕሮጀክት ዋጋ፣ የሂደት ደረጃዎች እና የደንበኛ ፖርታል ክትትል',
        'ተግባራዊ የኮምፒውተር ጥገና፣ ኔትወርኪንግ እና ደረጃ-በደረጃ ዲጂታል ሽግግር',
      ],
    },
    ar: {
      name: 'الشركات الصغيرة والمتوسطة',
      summary: 'أساس رقمي متكامل يشمل مواقع الشركات وبرمجيات المتابعة المخصصة وشبكات الواي فاي وصيانة الحواسيب.',
      challenges: [
        'التعامل مع عدة متعاقدين متفرقين للموقع والشبكة وصيانة الأجهزة دون تنسيق',
        'متابعة العملاء يدوياً وفقدان فرص المتابعة في الوقت المناسب',
        'مشكلات اتصال المكتب وتوقف الحواسيب المفاجئ عن العمل',
      ],
      howAfrinoveraHelps: [
        'شريك تقني واحد مسؤول عبر جميع التخصصات التقنية الستة',
        'عروض أسعار شفافة ومراحل تسليم واضحة ومتابعة مباشرة عبر بوابة العملاء',
        'صيانة عملية للحواسيب وتجهيز الشبكات وخطط رقمنة تدريجية',
      ],
    },
  },
  'manufacturing-logistics': {
    en: {
      name: 'Manufacturing & Logistics',
      summary: 'Warehouse stock software, dispatch tracking, rugged office networking, and reliable operational terminals.',
      challenges: [
        'Stock discrepancies across warehouses and dispatch teams',
        'Dead Wi-Fi zones in large storage yards and loading bays',
        'Hardware failures on busy operational desks',
      ],
      howAfrinoveraHelps: [
        'Custom inventory, dispatch, and supplier coordination platforms',
        'Industrial-grade office LAN and extended Wi-Fi access planning',
        'Scheduled preventive maintenance and hardware upgrade plans',
      ],
    },
    om: {
      name: 'Oomishaa fi Loojistikii',
      summary: 'Sooftiweerii kuusaa mana kuusaa, hordoffii ergaa, neetworkii biiroo cimaa fi meeshaalee hojii amanamoo.',
      challenges: [
        'Garaagarummaa kuusaa mana kuusaa fi garee raabsaa gidduutti uumamu',
        'Bakka Wi-Fi hin geenye mooraa kuusaa fi fe’umsaa gurguddaa keessatti',
        'Badii haardiweerii teessuma hojii ariifachiisaa irratti',
      ],
      howAfrinoveraHelps: [
        'Sirna kuusaa, raabsaa fi qindoomina dhiyeessitootaa dhuunfaa',
        'Karoora LAN biiroo cimaa fi uwwisa Wi-Fi bal’aa',
        'Kunuunsa ittisaa sagantaa qabuu fi karoora fooyya’iinsa haardiweerii',
      ],
    },
    am: {
      name: 'ማኑፋክቸሪንግ እና ሎጂስቲክስ',
      summary: 'የመጋዘን እቃ ክምችት ሶፍትዌር፣ የጭነት ክትትል፣ ጠንካራ የቢሮ ኔትወርክ እና አስተማማኝ የስራ ተርሚናሎች።',
      challenges: [
        'በመጋዘኖች እና በስርጭት ቡድኖች መካከል ያለ የእቃ ቁጥር ልዩነት',
        'በሰፊ ማከማቻ እና መጫኛ ቦታዎች ላይ የዋይፋይ አለመድረስ',
        'በተጨናነቁ የስራ ዴስኮች ላይ የሚያጋጥም የሃርድዌር ብልሽት',
      ],
      howAfrinoveraHelps: [
        'ብጁ የእቃ ክምችት፣ የስርጭት እና የአቅራቢ ማስተባበሪያ መድረኮች',
        'ጠንካራ የቢሮ LAN እና ሰፊ የዋይፋይ ሽፋን ዲዛይን',
        'የታቀደ መከላከያ ጥገና እና የሃርድዌር ማሻሻያ ፕሮግራሞች',
      ],
    },
    ar: {
      name: 'التصنيع والخدمات اللوجستية',
      summary: 'برمجيات مخزون المستودعات، وتتبع الإرساليات، وشبكات مكاتب متينة، ومحطات تشغيل موثوقة.',
      challenges: [
        'تباين أرصدة المخزون بين المستودعات وفرق الشحن والتوزيع',
        'مناطق انقطاع تغطية الواي فاي في ساحات التخزين وأرصفة التحميل',
        'أعطال الأجهزة في مكاتب التشغيل المزدحمة',
      ],
      howAfrinoveraHelps: [
        'منصات مخصصة لإدارة المخزون والشحن وتنسيق الموردين',
        'تخطيط شبكات LAN متينة وتغطية واي فاي موسعة للمنشآت',
        'صيانة وقائية مجدولة وخطط ترقية مستمرة للأجهزة',
      ],
    },
  },
  'hospitality-tourism': {
    en: {
      name: 'Hospitality & Tourism',
      summary: 'Multilingual booking websites, segmented guest vs. staff Wi-Fi, and reliable front-desk systems.',
      challenges: [
        'Slow booking websites lacking multilingual support for international travelers',
        'Unstable guest Wi-Fi sharing bandwidth with hotel reception systems',
        'Front-desk computers slowing down during peak check-in hours',
      ],
      howAfrinoveraHelps: [
        'Fast multilingual hospitality websites with direct booking inquiry integration',
        'VLAN-isolated guest Wi-Fi separated cleanly from management networks',
        'Front-desk workstation optimization, backups, and ongoing support',
      ],
    },
    om: {
      name: 'Keessummeessaa fi Tuuriizimii',
      summary: 'Weebsaayitii qabannaa bakkaa afaan hedduu, Wi-Fi keessummaa fi hojjettaa addaan ba’e fi sirna simannaa amanamaa.',
      challenges: [
        'Weebsaayitii qabannaa bakkaa suutaa imaltoota addunyaatiif afaan hedduu hin qabne',
        'Wi-Fi keessummootaa tasgabbii hin qabne kan sirna simannaa hoteelaa waliin dorgomu',
        'Kompiitaroota kutaa simannaa yeroo keessummaan baay’atu suuta hojjetan',
      ],
      howAfrinoveraHelps: [
        'Weebsaayitii keessummeessaa afaan hedduu saffisaa gaaffii qabannaa bakkaa qabu',
        'Wi-Fi keessummootaa VLAN’n neetworkii bulchiinsaa irraa addaan ba’e',
        'Fooyya’iinsa kompiitara simannaa, kuusaa fi deeggarsa itti fufiinsa qabu',
      ],
    },
    am: {
      name: 'መስተንግዶ እና ቱሪዝም',
      summary: 'ባለብዙ ቋንቋ የቦታ ማስያዣ ድረ-ገጾች፣ የተለየ የእንግዳ እና የሰራተኛ ዋይፋይ እና አስተማማኝ የሪሴፕሽን ስርዓቶች።',
      challenges: [
        'ለዓለም አቀፍ ተጓዦች የብዙ ቋንቋ ድጋፍ የሌላቸው ዘገምተኛ የቦታ ማስያዣ ድረ-ገጾች',
        'ከሆቴል ሪሴፕሽን ስርዓቶች ጋር የሚሻማ ያልተረጋጋ የእንግዳ ዋይፋይ',
        'በተጨናነቀ የመግቢያ ሰዓት የሚዘገዩ የሪሴፕሽን ኮምፒውተሮች',
      ],
      howAfrinoveraHelps: [
        'ቀጥተኛ የቦታ ማስያዣ ጥያቄ ያላቸው ፈጣን ባለብዙ ቋንቋ የቱሪዝም ድረ-ገጾች',
        'ከአስተዳደር ኔትወርክ በVLAN የተነጠለ የእንግዳ ዋይፋይ',
        'የሪሴፕሽን ኮምፒውተሮች ማሻሻያ፣ ባክአፕ እና ቀጣይነት ያለው ድጋፍ',
      ],
    },
    ar: {
      name: 'الضيافة والسياحة',
      summary: 'مواقع حجوزات متعددة اللغات، وشبكات واي فاي معزولة للضيوف عن الموظفين، وأنظمة استقبال مستقرة.',
      challenges: [
        'مواقع حجز بطيئة تفتقر للدعم متعدد اللغات للمسافرين الدوليين',
        'تداخل واي فاي الضيوف غير المستقر مع أنظمة الاستقبال الفندقية',
        'بطء حواسيب مكتب الاستقبال خلال ساعات ذروة تسجيل الوصول',
      ],
      howAfrinoveraHelps: [
        'مواقع ضيافة سريعة متعددة اللغات مع ربط مباشر باستفسارات الحجز',
        'واي فاي للضيوف معزول بتقنية VLAN عن شبكات الإدارة والحسابات',
        'تحسين أجهزة الاستقبال والنسخ الاحتياطي والدعم الفني المستمر',
      ],
    },
  },
};

export function getLocalizedIndustry(industry: IndustryItem, locale: Locale): LocalizedIndustryCopy {
  const entry = INDUSTRY_TRANSLATIONS[industry.slug];
  if (!entry) {
    return {
      name: industry.name,
      summary: industry.summary,
      challenges: industry.challenges,
      howAfrinoveraHelps: industry.howAfrinoveraHelps,
    };
  }
  return entry[locale] || entry.en;
}

export function getAllIndustrySearchStrings(industry: IndustryItem): string[] {
  const entry = INDUSTRY_TRANSLATIONS[industry.slug];
  if (!entry) {
    return [industry.name, industry.summary, ...industry.challenges, ...industry.howAfrinoveraHelps];
  }
  const results: string[] = [];
  (['en', 'om', 'am', 'ar'] as Locale[]).forEach((loc) => {
    const copy = entry[loc];
    if (copy) {
      results.push(copy.name, copy.summary, ...copy.challenges, ...copy.howAfrinoveraHelps);
    }
  });
  return results;
}
