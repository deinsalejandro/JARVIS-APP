"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createContact(formData: FormData) {
  const org = await getCurrentOrg();
  const firstName = String(formData.get("firstName") || "").trim();
  if (!firstName) return;
  await prisma.contact.create({
    data: {
      firstName,
      lastName: String(formData.get("lastName") || "") || null,
      email: String(formData.get("email") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      title: String(formData.get("title") || "") || null,
      orgId: org.id,
    },
  });
  revalidatePath("/crm");
}

export async function deleteContact(formData: FormData) {
  await prisma.contact.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/crm");
}

export async function createCompany(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.company.create({
    data: {
      name,
      domain: String(formData.get("domain") || "") || null,
      industry: String(formData.get("industry") || "") || null,
      orgId: org.id,
    },
  });
  revalidatePath("/crm");
}

export async function createDeal(formData: FormData) {
  const org = await getCurrentOrg();
  const title = String(formData.get("title") || "").trim();
  if (!title) return;
  await prisma.deal.create({
    data: {
      title,
      amount: Number(formData.get("amount") || 0),
      stage: String(formData.get("stage") || "Prospecto"),
      orgId: org.id,
    },
  });
  revalidatePath("/ventas");
  revalidatePath("/crm");
}

export async function updateDealStage(id: string, stage: string) {
  const status = stage === "Ganado" ? "won" : stage === "Perdido" ? "lost" : "open";
  await prisma.deal.update({ where: { id }, data: { stage, status } });
  revalidatePath("/ventas");
}

export async function deleteDeal(formData: FormData) {
  await prisma.deal.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/ventas");
}
