import AppLayout from '../../layouts/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Shield, Briefcase, BookOpen, CalendarClock } from 'lucide-react';

export default function Profile() {
  const { profile } = useAuth();
  const { jobs, courses, interviews } = useData();

  return (
    <AppLayout>
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Account Profile</h1>

        <div className="tf-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 flex items-center justify-center text-xl font-bold">
              {(profile?.full_name || profile?.email || 'U')[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {profile?.full_name || 'TrackFlow User'}
              </h2>
              <p className="text-sm text-slate-500 dark:text-zinc-400">{profile?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-xs font-mono">
              <Shield className="w-3.5 h-3.5" /> {profile?.role || 'USER'}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-mono">
              {profile?.status || 'ACTIVE'}
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="tf-card p-4 flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-teal-600" />
            <div>
              <div className="text-xl font-bold font-mono">{jobs.length}</div>
              <div className="text-xs text-slate-500">Jobs Tracked</div>
            </div>
          </div>
          <div className="tf-card p-4 flex items-center gap-3">
            <CalendarClock className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-xl font-bold font-mono">{interviews.length}</div>
              <div className="text-xs text-slate-500">Interviews</div>
            </div>
          </div>
          <div className="tf-card p-4 flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-sky-600" />
            <div>
              <div className="text-xl font-bold font-mono">{courses.length}</div>
              <div className="text-xs text-slate-500">Courses</div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
