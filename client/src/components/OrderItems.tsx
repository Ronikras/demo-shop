import { formatCents } from '../../../shared/money.js';
import type { CartLine } from '../../../shared/types.js';

export function OrderItems({ items }: { items: CartLine[] }) {
  return (
    <ul className="items">
      {items.map((line) => (
        <li key={line.productId}>
          <span>
            {line.name} × {line.quantity}
          </span>
          <span>{formatCents(line.lineTotalCents)}</span>
        </li>
      ))}
    </ul>
  );
}
