import { z } from 'zod';
import { supabaseAdmin } from '../db.js';
import { logActivity } from '../services/activityLogger.js';

const updateProfileSchema = z.object({
  full_name: z.string().trim().min(1).max(100).optional(),
  avatar_url: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('http://') || u.startsWith('https://'), 'Invalid URL protocol')
    .nullable()
    .optional(),
});

export const getMe = async (req, res) => {
  const userId = req.user.id;

  const [jobsCount, interviewsCount, coursesCount] = await Promise.all([
    supabaseAdmin.from('jobs').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabaseAdmin.from('interviews').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabaseAdmin.from('courses').select('id', { count: 'exact', head: true }).eq('user_id', userId),
  ]);

  res.json({
    profile: req.profile,
    counts: {
      jobs: jobsCount.count ?? 0,
      interviews: interviewsCount.count ?? 0,
      courses: coursesCount.count ?? 0,
    },
  });
};

export const updateMe = async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', req.user.id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  logActivity({
    userId: req.user.id,
    action: 'PROFILE_UPDATE',
    resourceType: 'profile',
    resourceId: req.user.id,
    ipAddress: req.ip,
  });

  res.json({ profile: data });
};
