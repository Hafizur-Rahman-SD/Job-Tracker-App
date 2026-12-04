/**
 * Restricts route access to users with ADMIN role. Must run after requireAuth.
 */
export function requireAdmin(req, res, next) {
  if (!req.profile || req.profile.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}
