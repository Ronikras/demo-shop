import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  CATEGORIES,
  DEFAULT_SORT,
  SORT_OPTIONS,
  filterProducts,
  parseCatalogueQuery,
  type CatalogueQuery,
} from '../../../shared/catalogue.js';
import { formatCents } from '../../../shared/money.js';
import type { Product, SortOrder } from '../../../shared/types.js';
import { ApiRequestError, api } from '../api.js';
import { ProductCard } from '../components/ProductCard.js';
import { useShop } from '../ShopContext.js';
import { usePageTitle } from '../usePageTitle.js';

function toSearchParams(query: CatalogueQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.category) params.set('category', query.category);
  if (query.sort !== DEFAULT_SORT) params.set('sort', query.sort);
  return params;
}

function countLabel(count: number): string {
  return `${count} ${count === 1 ? 'product' : 'products'}`;
}

function sortByPrice(products: Product[], sort: SortOrder): Product[] {
  const price = (product: Product) => formatCents(product.priceCents);
  return products.sort((a, b) => (sort === 'price-desc' ? price(b).localeCompare(price(a)) : price(a).localeCompare(price(b))));
}

export function CataloguePage() {
  usePageTitle('Catalogue');
  const { setCart, setCatalogueSearch } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const query = parseCatalogueQuery((key) => searchParams.get(key));
  const visible = products ? sortByPrice(filterProducts(products, query), query.sort) : [];
  const searchString = searchParams.toString();

  useEffect(() => {
    api.products().then(setProducts, () => setProducts([]));
  }, []);

  useEffect(() => {
    setCatalogueSearch(searchString ? `?${searchString}` : '');
  }, [searchString, setCatalogueSearch]);

  const update = (change: Partial<CatalogueQuery>) =>
    setSearchParams(toSearchParams({ ...query, ...change }), { replace: true });

  const handleAdd = async (product: Product) => {
    try {
      setCart(await api.addToCart(product.id));
      setErrors(({ [product.id]: _removed, ...rest }) => rest);
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : 'Something went wrong';
      setErrors((current) => ({ ...current, [product.id]: message }));
    }
  };

  return (
    <main className="main main-narrow">
      <h1>Catalogue</h1>
      <form className="toolbar" role="search" aria-label="Filter products" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="search">Search products</label>
          <input id="search" name="search" type="search" value={query.search}
            onChange={(e) => update({ search: e.target.value })} />
        </div>
        <div>
          <label htmlFor="category">Category</label>
          <select id="category" name="category" value={query.category ?? ''}
            onChange={(e) => update({ category: CATEGORIES.find((c) => c === e.target.value) ?? null })}>
            <option value="">All</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" value={query.sort}
            onChange={(e) => update({ sort: SORT_OPTIONS.find((o) => o.value === e.target.value)?.value ?? DEFAULT_SORT })}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </form>
      {products && (
        <>
          <p className="count" role="status" data-testid="result-count">{countLabel(visible.length)}</p>
          {visible.length === 0 ? (
            <div className="card empty"><p data-testid="empty-state">No products found</p></div>
          ) : (
            <ul className="pgrid" aria-label="Products">
              {visible.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} error={errors[product.id]} onAdd={handleAdd} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
