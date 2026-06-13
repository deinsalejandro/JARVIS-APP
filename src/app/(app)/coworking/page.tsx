import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";

export const dynamic = "force-dynamic";

export default async function CoworkingPage() {
  let rooms: { id: string; name: string; capacity: number; location: { name: string } }[] = [];
  try {
    const org = await getCurrentOrg();
    rooms = await prisma.room.findMany({
      where: { location: { orgId: org.id } },
      select: { id: true, name: true, capacity: true, location: { select: { name: true } } },
      take: 50,
    });
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="coworking">
      {rooms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No hay salas configuradas. Carga datos de ejemplo con{" "}
          <code className="rounded bg-slate-100 px-1">npm run db:seed</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="font-medium text-slate-900">{r.name}</p>
              <p className="text-sm text-slate-500">{r.location.name}</p>
              <p className="mt-2 text-xs text-slate-400">Capacidad: {r.capacity} personas</p>
            </div>
          ))}
        </div>
      )}
    </ModulePage>
  );
}
