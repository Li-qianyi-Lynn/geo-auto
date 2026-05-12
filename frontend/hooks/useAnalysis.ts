"use client";

import { useState, useCallback, useRef } from "react";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { apiFetch, API_URL, getToken } from "@/lib/api";
import type { SSEEvent } from "@/types/analysis";

interface SubSkillProgress {
  skill: string;
  percent: number;
  score?: number;
}

interface AnalysisState {
  jobId: string | null;
  status: "idle" | "running" | "done" | "error";
  progress: number;
  message: string;
  subSkills: SubSkillProgress[];
  result: Record<string, unknown> | null;
  error: string | null;
}

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    jobId: null,
    status: "idle",
    progress: 0,
    message: "",
    subSkills: [],
    result: null,
    error: null,
  });

  const abortRef = useRef<AbortController | null>(null);

  const startAnalysis = useCallback(async (url: string, skill: string) => {
    setState({ jobId: null, status: "running", progress: 0, message: "Starting analysis...", subSkills: [], result: null, error: null });

    try {
      const { job_id } = await apiFetch<{ job_id: string }>("/analyses/", {
        method: "POST",
        body: JSON.stringify({ url, skill }),
      });

      setState(s => ({ ...s, jobId: job_id }));

      // Open SSE stream using fetch-event-source (supports Authorization header)
      const token = await getToken();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      await fetchEventSource(`${API_URL}/analyses/${job_id}/stream?token=${token}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: ctrl.signal,
        onmessage(ev) {
          if (!ev.data || ev.data === "") return;
          try {
            const event: SSEEvent = JSON.parse(ev.data);
            handleEvent(event);
          } catch {}
        },
        onerror(err) {
          setState(s => ({ ...s, status: "error", error: "Connection lost" }));
          throw err; // stop retrying
        },
      });
    } catch (err: unknown) {
      if ((err as Error)?.name !== "AbortError") {
        setState(s => ({ ...s, status: "error", error: (err as Error)?.message ?? "Unknown error" }));
      }
    }
  }, []);

  function handleEvent(event: SSEEvent) {
    if (event.type === "heartbeat") return;

    if (event.type === "progress") {
      setState(s => ({
        ...s,
        progress: event.percent ?? s.progress,
        message: event.message ?? s.message,
      }));
    } else if (event.type === "sub_result") {
      setState(s => ({
        ...s,
        progress: event.percent ?? s.progress,
        subSkills: [
          ...s.subSkills.filter(x => x.skill !== event.skill),
          { skill: event.skill!, percent: event.percent ?? 100, score: event.score },
        ],
      }));
    } else if (event.type === "complete") {
      setState(s => ({
        ...s,
        status: "done",
        progress: 100,
        message: "Analysis complete!",
        result: event.result ?? null,
      }));
    } else if (event.type === "error") {
      setState(s => ({
        ...s,
        status: "error",
        error: event.message ?? "Analysis failed",
      }));
    }
  }

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setState(s => ({ ...s, status: "idle" }));
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState({ jobId: null, status: "idle", progress: 0, message: "", subSkills: [], result: null, error: null });
  }, []);

  return { ...state, startAnalysis, cancel, reset };
}
