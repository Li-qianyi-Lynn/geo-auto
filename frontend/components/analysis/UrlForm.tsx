"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Skill } from "@/types/analysis";

interface UrlFormProps {
  skills: Skill[];
  onSubmit: (url: string, skill: string) => void;
  isLoading?: boolean;
}

// ── SVG Icons ──────────────────────────────────────────────────────────────
function IconAudit({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="10" r="7.5" />
      <circle cx="10" cy="10" r="4" />
      <circle cx="10" cy="10" r="1" fill="currentColor" stroke="none" />
      <line x1="10" y1="2.5" x2="10" y2="4.5" />
      <line x1="10" y1="15.5" x2="10" y2="17.5" />
      <line x1="2.5" y1="10" x2="4.5" y2="10" />
      <line x1="15.5" y1="10" x2="17.5" y2="10" />
    </svg>
  );
}

function IconCitability({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14 C4 14 3 11 3 9 C3 6 5.5 4 8 4 C9.2 4 10 4.8 10 4.8" />
      <path d="M10 5 C10 5 10.8 4 12 4 C14.5 4 17 6 17 9 C17 11 16 14 16 14" />
      <path d="M3 14 L4.5 17 L6 14" />
      <path d="M14 14 L16 17 L17 14" />
      <line x1="7" y1="10" x2="13" y2="10" />
      <line x1="7" y1="13" x2="11" y2="13" />
    </svg>
  );
}

function IconTechnical({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="2,14 6,8 9,11 12,6 16,10 18,7" />
      <line x1="2" y1="17" x2="18" y2="17" />
    </svg>
  );
}

function IconContent({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="14" height="14" rx="2" />
      <line x1="7" y1="7" x2="13" y2="7" />
      <line x1="7" y1="10" x2="13" y2="10" />
      <line x1="7" y1="13" x2="10" y2="13" />
    </svg>
  );
}

function IconSchema({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="2" width="4" height="3.5" rx="0.8" />
      <rect x="2" y="14.5" width="4" height="3.5" rx="0.8" />
      <rect x="14" y="14.5" width="4" height="3.5" rx="0.8" />
      <line x1="10" y1="5.5" x2="10" y2="9" />
      <line x1="10" y1="9" x2="4" y2="14.5" />
      <line x1="10" y1="9" x2="16" y2="14.5" />
    </svg>
  );
}

function IconPlatform({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 2.5 C10 2.5 7 6 7 10 C7 14 10 17.5 10 17.5" />
      <path d="M10 2.5 C10 2.5 13 6 13 10 C13 14 10 17.5 10 17.5" />
      <line x1="2.5" y1="10" x2="17.5" y2="10" />
      <line x1="3.5" y1="6.5" x2="16.5" y2="6.5" />
      <line x1="3.5" y1="13.5" x2="16.5" y2="13.5" />
    </svg>
  );
}

function IconCrawlers({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="10" r="3" />
      <line x1="10" y1="2" x2="7" y2="7" />
      <line x1="10" y1="2" x2="13" y2="7" />
      <line x1="18" y1="7" x2="13" y2="9" />
      <line x1="18" y1="13" x2="13" y2="11" />
      <line x1="10" y1="18" x2="13" y2="13" />
      <line x1="10" y1="18" x2="7" y2="13" />
      <line x1="2" y1="13" x2="7" y2="11" />
      <line x1="2" y1="7" x2="7" y2="9" />
    </svg>
  );
}

function IconBrandMentions({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="7" r="3" />
      <path d="M4 17 C4 14 6.5 12 10 12 C13.5 12 16 14 16 17" />
      <polyline points="13,5 14.5,3.5 17,4 16,6.5 17.5,9 15,8.5 13,10 12.5,7.5" />
    </svg>
  );
}

function IconLlmstxt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="12" height="16" rx="2" />
      <line x1="7" y1="6" x2="13" y2="6" />
      <line x1="7" y1="9" x2="13" y2="9" />
      <line x1="7" y1="12" x2="10" y2="12" />
      <path d="M11 14 L13 16 L17 12" strokeWidth="1.8" />
    </svg>
  );
}

function IconReport({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="2" width="14" height="16" rx="2" />
      <line x1="7" y1="6" x2="13" y2="6" />
      <line x1="7" y1="9" x2="13" y2="9" />
      <rect x="7" y="11.5" width="2" height="3" rx="0.4" />
      <rect x="10" y="10" width="2" height="4.5" rx="0.4" />
    </svg>
  );
}

function IconProposal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="14" height="14" rx="2" />
      <line x1="7" y1="7" x2="13" y2="7" />
      <line x1="7" y1="10" x2="11" y2="10" />
      <path d="M11 13 L13.5 15.5" />
      <circle cx="13.5" cy="13" r="2" />
    </svg>
  );
}

function IconCompare({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="2,14 5,9 8,12 11,7 14,10 18,5" strokeDasharray="2 0" />
      <polyline points="2,16 5,14 8,15 11,12 14,14 18,11" opacity="0.5" />
      <line x1="2" y1="18" x2="18" y2="18" />
    </svg>
  );
}

// ── Icon map ───────────────────────────────────────────────────────────────
const SKILL_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "geo-audit":              IconAudit,
  "geo-citability":         IconCitability,
  "geo-technical":          IconTechnical,
  "geo-content":            IconContent,
  "geo-schema":             IconSchema,
  "geo-platform-optimizer": IconPlatform,
  "geo-crawlers":           IconCrawlers,
  "geo-brand-mentions":     IconBrandMentions,
  "geo-llmstxt":            IconLlmstxt,
  "geo-report":             IconReport,
  "geo-proposal":           IconProposal,
  "geo-compare":            IconCompare,
};

