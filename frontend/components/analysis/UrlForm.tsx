"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Skill } from "@/types/analysis";

interface UrlFormProps {
  skills: Skill[];
  onSubmit: (url: string, skill: string) => void;
  isLoading?: boolean;
}

const SKILL_ICONS: Record<string, string> = {
  "geo-audit":              "🔭",
  "geo-citability":         "🎯",
  "geo-technical":          "⚙️",
  "geo-content":            "📝",
  "geo-schema":             "🏷️",
  "geo-platform-optimizer": "🤖",
  "geo-crawlers":           "🕷️",
  "geo-brand-mentions":     "🏆",
  "geo-llmstxt":            "📄",
  "geo-report":             "📋",
  "geo-proposal":           "💼",
  "geo-compare":            "📊",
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
      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Analysis Type</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {skills.map((skill) => (
            <button
              key={skill.name}
              type="button"
              onClick={() => setSelectedSkill(skill.name)}
              disabled={isLoading}
              className={cn(
                "flex flex-col gap-1 p-3 rounded-lg border text-left text-xs transition-all",
                selectedSkill === skill.name
                  ? "border-brand-500 bg-brand-50 ring-1 ring-brand-400"
                  : "border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50/50"
              )}
            >
              <span className="text-xl">{SKILL_ICONS[skill.name] ?? skill.icon ?? "🔍"}</span>
              <span className={cn("font-semibold", selectedSkill === skill.name ? "text-brand-800" : "text-gray-700")}>
                {skill.name.replace("geo-", "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              </span>
              <span className="text-gray-400 leading-tight line-clamp-2">{skill.description}</span>
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
