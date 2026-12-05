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
const STREET_PATTERN = /^(?=.*\p{L})[\p{L}\p{M}\d '’.,/-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
const POSTAL_PATTERN = /^\d{3} ?\d{2}$/;

export const NAME_ERROR = 'Enter a valid full name';
export const EMAIL_ERROR = 'Enter a valid e-mail address';
export const STREET_ERROR = 'Enter a valid street, e.g. Main Street 5';
export const CITY_ERROR = 'Enter a valid city';
export const POSTAL_ERROR = 'Enter a valid postal code, e.g. 16000 or 160 00';

export function normalizeShipping(input: unknown): ShippingDetails {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const read = (key: keyof ShippingDetails) => (typeof source[key] === 'string' ? (source[key] as string).trim() : '');
  return { name: read('name'), email: read('email'), street: read('street'), city: read('city'), postal: read('postal') };
}

export function validateShipping(details: ShippingDetails): ShippingErrors {
  const errors: ShippingErrors = {};
  for (const { key, label } of SHIPPING_FIELDS) {
    if (details[key] === '') errors[key] = `${label} is required`;
  }
  if (!errors.name && !NAME_PATTERN.test(details.name)) errors.name = NAME_ERROR;
  if (!errors.email && !EMAIL_PATTERN.test(details.email)) errors.email = EMAIL_ERROR;
  if (!errors.street && !STREET_PATTERN.test(details.street)) errors.street = STREET_ERROR;
  if (!errors.city && !NAME_PATTERN.test(details.city)) errors.city = CITY_ERROR;
  if (!errors.postal && !POSTAL_PATTERN.test(details.postal)) errors.city = POSTAL_ERROR;
  return errors;
}