const SKILL_DETAILS: Record<string, { tagline: string; detail: string; badge?: string }> = {
  "geo-audit":              { tagline: "Complete GEO health check", detail: "Runs all 6 analysis dimensions in parallel — citability, content, technical, schema, crawlers, and platform readiness. Best starting point.", badge: "Recommended" },
  "geo-citability":         { tagline: "AI citation likelihood score", detail: "Scores how likely ChatGPT, Claude, Perplexity, and Gemini are to quote or cite your content. Analyzes passage quality, structure, and statistical density." },
  "geo-technical":          { tagline: "Site infrastructure audit", detail: "Checks crawlability, page speed, Core Web Vitals, mobile optimization, and which AI bots (GPTBot, ClaudeBot, etc.) are allowed by robots.txt." },
  "geo-content":            { tagline: "E-E-A-T quality assessment", detail: "Evaluates Experience, Expertise, Authoritativeness, and Trustworthiness — author bylines, citations, content depth, and topical authority signals." },
  "geo-schema":             { tagline: "Structured data audit", detail: "Validates Schema.org / JSON-LD markup for Organization, Article, and BreadcrumbList schemas. Generates recommended JSON-LD code to add." },
  "geo-platform-optimizer": { tagline: "Per-platform AI readiness", detail: "Scores readiness individually for Google AI Overviews, ChatGPT Web Search, Perplexity AI, Google Gemini, and Bing Copilot with tailored action items." },
  "geo-crawlers":           { tagline: "AI bot access map", detail: "Reads robots.txt to show exactly which of 14 AI crawlers (across 3 tiers) can access the site, and flags any that are incorrectly blocked." },
  "geo-brand-mentions":     { tagline: "Brand authority scan", detail: "Checks brand presence on YouTube, Reddit, Wikipedia, LinkedIn, Quora, and GitHub to produce a Brand Authority Score (0–100) used by AI for entity recognition." },
  "geo-llmstxt":            { tagline: "AI site manifest check", detail: "Validates or generates an llms.txt file — the emerging standard that tells AI systems how to understand your site's structure and content." },
  "geo-report":             { tagline: "Client-ready markdown report", detail: "Turns audit data into a professional report with an executive summary, top 5 critical findings, quick wins, and a 30-day action plan." },
  "geo-proposal":           { tagline: "Auto-generated service proposal", detail: "Creates a 3-tier proposal (Basic / Standard / Premium) with pricing, 6-month ROI projection, and engagement timeline based on audit findings." },
  "geo-compare":            { tagline: "Month-over-month progress", detail: "Compares two audit snapshots to calculate score improvements, track completed actions, and generate a client progress report." },
};

export function UrlForm({ skills, onSubmit, isLoading = false }: UrlFormProps) {
  const [url, setUrl] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("geo-audit");
  const [urlError, setUrlError] = useState("");

  function validateUrl(val: string): boolean {
    try {
      new URL(val.startsWith("http") ? val : `https://${val}`);
      return true;
    } catch {
      return false;
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalised = url.startsWith("http") ? url : `https://${url}`;
    if (!validateUrl(normalised)) {
      setUrlError("Please enter a valid URL (e.g. example.com)");
      return;
    }
    setUrlError("");
    onSubmit(normalised, selectedSkill);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* URL input */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-gray-700">Website URL</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">https://</span>
            <input
              type="text"
              value={url}
              onChange={e => { setUrl(e.target.value); setUrlError(""); }}
              placeholder="example.com"
              className={cn(
                "w-full pl-16 pr-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent",
                urlError ? "border-red-300 bg-red-50" : "border-gray-200 bg-white"
              )}
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className={cn(
              "px-6 py-3 rounded-lg font-semibold text-sm text-white transition-all",
              isLoading || !url.trim()
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-brand-600 hover:bg-brand-700 shadow-sm hover:shadow"
            )}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Running...
              </span>
            ) : "Run Analysis"}
          </button>
        </div>
        {urlError && <p className="text-xs text-red-500">{urlError}</p>}
      </div>

      {/* Skill selector */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-gray-700">Analysis Type</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {skills.map((skill) => {
            const details = SKILL_DETAILS[skill.name];
            const SkillIcon = SKILL_ICON_MAP[skill.name];
            const isSelected = selectedSkill === skill.name;
            return (
              <button
                key={skill.name}
                type="button"
                onClick={() => setSelectedSkill(skill.name)}
                disabled={isLoading}
                className={cn(
                  "flex flex-col gap-2 p-4 rounded-lg border text-left transition-all",
                  isSelected
                    ? "border-brand-500 bg-brand-50 ring-1 ring-brand-400"
                    : "border-gray-200 bg-white hover:border-brand-300 hover:bg-gray-50"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {SkillIcon && (
                      <SkillIcon className={cn("w-5 h-5 shrink-0", isSelected ? "text-brand-600" : "text-gray-400")} />
                    )}
                    <span className={cn("text-sm font-semibold", isSelected ? "text-brand-800" : "text-gray-800")}>
                      {skill.name.replace("geo-", "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                    </span>
                  </div>
                  {details?.badge && (
                    <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-brand-100 text-brand-700">
                      {details.badge}
                    </span>
                  )}
                </div>
                {details && (
                  <div className="space-y-1">
                    <p className={cn("text-xs font-medium", isSelected ? "text-brand-700" : "text-gray-600")}>
                      {details.tagline}
                    </p>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {details.detail}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
