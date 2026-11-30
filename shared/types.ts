export type Category = 'Kitchen' | 'Office' | 'Outdoor';

export type SortOrder = 'price-asc' | 'price-desc';

export interface Product {
  id: number;
  name: string;
  category: Category;
  priceCents: number;
  image: string;
}

export interface User {
  email: string;
}

export interface CartLine {
  productId: number;
  name: string;
  priceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface AppliedDiscount {
  code: string;
  percent: number;
}

export interface Totals {
  subtotalCents: number;
  discount: AppliedDiscount | null;
  discountCents: number;
  totalCents: number;
}

export interface Cart extends Totals {
  items: CartLine[];
  itemCount: number;
}

export interface ShippingDetails {
  name: string;
  email: string;
  street: string;
  city: string;
  postal: string;
}

export type ShippingErrors = Partial<Record<keyof ShippingDetails, string>>;

export interface Order extends Totals {
  number: number;
  items: CartLine[];
  shipping: ShippingDetails;
}

export interface ApiError {
  error: string;
  fieldErrors?: ShippingErrors;
}
