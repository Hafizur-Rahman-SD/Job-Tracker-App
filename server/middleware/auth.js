import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '../db.js';
import { logActivity } from '../services/activityLogger.js';

const supabaseAnon = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

/**
 * Verifies Supabase Bearer JWT, loads/creates user profile, and blocks suspended accounts.
 */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  const { data, error } = await supabaseAnon.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = data.user;

  // Fetch profile from DB (or auto-create if user existed before trigger)
  let { data: profile, error: profileErr } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (profileErr) {
    return res.status(500).json({ error: 'Failed to load user profile' });
  }

  if (!profile) {
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isBootstrappedAdmin = adminEmails.includes((user.email || '').toLowerCase());

    const { data: created, error: createErr } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.name || user.user_metadata?.full_name || '',
        avatar_url: user.user_metadata?.avatar_url || null,
        ...(isBootstrappedAdmin ? { role: 'ADMIN' } : {}),
      })
      .select()
      .single();

    if (createErr) {
      return res.status(500).json({ error: 'Failed to initialize user profile' });
    }
    profile = created;
  } else {
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (
      profile.role !== 'ADMIN' &&
      adminEmails.includes((user.email || '').toLowerCase())
    ) {
      const { data: promoted } = await supabaseAdmin
        .from('profiles')
        .update({ role: 'ADMIN' })
        .eq('id', user.id)
        .select()
        .single();
      if (promoted) profile = promoted;
    }
  }

  if (profile.status === 'BLOCKED') {
    logActivity({
      userId: user.id,
      action: 'BLOCKED_ACCESS_ATTEMPT',
      resourceType: 'auth',
      severity: 'SECURITY',
      ipAddress: req.ip,
    });
    return res.status(403).json({ error: 'Your account has been suspended by an administrator.' });
  }

  // Update last_active_at asynchronously (fire-and-forget)
  supabaseAdmin
    .from('profiles')
    .update({ last_active_at: new Date().toISOString() })
    .eq('id', user.id)
    .then(() => {});

  req.user = user;
  req.profile = profile;
  next();
}
