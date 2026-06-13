import { MODULE_BY_SLUG } from "@/lib/modules";

interface Props {
  slug: string;
  children?: React.ReactNode;
}

/** Cabecera + contenedor reutilizable para las páginas de cada módulo. */
export function ModulePage({ slug, children }: Props) {
  const mod = MODULE_BY_SLUG[slug];
  if (!mod) return null;
  const Icon = mod.icon;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{mod.label}</h1>
          <p className="text-sm text-slate-500">{mod.description}</p>
          <p className="mt-1 text-xs text-slate-400">Inspirado en: {mod.inspiredBy}</p>
        </div>
      </header>

      {children ?? <Placeholder label={mod.label} />}
    </div>
  );
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="text-sm text-slate-500">
        Módulo <strong>{label}</strong> — estructura lista (Fase 0).
      </p>
      <p className="mt-2 text-xs text-slate-400">
        Las vistas con CRUD completo se incorporan en las siguientes fases del roadmap
        (ver <code>PROMPT.md</code>). Mientras tanto, puedes operar este módulo con el
        asistente JARVIS.
      </p>
    </div>
  );
}
