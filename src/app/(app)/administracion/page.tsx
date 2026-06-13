import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty, Badge } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { InlineSelect } from "@/components/InlineControls";
import {
  updateOrg,
  inviteMember,
  updateMemberRole,
  removeMember,
  toggleIntegration,
} from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

const ROLES = [
  { value: "owner", label: "Propietario" },
  { value: "admin", label: "Administrador" },
  { value: "manager", label: "Mánager" },
  { value: "member", label: "Miembro" },
  { value: "guest", label: "Invitado" },
];
const PROVIDERS = [
  { id: "slack", label: "Slack" },
  { id: "clickup", label: "ClickUp" },
  { id: "google", label: "Google Workspace" },
  { id: "microsoft", label: "Microsoft 365" },
  { id: "canva", label: "Canva" },
];

export default async function AdministracionPage() {
  let org = { id: "", name: "", plan: "free", slug: "" };
  let members: { id: string; role: string; user: { name: string; email: string } }[] = [];
  let integrations: Record<string, string> = {};
  try {
    const current = await getCurrentOrg();
    org = current;
    const [m, integ] = await Promise.all([
      prisma.membership.findMany({
        where: { orgId: current.id },
        select: { id: true, role: true, user: { select: { name: true, email: true } } },
      }),
      prisma.integration.findMany({ where: { orgId: current.id } }),
    ]);
    members = m;
    integrations = Object.fromEntries(integ.map((i) => [i.provider, i.status]));
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="administracion">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionTitle>Organización</SectionTitle>
          <Card className="mb-6">
            <form action={updateOrg} className="space-y-3">
              <Field label="Nombre" name="name" defaultValue={org.name} required />
              <SelectField
                label="Plan"
                name="plan"
                defaultValue={org.plan}
                options={[
                  { value: "free", label: "Free" },
                  { value: "pro", label: "Pro" },
                  { value: "enterprise", label: "Enterprise" },
                ]}
              />
              <SubmitButton label="Guardar" />
            </form>
          </Card>

          <SectionTitle>Miembros y roles</SectionTitle>
          <Card className="mb-3">
            <form action={inviteMember} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Nombre" name="name" placeholder="Nuevo usuario" />
              <Field label="Email" name="email" type="email" placeholder="user@empresa.com" required />
              <SelectField label="Rol" name="role" options={ROLES} defaultValue="member" />
              <div className="sm:col-span-3">
                <SubmitButton label="Invitar miembro" />
              </div>
            </form>
          </Card>
          <div className="space-y-2">
            {members.map((m) => (
              <Card key={m.id} className="!p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{m.user.name}</p>
                    <p className="text-xs text-slate-400">{m.user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <InlineSelect id={m.id} value={m.role} options={ROLES} action={updateMemberRole} />
                    <DeleteButton action={removeMember} id={m.id} />
                  </div>
                </div>
              </Card>
            ))}
            {members.length === 0 && <Empty>Aún no hay miembros. Invita al primero.</Empty>}
          </div>
        </div>

        <div>
          <SectionTitle>Integraciones</SectionTitle>
          <div className="space-y-2">
            {PROVIDERS.map((p) => {
              const connected = integrations[p.id] === "connected";
              return (
                <Card key={p.id} className="!p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-slate-800">{p.label}</span>
                      <Badge color={connected ? "green" : "slate"}>
                        {connected ? "Conectado" : "Sin conectar"}
                      </Badge>
                    </div>
                    <form action={toggleIntegration}>
                      <input type="hidden" name="provider" value={p.id} />
                      <button
                        type="submit"
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                          connected
                            ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            : "bg-brand-600 text-white hover:bg-brand-700"
                        }`}
                      >
                        {connected ? "Desconectar" : "Conectar"}
                      </button>
                    </form>
                  </div>
                </Card>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Conectores OAuth (Slack, ClickUp, Google, etc.). En este entorno la conexión se
            simula; las credenciales reales se configuran en <code>.env</code> y el flujo OAuth
            se completa por proveedor.
          </p>
        </div>
      </div>
    </ModulePage>
  );
}
