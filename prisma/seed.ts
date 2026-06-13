import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Organización demo
  const org = await prisma.organization.upsert({
    where: { slug: "demo" },
    update: {},
    create: { name: "Mi Empresa", slug: "demo", plan: "pro" },
  });

  // Tareas
  const ws = await prisma.workspace.create({ data: { name: "Principal", orgId: org.id } });
  const space = await prisma.space.create({ data: { name: "Producto", workspaceId: ws.id } });
  const list = await prisma.taskList.create({ data: { name: "Sprint actual", spaceId: space.id } });
  await prisma.task.createMany({
    data: [
      { title: "Diseñar landing page", status: "in_progress", priority: "high", listId: list.id },
      { title: "Configurar CRM", status: "todo", priority: "normal", listId: list.id },
      { title: "Revisar contrato proveedor", status: "review", priority: "urgent", listId: list.id },
      { title: "Publicar release v1", status: "done", priority: "normal", listId: list.id },
    ],
  });

  // Canal de chat
  await prisma.channel.create({ data: { name: "general", workspaceId: ws.id } });

  // CRM
  const company = await prisma.company.create({
    data: { name: "Acme S.A.", domain: "acme.com", industry: "Tecnología", orgId: org.id },
  });
  await prisma.contact.createMany({
    data: [
      { firstName: "Ana", lastName: "Pérez", email: "ana@acme.com", title: "CEO", orgId: org.id, companyId: company.id },
      { firstName: "Luis", lastName: "Gómez", email: "luis@acme.com", title: "CTO", orgId: org.id, companyId: company.id },
    ],
  });
  const pipeline = await prisma.pipeline.create({
    data: {
      name: "Ventas",
      stages: JSON.stringify(["Prospecto", "Calificado", "Propuesta", "Cierre"]),
      orgId: org.id,
    },
  });
  await prisma.deal.createMany({
    data: [
      { title: "Acme - Plan Enterprise", amount: 24000, stage: "Propuesta", orgId: org.id, pipelineId: pipeline.id },
      { title: "Beta Corp - Plan Pro", amount: 6000, stage: "Calificado", orgId: org.id, pipelineId: pipeline.id },
    ],
  });

  // Marketing
  await prisma.campaign.create({
    data: { name: "Lanzamiento Q3", channel: "email", status: "active", budget: 5000, orgId: org.id },
  });

  // RRHH
  const dept = await prisma.department.create({ data: { name: "Ingeniería", orgId: org.id } });
  await prisma.employee.createMany({
    data: [
      { fullName: "Carla Ruiz", email: "carla@miempresa.com", position: "Backend", orgId: org.id, departmentId: dept.id },
      { fullName: "Marco Díaz", email: "marco@miempresa.com", position: "Frontend", status: "onboarding", orgId: org.id, departmentId: dept.id },
    ],
  });

  // Finanzas / contabilidad
  const account = await prisma.ledgerAccount.create({
    data: { code: "1000", name: "Caja", type: "asset", orgId: org.id },
  });
  await prisma.transaction.create({
    data: { amount: 1500, kind: "debit", memo: "Pago cliente Acme", orgId: org.id, accountId: account.id },
  });

  // Coworking
  const loc = await prisma.location.create({ data: { name: "Sede Central", city: "Madrid", orgId: org.id } });
  await prisma.room.createMany({
    data: [
      { name: "Sala Atlas", capacity: 8, locationId: loc.id },
      { name: "Sala Nimbus", capacity: 4, locationId: loc.id },
    ],
  });
  await prisma.desk.createMany({
    data: [
      { label: "Escritorio A1", locationId: loc.id },
      { label: "Escritorio A2", locationId: loc.id },
    ],
  });

  // Administración: usuario propietario + membresía
  const owner = await prisma.user.upsert({
    where: { email: "admin@miempresa.com" },
    update: {},
    create: { email: "admin@miempresa.com", name: "Administrador" },
  });
  await prisma.membership.upsert({
    where: { orgId_userId: { orgId: org.id, userId: owner.id } },
    update: {},
    create: { orgId: org.id, userId: owner.id, role: "owner" },
  });

  // Operaciones
  await prisma.supplier.create({
    data: { name: "Logística Express", contact: "Pedro", email: "ventas@logex.com", category: "Logística", orgId: org.id },
  });
  await prisma.process.create({
    data: { name: "Onboarding de cliente", description: "Pasos para dar de alta un nuevo cliente.", owner: "Operaciones", orgId: org.id },
  });

  // Automatización de ejemplo
  await prisma.workflow.create({
    data: {
      name: "Notificar nuevos negocios",
      trigger: JSON.stringify({ module: "ventas", event: "created" }),
      actions: JSON.stringify([{ type: "notify" }]),
      orgId: org.id,
    },
  });

  console.log("✅ Datos de ejemplo cargados para la organización:", org.name);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
