import { Router } from 'express';
import { normalizeShipping, validateShipping } from '../../shared/validation.js';
import { cartView } from '../cart.js';
import { HttpError } from '../http-error.js';
import { currentUser } from '../session.js';
import type { Store } from '../store.js';

export function orderRoutes(store: Store): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const email = currentUser(res);
    const shipping = normalizeShipping(req.body);
    const fieldErrors = validateShipping(shipping);
    if (Object.keys(fieldErrors).length > 0) {
      throw new HttpError(400, 'Please correct the highlighted fields', fieldErrors);
    }
    const cart = cartView(store.cartFor(email), store.products);
    if (cart.items.length === 0) throw new HttpError(400, 'Your cart is empty');
    const { itemCount: _itemCount, ...totals } = cart;
    const totalCents = cart.items.reduce((sum, line) => sum + line.lineTotalCents, 0);
    const order = store.saveOrder(email, { ...totals, totalCents, shipping });
    store.clearCart(email);
    res.status(201).json(order);
  });

  router.get('/:number', (req, res) => {
    const order = store.findOrder(currentUser(res), Number(req.params.number));
    if (!order) throw new HttpError(404, 'Order not found');
    res.json(order);
  });

  return router;
}
