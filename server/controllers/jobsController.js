import { supabaseAdmin } from '../db.js';
import { jobCreateSchema, jobUpdateSchema } from '../validators/schemas.js';
import { logActivity } from '../services/activityLogger.js';

export const listJobs = async (req, res) => {
  const { status, search } = req.query;
  let query = supabaseAdmin
    .from('jobs')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (status && status !== 'ALL') {
    query = query.eq('status', status);
  }
  if (search) {
    query = query.or(`title.ilike.%${search}%,company.ilike.%${search}%`);
  }

  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const getJob = async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('jobs')
    .select('*')
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .single();

  if (error) return res.status(404).json({ error: 'Job not found' });
  res.json(data);
};

export const createJob = async (req, res) => {
  const parsed = jobCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid job payload' });
  }

  const payload = {
    ...parsed.data,
    user_id: req.user.id,
  };

  const { data, error } = await supabaseAdmin
    .from('jobs')
    .insert(payload)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'JOB_CREATED',
    resourceType: 'job',
    resourceId: data.id,
    ipAddress: req.ip,
    metadata: { company: data.company, status: data.status },
  });

  res.status(201).json(data);
};

export const updateJob = async (req, res) => {
  const parsed = jobUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid job update' });
  }

  const { data, error } = await supabaseAdmin
    .from('jobs')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select()
    .single();

  if (error) return res.status(404).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'JOB_UPDATED',
    resourceType: 'job',
    resourceId: data.id,
    ipAddress: req.ip,
    metadata: { status: data.status },
  });

  res.json(data);
};

export const deleteJob = async (req, res) => {
  const { error } = await supabaseAdmin
    .from('jobs')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'JOB_DELETED',
    resourceType: 'job',
    resourceId: req.params.id,
    severity: 'WARN',
    ipAddress: req.ip,
  });

  res.json({ success: true });
};
