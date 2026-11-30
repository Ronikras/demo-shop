import { Router } from 'express';
import { filterProducts, parseCatalogueQuery } from '../../shared/catalogue.js';
import type { Store } from '../store.js';

export function productRoutes(store: Store): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const read = (key: string) => (typeof req.query[key] === 'string' ? (req.query[key] as string) : null);
    res.json(filterProducts(store.products, parseCatalogueQuery(read)));
  });

  return router;
}
