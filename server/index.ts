import { createApp } from './app.js';
import { Store } from './store.js';

const port = Number(process.env.PORT ?? 3000);
const enableTestReset = process.env.ENABLE_TEST_RESET === '1';

const app = createApp({
  store: new Store(),
  session: { cookieName: `demo_shop_sid_${port}` },
  enableTestReset,
});

app.listen(port, () => {
  console.log(`Demo Shop listening on http://localhost:${port}`);
  if (enableTestReset) console.log('Test reset endpoint enabled: POST /api/test/reset');
});
