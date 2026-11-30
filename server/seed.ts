import type { Category, Product } from '../shared/types.js';

export const SEED_USERS: ReadonlyArray<{ email: string; password: string }> = [
  { email: 'alice@demo.shop', password: 'password123' },
  { email: 'bob@demo.shop', password: 'password123' },
];

export const DISCOUNT_CODES: Readonly<Record<string, number>> = {
  SAVE10: 10,
};

export const FIRST_ORDER_NUMBER = 1001;

function product(id: number, name: string, category: Category, priceCents: number): Product {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return { id, name, category, priceCents, image: `/images/${slug}.svg` };
}

export const SEED_PRODUCTS: readonly Product[] = [
  product(1, 'Ceramic Mug', 'Kitchen', 450),
  product(2, 'Notebook A5', 'Office', 450),
  product(3, 'Camping Mug', 'Outdoor', 800),
  product(4, 'Cutting Board', 'Kitchen', 1290),
  product(5, 'Water Bottle', 'Outdoor', 1290),
  product(6, 'Chef Knife', 'Kitchen', 2000),
  product(7, 'Desk Lamp', 'Office', 2000),
  product(8, 'Headlamp', 'Outdoor', 2000),
  product(9, 'Ergonomic Mouse', 'Office', 2490),
  product(10, 'Monitor Stand', 'Office', 4500),
  product(11, 'Daypack', 'Outdoor', 5990),
  product(12, 'Espresso Maker', 'Kitchen', 10000),
];
