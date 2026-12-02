import express from 'express';
import adminRoutes from './routes/adminRoutes.ts';
import analysisRoutes from './routes/analysisRoutes.ts';
import analystRoutes from './routes/analystRoutes.ts';
import authRoutes from './routes/authRoutes.ts';
import communityRoutes from './routes/communityRoutes.ts';
import exportRoutes from './routes/exportRoutes.ts';
import workspaceRoutes from './routes/workspaceRoutes.ts';

export interface BackendAppOptions {
  enableCors?: boolean;
}

export function createBackendApp(options: BackendAppOptions = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  if (options.enableCors) {
    const allowedOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
    app.use((req, res, next) => {
      const origin = req.headers.origin;
      if (origin && (origin === allowedOrigin || origin === 'http://localhost:3000')) {
        res.setHeader('Access-Control-Allow-Origin', origin);
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
      }
      next();
    });
  }

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'cybershield-mvc-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', analysisRoutes);
  app.use('/api', communityRoutes);
  app.use('/api', workspaceRoutes);
  app.use('/api/analyst', analystRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', exportRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
