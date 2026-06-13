import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty, Badge } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { createAccount, deleteAccount } from "@/lib/actions/finanzas";

export const dynamic = "force-dynamic";

const TYPES = [
  { value: "asset", label: "Activo" },
  { value: "liability", label: "Pasivo" },
  { value: "equity", label: "Patrimonio" },
  { value: "income", label: "Ingreso" },
  { value: "expense", label: "Gasto" },
];
const TYPE_LABEL: Record<string, string> = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));

export default async function ContabilidadPage() {
  let accounts: { id: string; code: string; name: string; type: string; _count: { transactions: number } }[] = [];
  try {
    const org = await getCurrentOrg();
    accounts = await prisma.ledgerAccount.findMany({
      where: { orgId: org.id },
      select: { id: true, code: true, name: true, type: true, _count: { select: { transactions: true } } },
      orderBy: { code: "asc" },
    });
  } catch {
    /* DB sin inicializar */
  }

  return (
    <ModulePage slug="contabilidad">
      <SectionTitle>Nueva cuenta (plan de cuentas)</SectionTitle>
      <Card className="mb-6">
        <form action={createAccount} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Field label="Código" name="code" placeholder="1000" required />
          <div className="sm:col-span-2">
            <Field label="Nombre" name="name" placeholder="Caja" required />
          </div>
          <SelectField label="Tipo" name="type" options={TYPES} defaultValue="asset" />
          <div className="sm:col-span-4">
            <SubmitButton label="Añadir cuenta" />
          </div>
        </form>
      </Card>

      <SectionTitle>Plan de cuentas</SectionTitle>
      {accounts.length === 0 ? (
        <Empty>Sin cuentas todavía. Crea la primera arriba.</Empty>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Movimientos</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-slate-700">{a.code}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{a.name}</td>
                  <td className="px-4 py-3">
                    <Badge color="blue">{TYPE_LABEL[a.type] ?? a.type}</Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{a._count.transactions}</td>
                  <td className="px-4 py-3 text-right">
                    <DeleteButton action={deleteAccount} id={a.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ModulePage>
  );
}
