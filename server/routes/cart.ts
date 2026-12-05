import { Router, type Response } from 'express';
import { CODE_APPLIED, addItem, applyDiscount, cartView, removeItem, setQuantity } from '../cart.js';
import { HttpError } from '../http-error.js';
import { currentSession } from '../session.js';
import type { Store } from '../store.js';

function productIdOf(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid product id');
  return id;
}

export function cartRoutes(store: Store): Router {
  const router = Router();
  const sendCart = (res: Response, status = 200) =>
    res.status(status).json(cartView(store.cartFor(currentSession(res)), store.products));

  router.get('/', (_req, res) => sendCart(res));

  router.post('/items', (req, res) => {
    const product = store.findProduct(productIdOf(req.body?.productId));
    if (!product) throw new HttpError(404, 'Product not found');
    addItem(store.cartFor(currentSession(res)), product);
    sendCart(res);
  });

  router.patch('/items/:productId', (req, res) => {
    setQuantity(store.cartFor(currentSession(res)), productIdOf(req.params.productId), req.body?.quantity);
    sendCart(res);
  });

  router.delete('/items/:productId', (req, res) => {
    removeItem(store.cartFor(currentSession(res)), productIdOf(req.params.productId));
    sendCart(res);
  });

  router.post('/discount', (req, res) => {
    const cart = store.cartFor(currentSession(res));
    applyDiscount(cart, req.body?.code);
    res.json({ message: CODE_APPLIED, cart: cartView(cart, store.products) });
  });

  return router;
}
