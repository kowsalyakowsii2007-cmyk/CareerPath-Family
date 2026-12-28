import './server/env.ts';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import app from './server/app.ts';
import { closeDatabase, getDatabaseConfigStatus } from './server/db.ts';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const httpServer = http.createServer(app);

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    httpServer.close(() => {
      void closeDatabase().finally(() => process.exit(0));
    });
    setTimeout(() => {
      void closeDatabase().finally(() => process.exit(0));
    }, 3000).unref();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  httpServer.listen(PORT, '0.0.0.0', () => {
    const dbStatus = getDatabaseConfigStatus();
    const pgMessage = dbStatus.configured
      ? 'DATABASE_URL valid (connection verified on first query)'
      : dbStatus.status === 'invalid_url'
        ? `INVALID DATABASE_URL (${dbStatus.reason})`
        : 'DATABASE_URL not set';
    console.log(`CareerPath Family running on http://localhost:${PORT} (PostgreSQL: ${pgMessage})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
