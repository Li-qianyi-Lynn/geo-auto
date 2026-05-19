import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatDate, scoreBg, scoreGrade } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch recent analyses (direct Supabase from server — user's own rows via RLS)
  const { data: analyses } = await supabase
    .from("analyses")
    .select("id, url, skill, status, result, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: monitors } = await supabase
    .from("monitors")
    .select("id, enabled, next_run_at")
    .eq("user_id", user!.id);

  const activeMonitors = (monitors ?? []).filter(m => m.enabled).length;
  const nextRun = (monitors ?? [])
    .filter(m => m.enabled && m.next_run_at)
    .sort((a, b) => new Date(a.next_run_at).getTime() - new Date(b.next_run_at).getTime())[0]?.next_run_at ?? null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back — here&apos;s your GEO overview</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Audits", value: analyses?.length ?? 0, icon: "🔍" },
          { label: "Active Monitors", value: activeMonitors, icon: "📡" },
          { label: "Total Monitors", value: monitors?.length ?? 0, icon: "📋" },
          { label: "Next Report", value: nextRun ? new Date(nextRun).toLocaleDateString() : "—", icon: "📧" },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent analyses */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-800">Recent Analyses</h2>
          <Link href="/analyze" className="text-sm text-brand-600 font-medium hover:underline">
            + New analysis
          </Link>
        </div>

        {analyses && analyses.length > 0 ? (
          <div className="space-y-2">
            {analyses.map(a => {
              const score = (a.result as Record<string, unknown> | null)?.geo_score as number | undefined
                ?? (a.result as Record<string, unknown> | null)?.overall_score as number | undefined;
              return (
                <Link
                  key={a.id}
                  href={`/analyze/${a.id}`}
                  className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 hover:border-brand-300 hover:shadow-sm transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 text-sm truncate">{a.url}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{a.skill} · {formatDate(a.created_at)}</div>
                  </div>
                  {score !== undefined && (
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${scoreBg(score)}`}>
                      {score} — {scoreGrade(score)}
                    </span>
                  )}
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    a.status === "completed" ? "bg-brand-100 text-brand-700" :
                    a.status === "failed" ? "bg-red-100 text-red-700" :
                    "bg-amber-100 text-amber-700"
                  }`}>
                    {a.status}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-200">
            <div className="text-3xl mb-2">🔍</div>
            <p className="text-sm text-gray-500">No analyses yet.</p>
            <Link href="/analyze" className="mt-3 inline-block text-sm text-brand-600 font-semibold hover:underline">
              Run your first GEO audit →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
