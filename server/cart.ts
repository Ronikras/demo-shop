import { percentOf } from '../shared/money.js';
import type { Cart, CartLine, Product, Totals } from '../shared/types.js';
import { MAX_QUANTITY, QUANTITY_ERROR, isValidQuantity } from '../shared/validation.js';
import { HttpError } from './http-error.js';
import { DISCOUNT_CODES } from './seed.js';
import type { CartState } from './store.js';

export const CODE_APPLIED = 'Code applied';
export const CODE_ALREADY_APPLIED = 'Code already applied';
export const INVALID_CODE = 'Invalid discount code';

export function addItem(cart: CartState, product: Product): void {
  const quantity = (cart.items.get(product.id) ?? 0) + 1;
  if (quantity > MAX_QUANTITY) throw new HttpError(400, QUANTITY_ERROR);
  cart.items.set(product.id, quantity);
}

export function setQuantity(cart: CartState, productId: number, quantity: unknown): void {
  if (!cart.items.has(productId)) throw new HttpError(404, 'Item is not in the cart');
  if (!isValidQuantity(quantity)) throw new HttpError(400, QUANTITY_ERROR);
  if (quantity === 0) removeItem(cart, productId);
  else cart.items.set(productId, quantity);
}

export function removeItem(cart: CartState, productId: number): void {
  cart.items.delete(productId);
  if (cart.items.size === 0) cart.discountCode = null;
}

export function applyDiscount(cart: CartState, rawCode: unknown): void {
  const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';
  if (!(code in DISCOUNT_CODES)) throw new HttpError(400, INVALID_CODE);
  if (cart.discountCode !== null) throw new HttpError(409, CODE_ALREADY_APPLIED);
  if (cart.items.size === 0) throw new HttpError(400, 'Your cart is empty');
  cart.discountCode = code;
}

function cartLines(cart: CartState, products: readonly Product[]): CartLine[] {
  const lines: CartLine[] = [];
  for (const [productId, quantity] of cart.items) {
    const product = products.find((p) => p.id === productId);
    if (!product) continue;
    lines.push({
      productId,
      name: product.name,
      priceCents: product.priceCents,
      quantity,
      lineTotalCents: product.priceCents * quantity,
    });
  }
  return lines;
}

function totals(lines: CartLine[], discountCode: string | null): Totals {
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const percent = discountCode ? DISCOUNT_CODES[discountCode] : undefined;
  const discount = discountCode && percent !== undefined ? { code: discountCode, percent } : null;
  const discountCents = discount ? percentOf(subtotalCents, discount.percent) : 0;
  return { subtotalCents, discount, discountCents, totalCents: subtotalCents - discountCents };
}

export function cartView(cart: CartState, products: readonly Product[]): Cart {
  const items = cartLines(cart, products);
  const itemCount = items.reduce((sum, line) => sum + line.quantity, 0);
  return { items, itemCount, ...totals(items, cart.discountCode) };
}
