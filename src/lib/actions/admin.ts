"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function updateOrg(formData: FormData) {
  const org = await getCurrentOrg();
  await prisma.organization.update({
    where: { id: org.id },
    data: {
      name: String(formData.get("name") || org.name),
      plan: String(formData.get("plan") || org.plan),
    },
  });
  revalidatePath("/administracion");
}

export async function inviteMember(formData: FormData) {
  const org = await getCurrentOrg();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const name = String(formData.get("name") || "").trim() || email;
  if (!email) return;
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, name },
    update: { name },
  });
  await prisma.membership.upsert({
    where: { orgId_userId: { orgId: org.id, userId: user.id } },
    create: { orgId: org.id, userId: user.id, role: String(formData.get("role") || "member") },
    update: { role: String(formData.get("role") || "member") },
  });
  revalidatePath("/administracion");
}

export async function updateMemberRole(id: string, role: string) {
  await prisma.membership.update({ where: { id }, data: { role } });
  revalidatePath("/administracion");
}

export async function removeMember(formData: FormData) {
  await prisma.membership.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/administracion");
}

export async function toggleIntegration(formData: FormData) {
  const org = await getCurrentOrg();
  const provider = String(formData.get("provider") || "");
  if (!provider) return;
  const existing = await prisma.integration.findUnique({
    where: { orgId_provider: { orgId: org.id, provider } },
  });
  const nextStatus = existing?.status === "connected" ? "disconnected" : "connected";
  await prisma.integration.upsert({
    where: { orgId_provider: { orgId: org.id, provider } },
    create: { orgId: org.id, provider, status: nextStatus },
    update: { status: nextStatus },
  });
  revalidatePath("/administracion");
}
