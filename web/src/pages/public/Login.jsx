import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { Layers, Play, ShieldCheck, ArrowRight, Lock, Mail } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
      if (authErr) setError(authErr.message);
      else navigate('/dashboard');
    } catch {
      setError('Supabase is not configured yet. Use Demo Access below to explore the app.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (oauthErr) setError(oauthErr.message);
    } catch {
      setError('Google OAuth requires active Supabase configuration. Try Demo Access below.');
    }
  };

  const handleDemo = (role) => {
    loginAsDemo(role);
    navigate(role === 'ADMIN' ? '/admin' : '/dashboard');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas-light dark:bg-canvas-dark">
      {/* Left Architectural Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-slate-900 dark:bg-[#0D0E11] text-white border-r border-slate-800">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500 text-slate-950 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            Track<span className="text-teal-400">Flow</span>
          </span>
        </Link>

        <div className="space-y-4 max-w-md">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-800/80 text-teal-400 text-xs font-mono">
            SECURE AUTHENTICATION
          </div>
          <h2 className="text-3xl font-bold leading-tight">
            Your entire job search & learning progress, synchronized.
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Protected by Supabase JWT verification, Express RBAC middleware, and PostgreSQL Row
            Level Security.
          </p>
        </div>

        <div className="text-xs font-mono text-zinc-500">
          TrackFlow v2.0 • 24/7 Cloud Persistence
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-sm font-bold mb-4">
              <Layers className="w-4 h-4 text-teal-600" /> TrackFlow
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">
                Create one
              </Link>
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogle}
            className="tf-btn-secondary w-full py-2.5"
          >
            <FcGoogle className="w-5 h-5" />
            Continue with Google
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border-light dark:border-border-dark" />
            <span className="px-3 text-xs font-mono text-slate-400">OR EMAIL</span>
            <div className="flex-grow border-t border-border-light dark:border-border-dark" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="tf-input pl-10"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Password
                </label>
                <Link to="/reset" className="text-xs text-teal-600 dark:text-teal-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="tf-input pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="tf-btn-primary w-full py-2.5">
              {loading ? 'Signing in...' : 'Sign in'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* One-Click Demo Access for Recruiters */}
          <div className="pt-4 border-t border-border-light dark:border-border-dark space-y-2.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 text-center">
              Instant Recruiter / Preview Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDemo('USER')}
                className="tf-btn-secondary text-xs py-2"
              >
                <Play className="w-3.5 h-3.5 text-teal-600" /> Demo User
              </button>
              <button
                type="button"
                onClick={() => handleDemo('ADMIN')}
                className="tf-btn-secondary text-xs py-2"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Demo Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
