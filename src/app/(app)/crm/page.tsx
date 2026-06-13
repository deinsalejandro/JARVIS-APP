import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SectionTitle, Empty } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { createContact, deleteContact, createCompany } from "@/lib/actions/crm";

export const dynamic = "force-dynamic";

export default async function CrmPage() {
  let contacts: {
    id: string;
    firstName: string;
    lastName: string | null;
    email: string | null;
    title: string | null;
    company: { name: string } | null;
  }[] = [];
  let companies: { id: string; name: string; industry: string | null }[] = [];
  try {
    const org = await getCurrentOrg();
    [contacts, companies] = await Promise.all([
      prisma.contact.findMany({
        where: { orgId: org.id },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          title: true,
          company: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.company.findMany({
        where: { orgId: org.id },
        select: { id: true, name: true, industry: true },
        orderBy: { name: "asc" },
        take: 100,
      }),
    ]);
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="crm">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionTitle>Contactos</SectionTitle>
          <Card className="mb-4">
            <form action={createContact} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Nombre" name="firstName" required placeholder="Ana" />
              <Field label="Apellido" name="lastName" placeholder="Pérez" />
              <Field label="Email" name="email" type="email" placeholder="ana@empresa.com" />
              <Field label="Cargo" name="title" placeholder="CEO" />
              <div className="sm:col-span-2">
                <SubmitButton label="Añadir contacto" />
              </div>
            </form>
          </Card>

          {contacts.length === 0 ? (
            <Empty>Sin contactos. Crea uno arriba o pídeselo a JARVIS.</Empty>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">Cargo</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Empresa</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contacts.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {c.firstName} {c.lastName ?? ""}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{c.title ?? "—"}</td>
                      <td className="px-4 py-3 text-slate-500">{c.email ?? "—"}</td>
                      <td className="px-4 py-3 text-slate-500">{c.company?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <DeleteButton action={deleteContact} id={c.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          <SectionTitle>Empresas</SectionTitle>
          <Card className="mb-4">
            <form action={createCompany} className="space-y-3">
              <Field label="Nombre" name="name" required placeholder="Acme S.A." />
              <Field label="Sector" name="industry" placeholder="Tecnología" />
              <Field label="Dominio" name="domain" placeholder="acme.com" />
              <SubmitButton label="Añadir empresa" />
            </form>
          </Card>
          <div className="space-y-2">
            {companies.map((co) => (
              <Card key={co.id} className="!p-3">
                <p className="font-medium text-slate-800">{co.name}</p>
                <p className="text-xs text-slate-400">{co.industry ?? "—"}</p>
              </Card>
            ))}
            {companies.length === 0 && <Empty>Sin empresas todavía.</Empty>}
          </div>
        </div>
      </div>
    </ModulePage>
  );
}
