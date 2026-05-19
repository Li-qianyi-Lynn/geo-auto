"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface Monitor {
  id: string;
  url: string;
  skill: string;
  email: string;
  interval_days: number;
  enabled: boolean;
  next_run_at: string | null;
  last_run_at: string | null;
  created_at: string;
}

const SKILLS = [
  { id: "geo-audit",              label: "Full GEO Audit" },
  { id: "geo-citability",         label: "Citability Score" },
  { id: "geo-technical",          label: "Technical SEO" },
  { id: "geo-content",            label: "Content Quality" },
  { id: "geo-schema",             label: "Schema Markup" },
  { id: "geo-platform-optimizer", label: "Platform Optimizer" },
  { id: "geo-crawlers",           label: "AI Crawlers" },
  { id: "geo-brand-mentions",     label: "Brand Mentions" },
];

const INTERVALS = [
  { value: 7,  label: "Weekly" },
  { value: 14, label: "Every 2 weeks" },
  { value: 30, label: "Monthly" },
];

const EMPTY_FORM = { url: "", email: "", skill: "geo-audit", interval_days: 14, enabled: true };

export default function MonitorsPage() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState<Record<string, boolean>>({});
  const [deleting, setDeleting] = useState<Record<string, boolean>>({});

  useEffect(() => {
    apiFetch<Monitor[]>("/monitors/")
      .then(setMonitors)
      .finally(() => setLoading(false));
  }, []);

  async function createMonitor(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const m = await apiFetch<Monitor>("/monitors/", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMonitors(prev => [m, ...prev]);
      setShowForm(false);
      setForm({ ...EMPTY_FORM });
    } catch {}
    setSaving(false);
  }

  async function toggleEnabled(id: string, enabled: boolean) {
    setToggling(t => ({ ...t, [id]: true }));
    try {
      const updated = await apiFetch<Monitor>(`/monitors/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled }),
      });
      setMonitors(prev => prev.map(m => m.id === id ? updated : m));
    } catch {}
    setToggling(t => ({ ...t, [id]: false }));
  }

  async function deleteMonitor(id: string) {
    setDeleting(d => ({ ...d, [id]: true }));
    try {
      await apiFetch(`/monitors/${id}`, { method: "DELETE" });
      setMonitors(prev => prev.filter(m => m.id !== id));
    } catch {
      setDeleting(d => ({ ...d, [id]: false }));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monitors</h1>
          <p className="text-sm text-gray-500 mt-1">Scheduled GEO audits — PDF reports sent by email</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors"
        >
          + New Monitor
        </button>
      </div>

      {showForm && (
        <form onSubmit={createMonitor} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-gray-800">Add Monitor</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">URL *</label>
              <input
                required
                value={form.url}
                onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                placeholder="https://example.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Report Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Audit Type</label>
              <select
                value={form.skill}
                onChange={e => setForm(f => ({ ...f, skill: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              >
                {SKILLS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Frequency</label>
              <select
                value={form.interval_days}
                onChange={e => setForm(f => ({ ...f, interval_days: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              >
                {INTERVALS.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Add Monitor"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : monitors.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-200">
          <div className="text-3xl mb-2">📡</div>
          <p className="text-sm text-gray-500">No monitors yet.</p>
          <button onClick={() => setShowForm(true)} className="mt-3 text-sm text-brand-600 font-semibold hover:underline">
            Add your first monitor →
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {monitors.map(m => {
              const skillLabel = SKILLS.find(s => s.id === m.skill)?.label ?? m.skill;
              const intervalLabel = INTERVALS.find(i => i.value === m.interval_days)?.label ?? `${m.interval_days}d`;
              return (
                <div key={m.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 text-sm truncate">{m.url}</div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {skillLabel} &nbsp;·&nbsp; {intervalLabel} &nbsp;·&nbsp; {m.email}
                    </div>
                    <div className="flex gap-3 mt-1">
                      {m.last_run_at && (
                        <span className="text-xs text-gray-300">Last sent {formatDate(m.last_run_at)}</span>
                      )}
                      {m.next_run_at && m.enabled && (
                        <span className="text-xs text-brand-500">Next {formatDate(m.next_run_at)}</span>
                      )}
                      {!m.enabled && (
                        <span className="text-xs text-gray-300">Paused</span>
                      )}
                    </div>
                  </div>

                  {/* Enable/disable toggle */}
                  <button
                    onClick={() => toggleEnabled(m.id, !m.enabled)}
                    disabled={toggling[m.id]}
                    title={m.enabled ? "Pause monitor" : "Enable monitor"}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
                      m.enabled ? "bg-brand-500" : "bg-gray-200"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        m.enabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => deleteMonitor(m.id)}
                    disabled={deleting[m.id]}
                    className="text-gray-300 hover:text-red-400 transition-colors disabled:opacity-50 text-base leading-none"
                  >
                    {deleting[m.id] ? "…" : "✕"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
