import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  BookOpen,
  TrendingUp,
  ArrowUpRight,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import AppLayout from '../../layouts/AppLayout';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { JOB_STAGES, WEEKLY_TREND_DATA } from '../../data/demoData';

export default function Dashboard() {
  const { jobs, interviews, courses } = useData();
  const { isDemo } = useAuth();

  const trendData = isDemo
    ? WEEKLY_TREND_DATA
    : [
        {
          week: 'Current',
          applied: jobs.length,
          interviews: interviews.length,
          courses: courses.length,
        },
      ];

  const activeJobs = jobs.filter((j) => j.status !== 'Rejected').length;
  const interviewCount = jobs.filter((j) => j.status === 'Interview').length;
  const offerCount = jobs.filter((j) => j.status === 'Offer').length;
  const completedCourses = courses.filter((c) => c.status === 'Completed').length;

  const responseRate =
    jobs.length > 0
      ? Math.round(((interviewCount + offerCount) / jobs.length) * 100)
      : 0;

  const stageData = JOB_STAGES.map((stage) => ({
    stage,
    count: jobs.filter((j) => j.status === stage).length,
  }));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Workspace Overview
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Combined telemetry across your job pipeline, interviews, and learning roadmap.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/jobs" className="tf-btn-primary text-xs">
              + Track Job
            </Link>
            <Link to="/courses" className="tf-btn-secondary text-xs">
              + Add Course
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            icon={Briefcase}
            label="Active Applications"
            value={activeJobs}
            sub={`${jobs.length} total tracked`}
          />
          <KpiCard
            icon={TrendingUp}
            label="Response Rate"
            value={`${responseRate}%`}
            sub={`${offerCount} offer(s) received`}
            accent
          />
          <KpiCard
            icon={CalendarClock}
            label="Upcoming Interviews"
            value={interviews.length}
            sub="Synced with Job Pipeline"
          />
          <KpiCard
            icon={BookOpen}
            label="Courses Completed"
            value={`${completedCourses}/${courses.length}`}
            sub="Course Track module"
          />
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 tf-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Weekly Momentum
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Applications submitted vs interviews & courses
                </p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="tfTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D9488" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="applied"
                    stroke="#0D9488"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#tfTeal)"
                  />
                  <Area
                    type="monotone"
                    dataKey="interviews"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 tf-card p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
              Pipeline Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">
              Current jobs across 6 Kanban stages
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="stage" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0D9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Widgets: Upcoming Interviews & Active Courses */}
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="tf-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Next Interviews
              </h2>
              <Link
                to="/interview"
                className="text-xs text-teal-600 dark:text-teal-400 font-medium inline-flex items-center gap-1 hover:underline"
              >
                View all <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {interviews.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming interviews scheduled.</p>
            ) : (
              <div className="space-y-2.5">
                {interviews.slice(0, 3).map((iv) => (
                  <div
                    key={iv.id}
                    className="p-3 rounded-lg border border-border-light dark:border-border-dark flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {iv.job_title} — {iv.company}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-zinc-400">
                        {iv.round_type} • {iv.date} at {iv.time || 'TBD'}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                      {iv.round_type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tf-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Active Learning (Course Track)
              </h2>
              <Link
                to="/courses"
                className="text-xs text-teal-600 dark:text-teal-400 font-medium inline-flex items-center gap-1 hover:underline"
              >
                Manage courses <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {courses.slice(0, 3).map((c) => (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                      {c.status === 'Completed' && <Award className="w-3.5 h-3.5 text-emerald-500" />}
                      {c.title}
                    </span>
                    <span className="font-mono text-slate-500">{c.progress_percent}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-teal-600 dark:bg-teal-400 rounded-full transition-all"
                      style={{ width: `${c.progress_percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function KpiCard({ icon: Icon, label, value, sub, accent = false }) {
  return (
    <div className="tf-card p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">{label}</span>
        <Icon className={`w-4 h-4 ${accent ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />
      </div>
      <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">{value}</div>
      <div className="text-[11px] text-slate-500 dark:text-zinc-500">{sub}</div>
    </div>
  );
}
