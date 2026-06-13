"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createCampaign(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.campaign.create({
    data: {
      name,
      channel: String(formData.get("channel") || "email"),
      status: String(formData.get("status") || "draft"),
      budget: Number(formData.get("budget") || 0),
      orgId: org.id,
    },
  });
  revalidatePath("/marketing");
}

export async function updateCampaignStatus(id: string, status: string) {
  await prisma.campaign.update({ where: { id }, data: { status } });
  revalidatePath("/marketing");
}

export async function deleteCampaign(formData: FormData) {
  await prisma.campaign.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/marketing");
}
