import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiLimiter } from './middleware/rateLimit.js';
import healthRoutes from './routes/healthRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import jobsRoutes from './routes/jobsRoutes.js';
import interviewsRoutes from './routes/interviewsRoutes.js';
import coursesRoutes from './routes/coursesRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());

  const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(/[\s,]+/)
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        const cleanOrigin = origin ? origin.replace(/\/+$/, '') : '';
        if (!origin || allowedOrigins.includes(cleanOrigin)) return callback(null, true);
        const err = new Error(`CORS blocked for origin: ${origin}`);
        err.status = 403;
        return callback(err);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.use('/health', healthRoutes);
  app.use('/api', apiLimiter);

  app.use('/api/users', usersRoutes);
  app.use('/api/jobs', jobsRoutes);
  app.use('/api/interviews', interviewsRoutes);
  app.use('/api/courses', coursesRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/jobs', jobsRoutes);

  app.use((err, _req, res, _next) => {
    res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
  });

  return app;
}
