import type { Locale, LocalizedList, LocalizedText } from '../types';

export const UI_COPY: Record<Locale, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.company': 'Company',
    'nav.services': 'Services',
    'nav.industries': 'Industries',
    'nav.work': 'Our Work',
    'nav.resources': 'Resources',
    'nav.portal': 'Client Portal',
    'nav.quote': 'Request Quote',
    'hero.tagline': 'Innovation Beyond Boundaries.',
    'hero.statement': 'Building intelligent solutions. Creating global opportunities. Shaping the future through technology.',
    'hero.headline': 'Technology That Moves Your Business Forward.',
    'hero.subcopy':
      'AFRINOVERA Technologies builds reliable digital experiences, custom software systems, authorized cybersecurity safeguards, and resilient IT infrastructure for international organizations.',
    'hero.ctaPrimary': 'Explore Our Services',
    'hero.ctaSecondary': 'Request a Consultation',
    'section.capabilities': 'Core Technology Services',
    'section.capabilitiesSub':
      'Six integrated engineering and IT practices built for individuals, growing businesses, and institutions.',
    'section.industries': 'Industries We Serve',
    'section.proof': 'Demonstration Showcases & Architecture',
    'section.process': 'Eight-Step Delivery Process',
    'section.insights': 'Resources & Knowledge Center',
    'cta.bannerTitle': 'Ready to Build a Dependable Digital System?',
    'cta.bannerSub':
      'Submit your project scope online to receive a tracking reference number and structured quotation.',
  },
  om: {
    'nav.home': 'Fuula Duraa',
    'nav.company': 'Dhaabbata',
    'nav.services': 'Tajaajiloota',
    'nav.industries': 'Dameewwan',
    'nav.work': 'Hojii Keenya',
    'nav.resources': 'Qabeenya',
    'nav.portal': 'Poortaalii',
    'nav.quote': 'Tilmaama Gaafadhu',
    'hero.tagline': 'Kalaqa Daangaa Hin Qabne.',
    'hero.statement': 'Furmaata hubannoo qabu ijaaruu. Carraa addunyaa uumuu. Fuuldura teeknoloojiin bocuu.',
    'hero.headline': 'Teeknoloojii Daldala Keessan Fuulduratti Tarkaanfachiisu.',
    'hero.subcopy':
      'Muuxannoo dijitaalaa ijaarra, sooftiweerii ammayyaa hojjenna, nageenya saayibarii cimsina, furmaata teeknoloojii amanamaa ni kennina.',
    'hero.ctaPrimary': 'Tajaajiloota Keenya Ilaalaa',
    'hero.ctaSecondary': 'Gorsa Gaafadhaa',
    'section.capabilities': 'Tajaajiloota Teeknoloojii Ijoo',
    'section.capabilitiesSub':
      'Tajaajiloota ijaarsa weebii, sooftiweerii, nageenya saayibarii fi deeggarsa IT dhaabbilee fi namoota dhuunfaaf.',
    'section.industries': 'Dameewwan Tajaajillu',
    'section.proof': 'Moodeelotaa fi Agarsiisa Teeknikaa',
    'section.process': 'Adeemsa Hojii Sadarkaa 8',
    'section.insights': 'Barruulee fi Qabeenya Beekumsaa',
    'cta.bannerTitle': 'Sirna Dijitaalaa Amanamaa Ijaaruuf Qophiidhaa?',
    'cta.bannerSub':
      'Tarreeffama hojii keessanii ergee lakkoofsa hordoffii fi tilmaama gatii argadhaa.',
  },
  am: {
    'nav.home': 'መነሻ',
    'nav.company': 'ኩባንያ',
    'nav.services': 'አገልግሎቶች',
    'nav.industries': 'ዘርፎች',
    'nav.work': 'ስራዎቻችን',
    'nav.resources': 'ምንጮች',
    'nav.portal': 'ፖርታል',
    'nav.quote': 'ዋጋ ይጠይቁ',
    'hero.tagline': 'ከድንበር ያለፈ ፈጠራ።',
    'hero.statement': 'ብልህ መፍትሄዎችን መገንባት። ዓለም አቀፍ እድሎችን መፍጠር። ወደፊትን በቴክኖሎጂ መቅረጽ።',
    'hero.headline': 'ንግድዎን ወደፊት የሚያራምድ ቴክኖሎጂ።',
    'hero.subcopy':
      'ዘመናዊ ዲጂታል መፍትሄዎችን እንገነባለን፣ ብልህ ሶፍትዌሮችን እናዘጋጃለን፣ የሳይበር ደህንነትን እናጠናክራለን፣ አስተማማኝ የቴክኖሎጂ አገልግሎት እንሰጣለን።',
    'hero.ctaPrimary': 'አገልግሎቶቻችንን ይመልከቱ',
    'hero.ctaSecondary': 'ምክር ይጠይቁ',
    'section.capabilities': 'ዋና የቴክኖሎጂ አገልግሎቶች',
    'section.capabilitiesSub':
      'ለግለሰቦች፣ ለንግድ ድርጅቶች እና ለተቋማት የተገነቡ ስድስት የተቀናጁ የቴክኖሎጂ መፍትሄዎች።',
    'section.industries': 'የምናገለግላቸው ዘርፎች',
    'section.proof': 'የስርዓት ማሳያዎች እና ዲዛይኖች',
    'section.process': 'የስምንት ደረጃ አሰራር ሂደት',
    'section.insights': 'የእውቀት እና የቴክኖሎጂ ማዕከል',
    'cta.bannerTitle': 'አስተማማኝ ዲጂታል ስርዓት ለመገንባት ዝግጁ ነዎት?',
    'cta.bannerSub':
      'የፕሮጀክት ዝርዝርዎን በመስመር ላይ በማስገባት የመከታተያ ቁጥር እና ዝርዝር የዋጋ ግምት ያግኙ።',
  },
};

export function t(locale: Locale, key: string): string {
  return UI_COPY[locale]?.[key] ?? UI_COPY.en[key] ?? key;
}

export function pickText(value: LocalizedText | string | undefined | null, locale: Locale): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[locale]?.trim() || value.en || '';
}

export function pickList(value: LocalizedList | undefined | null, locale: Locale): string[] {
  if (!value) return [];
  const items = value[locale];
  return items && items.length > 0 ? items : value.en || [];
}
