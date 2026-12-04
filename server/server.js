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

const app = express();

// Trust proxy when deployed behind Render / Koyeb / Vercel
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// Dynamic CORS allowlist
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like curl, UptimeRobot, mobile apps)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

// Keep-alive & health endpoint (before rate limiter so UptimeRobot is never throttled)
app.use('/health', healthRoutes);

// Rate limit API routes
app.use('/api', apiLimiter);

// Main API routes
app.use('/api/users', usersRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/interviews', interviewsRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
// Backward-compatible alias during migration
app.use('/jobs', jobsRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
