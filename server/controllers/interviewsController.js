import { supabaseAdmin } from '../db.js';
import { interviewCreateSchema, interviewUpdateSchema } from '../validators/schemas.js';
import { logActivity } from '../services/activityLogger.js';

export const listInterviews = async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('interviews')
    .select('*, jobs(title, company)')
    .eq('user_id', req.user.id)
    .order('date', { ascending: true });

  if (error) return res.status(400).json({ error: error.message });

  const normalized = (data || []).map((iv) => ({
    ...iv,
    job_title: iv.jobs?.title || null,
    company: iv.jobs?.company || null,
  }));

  res.json(normalized);
};

export const createInterview = async (req, res) => {
  const parsed = interviewCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid interview payload' });
  }

  // Verify the linked job belongs to the authenticated user (IDOR protection)
  const { data: jobOwner, error: jobErr } = await supabaseAdmin
    .from('jobs')
    .select('id, title, company')
    .eq('id', parsed.data.job_id)
    .eq('user_id', req.user.id)
    .maybeSingle();

  if (jobErr || !jobOwner) {
    return res.status(404).json({ error: 'Linked job not found or unauthorized' });
  }

  const { data, error } = await supabaseAdmin
    .from('interviews')
    .insert({
      ...parsed.data,
      user_id: req.user.id,
    })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'INTERVIEW_SCHEDULED',
    resourceType: 'interview',
    resourceId: data.id,
    ipAddress: req.ip,
    metadata: { job_id: data.job_id, round_type: data.round_type },
  });

  res.status(201).json({
    ...data,
    job_title: jobOwner.title,
    company: jobOwner.company,
  });
};

export const updateInterview = async (req, res) => {
  const parsed = interviewUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid interview update' });
  }

  const { data, error } = await supabaseAdmin
    .from('interviews')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select()
    .single();

  if (error) return res.status(404).json({ error: error.message });
  res.json(data);
};

export const deleteInterview = async (req, res) => {
  const { error } = await supabaseAdmin
    .from('interviews')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'INTERVIEW_DELETED',
    resourceType: 'interview',
    resourceId: req.params.id,
    ipAddress: req.ip,
  });

  res.json({ success: true });
};
