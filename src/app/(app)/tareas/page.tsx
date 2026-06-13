import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, Badge } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { InlineSelect } from "@/components/InlineControls";
import { createTask, deleteTask, updateTaskStatus } from "@/lib/actions/tareas";

export const dynamic = "force-dynamic";

const STATUS = [
  { value: "todo", label: "Por hacer" },
  { value: "in_progress", label: "En progreso" },
  { value: "review", label: "Revisión" },
  { value: "done", label: "Hecho" },
];
const PRIORITY = [
  { value: "low", label: "Baja" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "Alta" },
  { value: "urgent", label: "Urgente" },
];
const PRIORITY_COLOR: Record<string, "slate" | "blue" | "amber" | "red"> = {
  low: "slate",
  normal: "blue",
  high: "amber",
  urgent: "red",
};

export default async function TareasPage() {
  let tasks: { id: string; title: string; status: string; priority: string }[] = [];
  try {
    const org = await getCurrentOrg();
    tasks = await prisma.task.findMany({
      where: { list: { space: { workspace: { orgId: org.id } } } },
      select: { id: true, title: true, status: true, priority: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="tareas">
      <Card className="mb-6">
        <form action={createTask} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <Field label="Nueva tarea" name="title" placeholder="Título de la tarea" required />
          </div>
          <SelectField label="Prioridad" name="priority" options={PRIORITY} defaultValue="normal" />
          <div className="flex items-end">
            <SubmitButton label="Crear tarea" />
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {STATUS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.value);
          return (
            <div key={col.value} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
              <h3 className="mb-3 px-1 text-sm font-semibold text-slate-700">
                {col.label} <span className="text-slate-400">({colTasks.length})</span>
              </h3>
              <div className="space-y-2">
                {colTasks.map((t) => (
                  <div key={t.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-slate-800">{t.title}</p>
                      <DeleteButton action={deleteTask} id={t.id} />
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <Badge color={PRIORITY_COLOR[t.priority] ?? "blue"}>{t.priority}</Badge>
                      <InlineSelect
                        id={t.id}
                        value={t.status}
                        options={STATUS}
                        action={updateTaskStatus}
                      />
                    </div>
                  </div>
                ))}
                {colTasks.length === 0 && (
                  <p className="px-1 py-4 text-center text-xs text-slate-300">Sin tareas</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModulePage>
  );
}
