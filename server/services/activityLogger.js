import { supabaseAdmin } from '../db.js';

/**
 * Logs user/system events to activity_logs without blocking the main request.
 */
export async function logActivity({
  userId = null,
  action,
  resourceType = null,
  resourceId = null,
  severity = 'INFO',
  ipAddress = null,
  metadata = {},
}) {
  try {
    await supabaseAdmin.from('activity_logs').insert({
      user_id: userId,
      action,
      resource_type: resourceType,
      resource_id: resourceId ? String(resourceId) : null,
      severity,
      ip_address: ipAddress,
      metadata,
    });
  } catch (err) {
    console.error('[activityLogger] Failed to write log:', err.message);
  }
}
