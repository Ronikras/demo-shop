import { useState, type FormEvent } from 'react';
import type { Cart } from '../../../shared/types.js';
import { ApiRequestError, api } from '../api.js';

interface Message {
  text: string;
  ok: boolean;
}

export function DiscountForm({ onCartChange }: { onCartChange: (cart: Cart) => void }) {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<Message | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const result = await api.applyDiscount(code);
      onCartChange(result.cart);
      setMessage({ text: result.message, ok: true });
    } catch (err) {
      setMessage({ text: err instanceof ApiRequestError ? err.message : 'Something went wrong', ok: false });
    }
  };

  const invalid = message !== null && !message.ok;
  return (
    <form className="field" onSubmit={handleSubmit}>
      <label htmlFor="code">Discount code</label>
      <div className="apply">
        <div className="grow">
          <input id="code" name="code" type="text" value={code} onChange={(e) => setCode(e.target.value)}
            aria-invalid={invalid ? true : undefined} aria-describedby={message ? 'code-msg' : undefined} />
        </div>
        <button className="btn btn-sec" type="submit">Apply</button>
      </div>
      {message && (
        <p id="code-msg" className={message.ok ? 'ok' : 'err'} role={message.ok ? 'status' : 'alert'}>
          {message.text}
        </p>
      )}
    </form>
  );
}
