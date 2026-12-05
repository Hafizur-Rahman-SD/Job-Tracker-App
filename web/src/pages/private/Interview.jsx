import { useState } from 'react';
import { CalendarClock, Plus, Trash2, MapPin, Mail } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import { useData } from '../../context/DataContext';

export default function Interview() {
  const { jobs, interviews, addInterview, deleteInterview } = useData();
  const [form, setForm] = useState({
    job_id: '',
    date: '',
    time: '',
    round_type: 'Technical',
    address: '',
    email: '',
    notes: '',
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.job_id || !form.date) return;
    setSaving(true);
    setErrorMsg('');
    try {
      await addInterview(form);
      setForm({
        job_id: '',
        date: '',
        time: '',
        round_type: 'Technical',
        address: '',
        email: '',
        notes: '',
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to schedule interview');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Interview Scheduler</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Schedule rounds linked to your job applications and track meeting details.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleSubmit} className="lg:col-span-4 tf-card p-5 space-y-3 h-fit">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" /> Schedule Interview
            </h2>
            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <select
              required
              value={form.job_id}
              onChange={(e) => setForm({ ...form, job_id: e.target.value })}
              className="tf-input"
            >
              <option value="">Select Job *</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} — {j.company}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="tf-input"
              />
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="tf-input"
              />
            </div>

            <select
              value={form.round_type}
              onChange={(e) => setForm({ ...form, round_type: e.target.value })}
              className="tf-input"
            >
              <option>HR</option>
              <option>Technical</option>
              <option>System Design</option>
              <option>Final</option>
            </select>

            <input
              placeholder="Meeting Link or Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="tf-input"
            />
            <input
              type="email"
              placeholder="Interviewer Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="tf-input"
            />
            <textarea
              rows={2}
              placeholder="Prep notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="tf-input"
            />
            <button type="submit" disabled={saving} className="tf-btn-primary w-full">
              {saving ? 'Saving...' : 'Save Interview'}
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {interviews.length === 0 ? (
              <div className="tf-card p-8 text-center text-sm text-slate-500">
                No interviews scheduled yet.
              </div>
            ) : (
              interviews.map((iv) => (
                <div
                  key={iv.id}
                  className="tf-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                        {iv.round_type}
                      </span>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        {iv.job_title} — {iv.company}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5" /> {iv.date} {iv.time && `at ${iv.time}`}
                      </span>
                      {iv.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {iv.address}
                        </span>
                      )}
                      {iv.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" /> {iv.email}
                        </span>
                      )}
                    </div>
                    {iv.notes && (
                      <p className="text-xs text-slate-600 dark:text-zinc-400 pt-1">{iv.notes}</p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteInterview(iv.id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 self-start sm:self-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
