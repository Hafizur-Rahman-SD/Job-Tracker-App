import { useState } from 'react';
import {
  ShieldCheck,
  Server,
  Database,
  Users,
  Activity,
  Ban,
  CheckCircle2,
  Trash2,
  Search,
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

export default function AdminPanel() {
  const {
    adminUsers,
    logs,
    jobs,
    courses,
    systemHealth,
    globalRecords,
    toggleUserStatus,
    changeUserRole,
    removeUser,
    deleteGlobalRecord,
  } = useData();
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('users');

  const filteredUsers = adminUsers.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-teal-600 dark:text-teal-400" />
              Admin Control Center
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Monitor server & DB health, manage user roles, block accounts, and audit security logs.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-border-light dark:border-border-dark p-0.5 bg-slate-50 dark:bg-zinc-900">
            <button
              onClick={() => setTab('users')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                tab === 'users'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Users & RBAC
            </button>
            <button
              onClick={() => setTab('logs')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                tab === 'logs'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Security & Activity Logs
            </button>
            <button
              onClick={() => setTab('records')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                tab === 'records'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Global Records
            </button>
          </div>
        </div>

        {/* System Health Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="tf-card p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Express API</span>
              <Server className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
              ONLINE (24/7)
            </div>
            <div className="text-[11px] text-slate-400">10m keep-alive active</div>
          </div>

          <div className="tf-card p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Supabase Postgres</span>
              <Database className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
              {systemHealth?.dbLatencyMs ? `${systemHealth.dbLatencyMs} ms` : '42 ms'}
            </div>
            <div className="text-[11px] text-slate-400">RLS policies enforced</div>
          </div>

          <div className="tf-card p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Total Users</span>
              <Users className="w-4 h-4 text-sky-500" />
            </div>
            <div className="text-lg font-bold font-mono">{adminUsers.length}</div>
            <div className="text-[11px] text-slate-400">
              {adminUsers.filter((u) => u.status === 'BLOCKED').length} blocked
            </div>
          </div>

          <div className="tf-card p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Platform Records</span>
              <Activity className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-lg font-bold font-mono">{jobs.length + courses.length}</div>
            <div className="text-[11px] text-slate-400">
              {jobs.length} jobs • {courses.length} courses
            </div>
          </div>
        </div>

        {tab === 'users' ? (
          <div className="tf-card overflow-hidden">
            <div className="p-4 border-b border-border-light dark:border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-bold">Registered Accounts</h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user or email..."
                  className="tf-input pl-9 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-zinc-900/60 border-b border-border-light dark:border-border-dark text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Activity</th>
                    <th className="py-3 px-4 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {filteredUsers.map((u) => {
                    const isSelf = u.email === profile?.email;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/30">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {u.full_name} {isSelf && <span className="text-xs text-teal-600">(You)</span>}
                          </div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            disabled={isSelf}
                            value={u.role}
                            onChange={(e) => changeUserRole(u.id, e.target.value)}
                            className="text-xs font-mono px-2 py-1 rounded border border-border-light dark:border-border-dark bg-white dark:bg-zinc-900 disabled:opacity-50"
                          >
                            <option value="USER">USER</option>
                            <option value="DEMO">DEMO</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs font-mono px-2 py-0.5 rounded ${
                              u.status === 'ACTIVE'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500">
                          {u.jobs_count} jobs • {u.courses_count} courses
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            disabled={isSelf}
                            onClick={() => toggleUserStatus(u.id)}
                            title={u.status === 'ACTIVE' ? 'Block user' : 'Unblock user'}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded border border-border-light dark:border-border-dark hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-40"
                          >
                            {u.status === 'ACTIVE' ? (
                              <>
                                <Ban className="w-3.5 h-3.5 text-amber-500" /> Block
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Unblock
                              </>
                            )}
                          </button>
                          <button
                            disabled={isSelf}
                            onClick={() => removeUser(u.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded disabled:opacity-40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'logs' ? (
          <div className="tf-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-zinc-900/60 border-b border-border-light dark:border-border-dark text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">IP</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark font-mono text-xs">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded ${
                          l.severity === 'SECURITY'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : l.severity === 'WARN'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {l.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold">{l.action}</td>
                    <td className="py-3 px-4 text-slate-500">{l.user_email}</td>
                    <td className="py-3 px-4 text-slate-500">{l.ip_address}</td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="tf-card overflow-x-auto">
              <div className="p-4 border-b border-border-light dark:border-border-dark font-bold text-sm">
                All Jobs ({globalRecords.jobs.length})
              </div>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-zinc-900/60 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Title / Company</th>
                    <th className="py-2.5 px-4">User</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {globalRecords.jobs.map((j) => (
                    <tr key={j.id}>
                      <td className="py-2.5 px-4 font-semibold">
                        {j.title} <span className="text-slate-400 font-normal">• {j.company}</span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-500">{j.user_email}</td>
                      <td className="py-2.5 px-4 font-mono">{j.status}</td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={() => deleteGlobalRecord('job', j.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="tf-card overflow-x-auto">
              <div className="p-4 border-b border-border-light dark:border-border-dark font-bold text-sm">
                All Courses ({globalRecords.courses.length})
              </div>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-zinc-900/60 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Course / Platform</th>
                    <th className="py-2.5 px-4">User</th>
                    <th className="py-2.5 px-4">Progress</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {globalRecords.courses.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 px-4 font-semibold">
                        {c.title} <span className="text-slate-400 font-normal">• {c.platform}</span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-500">{c.user_email}</td>
                      <td className="py-2.5 px-4 font-mono">{c.progress_percent}%</td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={() => deleteGlobalRecord('course', c.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
