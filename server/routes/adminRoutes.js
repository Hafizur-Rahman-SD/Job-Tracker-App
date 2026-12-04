import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import {
  getSystemHealth,
  listUsers,
  updateUser,
  deleteUser,
  listLogs,
} from '../controllers/adminController.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/system-health', getSystemHealth);
router.get('/users', listUsers);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/logs', listLogs);

export default router;
