import express, { type ErrorRequestHandler } from 'express';
import type { ApiError } from '../shared/types.js';
import { HttpError } from './http-error.js';
import { authRoutes } from './routes/auth.js';
import { cartRoutes } from './routes/cart.js';
import { orderRoutes } from './routes/orders.js';
import { productRoutes } from './routes/products.js';
import { Sessions, type SessionConfig } from './session.js';
import type { Store } from './store.js';

export interface AppOptions {
  store: Store;
  session: SessionConfig;
  enableTestReset: boolean;
}

const handleErrors: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    const body: ApiError = { error: err.message };
    if (err.fieldErrors) body.fieldErrors = err.fieldErrors;
    res.status(err.status).json(body);
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON body' } satisfies ApiError);
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' } satisfies ApiError);
};

function apiRouter({ store, session, enableTestReset }: AppOptions): express.Router {
  const sessions = new Sessions(store, session);
  const api = express.Router();
  api.use(express.json());
  api.use(authRoutes(store, sessions));
  if (enableTestReset) {
    api.post('/test/reset', (_req, res) => {
      store.reset();
      res.status(204).end();
    });
  }
  api.use('/products', sessions.requireUser(), productRoutes(store));
  api.use('/cart', sessions.requireUser(), cartRoutes(store));
  api.use('/orders', sessions.requireUser(), orderRoutes(store));
  api.use((_req, res) => {
    res.status(404).json({ error: 'Not found' } satisfies ApiError);
  });
  api.use(handleErrors);
  return api;
}

export function createApp(options: AppOptions): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', apiRouter(options));
  return app;
}
