import type { AppOptions } from './app.js';
import { Store } from './store.js';

export interface ServerConfig {
  port: number;
  app: AppOptions;
}

export function readConfig(): ServerConfig {
  const port = Number(process.env.PORT ?? 3000);
  return {
    port,
    app: {
      store: new Store(),
      session: { cookieName: `demo_shop_sid_${port}` },
      enableTestReset: process.env.ENABLE_TEST_RESET === '1',
    },
  };
}

export function logStartup({ port, app }: ServerConfig): void {
  console.log(`Demo Shop listening on http://localhost:${port}`);
  if (app.enableTestReset) console.log('Test reset endpoint enabled: POST /api/test/reset');
}
