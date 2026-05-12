"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";

interface GegoStats {
  total_responses?: number;
  top_keywords?: Array<{ keyword: string; count: number }>;
}

interface UrlStat {
  url: string;
  citation_count: number;
  domain?: string;
}

export default function GegoPage() {
  const [stats, setStats] = useState<GegoStats | null>(null);
  const [urls, setUrls] = useState<UrlStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<GegoStats>("/gego/stats"),
      apiFetch<UrlStat[]>("/gego/stats/urls?limit=10"),
    ])
      .then(([s, u]) => { setStats(s); setUrls(Array.isArray(u) ? u : []); })
      .catch(() => setOffline(true))
      .finally(() => setLoading(false));
  }, []);

  if (offline) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">LLM Citation Tracker</h1>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
          <div className="text-3xl mb-3">📡</div>
          <h2 className="font-semibold text-amber-800">Gego service offline</h2>
          <p className="text-sm text-amber-700 mt-2">Start the gego API server to see citation data:</p>
          <code className="mt-3 block bg-amber-100 rounded px-4 py-2 text-sm text-amber-900 font-mono">
            gego api --port 8989
          </code>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">LLM Citation Tracker</h1>
        <p className="text-sm text-gray-500 mt-1">Track how brands and keywords are cited across AI models</p>
      </div>

      {/* Nav */}
      <div className="flex gap-2">
        {[
          { href: "/gego", label: "Overview" },
          { href: "/gego/urls", label: "Top URLs" },
          { href: "/gego/keywords", label: "Keyword Matrix" },
        ].map(item => (
          <Link key={item.href} href={item.href}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-700 hover:border-brand-400 hover:text-brand-700 transition-colors">
            {item.label}
          </Link>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading citation data...</div>
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="text-3xl font-bold text-gray-900">{stats?.total_responses ?? "—"}</div>
              <div className="text-sm text-gray-500 mt-1">Total LLM Responses</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="text-3xl font-bold text-gray-900">{stats?.top_keywords?.length ?? "—"}</div>
              <div className="text-sm text-gray-500 mt-1">Tracked Keywords</div>
            </div>
          </div>

          {/* Top keywords */}
          {stats?.top_keywords && stats.top_keywords.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-800 mb-4">Top Mentioned Keywords</h2>
              <div className="space-y-2">
                {stats.top_keywords.slice(0, 10).map((kw, i) => {
                  const max = stats.top_keywords![0].count;
                  const pct = Math.round((kw.count / max) * 100);
                  return (
                    <div key={kw.keyword} className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-4">{i + 1}</span>
                      <span className="text-sm font-medium text-gray-800 w-32 truncate">{kw.keyword}</span>
                      <div className="flex-1 h-2 bg-brand-100 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-mono text-gray-500">{kw.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Top URLs */}
          {urls.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">Top Cited URLs</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {urls.slice(0, 5).map((u, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-3">
                    <span className="text-xs text-gray-400 w-4">{i + 1}</span>
                    <span className="flex-1 text-sm text-gray-700 truncate">{u.url}</span>
                    <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                      {u.citation_count} citations
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-5 py-3 border-t border-gray-100">
                <Link href="/gego/urls" className="text-sm text-brand-600 hover:underline">View all →</Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
