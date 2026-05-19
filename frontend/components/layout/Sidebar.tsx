"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

function IconDashboard({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="7" height="7" rx="1.5" />
      <rect x="11" y="2" width="7" height="7" rx="1.5" />
      <rect x="2" y="11" width="7" height="7" rx="1.5" />
      <rect x="11" y="11" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function IconAnalyze({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <line x1="12.6" y1="12.6" x2="17" y2="17" />
      <polyline points="6,10 8,7 10,9 12,6" />
    </svg>
  );
}

function IconMonitors({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3 C5 3 2 10 2 10 C2 10 5 17 10 17 C15 17 18 10 18 10 C18 10 15 3 10 3Z" />
      <circle cx="10" cy="10" r="2.5" />
    </svg>
  );
}

function IconLLMTracker({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="5" width="10" height="10" rx="2" />
      <line x1="8" y1="2" x2="8" y2="5" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="8" y1="15" x2="8" y2="18" />
      <line x1="12" y1="15" x2="12" y2="18" />
      <line x1="2" y1="8" x2="5" y2="8" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="15" y1="8" x2="18" y2="8" />
      <line x1="15" y1="12" x2="18" y2="12" />
      <circle cx="10" cy="10" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconSettings({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="17" y2="6" />
      <line x1="3" y1="10" x2="17" y2="10" />
      <line x1="3" y1="14" x2="17" y2="14" />
      <circle cx="7" cy="6" r="1.8" fill="#0d2a1a" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="13" cy="10" r="1.8" fill="#0d2a1a" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="7" cy="14" r="1.8" fill="#0d2a1a" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

const NAV = [
  { href: "/dashboard",  label: "Dashboard",   Icon: IconDashboard },
  { href: "/analyze",    label: "Analyze",      Icon: IconAnalyze },
  { href: "/monitors",   label: "Monitors",     Icon: IconMonitors },
  { href: "/gego",       label: "LLM Tracker",  Icon: IconLLMTracker },
  { href: "/settings",   label: "Settings",     Icon: IconSettings },
];

export function Sidebar() {
  const path = usePathname();

  return (
    <aside className="w-56 shrink-0 bg-brand-950 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="px-5 py-6">
        <div className="text-brand-400 font-black text-xl tracking-tight">GEO</div>
        <div className="text-brand-600 text-xs font-medium tracking-widest uppercase">Dashboard</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {NAV.map(({ href, label, Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-brand-700 text-white"
                  : "text-brand-300 hover:bg-brand-900 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 text-brand-700 text-xs">
        Powered by Claude
      </div>
    </aside>
  );
}
