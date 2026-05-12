"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";

interface UrlStat {
  url: string;
  citation_count: number;
  domain?: string;
}

export default function GegoUrlsPage() {
  const [urls, setUrls] = useState<UrlStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<UrlStat[]>("/gego/stats/urls?limit=50")
      .then(data => setUrls(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/gego" className="text-sm text-brand-600 hover:underline">← Gego Overview</Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900">Top Cited URLs</h1>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">URL</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Citations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {urls.map((u, i) => (
                <tr key={i} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                  <td className="px-4 py-3">
                    <a href={u.url} target="_blank" rel="noopener noreferrer"
                      className="text-brand-700 hover:underline truncate block max-w-sm">
                      {u.url}
                    </a>
                    {u.domain && <span className="text-xs text-gray-400">{u.domain}</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">{u.citation_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {urls.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">No citation data yet. Run some prompts in gego first.</div>
          )}
        </div>
      )}
    </div>
  );
}
