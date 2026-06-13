"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

/** Garantiza una lista por defecto donde crear tareas. */
async function defaultList(orgId: string) {
  const existing = await prisma.taskList.findFirst({
    where: { space: { workspace: { orgId } } },
  });
  if (existing) return existing;
  const ws = await prisma.workspace.create({ data: { name: "Principal", orgId } });
  const space = await prisma.space.create({ data: { name: "General", workspaceId: ws.id } });
  return prisma.taskList.create({ data: { name: "Bandeja de entrada", spaceId: space.id } });
}

export async function createTask(formData: FormData) {
  const org = await getCurrentOrg();
  const title = String(formData.get("title") || "").trim();
  if (!title) return;
  const list = await defaultList(org.id);
  await prisma.task.create({
    data: {
      title,
      description: String(formData.get("description") || "") || null,
      priority: String(formData.get("priority") || "normal"),
      status: String(formData.get("status") || "todo"),
      listId: list.id,
    },
  });
  revalidatePath("/tareas");
}

export async function updateTaskStatus(id: string, status: string) {
  await prisma.task.update({ where: { id }, data: { status } });
  revalidatePath("/tareas");
}

export async function deleteTask(formData: FormData) {
  await prisma.task.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/tareas");
}
