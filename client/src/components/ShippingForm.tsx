import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import type { ShippingDetails, ShippingErrors } from '../../../shared/types.js';
import { SHIPPING_FIELDS, normalizeShipping, validateShipping } from '../../../shared/validation.js';
import { ApiRequestError } from '../api.js';

const AUTOCOMPLETE: Record<keyof ShippingDetails, string> = {
  name: 'name',
  email: 'email',
  street: 'street-address',
  city: 'address-level2',
  postal: 'postal-code',
};

const EMPTY: ShippingDetails = { name: '', email: '', street: '', city: '', postal: '' };

interface ShippingFormProps {
  onSubmit: (details: ShippingDetails) => Promise<void>;
}

export function ShippingForm({ onSubmit }: ShippingFormProps) {
  const [values, setValues] = useState<ShippingDetails>(EMPTY);
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const inputs = useRef<Partial<Record<keyof ShippingDetails, HTMLInputElement | null>>>({});

  const showErrors = (found: ShippingErrors) => {
    setErrors(found);
    const first = SHIPPING_FIELDS.find(({ key }) => found[key]);
    if (first) inputs.current[first.key]?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const details = normalizeShipping(values);
    const found = validateShipping(details);
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    try {
      await onSubmit(details);
    } catch (err) {
      if (err instanceof ApiRequestError && err.fieldErrors) return showErrors(err.fieldErrors);
      setFormError(err instanceof ApiRequestError ? err.message : 'Something went wrong');
    }
  };

  return (
    <form aria-label="Shipping details" noValidate onSubmit={handleSubmit}>
      {formError && <div role="alert" className="alert">{formError}</div>}
      {SHIPPING_FIELDS.map(({ key, label }) => (
        <div className="field" key={key}>
          <label htmlFor={key}>{label}</label>
          <input id={key} name={key} type="text" autoComplete={AUTOCOMPLETE[key]} value={values[key]}
            ref={(el) => { inputs.current[key] = el; }}
            aria-invalid={errors[key] ? true : undefined} aria-describedby={errors[key] ? `${key}-err` : undefined}
            onChange={(e) => setValues((current) => ({ ...current, [key]: e.target.value }))} />
          {errors[key] && <p className="err" id={`${key}-err`} role="alert">{errors[key]}</p>}
        </div>
      ))}
      <div className="actions">
        <button className="btn" type="submit">Place order</button>
        <Link className="lnk" to="/catalogue">Return to cart</Link>
      </div>
    </form>
  );
}
