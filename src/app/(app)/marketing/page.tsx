import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, Empty } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { InlineSelect } from "@/components/InlineControls";
import { createCampaign, updateCampaignStatus, deleteCampaign } from "@/lib/actions/marketing";

export const dynamic = "force-dynamic";

const CHANNELS = [
  { value: "email", label: "Email" },
  { value: "ads", label: "Publicidad" },
  { value: "social", label: "Redes sociales" },
  { value: "event", label: "Evento" },
];
const STATUS = [
  { value: "draft", label: "Borrador" },
  { value: "active", label: "Activa" },
  { value: "paused", label: "Pausada" },
  { value: "done", label: "Finalizada" },
];

export default async function MarketingPage() {
  let campaigns: { id: string; name: string; channel: string; status: string; budget: number }[] = [];
  try {
    const org = await getCurrentOrg();
    campaigns = await prisma.campaign.findMany({
      where: { orgId: org.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch {
    /* DB sin inicializar */
  }

  const totalBudget = campaigns.reduce((s, c) => s + c.budget, 0);

  return (
    <ModulePage slug="marketing">
      <Card className="mb-6">
        <form action={createCampaign} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Field label="Campaña" name="name" placeholder="Lanzamiento Q3" required />
          <SelectField label="Canal" name="channel" options={CHANNELS} defaultValue="email" />
          <Field label="Presupuesto" name="budget" type="number" placeholder="5000" />
          <div className="flex items-end">
            <SubmitButton label="Crear campaña" />
          </div>
        </form>
      </Card>

      <p className="mb-3 text-sm text-slate-500">
        Presupuesto total: <strong>${totalBudget.toLocaleString()}</strong>
      </p>

      {campaigns.length === 0 ? (
        <Empty>Sin campañas todavía.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => (
            <Card key={c.id}>
              <div className="mb-2 flex items-start justify-between">
                <p className="font-medium text-slate-800">{c.name}</p>
                <DeleteButton action={deleteCampaign} id={c.id} />
              </div>
              <p className="mb-3 text-xs text-slate-400">
                {c.channel} · ${c.budget.toLocaleString()}
              </p>
              <InlineSelect id={c.id} value={c.status} options={STATUS} action={updateCampaignStatus} />
            </Card>
          ))}
        </div>
      )}
    </ModulePage>
  );
}
