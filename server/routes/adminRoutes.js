import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import {
  getSystemHealth,
  listUsers,
  updateUser,
  deleteUser,
  listLogs,
  listGlobalRecords,
  deleteGlobalRecord,
} from '../controllers/adminController.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/system-health', getSystemHealth);
router.get('/users', listUsers);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/logs', listLogs);
router.get('/records', listGlobalRecords);
router.delete('/records/:type/:id', deleteGlobalRecord);

export default router;
