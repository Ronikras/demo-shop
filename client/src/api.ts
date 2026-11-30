import type { ApiError, Cart, Order, Product, ShippingDetails, ShippingErrors, User } from '../../shared/types.js';

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors?: ShippingErrors,
  ) {
    super(message);
  }
}

let handleUnauthorized: () => void = () => {};

export function onUnauthorized(handler: () => void): void {
  handleUnauthorized = handler;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  });
  if (response.status === 204) return undefined as T;
  const data = (await response.json().catch(() => ({}))) as Partial<ApiError>;
  if (!response.ok) {
    if (response.status === 401 && path !== '/login') handleUnauthorized();
    throw new ApiRequestError(response.status, data.error ?? 'Something went wrong', data.fieldErrors);
  }
  return data as T;
}

export const api = {
  session: () => request<{ user: User | null }>('GET', '/session'),
  login: (email: string, password: string) => request<User>('POST', '/login', { email, password }),
  logout: () => request<void>('POST', '/logout'),
  products: () => request<Product[]>('GET', '/products'),
  cart: () => request<Cart>('GET', '/cart'),
  addToCart: (productId: number) => request<Cart>('POST', '/cart/items', { productId }),
  setQuantity: (productId: number, quantity: number) =>
    request<Cart>('PATCH', `/cart/items/${productId}`, { quantity }),
  removeItem: (productId: number) => request<Cart>('DELETE', `/cart/items/${productId}`),
  applyDiscount: (code: string) => request<{ message: string; cart: Cart }>('POST', '/cart/discount', { code }),
  placeOrder: (details: ShippingDetails) => request<Order>('POST', '/orders', details),
  order: (number: string) => request<Order>('GET', `/orders/${encodeURIComponent(number)}`),
};
