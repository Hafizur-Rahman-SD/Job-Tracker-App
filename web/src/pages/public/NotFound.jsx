import { Link } from 'react-router-dom';
import { Home, LayoutDashboard } from 'lucide-react';
import HeroScene3D from '../../components/HeroScene3D';
import { useAuth } from '../../context/AuthContext';

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-canvas-light dark:bg-canvas-dark text-center overflow-hidden">
      <div className="absolute inset-0 opacity-65">
        <HeroScene3D variant="404" />
      </div>

      <div className="relative z-10 tf-card p-8 sm:p-10 max-w-md w-full backdrop-blur-md bg-white/85 dark:bg-[#111214]/85 space-y-4">
        <span className="text-xs font-mono tracking-widest uppercase text-teal-600 dark:text-teal-400">
          Error 404 — Route Not Found
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Off the pipeline.
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          The page you&apos;re looking for doesn&apos;t exist or was moved during the TrackFlow v2.0
          upgrade.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/" className="tf-btn-secondary">
            <Home className="w-4 h-4" /> Back to Home
          </Link>
          {user && (
            <Link to="/dashboard" className="tf-btn-primary">
              <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
