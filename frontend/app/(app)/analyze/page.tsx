"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UrlForm } from "@/components/analysis/UrlForm";
import { ProgressPanel } from "@/components/analysis/ProgressPanel";
import { useAnalysis } from "@/hooks/useAnalysis";
import type { Skill } from "@/types/analysis";

export default function AnalyzePage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const router = useRouter();
  const { startAnalysis, status, progress, message, subSkills, jobId, error } = useAnalysis();

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/analyses/skills`)
      .then(r => r.json())
      .then(setSkills)
      .catch(() => {});
  }, []);

  // Redirect to results page once done
  useEffect(() => {
    if (status === "done" && jobId) {
      router.push(`/analyze/${jobId}`);
    }
  }, [status, jobId, router]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Analysis</h1>
        <p className="text-sm text-gray-500 mt-1">Enter a URL and choose your analysis type</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <UrlForm
          skills={skills}
          onSubmit={startAnalysis}
          isLoading={status === "running"}
        />
      </div>

      {status !== "idle" && (
        <ProgressPanel
          progress={progress}
          message={message}
          subSkills={subSkills}
          status={status}
        />
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
}
