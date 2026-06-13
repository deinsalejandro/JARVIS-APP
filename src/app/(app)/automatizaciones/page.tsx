import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { ToggleButton } from "@/components/InlineControls";
import { createWorkflow, toggleWorkflow, runWorkflow, deleteWorkflow } from "@/lib/actions/automatizaciones";
import { Play } from "lucide-react";

export const dynamic = "force-dynamic";

const MODULES = [
  { value: "tareas", label: "Tareas" },
  { value: "crm", label: "CRM" },
  { value: "ventas", label: "Ventas" },
  { value: "rrhh", label: "RRHH" },
  { value: "coworking", label: "Coworking" },
];
const EVENTS = [
  { value: "created", label: "al crear" },
  { value: "updated", label: "al actualizar" },
  { value: "status_changed", label: "al cambiar estado" },
];
const ACTIONS = [
  { value: "notify", label: "Notificar en chat" },
  { value: "email", label: "Enviar email" },
  { value: "create_task", label: "Crear tarea" },
  { value: "webhook", label: "Llamar webhook" },
];

export default async function AutomatizacionesPage() {
  let workflows: {
    id: string;
    name: string;
    enabled: boolean;
    trigger: string;
    actions: string;
    _count: { runs: number };
  }[] = [];
  try {
    const org = await getCurrentOrg();
    workflows = await prisma.workflow.findMany({
      where: { orgId: org.id },
      select: { id: true, name: true, enabled: true, trigger: true, actions: true, _count: { select: { runs: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="automatizaciones">
      <SectionTitle>Nuevo workflow</SectionTitle>
      <Card className="mb-6">
        <form action={createWorkflow} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Field label="Nombre" name="name" placeholder="Notificar nuevos negocios" required />
          <SelectField label="Cuando en" name="triggerModule" options={MODULES} />
          <SelectField label="Evento" name="triggerEvent" options={EVENTS} />
          <SelectField label="Acción" name="actionType" options={ACTIONS} />
          <div className="sm:col-span-4">
            <SubmitButton label="Crear workflow" />
          </div>
        </form>
      </Card>

      <SectionTitle>Workflows</SectionTitle>
      {workflows.length === 0 ? (
        <Empty>Sin automatizaciones todavía. Crea una arriba (estilo n8n).</Empty>
      ) : (
        <div className="space-y-3">
          {workflows.map((w) => {
            const trigger = JSON.parse(w.trigger) as { module: string; event: string };
            const actions = JSON.parse(w.actions) as { type: string }[];
            return (
              <Card key={w.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-800">{w.name}</p>
                    <p className="text-xs text-slate-400">
                      Disparador: {trigger.module} · {trigger.event} → {actions.map((a) => a.type).join(", ")} ·{" "}
                      {w._count.runs} ejecuciones
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ToggleButton id={w.id} enabled={w.enabled} action={toggleWorkflow} />
                    <form action={runWorkflow} className="inline">
                      <input type="hidden" name="id" value={w.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                      >
                        <Play className="h-3 w-3" /> Ejecutar
                      </button>
                    </form>
                    <DeleteButton action={deleteWorkflow} id={w.id} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </ModulePage>
  );
}
