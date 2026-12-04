import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { Layers, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: signErr } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (signErr) setError(signErr.message);
      else {
        setMessage('Account created! Check your email to confirm, then sign in.');
        setTimeout(() => navigate('/login'), 1800);
      }
    } catch {
      setError('Supabase is not configured yet. Use Demo Access on the Login page.');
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
      setError('Google OAuth requires active Supabase configuration.');
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas-light dark:bg-canvas-dark">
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
          <span className="inline-flex px-2.5 py-1 rounded-md bg-zinc-800/80 text-teal-400 text-xs font-mono">
            FREE FOREVER PERSONAL WORKSPACE
          </span>
          <h2 className="text-3xl font-bold leading-tight">
            Build momentum across every job hunt and course milestone.
          </h2>
          <p className="text-sm text-zinc-400">
            Create your free account in seconds or explore with Demo Access on the login screen.
          </p>
        </div>

        <div className="text-xs font-mono text-zinc-500">TrackFlow v2.0</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Create your account
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Already have an account?{' '}
              <Link to="/login" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          {message && (
            <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-700 dark:text-emerald-300">
              {message}
            </div>
          )}

          <button type="button" onClick={handleGoogle} className="tf-btn-secondary w-full py-2.5">
            <FcGoogle className="w-5 h-5" />
            Sign up with Google
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border-light dark:border-border-dark" />
            <span className="px-3 text-xs font-mono text-slate-400">OR EMAIL</span>
            <div className="flex-grow border-t border-border-light dark:border-border-dark" />
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Hafizur Rahman"
                  className="tf-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Email Address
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
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="tf-input pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="tf-btn-primary w-full py-2.5">
              {loading ? 'Creating account...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
