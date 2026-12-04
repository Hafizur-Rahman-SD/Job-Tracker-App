import { supabaseAdmin } from '../db.js';
import { courseCreateSchema, courseUpdateSchema } from '../validators/schemas.js';
import { logActivity } from '../services/activityLogger.js';

export const listCourses = async (req, res) => {
  const { status } = req.query;
  let query = supabaseAdmin
    .from('courses')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (status && status !== 'ALL') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const createCourse = async (req, res) => {
  const parsed = courseCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid course payload' });
  }

  const payload = {
    ...parsed.data,
    progress_percent: parsed.data.status === 'Completed' ? 100 : parsed.data.progress_percent,
    user_id: req.user.id,
  };

  const { data, error } = await supabaseAdmin
    .from('courses')
    .insert(payload)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'COURSE_ADDED',
    resourceType: 'course',
    resourceId: data.id,
    ipAddress: req.ip,
    metadata: { platform: data.platform, status: data.status },
  });

  res.status(201).json(data);
};

export const updateCourse = async (req, res) => {
  const parsed = courseUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid course update' });
  }

  const updates = {
    ...parsed.data,
    updated_at: new Date().toISOString(),
  };
  if (updates.status === 'Completed') {
    updates.progress_percent = 100;
  }

  const { data, error } = await supabaseAdmin
    .from('courses')
    .update(updates)
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select()
    .single();

  if (error) return res.status(404).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'COURSE_UPDATED',
    resourceType: 'course',
    resourceId: data.id,
    ipAddress: req.ip,
    metadata: { status: data.status, progress: data.progress_percent },
  });

  res.json(data);
};

export const deleteCourse = async (req, res) => {
  const { error } = await supabaseAdmin
    .from('courses')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'COURSE_DELETED',
    resourceType: 'course',
    resourceId: req.params.id,
    ipAddress: req.ip,
  });

  res.json({ success: true });
};
