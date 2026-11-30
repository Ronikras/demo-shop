import { createServer } from 'vite';
import { createApp } from './app.js';
import { logStartup, readConfig } from './config.js';

const config = readConfig();
const app = createApp(config.app);
const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });

app.use(vite.middlewares);
app.listen(config.port, () => logStartup(config));
