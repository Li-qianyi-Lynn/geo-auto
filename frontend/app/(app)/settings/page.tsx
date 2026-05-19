"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ApiKeyOut {
  provider: string;
  hint: string;
  updated_at: string;
}

const PROVIDERS = [
  { id: "anthropic", label: "Anthropic (Claude)", placeholder: "sk-ant-api..." },
  { id: "openai", label: "OpenAI (GPT)", placeholder: "sk-..." },
  { id: "google", label: "Google (Gemini)", placeholder: "AIza..." },
  { id: "perplexity", label: "Perplexity (Sonar)", placeholder: "pplx-..." },
];

export default function SettingsPage() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [savedHints, setSavedHints] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [deleting, setDeleting] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<Record<string, string>>({});
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    apiFetch<ApiKeyOut[]>("/auth/keys")
      .then(data => {
        const hints: Record<string, string> = {};
        data.forEach(k => { hints[k.provider] = k.hint; });
        setSavedHints(hints);
      })
      .catch(() => {});
  }, []);

  async function saveKey(provider: string) {
    const key = keys[provider]?.trim();
    if (!key) return;
    setSaving(s => ({ ...s, [provider]: true }));
    try {
      await apiFetch(`/auth/keys/${provider}`, {
        method: "PUT",
        body: JSON.stringify({ api_key: key }),
      });
      setSavedHints(h => ({ ...h, [provider]: key.slice(-4) }));
      setKeys(k => ({ ...k, [provider]: "" }));
      setMessage(m => ({ ...m, [provider]: "Saved!" }));
      setTimeout(() => setMessage(m => ({ ...m, [provider]: "" })), 2000);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error saving";
      setMessage(m => ({ ...m, [provider]: `Error: ${msg}` }));
    }
    setSaving(s => ({ ...s, [provider]: false }));
  }

  async function deleteKey(provider: string) {
    setDeleting(d => ({ ...d, [provider]: true }));
    try {
      await apiFetch(`/auth/keys/${provider}`, { method: "DELETE" });
      setSavedHints(h => {
        const next = { ...h };
        delete next[provider];
        return next;
      });
      setMessage(m => ({ ...m, [provider]: "Deleted." }));
      setTimeout(() => setMessage(m => ({ ...m, [provider]: "" })), 2000);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error deleting";
      setMessage(m => ({ ...m, [provider]: `Error: ${msg}` }));
    }
    setDeleting(d => ({ ...d, [provider]: false }));
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your API keys — stored encrypted, never shared</p>
      </div>

      {/* API Keys */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">API Keys</h2>
          <p className="text-xs text-gray-400 mt-0.5">Keys are AES-256 encrypted before storage</p>
        </div>
        <div className="divide-y divide-gray-100">
          {PROVIDERS.map(p => (
            <div key={p.id} className="px-6 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{p.label}</label>
                  {savedHints[p.id] && (
                    <p className="text-xs text-gray-400 mb-2">Current: ••••••••{savedHints[p.id]}</p>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={keys[p.id] ?? ""}
                      onChange={e => setKeys(k => ({ ...k, [p.id]: e.target.value }))}
                      placeholder={savedHints[p.id] ? "Enter new key to update..." : p.placeholder}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                    />
                    <button
                      onClick={() => saveKey(p.id)}
                      disabled={saving[p.id] || !keys[p.id]?.trim()}
                      className="px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors"
                    >
                      {saving[p.id] ? "..." : "Save"}
                    </button>
                    {savedHints[p.id] && (
                      <button
                        onClick={() => deleteKey(p.id)}
                        disabled={deleting[p.id]}
                        className="px-3 py-2 border border-red-200 text-red-500 text-sm font-medium rounded-lg hover:bg-red-50 disabled:opacity-50 transition-colors"
                      >
                        {deleting[p.id] ? "..." : "Delete"}
                      </button>
                    )}
                  </div>
                  {message[p.id] && (
                    <p className={`text-xs mt-1 ${message[p.id] === "Saved!" ? "text-brand-600" : "text-red-500"}`}>
                      {message[p.id]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sign out */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="font-semibold text-gray-800 mb-1">Account</h2>
        <p className="text-xs text-gray-400 mb-4">Sign out of GEO Dashboard</p>
        <button
          onClick={handleSignOut}
          className="px-4 py-2 border border-red-200 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
