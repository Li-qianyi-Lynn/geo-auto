import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scoreColor(score: number): string {
  if (score >= 71) return "text-brand-600";
  if (score >= 41) return "text-amber-500";
  return "text-red-500";
}

export function scoreBg(score: number): string {
  if (score >= 71) return "bg-brand-100 text-brand-800";
  if (score >= 41) return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

export function scoreGrade(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Needs Work";
  if (score >= 30) return "Poor";
  return "Critical";
}

export function severityColor(severity: string): string {
  const map: Record<string, string> = {
    critical: "text-red-600 bg-red-50 border-red-200",
    high:     "text-orange-600 bg-orange-50 border-orange-200",
    medium:   "text-amber-600 bg-amber-50 border-amber-200",
    low:      "text-gray-600 bg-gray-50 border-gray-200",
  };
  return map[severity] ?? map.low;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}
