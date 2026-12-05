import { useRef, useState } from 'react';
import { formatCents } from '../../../shared/money.js';
import type { Cart, CartLine } from '../../../shared/types.js';
import { QUANTITY_ERROR, parseQuantityInput } from '../../../shared/validation.js';
import { ApiRequestError, api } from '../api.js';

interface CartRowProps {
  line: CartLine;
  onCartChange: (cart: Cart) => void;
  onRemove: (cart: Cart) => void;
}

export function CartRow({ line, onCartChange, onRemove }: CartRowProps) {
  const [draft, setDraft] = useState(String(line.quantity));
  const [error, setError] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const latest = useRef(0);
  const inputId = `qty-${line.productId}`;
  const errorId = `qty-err-${line.productId}`;

  const send = (request: () => Promise<Cart>, apply = onCartChange) => {
    const token = ++latest.current;
    queue.current = queue.current.then(async () => {
      try {
        apply(await request());
        if (token === latest.current) setError(null);
      } catch (err) {
        if (token === latest.current) {
          setError(err instanceof ApiRequestError ? err.message : 'Something went wrong');
        }
      }
    });
  };

  const handleQuantity = (value: string) => {
    setDraft(value);
    latest.current++;
    const quantity = parseQuantityInput(value);
    if (quantity === null) {
      setError(QUANTITY_ERROR);
      return;
    }
    setError(null);
    send(() => (quantity === 0 ? api.removeItem(line.productId) : api.setQuantity(line.productId, quantity)));
  };

  return (
    <tr data-testid="cart-row">
      <th scope="row" className="row-head">{line.name}</th>
      <td className="num">{formatCents(line.priceCents)}</td>
      <td>
        <label className="sr" htmlFor={inputId}>Quantity for {line.name}</label>
        <input className="qty" id={inputId} name={inputId} type="text" inputMode="numeric" value={draft}
          aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined}
          onChange={(e) => handleQuantity(e.target.value)} />
        {error && <p className="err" id={errorId} role="alert">{error}</p>}
      </td>
      <td className="num" data-testid="line-total">{formatCents(line.lineTotalCents)}</td>
      <td>
        <button className="btn btn-sec" type="button" aria-label={`Remove ${line.name}`}
          onClick={() => send(() => api.removeItem(line.productId), onRemove)}>
          Remove
        </button>
      </td>
    </tr>
  );
}
