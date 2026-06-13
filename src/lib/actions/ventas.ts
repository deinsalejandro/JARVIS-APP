"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createProduct(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.product.create({
    data: {
      name,
      sku: String(formData.get("sku") || "") || null,
      price: Number(formData.get("price") || 0),
      currency: String(formData.get("currency") || "USD"),
      orgId: org.id,
    },
  });
  revalidatePath("/ventas");
}

export async function deleteProduct(formData: FormData) {
  await prisma.product.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/ventas");
}

export async function createInvoice(formData: FormData) {
  const org = await getCurrentOrg();
  const number = String(formData.get("number") || "").trim();
  if (!number) return;
  await prisma.invoice.create({
    data: {
      number,
      total: Number(formData.get("total") || 0),
      status: String(formData.get("status") || "draft"),
      orgId: org.id,
    },
  });
  revalidatePath("/ventas");
}

export async function updateInvoiceStatus(id: string, status: string) {
  await prisma.invoice.update({ where: { id }, data: { status } });
  revalidatePath("/ventas");
}

export async function deleteInvoice(formData: FormData) {
  await prisma.invoice.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/ventas");
}
