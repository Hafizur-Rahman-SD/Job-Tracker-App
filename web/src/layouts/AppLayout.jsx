import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  CalendarClock,
  BookOpen,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, isDemo, isAdmin, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Jobs Pipeline', path: '/jobs', icon: Briefcase },
    { label: 'Interviews', path: '/interview', icon: CalendarClock },
    { label: 'Course Track', path: '/courses', icon: BookOpen },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  if (isAdmin) {
    navItems.push({ label: 'Admin Center', path: '/admin', icon: ShieldCheck });
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <Link to="/" className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
            Track<span className="text-teal-600 dark:text-teal-400">Flow</span>
          </span>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-slate-900 dark:bg-teal-500/15 text-white dark:text-teal-400 border border-transparent dark:border-teal-500/30'
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-border-light dark:border-border-dark">
        <div className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-900/80 border border-border-light dark:border-border-dark">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
              {profile?.full_name || 'User'}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
              {profile?.role || 'USER'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-500 truncate mt-0.5">
            {profile?.email}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas-light dark:bg-canvas-dark">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[80%] bg-surface-light dark:bg-surface-dark h-full z-10 border-r border-border-light dark:border-border-dark">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-border-light dark:border-border-dark bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark"
            >
              <Menu className="w-4 h-4" />
            </button>
            {isDemo && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-medium">
                Interactive Demo Mode — Changes saved in session
              </span>
            )}
          </div>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
