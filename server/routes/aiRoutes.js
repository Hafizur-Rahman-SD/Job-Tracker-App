import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { analyzeJobDescription } from '../controllers/aiController.js';

const router = Router();
router.use(requireAuth);

router.post('/analyze-job', aiLimiter, analyzeJobDescription);

export default router;
