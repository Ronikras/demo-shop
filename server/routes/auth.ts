import { Router } from 'express';
import { HttpError } from '../http-error.js';
import type { Sessions } from '../session.js';
import type { Store } from '../store.js';

export const INVALID_CREDENTIALS = 'Invalid e-mail or password';

export function authRoutes(store: Store, sessions: Sessions): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = store.checkCredentials(email, password);
    if (!user) throw new HttpError(401, INVALID_CREDENTIALS);
    sessions.start(res, user);
    res.json({ email: user });
  });

  router.post('/logout', (req, res) => {
    const email = sessions.userOf(req);
    if (email) store.clearCart(email);
    sessions.end(req, res);
    res.status(204).end();
  });

  router.get('/session', (req, res) => {
    const email = sessions.userOf(req);
    res.json({ user: email ? { email } : null });
  });

  return router;
}
