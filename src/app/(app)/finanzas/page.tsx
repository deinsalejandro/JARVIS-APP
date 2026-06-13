import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty, Badge } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { createTransaction, deleteTransaction } from "@/lib/actions/finanzas";

export const dynamic = "force-dynamic";

export default async function FinanzasPage() {
  let accounts: { id: string; code: string; name: string }[] = [];
  let transactions: { id: string; amount: number; kind: string; memo: string | null; date: Date; account: { name: string } }[] = [];
  try {
    const org = await getCurrentOrg();
    [accounts, transactions] = await Promise.all([
      prisma.ledgerAccount.findMany({ where: { orgId: org.id }, orderBy: { code: "asc" } }),
      prisma.transaction.findMany({
        where: { orgId: org.id },
        select: { id: true, amount: true, kind: true, memo: true, date: true, account: { select: { name: true } } },
        orderBy: { date: "desc" },
        take: 100,
      }),
    ]);
  } catch {
    /* DB sin inicializar */
  }

  const debits = transactions.filter((t) => t.kind === "debit").reduce((s, t) => s + t.amount, 0);
  const credits = transactions.filter((t) => t.kind === "credit").reduce((s, t) => s + t.amount, 0);
  const accOptions = accounts.map((a) => ({ value: a.id, label: `${a.code} · ${a.name}` }));

  return (
    <ModulePage slug="finanzas">
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-2xl font-semibold text-green-600">${debits.toLocaleString()}</p>
          <p className="text-xs text-slate-500">Ingresos (débitos)</p>
        </Card>
        <Card>
          <p className="text-2xl font-semibold text-red-600">${credits.toLocaleString()}</p>
          <p className="text-xs text-slate-500">Egresos (créditos)</p>
        </Card>
        <Card>
          <p className="text-2xl font-semibold text-slate-900">${(debits - credits).toLocaleString()}</p>
          <p className="text-xs text-slate-500">Flujo neto</p>
        </Card>
      </div>

      <SectionTitle>Registrar transacción</SectionTitle>
      {accOptions.length === 0 ? (
        <Empty>
          Crea primero una cuenta en <strong>Contabilidad</strong> para registrar transacciones.
        </Empty>
      ) : (
        <Card className="mb-4">
          <form action={createTransaction} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <SelectField label="Cuenta" name="accountId" options={accOptions} />
            <SelectField
              label="Tipo"
              name="kind"
              options={[
                { value: "debit", label: "Débito" },
                { value: "credit", label: "Crédito" },
              ]}
            />
            <Field label="Monto" name="amount" type="number" placeholder="1500" />
            <Field label="Concepto" name="memo" placeholder="Pago cliente" />
            <div className="flex items-end">
              <SubmitButton label="Registrar" />
            </div>
          </form>
        </Card>
      )}

      {transactions.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Cuenta</th>
                <th className="px-4 py-3">Concepto</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3 text-right">Monto</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{new Date(t.date).toLocaleDateString("es")}</td>
                  <td className="px-4 py-3 text-slate-700">{t.account.name}</td>
                  <td className="px-4 py-3 text-slate-500">{t.memo ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge color={t.kind === "debit" ? "green" : "red"}>{t.kind}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    ${t.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteButton action={deleteTransaction} id={t.id} />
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
