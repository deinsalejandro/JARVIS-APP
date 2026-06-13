"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createSupplier(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.supplier.create({
    data: {
      name,
      contact: String(formData.get("contact") || "") || null,
      email: String(formData.get("email") || "") || null,
      category: String(formData.get("category") || "") || null,
      orgId: org.id,
    },
  });
  revalidatePath("/operaciones");
}

export async function deleteSupplier(formData: FormData) {
  await prisma.supplier.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/operaciones");
}

export async function createProcess(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.process.create({
    data: {
      name,
      description: String(formData.get("description") || "") || null,
      owner: String(formData.get("owner") || "") || null,
      status: String(formData.get("status") || "active"),
      orgId: org.id,
    },
  });
  revalidatePath("/operaciones");
}

export async function deleteProcess(formData: FormData) {
  await prisma.process.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/operaciones");
}
