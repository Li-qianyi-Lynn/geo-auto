"use client";

import { useRouter, useSearchParams } from "next/navigation";

const SKILLS = [
  { id: "", label: "All analysis types" },
  { id: "geo-audit", label: "Full Audit" },
  { id: "geo-citability", label: "Citability" },
  { id: "geo-technical", label: "Technical" },
  { id: "geo-content", label: "Content" },
  { id: "geo-schema", label: "Schema" },
  { id: "geo-platform-optimizer", label: "Platform Optimizer" },
  { id: "geo-crawlers", label: "Crawlers" },
  { id: "geo-brand-mentions", label: "Brand Mentions" },
  { id: "geo-llmstxt", label: "llms.txt" },
  { id: "geo-report", label: "Report" },
  { id: "geo-proposal", label: "Proposal" },
  { id: "geo-compare", label: "Compare" },
];

export function AnalysisFilter({ current }: { current: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function select(skill: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (skill) {
      params.set("skill", skill);
    } else {
      params.delete("skill");
    }
    params.delete("page");
    router.push(`/dashboard?${params.toString()}`);
  }

  return (
    <div className="relative">
      <select
        value={current}
        onChange={e => select(e.target.value)}
        className="appearance-none pl-3 pr-7 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-400 cursor-pointer"
      >
        {SKILLS.map(s => (
          <option key={s.id} value={s.id}>{s.label}</option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
