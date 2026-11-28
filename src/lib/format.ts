const LABEL_OVERRIDES: Record<string, string> = {
  CEO_EXECUTIVE: 'CEO / Executive',
  SALES_BD: 'Sales & Business Development',
  SUPER_ADMIN: 'Super Admin',
  CLIENT_PROJECT: 'Client Project',
  DEMONSTRATION: 'Demonstration',
  CONCEPT: 'Concept',
  TECHNICAL_DOC: 'Technical Document',
  BILLING_QUOTATION: 'Billing & Quotation',
};

export function formatEnumLabel(value: string): string {
  if (!value) return '';
  if (LABEL_OVERRIDES[value]) return LABEL_OVERRIDES[value];
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}
