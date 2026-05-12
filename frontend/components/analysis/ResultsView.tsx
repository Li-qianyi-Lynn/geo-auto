"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ScoreGauge } from "./ScoreGauge";
import { cn, severityColor, scoreGrade, scoreBg } from "@/lib/utils";
import type { Finding } from "@/types/analysis";

function safe(val: unknown): string { return String(val ?? "") }

interface ResultsViewProps {
  result: Record<string, unknown>;
  skill: string;
  url: string;
  analysisId?: string;
}

const PLATFORM_LABELS: Record<string, string> = {
  google_aio: "Google AIO",
  chatgpt: "ChatGPT",
  perplexity: "Perplexity",
  gemini: "Gemini",
  bing_copilot: "Bing Copilot",
};

export function ResultsView({ result, skill, url, analysisId }: ResultsViewProps) {
  const [pdfState, setPdfState] = useState<"idle" | "loading" | "error">("idle");
  const [pdfError, setPdfError] = useState<string>("");

  async function downloadPdf() {
    if (!analysisId) return;
    setPdfState("loading");
    setPdfError("");
    try {
      const res = await fetch(`/api/proxy/reports/pdf?id=${analysisId}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
        throw new Error(body.detail ?? body.error ?? `HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `geo-report-${url.replace(/https?:\/\//, "").split("/")[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(blobUrl);
      setPdfState("idle");
    } catch (e: unknown) {
      setPdfError((e as Error).message ?? "Failed to generate PDF");
      setPdfState("error");
    }
  }

  const geoScore = (result.geo_score ?? result.overall_score ?? 0) as number;
  const findings = (result.all_findings ?? result.findings ?? []) as Finding[];
  const subScores = result.sub_scores as Record<string, number> | undefined;
  const platforms = (result.platforms as Record<string, { score: number }> | undefined);
  const _wins = result.quick_wins ?? result.cross_platform_wins;
  const quickWins: string[] | undefined = Array.isArray(_wins) ? (_wins as string[]) : undefined;

  return (
    <div className="space-y-6">
      {/* Score header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <ScoreGauge score={geoScore} size="lg" />
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-900">{scoreGrade(geoScore)} GEO Score</h2>
          <p className="text-sm text-gray-500 mt-1">{url}</p>
          <p className="text-sm text-gray-500">Skill: {skill}</p>
          <div className="flex flex-col gap-1 mt-3">
            {analysisId && (
              <button
                onClick={downloadPdf}
                disabled={pdfState === "loading"}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 text-white text-xs font-semibold rounded-lg hover:bg-brand-700 disabled:opacity-60 transition-colors w-fit"
              >
                {pdfState === "loading" ? "⏳ Generating..." : "📥 Download PDF"}
              </button>
            )}
            {pdfState === "error" && (
              <p className="text-xs text-red-500">PDF error: {pdfError}</p>
            )}
          </div>
        </div>

        {/* Sub-score mini gauges */}
        {subScores && (
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(subScores).slice(0, 6).map(([name, score]) => (
              <ScoreGauge
                key={name}
                score={score}
                label={name.replace("geo-", "").replace(/-/g, " ")}
                size="sm"
              />
            ))}
          </div>
        )}
      </div>

      {/* Platform grid */}
      {platforms && (
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-3">AI Platform Readiness</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Object.entries(platforms).map(([key, p]) => (
              <div key={key} className="bg-white rounded-lg border border-gray-200 p-3 text-center">
                <div className={cn("text-2xl font-bold", scoreBg(p.score).split(" ")[0])}>{p.score}</div>
                <div className="text-xs text-gray-500 mt-1">{PLATFORM_LABELS[key] ?? key}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {quickWins && quickWins.length > 0 ? <QuickWins items={quickWins} /> : null}

      {/* Findings */}
      {findings.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-3">Findings ({findings.length})</h3>
          <div className="space-y-2">
            {findings.map((f, i) => (
              <div key={i} className={cn("rounded-lg border p-3 text-sm", severityColor(f.severity))}>
                <div className="flex items-start gap-2">
                  <span className="font-bold uppercase text-xs mt-0.5 shrink-0">{f.severity}</span>
                  <div>
                    <p className="font-medium">{f.issue}</p>
                    {f.recommendation && (
                      <p className="mt-1 text-xs opacity-80">→ {f.recommendation}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.generated_schema ? (
        <GeneratedCode title="🏷️ Generated JSON-LD" code={safe(result.generated_schema)} />
      ) : null}

      {(result.report_markdown || result.proposal_markdown) ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">
            {result.report_markdown ? "📋 Report" : "💼 Proposal"}
          </h3>
          <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed font-mono max-h-96 overflow-y-auto">
            {safe(result.report_markdown ?? result.proposal_markdown)}
          </pre>
        </div>
      ) : null}
    </div>
  );
}

function GeneratedCode({ title, code }: { title: string; code: string }): ReactNode {
  function copyToClipboard() {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-gray-800">{title}</h3>
        <button
          onClick={copyToClipboard}
          className="px-3 py-1 text-xs font-medium text-brand-700 border border-brand-300 rounded-lg hover:bg-brand-50 transition-colors"
        >
          Copy
        </button>
      </div>
      <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed font-mono max-h-96 overflow-y-auto bg-gray-50 rounded-lg p-4">
        {code}
      </pre>
    </div>
  );
}

function QuickWins({ items }: { items: string[] }): ReactNode {
  return (
    <div className="bg-brand-50 rounded-xl border border-brand-200 p-5">
      <h3 className="text-base font-semibold text-brand-800 mb-3">⚡ Quick Wins</h3>
      <ul className="space-y-2">
        {items.map((win, i) => (
          <li key={i} className="flex gap-2 text-sm text-brand-900">
            <span className="text-brand-500 font-bold">{i + 1}.</span>
            <span>{win}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
