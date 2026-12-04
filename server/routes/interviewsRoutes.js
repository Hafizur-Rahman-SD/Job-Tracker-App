import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { demoGuard } from '../middleware/demoGuard.js';
import {
  listInterviews,
  createInterview,
  updateInterview,
  deleteInterview,
} from '../controllers/interviewsController.js';

const router = Router();
router.use(requireAuth);

router.get('/', listInterviews);
router.post('/', demoGuard, createInterview);
router.put('/:id', demoGuard, updateInterview);
router.patch('/:id', demoGuard, updateInterview);
router.delete('/:id', demoGuard, deleteInterview);

export default router;
