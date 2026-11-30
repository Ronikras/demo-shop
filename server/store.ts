import type { Order, Product } from '../shared/types.js';
import { FIRST_ORDER_NUMBER, SEED_PRODUCTS, SEED_USERS } from './seed.js';

export interface CartState {
  items: Map<number, number>;
  discountCode: string | null;
}

interface StoredOrder extends Order {
  owner: string;
}

export class Store {
  readonly products: readonly Product[] = SEED_PRODUCTS;
  private sessions = new Map<string, string>();
  private carts = new Map<string, CartState>();
  private orders = new Map<number, StoredOrder>();
  private nextOrderNumber = FIRST_ORDER_NUMBER;

  reset(): void {
    this.sessions.clear();
    this.carts.clear();
    this.orders.clear();
    this.nextOrderNumber = FIRST_ORDER_NUMBER;
  }

  checkCredentials(email: string, password: string): string | null {
    const user = SEED_USERS.find((u) => u.email === email && u.password === password);
    return user ? user.email : null;
  }

  findProduct(id: number): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  createSession(sessionId: string, email: string): void {
    this.sessions.set(sessionId, email);
  }

  sessionUser(sessionId: string): string | undefined {
    return this.sessions.get(sessionId);
  }

  deleteSession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  cartFor(email: string): CartState {
    let cart = this.carts.get(email);
    if (!cart) {
      cart = { items: new Map(), discountCode: null };
      this.carts.set(email, cart);
    }
    return cart;
  }

  clearCart(email: string): void {
    this.carts.delete(email);
  }

  saveOrder(owner: string, order: Omit<Order, 'number'>): Order {
    const stored: StoredOrder = { ...order, number: this.nextOrderNumber++, owner };
    this.orders.set(stored.number, stored);
    const { owner: _owner, ...result } = stored;
    return result;
  }

  findOrder(owner: string, number: number): Order | undefined {
    const stored = this.orders.get(number);
    if (!stored || stored.owner !== owner) return undefined;
    const { owner: _owner, ...result } = stored;
    return result;
  }
}
