import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { demoGuard } from '../middleware/demoGuard.js';
import { getMe, updateMe } from '../controllers/usersController.js';

const router = Router();
router.use(requireAuth);

router.get('/me', getMe);
router.patch('/me', demoGuard, updateMe);

export default router;
