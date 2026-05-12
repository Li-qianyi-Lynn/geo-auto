import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/analysis/ResultsView";
import Link from "next/link";

interface Props {
  params: { jobId: string };
}

export default async function AnalysisResultPage({ params }: Props) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: analysis } = await supabase
    .from("analyses")
    .select("*")
    .eq("id", params.jobId)
    .eq("user_id", user!.id)
    .single();

  if (!analysis) notFound();

  if (analysis.status === "pending" || analysis.status === "running") {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4 animate-pulse">🔍</div>
        <h2 className="text-lg font-semibold text-gray-800">Analysis in progress...</h2>
        <p className="text-sm text-gray-500 mt-2">{analysis.progress}% complete</p>
        <Link href="/analyze" className="mt-6 inline-block text-sm text-brand-600 hover:underline">
          ← Back to analyzer
        </Link>
      </div>
    );
  }

  if (analysis.status === "failed") {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">❌</div>
        <h2 className="text-lg font-semibold text-gray-800">Analysis failed</h2>
        <p className="text-sm text-red-500 mt-2">{analysis.error_msg}</p>
        <Link href="/analyze" className="mt-6 inline-block text-sm text-brand-600 hover:underline">
          ← Try again
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/analyze" className="text-sm text-brand-600 hover:underline">← New analysis</Link>
        <span className="text-gray-300">|</span>
        <Link href="/dashboard" className="text-sm text-gray-400 hover:underline">Dashboard</Link>
      </div>

      <ResultsView
        result={analysis.result as Record<string, unknown>}
        skill={analysis.skill}
        url={analysis.url}
        analysisId={analysis.id}
      />
    </div>
  );
}
