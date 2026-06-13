import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  todo: "Por hacer",
  in_progress: "En progreso",
  review: "Revisión",
  done: "Hecho",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

export default async function TareasPage() {
  let tasks: { id: string; title: string; status: string; priority: string }[] = [];
  try {
    const org = await getCurrentOrg();
    tasks = await prisma.task.findMany({
      where: { list: { space: { workspace: { orgId: org.id } } } },
      select: { id: true, title: true, status: true, priority: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    /* DB sin inicializar */
  }

  const columns = ["todo", "in_progress", "review", "done"];

  return (
    <ModulePage slug="tareas">
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No hay tareas todavía. Pídele a JARVIS: <em>&quot;crea una tarea…&quot;</em>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {columns.map((col) => (
            <div key={col} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
              <h3 className="mb-3 px-1 text-sm font-semibold text-slate-700">
                {STATUS_LABELS[col]}{" "}
                <span className="text-slate-400">
                  ({tasks.filter((t) => t.status === col).length})
                </span>
              </h3>
              <div className="space-y-2">
                {tasks
                  .filter((t) => t.status === col)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-slate-200 p-3 text-sm"
                    >
                      <p className="text-slate-800">{t.title}</p>
                      <span
                        className={`mt-2 inline-block rounded px-2 py-0.5 text-xs ${
                          PRIORITY_COLORS[t.priority] ?? PRIORITY_COLORS.normal
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </ModulePage>
  );
}
