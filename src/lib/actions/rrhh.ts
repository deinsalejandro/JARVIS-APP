"use server";

import { revalidatePath } from "next/cache";
import { prisma, getCurrentOrg } from "@/lib/db";

export async function createDepartment(formData: FormData) {
  const org = await getCurrentOrg();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await prisma.department.create({ data: { name, orgId: org.id } });
  revalidatePath("/rrhh");
}

export async function createEmployee(formData: FormData) {
  const org = await getCurrentOrg();
  const fullName = String(formData.get("fullName") || "").trim();
  if (!fullName) return;
  const departmentId = String(formData.get("departmentId") || "") || null;
  await prisma.employee.create({
    data: {
      fullName,
      email: String(formData.get("email") || "") || null,
      position: String(formData.get("position") || "") || null,
      status: String(formData.get("status") || "active"),
      orgId: org.id,
      departmentId: departmentId || undefined,
    },
  });
  revalidatePath("/rrhh");
}

export async function deleteEmployee(formData: FormData) {
  await prisma.employee.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/rrhh");
}

export async function createTimeOff(formData: FormData) {
  const org = await getCurrentOrg();
  const employeeId = String(formData.get("employeeId") || "");
  const start = String(formData.get("startDate") || "");
  const end = String(formData.get("endDate") || "");
  if (!employeeId || !start || !end) return;
  await prisma.timeOff.create({
    data: {
      type: String(formData.get("type") || "vacation"),
      startDate: new Date(start),
      endDate: new Date(end),
      orgId: org.id,
      employeeId,
    },
  });
  revalidatePath("/rrhh");
}

export async function updateTimeOffStatus(id: string, status: string) {
  await prisma.timeOff.update({ where: { id }, data: { status } });
  revalidatePath("/rrhh");
}
