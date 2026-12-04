import { Router } from 'express';
import { supabaseAdmin } from '../db.js';

const router = Router();

/**
 * GET /health
 * Used by UptimeRobot (every 10 min) to keep both Express and Supabase Free Tier awake 24/7.
 */
router.get('/', async (_req, res) => {
  const start = Date.now();
  let dbStatus = 'disconnected';
  let dbError = null;

  try {
    const { error } = await supabaseAdmin
      .from('profiles')
      .select('id', { count: 'exact', head: true });

    if (error) {
      dbStatus = 'error';
      dbError = error.message;
    } else {
      dbStatus = 'connected';
    }
  } catch (err) {
    dbStatus = 'error';
    dbError = err.message;
  }

  const latencyMs = Date.now() - start;
  const ok = dbStatus === 'connected';

  res.status(ok ? 200 : 503).json({
    ok,
    service: 'career-track-api',
    db: dbStatus,
    ...(dbError ? { dbError } : {}),
    latencyMs,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
