import { useState } from 'react';
import { Plus, ExternalLink, Award, Pencil, Trash2, X, Download } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { useData } from '../../context/DataContext';
import { exportBrandedCsv } from '../../utils/csvExport';

const EMPTY_COURSE = {
  title: '',
  platform: '',
  course_url: '',
  certificate_url: '',
  status: 'In-Progress',
  progress_percent: 0,
  start_date: '',
  end_date: '',
  notes: '',
};

export default function Courses() {
  const { courses, addCourse, updateCourse, deleteCourse } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_COURSE);
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ ...EMPTY_COURSE, ...c });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    const payload = {
      ...form,
      progress_percent: form.status === 'Completed' ? 100 : Number(form.progress_percent || 0),
    };
    try {
      if (editingId) await updateCourse(editingId, payload);
      else await addCourse(payload);
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    exportBrandedCsv({
      filename: 'trackflow-courses.csv',
      headers: ['Title', 'Platform', 'Status', 'Progress', 'Start Date', 'End Date'],
      rows: courses.map((c) => [
        c.title,
        c.platform,
        c.status,
        `${c.progress_percent}%`,
        c.start_date || '',
        c.end_date || '',
      ]),
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Course Track (Learning Roadmap)
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Merged from Course Track — manage courses, certificates, and completion progress.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={exportCsv} className="tf-btn-secondary text-xs">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button onClick={openCreate} className="tf-btn-primary text-xs">
              <Plus className="w-4 h-4" /> Add Course
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <div key={c.id} className="tf-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-teal-600 dark:text-teal-400">
                      {c.platform}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      {c.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(c)} className="p-1 text-slate-400 hover:text-slate-900">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteCourse(c.id)} className="p-1 text-slate-400 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-mono font-semibold">{c.progress_percent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-teal-600 dark:bg-teal-400 rounded-full transition-all"
                      style={{ width: `${c.progress_percent}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">
                  {c.notes || 'No study notes added yet.'}
                </p>
              </div>

              <div className="pt-3 border-t border-border-light dark:border-border-dark flex items-center justify-between gap-2">
                <select
                  value={c.status}
                  onChange={(e) =>
                    updateCourse(c.id, {
                      status: e.target.value,
                      progress_percent: e.target.value === 'Completed' ? 100 : c.progress_percent,
                    })
                  }
                  className="text-xs font-semibold px-2.5 py-1 rounded-md border border-border-light dark:border-border-dark bg-slate-50 dark:bg-zinc-900"
                >
                  <option value="Planned">Planned</option>
                  <option value="In-Progress">In-Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                <div className="flex items-center gap-3 text-xs">
                  {c.course_url && (
                    <a
                      href={c.course_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 hover:underline"
                    >
                      Course <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {c.certificate_url && (
                    <a
                      href={c.certificate_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 hover:underline"
                    >
                      <Award className="w-3.5 h-3.5" /> Cert
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="tf-card w-full max-w-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{editingId ? 'Edit Course' : 'Add Course'}</h2>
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
                <input
                  required
                  placeholder="Course Title *"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="tf-input"
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Platform (Coursera, Udemy...) *"
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="tf-input"
                  />
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="tf-input"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500">
                    Progress: {form.progress_percent}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={form.progress_percent}
                    onChange={(e) => setForm({ ...form, progress_percent: Number(e.target.value) })}
                    className="w-full accent-teal-600"
                  />
                </div>
                <input
                  placeholder="Course URL (https://...)"
                  value={form.course_url}
                  onChange={(e) => setForm({ ...form, course_url: e.target.value })}
                  className="tf-input"
                />
                <input
                  placeholder="Certificate URL (optional)"
                  value={form.certificate_url}
                  onChange={(e) => setForm({ ...form, certificate_url: e.target.value })}
                  className="tf-input"
                />
                <textarea
                  rows={2}
                  placeholder="Study notes..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="tf-input"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="tf-btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="tf-btn-primary">
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
