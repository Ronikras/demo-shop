import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { logStartup, readConfig } from './config.js';

const config = readConfig();
const app = createApp(config.app);
const clientDir = fileURLToPath(new URL('../client', import.meta.url));

app.use(express.static(clientDir, { index: false }));
app.use((req, res, next) => {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || extname(req.path) !== '') return next();
  res.sendFile('index.html', { root: clientDir });
});

app.listen(config.port, () => logStartup(config));
