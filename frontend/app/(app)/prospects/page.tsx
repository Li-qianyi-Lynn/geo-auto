"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import Link from "next/link";

interface Prospect {
  id: string;
  company_name: string;
  contact_name?: string;
  website_url?: string;
  stage: string;
  deal_value?: number;
  created_at: string;
}

const STAGES = ["lead", "qualified", "proposal_sent", "won", "lost"];
const STAGE_LABELS: Record<string, string> = {
  lead: "Lead", qualified: "Qualified", proposal_sent: "Proposal Sent", won: "Won", lost: "Lost"
};
const STAGE_COLORS: Record<string, string> = {
  lead: "bg-gray-100 text-gray-700",
  qualified: "bg-blue-100 text-blue-700",
  proposal_sent: "bg-amber-100 text-amber-700",
  won: "bg-brand-100 text-brand-700",
  lost: "bg-red-100 text-red-600",
};

export default function ProspectsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ company_name: "", contact_name: "", website_url: "", stage: "lead", deal_value: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<Prospect[]>("/prospects/")
      .then(setProspects)
      .finally(() => setLoading(false));
  }, []);

  async function createProspect(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const p = await apiFetch<Prospect>("/prospects/", {
        method: "POST",
        body: JSON.stringify({ ...form, deal_value: form.deal_value ? Number(form.deal_value) : null }),
      });
      setProspects(prev => [p, ...prev]);
      setShowForm(false);
      setForm({ company_name: "", contact_name: "", website_url: "", stage: "lead", deal_value: "" });
    } catch {}
    setSaving(false);
  }

  // Group by stage for kanban
  const byStage = STAGES.reduce<Record<string, Prospect[]>>((acc, s) => {
    acc[s] = prospects.filter(p => p.stage === s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prospects</h1>
          <p className="text-sm text-gray-500 mt-1">Client pipeline — {prospects.length} total</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors"
        >
          + New Prospect
        </button>
      </div>

      {/* New prospect form */}
      {showForm && (
        <form onSubmit={createProspect} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-gray-800">Add Prospect</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Company *</label>
              <input required value={form.company_name} onChange={e => setForm(f => ({...f, company_name: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Contact Name</label>
              <input value={form.contact_name} onChange={e => setForm(f => ({...f, contact_name: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Website</label>
              <input value={form.website_url} onChange={e => setForm(f => ({...f, website_url: e.target.value}))}
                placeholder="https://example.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Deal Value (€/mo)</label>
              <input type="number" value={form.deal_value} onChange={e => setForm(f => ({...f, deal_value: e.target.value}))}
                placeholder="5000"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 disabled:opacity-50">
              {saving ? "Saving..." : "Add Prospect"}
            </button>
          </div>
        </form>
      )}

      {/* Kanban board */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {STAGES.map(stage => (
            <div key={stage} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", STAGE_COLORS[stage])}>
                  {STAGE_LABELS[stage]}
                </span>
                <span className="text-xs text-gray-400">{byStage[stage].length}</span>
              </div>
              {byStage[stage].map(p => (
                <Link key={p.id} href={`/prospects/${p.id}`}
                  className="block bg-white border border-gray-200 rounded-lg p-3 text-sm hover:border-brand-300 hover:shadow-sm transition-all">
                  <div className="font-medium text-gray-900 truncate">{p.company_name}</div>
                  {p.contact_name && <div className="text-xs text-gray-400 mt-0.5">{p.contact_name}</div>}
                  {p.deal_value && <div className="text-xs text-brand-600 font-semibold mt-1">€{p.deal_value.toLocaleString()}/mo</div>}
                  <div className="text-xs text-gray-300 mt-1">{formatDate(p.created_at)}</div>
                </Link>
              ))}
              {byStage[stage].length === 0 && (
                <div className="border border-dashed border-gray-200 rounded-lg p-3 text-xs text-gray-300 text-center">Empty</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
