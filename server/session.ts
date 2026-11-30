import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HttpError } from './http-error.js';
import type { Store } from './store.js';

export interface SessionConfig {
  cookieName: string;
}

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === name) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return undefined;
}

export class Sessions {
  constructor(
    private readonly store: Store,
    private readonly config: SessionConfig,
  ) {}

  start(res: Response, email: string): void {
    const sessionId = randomUUID();
    this.store.createSession(sessionId, email);
    res.cookie(this.config.cookieName, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });
  }

  end(req: Request, res: Response): void {
    const sessionId = readCookie(req, this.config.cookieName);
    if (sessionId) this.store.deleteSession(sessionId);
    res.clearCookie(this.config.cookieName, { path: '/' });
  }

  userOf(req: Request): string | undefined {
    const sessionId = readCookie(req, this.config.cookieName);
    return sessionId ? this.store.sessionUser(sessionId) : undefined;
  }

  requireUser(): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
      const email = this.userOf(req);
      if (!email) return next(new HttpError(401, 'Not logged in'));
      res.locals.email = email;
      next();
    };
  }
}

export function currentUser(res: Response): string {
  return res.locals.email as string;
}
