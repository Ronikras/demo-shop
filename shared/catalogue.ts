import type { Category, Product, SortOrder } from './types.js';

export const CATEGORIES: readonly Category[] = ['Kitchen', 'Office', 'Outdoor'];

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

export const DEFAULT_SORT: SortOrder = 'price-asc';

export interface CatalogueQuery {
  search: string;
  category: Category | null;
  sort: SortOrder;
}

type ParamReader = (key: string) => string | null | undefined;

export function parseCatalogueQuery(read: ParamReader): CatalogueQuery {
  const category = read('category');
  const sort = read('sort');
  return {
    search: read('search') ?? '',
    category: CATEGORIES.find((c) => c === category) ?? null,
    sort: SORT_OPTIONS.find((o) => o.value === sort)?.value ?? DEFAULT_SORT,
  };
}

export function filterProducts(products: readonly Product[], query: CatalogueQuery): Product[] {
  const needle = query.search.trim().toLowerCase();
  const direction = query.sort === 'price-desc' ? -1 : 1;
  return products
    .filter((p) => query.category === null || p.category === query.category)
    .filter((p) => p.name.toLowerCase().includes(needle))
    .sort((a, b) => direction * (a.priceCents - b.priceCents) || a.name.localeCompare(b.name, 'en'));
}
