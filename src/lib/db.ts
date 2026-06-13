import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Resuelve (o crea) la organización activa.
 *
 * En esta Fase 0 trabajamos con una organización demo única. Cuando se añada
 * autenticación, este helper leerá la organización desde la sesión del usuario.
 */
export async function getCurrentOrg() {
  const existing = await prisma.organization.findFirst({
    orderBy: { createdAt: "asc" },
  });
  if (existing) return existing;

  return prisma.organization.create({
    data: { name: "Mi Empresa", slug: "demo", plan: "pro" },
  });
}
