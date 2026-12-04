import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { demoGuard } from '../middleware/demoGuard.js';
import {
  listJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
} from '../controllers/jobsController.js';

const router = Router();
router.use(requireAuth);

router.get('/', listJobs);
router.get('/:id', getJob);
router.post('/', demoGuard, createJob);
router.put('/:id', demoGuard, updateJob);
router.patch('/:id', demoGuard, updateJob);
router.delete('/:id', demoGuard, deleteJob);

export default router;
