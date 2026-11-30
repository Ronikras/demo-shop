import type { ShippingDetails, ShippingErrors } from './types.js';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 10;
export const QUANTITY_ERROR = `Quantity must be a whole number from ${MIN_QUANTITY} to ${MAX_QUANTITY}`;

export function isValidQuantity(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_QUANTITY;
}

export function parseQuantityInput(raw: string): number | null {
  const value = raw.trim();
  if (!/^\d+$/.test(value)) return null;
  const quantity = Number(value);
  return quantity <= MAX_QUANTITY ? quantity : null;
}

export const SHIPPING_FIELDS: ReadonlyArray<{ key: keyof ShippingDetails; label: string }> = [
  { key: 'name', label: 'Full name' },
  { key: 'email', label: 'E-mail' },
  { key: 'street', label: 'Street' },
  { key: 'city', label: 'City' },
  { key: 'postal', label: 'Postal code' },
];

const NAME_PATTERN = /^(?=.*\p{L})[\p{L}\p{M} '’.-]+$/u;
const CITY_PATTERN = /^(?=.*\p{L})[\p{L}\p{M}\d '’.-]+$/u;
const STREET_PATTERN = /^(?=.*\p{L})[\p{L}\p{M}\d '’.,/-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
const POSTAL_PATTERN = /^\d{3} ?\d{2}$/;

export const NAME_ERROR = 'Enter a valid full name';
export const EMAIL_ERROR = 'Enter a valid e-mail address';
export const STREET_ERROR = 'Enter a valid street, e.g. Main Street 5';
export const CITY_ERROR = 'Enter a valid city';
export const POSTAL_ERROR = 'Enter a valid postal code, e.g. 16000 or 160 00';

const FORMAT_RULES: Record<keyof ShippingDetails, { pattern: RegExp; error: string }> = {
  name: { pattern: NAME_PATTERN, error: NAME_ERROR },
  email: { pattern: EMAIL_PATTERN, error: EMAIL_ERROR },
  street: { pattern: STREET_PATTERN, error: STREET_ERROR },
  city: { pattern: CITY_PATTERN, error: CITY_ERROR },
  postal: { pattern: POSTAL_PATTERN, error: POSTAL_ERROR },
};

export function normalizeShipping(input: unknown): ShippingDetails {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const read = (key: keyof ShippingDetails) => (typeof source[key] === 'string' ? (source[key] as string).trim() : '');
  return { name: read('name'), email: read('email'), street: read('street'), city: read('city'), postal: read('postal') };
}

function fieldError(key: keyof ShippingDetails, label: string, value: string): string | undefined {
  if (value === '') return `${label} is required`;
  const rule = FORMAT_RULES[key];
  return rule.pattern.test(value) ? undefined : rule.error;
}

export function validateShipping(details: ShippingDetails): ShippingErrors {
  const errors: ShippingErrors = {};
  for (const { key, label } of SHIPPING_FIELDS) {
    const error = fieldError(key, label, details[key]);
    if (error) errors[key] = error;
  }
  return errors;
}
