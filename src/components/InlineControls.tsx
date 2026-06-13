"use client";

import { useTransition } from "react";
import { Power } from "lucide-react";

/** Selector en línea que invoca una server action (id, value) al cambiar. */
export function InlineSelect({
  id,
  value,
  options,
  action,
}: {
  id: string;
  value: string;
  options: { value: string; label: string }[];
  action: (id: string, value: string) => Promise<void>;
}) {
  const [pending, start] = useTransition();
  return (
    <select
      defaultValue={value}
      disabled={pending}
      onChange={(e) => start(() => action(id, e.target.value))}
      className="rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-brand-400 disabled:opacity-50"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Interruptor para activar/desactivar (p. ej. workflows). */
export function ToggleButton({
  id,
  enabled,
  action,
}: {
  id: string;
  enabled: boolean;
  action: (id: string, enabled: boolean) => Promise<void>;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      onClick={() => start(() => action(id, !enabled))}
      disabled={pending}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${
        enabled ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
      }`}
    >
      <Power className="h-3 w-3" />
      {enabled ? "Activo" : "Inactivo"}
    </button>
  );
}
