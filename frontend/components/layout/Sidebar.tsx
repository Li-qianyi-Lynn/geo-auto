"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard",  label: "Dashboard",  icon: "🏠" },
  { href: "/analyze",    label: "Analyze",     icon: "🔍" },
  { href: "/prospects",  label: "Prospects",   icon: "👥" },
  { href: "/gego",       label: "LLM Tracker", icon: "📡" },
  { href: "/settings",   label: "Settings",    icon: "⚙️" },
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
        {NAV.map(item => {
          const active = path.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-brand-700 text-white"
                  : "text-brand-300 hover:bg-brand-900 hover:text-white"
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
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
