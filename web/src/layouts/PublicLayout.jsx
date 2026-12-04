import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, ArrowUpRight, Layers, Globe, Github, Mail, Phone, ExternalLink } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function PublicLayout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { lang, toggleLang } = useLang();
  const location = useLocation();

  const isBn = lang === 'bn';

  return (
    <div className="min-h-screen flex flex-col bg-canvas-light dark:bg-canvas-dark">
      {/* Crisp Architectural Header */}
      <header className="sticky top-0 z-40 border-b border-border-light dark:border-border-dark bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Layers className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-zinc-100">
              Track<span className="text-teal-600 dark:text-teal-400">Flow</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`transition-colors ${
                location.pathname === '/'
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isBn ? 'হোম' : 'Home'}
            </Link>
            <Link
              to="/about"
              className={`transition-colors ${
                location.pathname === '/about'
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isBn ? 'ব্যবহার ও আর্কিটেকচার' : 'Guide & Architecture'}
            </Link>
          </nav>

          {/* Clear Login / Register + Language + Theme */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              title="Switch English / বাংলা"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              {isBn ? 'EN' : 'বাংলা'}
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link to="/dashboard" className="tf-btn-primary text-xs sm:text-sm px-3.5 py-2">
                {isBn ? 'ড্যাশবোর্ড' : 'Workspace'} <ArrowUpRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="tf-btn-secondary text-xs sm:text-sm px-3.5 py-2">
                  {isBn ? 'লগইন' : 'Login'}
                </Link>
                <Link to="/signup" className="tf-btn-primary text-xs sm:text-sm px-3.5 py-2">
                  {isBn ? 'রেজিস্টার' : 'Register'}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border-light dark:border-border-dark py-10 px-4 sm:px-6 bg-white/50 dark:bg-zinc-950/50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-slate-600 dark:text-zinc-400">
          {/* Brand */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
              TrackFlow v2.0
            </div>
            <p className="leading-relaxed max-w-xs">
              {isBn
                ? 'চাকরির আবেদন, ইন্টারভিউ শিডিউল এবং অনলাইন কোর্স ট্র্যাক করার একটি পূর্ণাঙ্গ ও ফ্রি Full-Stack ওয়ার্কস্পেস।'
                : 'A unified Full-Stack workspace for tracking job applications, interviews, and upskilling courses.'}
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-2.5">
            <div className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] font-mono">
              {isBn ? 'দ্রুত লিংক' : 'Quick Links'}
            </div>
            <div className="flex flex-col gap-1.5">
              <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400">
                {isBn ? 'হোম' : 'Home'}
              </Link>
              <Link to="/about" className="hover:text-teal-600 dark:hover:text-teal-400">
                {isBn ? 'ব্যবহার ও আর্কিটেকচার' : 'Guide & Architecture'}
              </Link>
              <Link to="/login" className="hover:text-teal-600 dark:hover:text-teal-400">
                {isBn ? 'লগইন / লাইভ ডেমো' : 'Login / Live Demo'}
              </Link>
              <Link to="/signup" className="hover:text-teal-600 dark:hover:text-teal-400">
                {isBn ? 'ফ্রি রেজিস্টার' : 'Create Free Account'}
              </Link>
            </div>
          </div>

          {/* Developer Contact & Portfolio */}
          <div className="space-y-2.5">
            <div className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] font-mono">
              {isBn ? 'ডেভেলপার ও যোগাযোগ' : 'Developer & Contact'}
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-medium text-slate-800 dark:text-zinc-200">
                Hafizur Rahman — Full-Stack Developer
              </span>
              <a
                href="https://github.com/Hafizur-Rahman-SD"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-teal-600 dark:hover:text-teal-400"
              >
                <Github className="w-3.5 h-3.5" /> github.com/Hafizur-Rahman-SD
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://github.com/Hafizur-Rahman-SD/Job-Tracker-App"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-teal-600 dark:hover:text-teal-400"
              >
                <Mail className="w-3.5 h-3.5" /> Project Repository & Portfolio
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="tel:+8801605135004"
                className="inline-flex items-center gap-1.5 hover:text-teal-600 dark:hover:text-teal-400"
              >
                <Phone className="w-3.5 h-3.5" /> +880 1605 135 004
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© {new Date().getFullYear()} TrackFlow. Built by Hafizur Rahman.</span>
          <span className="font-mono">React • Express • Supabase • Three.js</span>
        </div>
      </footer>
    </div>
  );
}
