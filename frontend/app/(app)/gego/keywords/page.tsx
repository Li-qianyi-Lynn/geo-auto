"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";

interface KeywordDomainMatrix {
  keywords: string[];
  domains: string[];
  matrix: number[][];
}

export default function GegoKeywordsPage() {
  const [data, setData] = useState<KeywordDomainMatrix | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<KeywordDomainMatrix>("/gego/stats/keyword-domains?keyword_limit=15&domain_limit=8")
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const max = data ? Math.max(...data.matrix.flat(), 1) : 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/gego" className="text-sm text-brand-600 hover:underline">← Gego Overview</Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900">Keyword × Domain Matrix</h1>
      <p className="text-sm text-gray-500">Heatmap of which keywords are mentioned alongside which domains</p>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading matrix...</div>
      ) : data && data.keywords.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-4 overflow-x-auto">
          <table className="text-xs">
            <thead>
              <tr>
                <th className="w-28 text-left px-2 py-1 text-gray-500">Keyword \ Domain</th>
                {data.domains.map(d => (
                  <th key={d} className="px-2 py-1 text-gray-500 font-medium truncate max-w-20" title={d}>
                    {d.replace(/^https?:\/\//, "").substring(0, 12)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.keywords.map((kw, ki) => (
                <tr key={kw}>
                  <td className="px-2 py-1 font-medium text-gray-700 truncate max-w-28" title={kw}>{kw}</td>
                  {data.domains.map((_, di) => {
                    const val = data.matrix[ki]?.[di] ?? 0;
                    const intensity = val / max;
                    const bg = val === 0 ? "#f9fafb" : `rgba(34, 197, 94, ${0.1 + intensity * 0.8})`;
                    return (
                      <td key={di} className="px-2 py-1 text-center rounded" style={{ backgroundColor: bg }}>
                        {val > 0 ? val : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200 text-sm text-gray-400">
          No keyword-domain data available. Run prompts in gego to generate data.
        </div>
      )}
    </div>
  );
}
