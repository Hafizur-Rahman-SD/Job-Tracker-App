import { supabaseAdmin } from '../db.js';
import { CourseRepository } from '../repositories/CourseRepository.js';
import { courseCreateSchema, courseUpdateSchema } from '../validators/schemas.js';
import { logActivity } from '../services/activityLogger.js';

const courseRepo = new CourseRepository(supabaseAdmin);

export const listCourses = async (req, res) => {
  try {
    const data = await courseRepo.findByStatus(req.user.id, req.query.status);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const createCourse = async (req, res) => {
  const parsed = courseCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid course payload' });
  }

  try {
    const payload = {
      ...parsed.data,
      progress_percent: parsed.data.status === 'Completed' ? 100 : parsed.data.progress_percent,
    };
    const data = await courseRepo.createForUser(req.user.id, payload);
    logActivity({
      userId: req.user.id,
      action: 'COURSE_ADDED',
      resourceType: 'course',
      resourceId: data.id,
      ipAddress: req.ip,
      metadata: { platform: data.platform, status: data.status },
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateCourse = async (req, res) => {
  const parsed = courseUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid course update' });
  }

  try {
    const updates = { ...parsed.data };
    if (updates.status === 'Completed') updates.progress_percent = 100;

    const data = await courseRepo.updateForUser(req.params.id, req.user.id, updates);
    logActivity({
      userId: req.user.id,
      action: 'COURSE_UPDATED',
      resourceType: 'course',
      resourceId: data.id,
      ipAddress: req.ip,
      metadata: { status: data.status, progress: data.progress_percent },
    });
    res.json(data);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    await courseRepo.deleteForUser(req.params.id, req.user.id);
    logActivity({
      userId: req.user.id,
      action: 'COURSE_DELETED',
      resourceType: 'course',
      resourceId: req.params.id,
      ipAddress: req.ip,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
