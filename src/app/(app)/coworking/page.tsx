import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { createLocation, createRoom, createBooking, deleteBooking } from "@/lib/actions/coworking";

export const dynamic = "force-dynamic";

export default async function CoworkingPage() {
  let locations: { id: string; name: string; city: string | null }[] = [];
  let rooms: { id: string; name: string; capacity: number; location: { name: string } }[] = [];
  let bookings: { id: string; startTime: Date; endTime: Date; room: { name: string } | null }[] = [];
  try {
    const org = await getCurrentOrg();
    [locations, rooms, bookings] = await Promise.all([
      prisma.location.findMany({ where: { orgId: org.id }, orderBy: { name: "asc" } }),
      prisma.room.findMany({
        where: { location: { orgId: org.id } },
        select: { id: true, name: true, capacity: true, location: { select: { name: true } } },
        orderBy: { name: "asc" },
      }),
      prisma.booking.findMany({
        where: { room: { location: { orgId: org.id } } },
        select: { id: true, startTime: true, endTime: true, room: { select: { name: true } } },
        orderBy: { startTime: "desc" },
        take: 50,
      }),
    ]);
  } catch {
    /* DB sin inicializar */
  }

  const locOptions = locations.map((l) => ({ value: l.id, label: l.name }));
  const roomOptions = rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.location.name})` }));

  return (
    <ModulePage slug="coworking">
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle>Ubicación</SectionTitle>
          <form action={createLocation} className="space-y-3">
            <Field label="Nombre" name="name" placeholder="Sede Central" required />
            <Field label="Ciudad" name="city" placeholder="Madrid" />
            <SubmitButton label="Añadir" />
          </form>
        </Card>

        <Card>
          <SectionTitle>Sala</SectionTitle>
          {locOptions.length === 0 ? (
            <Empty>Crea una ubicación primero.</Empty>
          ) : (
            <form action={createRoom} className="space-y-3">
              <SelectField label="Ubicación" name="locationId" options={locOptions} />
              <Field label="Nombre" name="name" placeholder="Sala Atlas" required />
              <Field label="Capacidad" name="capacity" type="number" defaultValue={4} />
              <SubmitButton label="Añadir sala" />
            </form>
          )}
        </Card>

        <Card>
          <SectionTitle>Reservar</SectionTitle>
          {roomOptions.length === 0 ? (
            <Empty>Crea una sala primero.</Empty>
          ) : (
            <form action={createBooking} className="space-y-3">
              <SelectField label="Sala" name="roomId" options={roomOptions} />
              <Field label="Inicio" name="startTime" type="datetime-local" />
              <Field label="Fin" name="endTime" type="datetime-local" />
              <SubmitButton label="Reservar" />
            </form>
          )}
        </Card>
      </div>

      <SectionTitle>Salas</SectionTitle>
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((r) => (
          <Card key={r.id}>
            <p className="font-medium text-slate-900">{r.name}</p>
            <p className="text-sm text-slate-500">{r.location.name}</p>
            <p className="mt-1 text-xs text-slate-400">Capacidad: {r.capacity}</p>
          </Card>
        ))}
        {rooms.length === 0 && <Empty>Sin salas configuradas.</Empty>}
      </div>

      <SectionTitle>Reservas</SectionTitle>
      <div className="space-y-2">
        {bookings.map((b) => (
          <Card key={b.id} className="!p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-700">
                {b.room?.name ?? "Escritorio"} ·{" "}
                {new Date(b.startTime).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })} →{" "}
                {new Date(b.endTime).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}
              </p>
              <DeleteButton action={deleteBooking} id={b.id} />
            </div>
          </Card>
        ))}
        {bookings.length === 0 && <Empty>Sin reservas todavía.</Empty>}
      </div>
    </ModulePage>
  );
}
