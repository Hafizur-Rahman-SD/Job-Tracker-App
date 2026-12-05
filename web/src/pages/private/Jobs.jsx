import { useState } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  Table as TableIcon,
  Download,
  Sparkles,
  ExternalLink,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/apiClient';
import { JOB_STAGES } from '../../data/demoData';
import { exportBrandedCsv } from '../../utils/csvExport';

const STAGE_COLORS = {
  Wishlist: 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300',
  Applied: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  Screening: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  Interview: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  Offer: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  Rejected: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
};

const EMPTY_FORM = {
  title: '',
  company: '',
  position: '',
  status: 'Applied',
  salary_note: '',
  source: 'LinkedIn',
  cv_version: '',
  apply_link: '',
  follow_up_date: '',
  note: '',
};

export default function Jobs() {
  const { jobs, addJob, updateJob, deleteJob } = useData();
  const { isDemo } = useAuth();
  const [view, setView] = useState('kanban');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [jdText, setJdText] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [draggedId, setDraggedId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredJobs = jobs.filter((j) => {
    const matchesSearch =
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditingId(job.id);
    setForm({ ...EMPTY_FORM, ...job });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      if (editingId) await updateJob(editingId, form);
      else await addJob(form);
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    exportBrandedCsv({
      filename: 'trackflow-jobs.csv',
      headers: ['Title', 'Company', 'Position', 'Status', 'Salary', 'Source', 'CV Version', 'Date Applied'],
      rows: filteredJobs.map((j) => [
        j.title,
        j.company,
        j.position || '',
        j.status,
        j.salary_note || '',
        j.source || '',
        j.cv_version || '',
        j.date_applied || '',
      ]),
    });
  };

  const runAiPreview = async () => {
    if (!jdText.trim()) return;
    if (!isDemo) {
      try {
        const res = await apiRequest('/api/ai/analyze-job', {
          method: 'POST',
          body: { jobDescription: jdText },
        });
        setAiResult(res);
        return;
      } catch {
        // Fall back to local keyword matcher if backend is unreachable
      }
    }
    const words = ['React', 'Node.js', 'Express', 'PostgreSQL', 'Supabase', 'TypeScript', 'Docker'];
    const matched = words.filter((w) => jdText.toLowerCase().includes(w.toLowerCase()));
    const missing = words.filter((w) => !jdText.toLowerCase().includes(w.toLowerCase())).slice(0, 3);
    const score = Math.min(96, 55 + matched.length * 8);
    setAiResult({ score, matched, missing });
  };

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Jobs Pipeline</h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Drag cards across stages or switch to table view for bulk filtering.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setAiModalOpen(true)} className="tf-btn-secondary text-xs">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" /> AI Matcher
            </button>
            <button onClick={handleExportCsv} className="tf-btn-secondary text-xs">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button onClick={openCreate} className="tf-btn-primary text-xs">
              <Plus className="w-4 h-4" /> Add Job
            </button>
          </div>
        </div>

        {/* Filter & View Switcher */}
        <div className="tf-card p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2.5">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or company..."
                className="tf-input pl-9 py-2"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="tf-input w-36 py-2"
            >
              <option value="ALL">All Stages</option>
              {JOB_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-lg border border-border-light dark:border-border-dark p-0.5 bg-slate-50 dark:bg-zinc-900">
            <button
              onClick={() => setView('kanban')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
                view === 'kanban'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              onClick={() => setView('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
                view === 'table'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" /> Table
            </button>
          </div>
        </div>

        {/* Kanban View */}
        {view === 'kanban' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-3.5">
            {JOB_STAGES.map((stage) => {
              const stageJobs = filteredJobs.filter((j) => j.status === stage);
              return (
                <div
                  key={stage}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedId) {
                      updateJob(draggedId, { status: stage });
                      setDraggedId(null);
                    }
                  }}
                  className="tf-card p-3 bg-slate-50/70 dark:bg-zinc-900/40 min-h-[340px] flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between px-1">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${STAGE_COLORS[stage]}`}>
                      {stage}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{stageJobs.length}</span>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {stageJobs.map((job) => (
                      <div
                        key={job.id}
                        draggable
                        onDragStart={() => setDraggedId(job.id)}
                        className="tf-card p-3 cursor-grab active:cursor-grabbing hover:border-teal-500/50 transition-colors space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {job.title}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-zinc-400">{job.company}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEdit(job)}
                              className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteJob(job.id)}
                              className="p-1 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {job.salary_note && (
                          <div className="text-[11px] font-mono text-teal-700 dark:text-teal-400">
                            {job.salary_note}
                          </div>
                        )}

                        {job.follow_up_date && (
                          <div className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50">
                            Follow-up: {job.follow_up_date}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 border-t border-border-light dark:border-border-dark text-[11px] text-slate-400">
                          <span>{job.source || 'Direct'}</span>
                          <select
                            value={job.status}
                            onChange={(e) => updateJob(job.id, { status: e.target.value })}
                            className="bg-transparent text-[11px] font-medium text-slate-600 dark:text-zinc-300 focus:outline-none"
                          >
                            {JOB_STAGES.map((s) => (
                              <option key={s} value={s} className="dark:bg-zinc-900">
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="tf-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-border-light dark:border-border-dark bg-slate-50 dark:bg-zinc-900/60 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Salary</th>
                  <th className="py-3 px-4">CV Tag</th>
                  <th className="py-3 px-4">Applied</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark">
                {filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/60 dark:hover:bg-zinc-900/40">
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {job.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-zinc-300">{job.company}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded ${STAGE_COLORS[job.status]}`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{job.salary_note || '—'}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{job.cv_version || '—'}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{job.date_applied || '—'}</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {job.apply_link && (
                        <a
                          href={job.apply_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex text-teal-600 hover:underline"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button onClick={() => openEdit(job)} className="text-slate-500 hover:text-slate-900">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteJob(job.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Job Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="tf-card w-full max-w-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{editingId ? 'Edit Job' : 'Add Job Application'}</h2>
                <button onClick={() => setModalOpen(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSave} className="space-y-3">
                {errorMsg && (
                  <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                    {errorMsg}
                  </div>
                )}
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Job Title *"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="tf-input"
                  />
                  <input
                    required
                    placeholder="Company *"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="tf-input"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="tf-input"
                  >
                    {JOB_STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Salary Note (e.g. $120k)"
                    value={form.salary_note}
                    onChange={(e) => setForm({ ...form, salary_note: e.target.value })}
                    className="tf-input"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Source (LinkedIn, BDJobs...)"
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    className="tf-input"
                  />
                  <input
                    placeholder="CV Version / Link"
                    value={form.cv_version}
                    onChange={(e) => setForm({ ...form, cv_version: e.target.value })}
                    className="tf-input"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Apply Link (https://...)"
                    value={form.apply_link}
                    onChange={(e) => setForm({ ...form, apply_link: e.target.value })}
                    className="tf-input"
                  />
                  <input
                    type="date"
                    title="Follow-up Reminder Date"
                    value={form.follow_up_date || ''}
                    onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
                    className="tf-input"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Notes..."
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="tf-input"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="tf-btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="tf-btn-primary">
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Job'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* AI Job Matcher Modal */}
        {aiModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="tf-card w-full max-w-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600" /> AI Job Description Matcher
                </h2>
                <button onClick={() => setAiModalOpen(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <textarea
                rows={5}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste a job description here (e.g. React, Node.js, Express, PostgreSQL)..."
                className="tf-input"
              />
              <button onClick={runAiPreview} className="tf-btn-primary w-full">
                Analyze Match Score
              </button>
              {aiResult && (
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-border-light dark:border-border-dark space-y-2 text-xs">
                  <div className="font-bold text-sm text-teal-600 dark:text-teal-400">
                    Estimated Match: {aiResult.score}%
                  </div>
                  <div>
                    <strong>Matched Skills:</strong> {aiResult.matched.join(', ') || 'None detected'}
                  </div>
                  <div>
                    <strong>Suggested Keywords:</strong> {aiResult.missing.join(', ')}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
