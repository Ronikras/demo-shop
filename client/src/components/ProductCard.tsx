import { formatCents } from '../../../shared/money.js';
import type { Product } from '../../../shared/types.js';

interface ProductCardProps {
  product: Product;
  error?: string;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, error, onAdd }: ProductCardProps) {
  const errorId = `add-err-${product.id}`;
  return (
    <article className="pcard" data-testid="product-card">
      <div className="tile">
        <img src={product.image} alt={product.name} width={160} height={120} />
      </div>
      <div className="pbody">
        <h2>{product.name}</h2>
        <span className="tag">{product.category}</span>
        <p className="price">{formatCents(product.priceCents)}</p>
        <button className="btn" type="button" aria-label={`Add to cart: ${product.name}`}
          aria-describedby={error ? errorId : undefined} onClick={() => onAdd(product)}>
          Add to cart
        </button>
        {error && (
          <p className="err add-error" id={errorId} role="alert">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
