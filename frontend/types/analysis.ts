export interface Skill {
  name: string;
  description: string;
  icon: string;
}

export type AnalysisStatus = "pending" | "running" | "completed" | "failed";

export interface Analysis {
  id: string;
  user_id: string;
  url: string;
  skill: string;
  status: AnalysisStatus;
  progress: number;
  result?: Record<string, unknown>;
  error_msg?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface SSEEvent {
  type: "progress" | "sub_result" | "complete" | "error" | "heartbeat";
  percent?: number;
  message?: string;
  skill?: string;
  score?: number;
  result?: Record<string, unknown>;
  data?: Record<string, unknown>;
}

export interface Finding {
  severity: "critical" | "high" | "medium" | "low";
  issue: string;
  recommendation?: string;
  source_skill?: string;
  category?: string;
}
