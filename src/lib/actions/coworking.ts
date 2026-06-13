"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createLocation(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.location.create({
    data: { name, city: String(formData.get("city") || "") || null, orgId: org.id },
  });
  revalidatePath("/coworking");
}

export async function createRoom(formData: FormData) {
  const locationId = String(formData.get("locationId") || "");
  const name = String(formData.get("name") || "").trim();
  if (!locationId || !name) return;
  await prisma.room.create({
    data: { name, capacity: Number(formData.get("capacity") || 4), locationId },
  });
  revalidatePath("/coworking");
}

export async function createBooking(formData: FormData) {
  const roomId = String(formData.get("roomId") || "");
  const start = String(formData.get("startTime") || "");
  const end = String(formData.get("endTime") || "");
  if (!roomId || !start || !end) return;
  await prisma.booking.create({
    data: {
      roomId,
      startTime: new Date(start),
      endTime: new Date(end),
      userId: "demo-user",
    },
  });
  revalidatePath("/coworking");
}

export async function deleteBooking(formData: FormData) {
  await prisma.booking.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/coworking");
}
