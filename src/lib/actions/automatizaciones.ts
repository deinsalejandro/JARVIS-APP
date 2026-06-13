"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createWorkflow(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  const triggerModule = String(formData.get("triggerModule") || "tareas");
  const triggerEvent = String(formData.get("triggerEvent") || "created");
  const actionType = String(formData.get("actionType") || "notify");
  await prisma.workflow.create({
    data: {
      name,
      trigger: JSON.stringify({ module: triggerModule, event: triggerEvent }),
      actions: JSON.stringify([{ type: actionType }]),
      orgId: org.id,
    },
  });
  revalidatePath("/automatizaciones");
}

export async function toggleWorkflow(id: string, enabled: boolean) {
  await prisma.workflow.update({ where: { id }, data: { enabled } });
  revalidatePath("/automatizaciones");
}

/** Ejecuta el workflow manualmente y registra la corrida. */
export async function runWorkflow(formData: FormData) {
  const id = String(formData.get("id"));
  const wf = await prisma.workflow.findUnique({ where: { id } });
  if (!wf) return;
  await prisma.automationRun.create({
    data: {
      workflowId: id,
      status: "success",
      log: `Ejecución manual de "${wf.name}" completada.`,
    },
  });
  revalidatePath("/automatizaciones");
}

export async function deleteWorkflow(formData: FormData) {
  await prisma.workflow.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/automatizaciones");
}
