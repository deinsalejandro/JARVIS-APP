import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, SelectField, SectionTitle, Empty, Badge } from "@/components/ui";
import { SubmitButton, DeleteButton } from "@/components/forms";
import { InlineSelect } from "@/components/InlineControls";
import { createDepartment, createEmployee, deleteEmployee, createTimeOff, updateTimeOffStatus } from "@/lib/actions/rrhh";

export const dynamic = "force-dynamic";

const EMP_STATUS: Record<string, "green" | "amber" | "slate"> = {
  active: "green",
  onboarding: "amber",
  inactive: "slate",
};
const TIMEOFF_STATUS = [
  { value: "pending", label: "Pendiente" },
  { value: "approved", label: "Aprobada" },
  { value: "rejected", label: "Rechazada" },
];

export default async function RrhhPage() {
  let departments: { id: string; name: string }[] = [];
  let employees: { id: string; fullName: string; position: string | null; status: string; department: { name: string } | null }[] = [];
  let timeOff: { id: string; type: string; status: string; startDate: Date; endDate: Date; employee: { fullName: string } }[] = [];
  try {
    const org = await getCurrentOrg();
    [departments, employees, timeOff] = await Promise.all([
      prisma.department.findMany({ where: { orgId: org.id }, orderBy: { name: "asc" } }),
      prisma.employee.findMany({
        where: { orgId: org.id },
        select: { id: true, fullName: true, position: true, status: true, department: { select: { name: true } } },
        orderBy: { fullName: "asc" },
        take: 100,
      }),
      prisma.timeOff.findMany({
        where: { orgId: org.id },
        select: { id: true, type: true, status: true, startDate: true, endDate: true, employee: { select: { fullName: true } } },
        orderBy: { startDate: "desc" },
        take: 50,
      }),
    ]);
  } catch {
    /* DB sin inicializar */
  }

  const deptOptions = departments.map((d) => ({ value: d.id, label: d.name }));
  const empOptions = employees.map((e) => ({ value: e.id, label: e.fullName }));

  return (
    <ModulePage slug="rrhh">
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle>Departamento</SectionTitle>
          <form action={createDepartment} className="space-y-3">
            <Field label="Nombre" name="name" placeholder="Ingeniería" required />
            <SubmitButton label="Añadir" />
          </form>
          <div className="mt-3 space-y-1">
            {departments.map((d) => (
              <p key={d.id} className="text-sm text-slate-600">• {d.name}</p>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle>Nuevo empleado</SectionTitle>
          <form action={createEmployee} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Nombre completo" name="fullName" required placeholder="Carla Ruiz" />
            <Field label="Puesto" name="position" placeholder="Backend" />
            <Field label="Email" name="email" type="email" placeholder="carla@empresa.com" />
            {deptOptions.length > 0 && (
              <SelectField label="Departamento" name="departmentId" options={deptOptions} />
            )}
            <div className="sm:col-span-2">
              <SubmitButton label="Añadir empleado" />
            </div>
          </form>
        </Card>
      </div>

      <SectionTitle>Plantilla</SectionTitle>
      {employees.length === 0 ? (
        <Empty>Sin empleados todavía.</Empty>
      ) : (
        <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Puesto</th>
                <th className="px-4 py-3">Departamento</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{e.fullName}</td>
                  <td className="px-4 py-3 text-slate-500">{e.position ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{e.department?.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge color={EMP_STATUS[e.status] ?? "slate"}>{e.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteButton action={deleteEmployee} id={e.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <SectionTitle>Ausencias y vacaciones</SectionTitle>
      {empOptions.length > 0 && (
        <Card className="mb-3">
          <form action={createTimeOff} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <SelectField label="Empleado" name="employeeId" options={empOptions} />
            <SelectField
              label="Tipo"
              name="type"
              options={[
                { value: "vacation", label: "Vacaciones" },
                { value: "sick", label: "Enfermedad" },
                { value: "personal", label: "Personal" },
              ]}
            />
            <Field label="Desde" name="startDate" type="date" />
            <Field label="Hasta" name="endDate" type="date" />
            <div className="flex items-end">
              <SubmitButton label="Registrar" />
            </div>
          </form>
        </Card>
      )}
      <div className="space-y-2">
        {timeOff.map((t) => (
          <Card key={t.id} className="!p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-700">
                {t.employee.fullName} · {t.type} ·{" "}
                {new Date(t.startDate).toLocaleDateString("es")} →{" "}
                {new Date(t.endDate).toLocaleDateString("es")}
              </p>
              <InlineSelect id={t.id} value={t.status} options={TIMEOFF_STATUS} action={updateTimeOffStatus} />
            </div>
          </Card>
        ))}
        {timeOff.length === 0 && <Empty>Sin ausencias registradas.</Empty>}
      </div>
    </ModulePage>
  );
}
