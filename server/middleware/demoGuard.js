/**
 * Prevents DEMO accounts from mutating persisted data. Must run after requireAuth.
 */
export function demoGuard(req, res, next) {
  if (req.profile?.role === 'DEMO' && req.method !== 'GET') {
    return res.status(403).json({
      error: 'Demo mode is read-only. Create a free account to save your changes.',
    });
  }
  next();
}
