"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

async function defaultWorkspace(orgId: string) {
  const ws = await prisma.workspace.findFirst({ where: { orgId } });
  return ws ?? prisma.workspace.create({ data: { name: "Principal", orgId } });
}

export async function createChannel(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  const ws = await defaultWorkspace(org.id);
  await prisma.channel.create({
    data: {
      name,
      isPrivate: formData.get("isPrivate") === "on",
      workspaceId: ws.id,
    },
  });
  revalidatePath("/chat");
}

export async function deleteChannel(formData: FormData) {
  await prisma.channel.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/chat");
}

export async function postMessage(channelId: string, formData: FormData) {
  const body = String(formData.get("body") || "").trim();
  if (!body) return;
  await prisma.message.create({ data: { body, channelId, authorId: "demo-user" } });
  revalidatePath("/chat");
}
