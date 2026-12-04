import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { demoGuard } from '../middleware/demoGuard.js';
import {
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/coursesController.js';

const router = Router();
router.use(requireAuth);

router.get('/', listCourses);
router.post('/', demoGuard, createCourse);
router.put('/:id', demoGuard, updateCourse);
router.patch('/:id', demoGuard, updateCourse);
router.delete('/:id', demoGuard, deleteCourse);

export default router;
