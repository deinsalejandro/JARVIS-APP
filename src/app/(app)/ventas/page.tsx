import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { InlineSelect } from "@/components/InlineControls";
import { createProduct, deleteProduct, createInvoice, updateInvoiceStatus, deleteInvoice } from "@/lib/actions/ventas";
import { createDeal, updateDealStage, deleteDeal } from "@/lib/actions/crm";

export const dynamic = "force-dynamic";

const DEAL_STAGES = [
  { value: "Prospecto", label: "Prospecto" },
  { value: "Calificado", label: "Calificado" },
  { value: "Propuesta", label: "Propuesta" },
  { value: "Cierre", label: "Cierre" },
  { value: "Ganado", label: "Ganado" },
  { value: "Perdido", label: "Perdido" },
];
const INVOICE_STATUS = [
  { value: "draft", label: "Borrador" },
  { value: "sent", label: "Enviada" },
  { value: "paid", label: "Pagada" },
  { value: "overdue", label: "Vencida" },
];

export default async function VentasPage() {
  let products: { id: string; name: string; sku: string | null; price: number; currency: string }[] = [];
  let invoices: { id: string; number: string; total: number; status: string }[] = [];
  let deals: { id: string; title: string; amount: number; stage: string }[] = [];
  try {
    const org = await getCurrentOrg();
    [products, invoices, deals] = await Promise.all([
      prisma.product.findMany({ where: { orgId: org.id }, orderBy: { name: "asc" }, take: 100 }),
      prisma.invoice.findMany({ where: { orgId: org.id }, orderBy: { createdAt: "desc" }, take: 100 }),
      prisma.deal.findMany({ where: { orgId: org.id }, orderBy: { createdAt: "desc" }, take: 100 }),
    ]);
  } catch {
    /* DB sin inicializar */
  }

  const pipelineValue = deals.filter((d) => d.stage !== "Perdido").reduce((s, d) => s + d.amount, 0);

  return (
    <ModulePage slug="ventas">
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionTitle>Pipeline de negocios · ${pipelineValue.toLocaleString()}</SectionTitle>
          <Card className="mb-3">
            <form action={createDeal} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Field label="Negocio" name="title" placeholder="Acme - Plan Pro" required />
              </div>
              <Field label="Monto" name="amount" type="number" placeholder="6000" />
              <div className="sm:col-span-3">
                <SubmitButton label="Crear negocio" />
              </div>
            </form>
          </Card>
          <div className="space-y-2">
            {deals.map((d) => (
              <Card key={d.id} className="!p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{d.title}</p>
                    <p className="text-xs text-slate-400">${d.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <InlineSelect id={d.id} value={d.stage} options={DEAL_STAGES} action={updateDealStage} />
                    <DeleteButton action={deleteDeal} id={d.id} />
                  </div>
                </div>
              </Card>
            ))}
            {deals.length === 0 && <Empty>Sin negocios todavía.</Empty>}
          </div>
        </div>

        <div>
          <SectionTitle>Productos</SectionTitle>
          <Card className="mb-3">
            <form action={createProduct} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Field label="Producto" name="name" placeholder="Plan Pro" required />
              </div>
              <Field label="Precio" name="price" type="number" placeholder="49" />
              <div className="sm:col-span-3">
                <SubmitButton label="Añadir producto" />
              </div>
            </form>
          </Card>
          <div className="space-y-2">
            {products.map((p) => (
              <Card key={p.id} className="!p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-800">{p.name}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500">
                      {p.currency} {p.price.toLocaleString()}
                    </span>
                    <DeleteButton action={deleteProduct} id={p.id} />
                  </div>
                </div>
              </Card>
            ))}
            {products.length === 0 && <Empty>Sin productos todavía.</Empty>}
          </div>
        </div>
      </div>

      <SectionTitle>Facturas</SectionTitle>
      <Card className="mb-3">
        <form action={createInvoice} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Field label="Número" name="number" placeholder="F-0001" required />
          <Field label="Total" name="total" type="number" placeholder="1500" />
          <SelectField label="Estado" name="status" options={INVOICE_STATUS} defaultValue="draft" />
          <div className="flex items-end">
            <SubmitButton label="Crear factura" />
          </div>
        </form>
      </Card>
      {invoices.length === 0 ? (
        <Empty>Sin facturas todavía.</Empty>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Número</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{inv.number}</td>
                  <td className="px-4 py-3 text-slate-500">${inv.total.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <InlineSelect id={inv.id} value={inv.status} options={INVOICE_STATUS} action={updateInvoiceStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteButton action={deleteInvoice} id={inv.id} />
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
