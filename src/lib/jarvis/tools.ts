import type Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/db";

/**
 * Herramientas que el asistente JARVIS puede invocar. Cada herramienta declara
 * su esquema (para Claude) y su ejecutor (que actúa sobre Prisma, siempre
 * limitado a la organización activa `orgId`).
 */

export const TOOL_DEFS: Anthropic.Tool[] = [
  {
    name: "org_summary",
    description:
      "Devuelve un resumen con los totales de la organización (tareas, contactos, negocios, empleados, etc.). Úsalo cuando el usuario pida un panorama general o métricas globales.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "list_tasks",
    description: "Lista las tareas, opcionalmente filtrando por estado.",
    input_schema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["todo", "in_progress", "review", "done"],
          description: "Filtrar por estado (opcional).",
        },
      },
    },
  },
  {
    name: "create_task",
    description: "Crea una nueva tarea en la primera lista disponible.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Título de la tarea." },
        priority: {
          type: "string",
          enum: ["low", "normal", "high", "urgent"],
        },
        description: { type: "string" },
      },
      required: ["title"],
    },
  },
  {
    name: "list_contacts",
    description: "Lista los contactos del CRM.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "create_contact",
    description: "Crea un contacto en el CRM.",
    input_schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        title: { type: "string", description: "Cargo del contacto." },
      },
      required: ["firstName"],
    },
  },
  {
    name: "create_deal",
    description: "Crea un negocio (deal) en el pipeline de ventas.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        amount: { type: "number", description: "Monto del negocio." },
        stage: { type: "string", description: "Etapa del pipeline." },
      },
      required: ["title"],
    },
  },
  {
    name: "list_rooms",
    description: "Lista las salas de coworking disponibles para reservar.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "list_deals",
    description: "Lista los negocios (deals) del pipeline de ventas.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "create_campaign",
    description: "Crea una campaña de marketing.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        channel: { type: "string", enum: ["email", "ads", "social", "event"] },
        budget: { type: "number" },
      },
      required: ["name"],
    },
  },
  {
    name: "create_employee",
    description: "Da de alta un empleado en Recursos Humanos.",
    input_schema: {
      type: "object",
      properties: {
        fullName: { type: "string" },
        position: { type: "string" },
        email: { type: "string" },
      },
      required: ["fullName"],
    },
  },
  {
    name: "create_invoice",
    description: "Crea una factura en Ventas.",
    input_schema: {
      type: "object",
      properties: {
        number: { type: "string", description: "Número de factura." },
        total: { type: "number" },
      },
      required: ["number"],
    },
  },
];

type Ctx = { orgId: string };

/** Ejecuta una herramienta por nombre y devuelve un resultado serializable. */
export async function runTool(
  name: string,
  input: Record<string, unknown>,
  ctx: Ctx,
): Promise<unknown> {
  switch (name) {
    case "org_summary": {
      const [tasks, contacts, deals, employees, rooms, campaigns] =
        await Promise.all([
          prisma.task.count({ where: { list: { space: { workspace: { orgId: ctx.orgId } } } } }),
          prisma.contact.count({ where: { orgId: ctx.orgId } }),
          prisma.deal.count({ where: { orgId: ctx.orgId } }),
          prisma.employee.count({ where: { orgId: ctx.orgId } }),
          prisma.room.count({ where: { location: { orgId: ctx.orgId } } }),
          prisma.campaign.count({ where: { orgId: ctx.orgId } }),
        ]);
      return { tasks, contacts, deals, employees, rooms, campaigns };
    }

    case "list_tasks": {
      const status = input.status as string | undefined;
      const tasks = await prisma.task.findMany({
        where: {
          list: { space: { workspace: { orgId: ctx.orgId } } },
          ...(status ? { status } : {}),
        },
        select: { id: true, title: true, status: true, priority: true },
        take: 25,
        orderBy: { createdAt: "desc" },
      });
      return { count: tasks.length, tasks };
    }

    case "create_task": {
      const list = await firstOrSeedList(ctx.orgId);
      const task = await prisma.task.create({
        data: {
          title: String(input.title),
          description: input.description ? String(input.description) : null,
          priority: (input.priority as string) ?? "normal",
          listId: list.id,
        },
      });
      return { created: true, task: { id: task.id, title: task.title } };
    }

    case "list_contacts": {
      const contacts = await prisma.contact.findMany({
        where: { orgId: ctx.orgId },
        select: { id: true, firstName: true, lastName: true, email: true, title: true },
        take: 25,
      });
      return { count: contacts.length, contacts };
    }

    case "create_contact": {
      const contact = await prisma.contact.create({
        data: {
          firstName: String(input.firstName),
          lastName: input.lastName ? String(input.lastName) : null,
          email: input.email ? String(input.email) : null,
          title: input.title ? String(input.title) : null,
          orgId: ctx.orgId,
        },
      });
      return { created: true, contact: { id: contact.id, name: contact.firstName } };
    }

    case "create_deal": {
      const deal = await prisma.deal.create({
        data: {
          title: String(input.title),
          amount: typeof input.amount === "number" ? input.amount : 0,
          stage: (input.stage as string) ?? "Prospecto",
          orgId: ctx.orgId,
        },
      });
      return { created: true, deal: { id: deal.id, title: deal.title, amount: deal.amount } };
    }

    case "list_rooms": {
      const rooms = await prisma.room.findMany({
        where: { location: { orgId: ctx.orgId } },
        select: { id: true, name: true, capacity: true },
        take: 25,
      });
      return { count: rooms.length, rooms };
    }

    case "list_deals": {
      const deals = await prisma.deal.findMany({
        where: { orgId: ctx.orgId },
        select: { id: true, title: true, amount: true, stage: true },
        take: 25,
        orderBy: { createdAt: "desc" },
      });
      return { count: deals.length, deals };
    }

    case "create_campaign": {
      const campaign = await prisma.campaign.create({
        data: {
          name: String(input.name),
          channel: (input.channel as string) ?? "email",
          budget: typeof input.budget === "number" ? input.budget : 0,
          orgId: ctx.orgId,
        },
      });
      return { created: true, campaign: { id: campaign.id, name: campaign.name } };
    }

    case "create_employee": {
      const employee = await prisma.employee.create({
        data: {
          fullName: String(input.fullName),
          position: input.position ? String(input.position) : null,
          email: input.email ? String(input.email) : null,
          orgId: ctx.orgId,
        },
      });
      return { created: true, employee: { id: employee.id, name: employee.fullName } };
    }

    case "create_invoice": {
      const invoice = await prisma.invoice.create({
        data: {
          number: String(input.number),
          total: typeof input.total === "number" ? input.total : 0,
          orgId: ctx.orgId,
        },
      });
      return { created: true, invoice: { id: invoice.id, number: invoice.number } };
    }

    default:
      return { error: `Herramienta desconocida: ${name}` };
  }
}

/** Garantiza que exista al menos una lista donde crear tareas. */
async function firstOrSeedList(orgId: string) {
  const existing = await prisma.taskList.findFirst({
    where: { space: { workspace: { orgId } } },
  });
  if (existing) return existing;

  const workspace = await prisma.workspace.upsert({
    where: { id: `${orgId}-default-ws` },
    create: { id: `${orgId}-default-ws`, name: "Principal", orgId },
    update: {},
  });
  const space = await prisma.space.create({
    data: { name: "General", workspaceId: workspace.id },
  });
  return prisma.taskList.create({ data: { name: "Bandeja de entrada", spaceId: space.id } });
}
