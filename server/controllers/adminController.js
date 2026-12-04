import { z } from 'zod';
import { supabaseAdmin } from '../db.js';
import { logActivity } from '../services/activityLogger.js';

const updateUserSchema = z.object({
  role: z.enum(['USER', 'DEMO', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'BLOCKED']).optional(),
});

export const getSystemHealth = async (_req, res) => {
  const start = Date.now();
  const [profilesRes, jobsRes, interviewsRes, coursesRes, logsRes] = await Promise.all([
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('jobs').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('interviews').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('courses').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('activity_logs').select('id', { count: 'exact', head: true }),
  ]);

  const dbLatencyMs = Date.now() - start;
  const mem = process.memoryUsage();

  res.json({
    apiStatus: 'ONLINE',
    dbStatus: profilesRes.error ? 'ERROR' : 'CONNECTED',
    dbLatencyMs,
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
    memoryMb: Math.round(mem.rss / 1024 / 1024),
    counts: {
      users: profilesRes.count ?? 0,
      jobs: jobsRes.count ?? 0,
      interviews: interviewsRes.count ?? 0,
      courses: coursesRes.count ?? 0,
      logs: logsRes.count ?? 0,
    },
    timestamp: new Date().toISOString(),
  });
};

export const listUsers = async (req, res) => {
  const { search } = req.query;
  let query = supabaseAdmin
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
};

export const updateUser = async (req, res) => {
  const targetId = req.params.id;
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'Admins cannot modify their own role or block themselves.' });
  }

  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update payload' });
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', targetId)
    .select()
    .single();

  if (error) return res.status(404).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: parsed.data.status ? `USER_${parsed.data.status}` : `ROLE_CHANGED_TO_${parsed.data.role}`,
    resourceType: 'user',
    resourceId: targetId,
    severity: 'SECURITY',
    ipAddress: req.ip,
    metadata: parsed.data,
  });

  res.json(data);
};

export const deleteUser = async (req, res) => {
  const targetId = req.params.id;
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'Admins cannot delete their own account.' });
  }

  // Delete from Supabase Auth (cascades to profiles, jobs, courses, interviews)
  const { error } = await supabaseAdmin.auth.admin.deleteUser(targetId);
  if (error) {
    return res.status(400).json({ error: error.message });
  }

  logActivity({
    userId: req.user.id,
    action: 'USER_DELETED',
    resourceType: 'user',
    resourceId: targetId,
    severity: 'SECURITY',
    ipAddress: req.ip,
  });

  res.json({ success: true });
};

export const listLogs = async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const { severity } = req.query;

  let query = supabaseAdmin
    .from('activity_logs')
    .select('*, profiles(email)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (severity && severity !== 'ALL') {
    query = query.eq('severity', severity);
  }

  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });

  const normalized = (data || []).map((l) => ({
    ...l,
    user_email: l.profiles?.email || 'system',
  }));

  res.json(normalized);
};

export const listGlobalRecords = async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const [jobsRes, coursesRes] = await Promise.all([
    supabaseAdmin
      .from('jobs')
      .select('id, title, company, status, created_at, profiles(email)')
      .order('created_at', { ascending: false })
      .limit(limit),
    supabaseAdmin
      .from('courses')
      .select('id, title, platform, status, progress_percent, created_at, profiles(email)')
      .order('created_at', { ascending: false })
      .limit(limit),
  ]);

  if (jobsRes.error || coursesRes.error) {
    return res.status(400).json({ error: jobsRes.error?.message || coursesRes.error?.message });
  }

  res.json({
    jobs: (jobsRes.data || []).map((j) => ({ ...j, user_email: j.profiles?.email || 'unknown' })),
    courses: (coursesRes.data || []).map((c) => ({ ...c, user_email: c.profiles?.email || 'unknown' })),
  });
};

export const deleteGlobalRecord = async (req, res) => {
  const { type, id } = req.params;
  const tableMap = { job: 'jobs', course: 'courses', interview: 'interviews' };
  const table = tableMap[type];
  if (!table) {
    return res.status(400).json({ error: 'Invalid record type. Must be job, course, or interview.' });
  }

  const { error } = await supabaseAdmin.from(table).delete().eq('id', id);
  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: `ADMIN_DELETED_${type.toUpperCase()}`,
    resourceType: type,
    resourceId: id,
    severity: 'SECURITY',
    ipAddress: req.ip,
  });

  res.json({ success: true });
};
