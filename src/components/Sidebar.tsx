"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES } from "@/lib/modules";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">
          J
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight">JARVIS</p>
          <p className="text-xs text-slate-400">Plataforma todo-en-uno</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
        {MODULES.map((m) => {
          const href = `/${m.slug}`;
          const active =
            pathname === href || (m.slug !== "dashboard" && pathname.startsWith(href));
          const Icon = m.icon;
          return (
            <Link
              key={m.slug}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {m.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-400">
        Mi Empresa · Plan Pro
      </div>
    </aside>
  );
}
