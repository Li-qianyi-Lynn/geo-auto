"use client";

import { cn, scoreBg } from "@/lib/utils";

interface SubSkill {
  skill: string;
  percent: number;
  score?: number;
}

interface ProgressPanelProps {
  progress: number;
  message: string;
  subSkills?: SubSkill[];
  status: "idle" | "running" | "done" | "error";
}

const SKILL_LABELS: Record<string, string> = {
  "geo-citability":         "AI Citability",
  "geo-technical":          "Technical SEO",
  "geo-content":            "Content E-E-A-T",
  "geo-schema":             "Structured Data",
  "geo-platform-optimizer": "Platform Optimization",
  "geo-brand-mentions":     "Brand Authority",
  "geo-crawlers":           "AI Crawlers",
  "geo-llmstxt":            "llms.txt",
};

export function ProgressPanel({ progress, message, subSkills = [], status }: ProgressPanelProps) {
  if (status === "idle") return null;

  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-5 space-y-4">
      {/* Overall progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="font-medium text-brand-800">
            {status === "done" ? "Analysis Complete" : status === "error" ? "Analysis Failed" : "Analyzing..."}
          </span>
          <span className="font-mono font-bold text-brand-700">{progress}%</span>
        </div>
        <div className="h-2.5 bg-brand-200 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              status === "error" ? "bg-red-500" : status === "done" ? "bg-brand-500" : "bg-brand-500 animate-pulse"
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-brand-700">{message}</p>
      </div>

      {/* Sub-skill progress (for full audit) */}
      {subSkills.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-brand-200">
          <p className="text-xs font-semibold text-brand-700 uppercase tracking-wide">Sub-analyses</p>
          {subSkills.map((sub) => (
            <div key={sub.skill} className="flex items-center gap-3">
              <span className="text-xs text-gray-600 w-36 shrink-0">
                {SKILL_LABELS[sub.skill] ?? sub.skill}
              </span>
              <div className="flex-1 h-1.5 bg-brand-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-400 rounded-full transition-all duration-300"
                  style={{ width: `${sub.percent}%` }}
                />
              </div>
              {sub.score !== undefined && (
                <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded", scoreBg(sub.score))}>
                  {sub.score}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
