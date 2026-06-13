import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, TextArea, SelectField, SectionTitle, Empty, Badge } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { createSupplier, deleteSupplier, createProcess, deleteProcess } from "@/lib/actions/operaciones";

export const dynamic = "force-dynamic";

export default async function OperacionesPage() {
  let suppliers: { id: string; name: string; contact: string | null; email: string | null; category: string | null }[] = [];
  let processes: { id: string; name: string; description: string | null; status: string; owner: string | null }[] = [];
  try {
    const org = await getCurrentOrg();
    [suppliers, processes] = await Promise.all([
      prisma.supplier.findMany({ where: { orgId: org.id }, orderBy: { name: "asc" }, take: 100 }),
      prisma.process.findMany({ where: { orgId: org.id }, orderBy: { createdAt: "desc" }, take: 100 }),
    ]);
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="operaciones">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionTitle>Procesos / SOPs</SectionTitle>
          <Card className="mb-3">
            <form action={createProcess} className="space-y-3">
              <Field label="Nombre del proceso" name="name" placeholder="Onboarding de cliente" required />
              <TextArea label="Descripción" name="description" placeholder="Pasos del procedimiento…" />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Responsable" name="owner" placeholder="Operaciones" />
                <SelectField
                  label="Estado"
                  name="status"
                  options={[
                    { value: "active", label: "Activo" },
                    { value: "draft", label: "Borrador" },
                    { value: "archived", label: "Archivado" },
                  ]}
                />
              </div>
              <SubmitButton label="Crear proceso" />
            </form>
          </Card>
          <div className="space-y-2">
            {processes.map((p) => (
              <Card key={p.id} className="!p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-slate-800">{p.name}</p>
                    {p.description && <p className="mt-1 text-xs text-slate-400">{p.description}</p>}
                    <p className="mt-1 text-xs text-slate-400">Responsable: {p.owner ?? "—"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge color={p.status === "active" ? "green" : "slate"}>{p.status}</Badge>
                    <DeleteButton action={deleteProcess} id={p.id} />
                  </div>
                </div>
              </Card>
            ))}
            {processes.length === 0 && <Empty>Sin procesos documentados.</Empty>}
          </div>
        </div>

        <div>
          <SectionTitle>Proveedores</SectionTitle>
          <Card className="mb-3">
            <form action={createSupplier} className="space-y-3">
              <Field label="Nombre" name="name" placeholder="Proveedor S.A." required />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Contacto" name="contact" placeholder="Juan" />
                <Field label="Categoría" name="category" placeholder="Logística" />
              </div>
              <Field label="Email" name="email" type="email" placeholder="ventas@proveedor.com" />
              <SubmitButton label="Añadir proveedor" />
            </form>
          </Card>
          <div className="space-y-2">
            {suppliers.map((s) => (
              <Card key={s.id} className="!p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-slate-800">{s.name}</p>
                    <p className="text-xs text-slate-400">
                      {s.category ?? "—"} · {s.email ?? s.contact ?? "—"}
                    </p>
                  </div>
                  <DeleteButton action={deleteSupplier} id={s.id} />
                </div>
              </Card>
            ))}
            {suppliers.length === 0 && <Empty>Sin proveedores todavía.</Empty>}
          </div>
        </div>
      </div>
    </ModulePage>
  );
}
