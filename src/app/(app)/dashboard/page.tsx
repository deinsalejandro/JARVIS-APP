import Link from "next/link";
import { prisma, getCurrentOrg } from "@/lib/db";
import { MODULES } from "@/lib/modules";

export const dynamic = "force-dynamic";

async function getMetrics(orgId: string) {
  try {
    const [tasks, contacts, deals, employees, campaigns, rooms] = await Promise.all([
      prisma.task.count({ where: { list: { space: { workspace: { orgId } } } } }),
      prisma.contact.count({ where: { orgId } }),
      prisma.deal.count({ where: { orgId } }),
      prisma.employee.count({ where: { orgId } }),
      prisma.campaign.count({ where: { orgId } }),
      prisma.room.count({ where: { location: { orgId } } }),
    ]);
    return { tasks, contacts, deals, employees, campaigns, rooms, ready: true };
  } catch {
    // La base de datos aún no está inicializada (ejecuta `npm run db:push`).
    return { tasks: 0, contacts: 0, deals: 0, employees: 0, campaigns: 0, rooms: 0, ready: false };
  }
}

export default async function DashboardPage() {
  let metrics;
  try {
    const org = await getCurrentOrg();
    metrics = await getMetrics(org.id);
  } catch {
    metrics = { tasks: 0, contacts: 0, deals: 0, employees: 0, campaigns: 0, rooms: 0, ready: false };
  }

  const cards = [
    { label: "Tareas", value: metrics.tasks, href: "/tareas" },
    { label: "Contactos", value: metrics.contacts, href: "/crm" },
    { label: "Negocios", value: metrics.deals, href: "/ventas" },
    { label: "Empleados", value: metrics.employees, href: "/rrhh" },
    { label: "Campañas", value: metrics.campaigns, href: "/marketing" },
    { label: "Salas", value: metrics.rooms, href: "/coworking" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Inicio</h1>
        <p className="text-sm text-slate-500">
          Panorama general de tu organización. Usa JARVIS (abajo a la derecha) para operar
          cualquier módulo con lenguaje natural.
        </p>
      </header>

      {!metrics.ready && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          La base de datos aún no está inicializada. Ejecuta{" "}
          <code className="rounded bg-amber-100 px-1">npm run db:push</code> y, opcionalmente,{" "}
          <code className="rounded bg-amber-100 px-1">npm run db:seed</code> para cargar datos
          de ejemplo.
        </div>
      )}

      <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-300"
          >
            <p className="text-2xl font-semibold text-slate-900">{c.value}</p>
            <p className="text-xs text-slate-500">{c.label}</p>
          </Link>
        ))}
      </section>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
        Módulos
      </h2>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.filter((m) => m.slug !== "dashboard").map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.slug}
              href={`/${m.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-sm"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-medium text-slate-900">{m.label}</p>
              <p className="mt-1 text-sm text-slate-500">{m.description}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
