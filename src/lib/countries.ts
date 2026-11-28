export interface CountryOption {
  code: string;
  name: string;
  dialCode: string;
  defaultCurrency: 'USD' | 'ETB' | 'EUR';
}

export const COUNTRIES: CountryOption[] = [
  { code: 'ET', name: 'Ethiopia', dialCode: '+251', defaultCurrency: 'ETB' },
  { code: 'US', name: 'United States', dialCode: '+1', defaultCurrency: 'USD' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', defaultCurrency: 'USD' },
  { code: 'KE', name: 'Kenya', dialCode: '+254', defaultCurrency: 'USD' },
  { code: 'NG', name: 'Nigeria', dialCode: '+234', defaultCurrency: 'USD' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', defaultCurrency: 'USD' },
  { code: 'GH', name: 'Ghana', dialCode: '+233', defaultCurrency: 'USD' },
  { code: 'RW', name: 'Rwanda', dialCode: '+250', defaultCurrency: 'USD' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', defaultCurrency: 'USD' },
  { code: 'DE', name: 'Germany', dialCode: '+49', defaultCurrency: 'EUR' },
  { code: 'FR', name: 'France', dialCode: '+33', defaultCurrency: 'EUR' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', defaultCurrency: 'EUR' },
  { code: 'CA', name: 'Canada', dialCode: '+1', defaultCurrency: 'USD' },
  { code: 'AU', name: 'Australia', dialCode: '+61', defaultCurrency: 'USD' },
  { code: 'IN', name: 'India', dialCode: '+91', defaultCurrency: 'USD' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', defaultCurrency: 'USD' },
  { code: 'INTL', name: 'Other Country / International', dialCode: '+', defaultCurrency: 'USD' },
];

export const COMMON_TIMEZONES = [
  'Africa/Addis_Ababa',
  'Africa/Nairobi',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Dubai',
  'Asia/Singapore',
  'UTC',
];
