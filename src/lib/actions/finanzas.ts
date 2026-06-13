"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createAccount(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim();
  if (!name || !code) return;
  await prisma.ledgerAccount.create({
    data: { name, code, type: String(formData.get("type") || "asset"), orgId: org.id },
  });
  revalidatePath("/contabilidad");
  revalidatePath("/finanzas");
}

export async function deleteAccount(formData: FormData) {
  await prisma.ledgerAccount.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/contabilidad");
}

export async function createTransaction(formData: FormData) {
  const org = await getCurrentOrg();
  const accountId = String(formData.get("accountId") || "");
  const amount = Number(formData.get("amount") || 0);
  if (!accountId || !amount) return;
  await prisma.transaction.create({
    data: {
      amount,
      kind: String(formData.get("kind") || "debit"),
      memo: String(formData.get("memo") || "") || null,
      orgId: org.id,
      accountId,
    },
  });
  revalidatePath("/finanzas");
  revalidatePath("/contabilidad");
}

export async function deleteTransaction(formData: FormData) {
  await prisma.transaction.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/finanzas");
}
