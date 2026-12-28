import { createApp } from './app.js';
import { config, hasDatabase } from './config.js';
import { closePool } from './db/pool.js';

const server = createApp().listen(config.port, () => {
  console.log(`[server] listening on port ${config.port} (${config.nodeEnv})`);

  if (!hasDatabase) {
    console.warn('[server] DATABASE_URL is not set — database endpoints are unavailable');
  }
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    console.log(`[server] ${signal} received, shutting down`);
    server.close(() => {
      void closePool().finally(() => process.exit(0));
    });
  });
}
