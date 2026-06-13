import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";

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
  try {
    const org = await getCurrentOrg();
    contacts = await prisma.contact.findMany({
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
      take: 50,
    });
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="crm">
      {contacts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Sin contactos aún. Pídele a JARVIS: <em>&quot;añade el contacto…&quot;</em>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Cargo</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Empresa</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ModulePage>
  );
}
