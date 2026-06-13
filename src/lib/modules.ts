import {
  LayoutDashboard,
  CheckSquare,
  MessageSquare,
  Contact2,
  TrendingUp,
  Megaphone,
  Users,
  Wallet,
  Calculator,
  Settings2,
  Building2,
  Workflow,
  Bot,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export interface ModuleDef {
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
  inspiredBy: string;
}

/** Catálogo de módulos de la plataforma — alimenta la navegación y el dashboard. */
export const MODULES: ModuleDef[] = [
  {
    slug: "dashboard",
    label: "Inicio",
    description: "Vista general de la organización y métricas clave.",
    icon: LayoutDashboard,
    inspiredBy: "Notion",
  },
  {
    slug: "tareas",
    label: "Tareas y Proyectos",
    description: "Espacios, listas, tableros Kanban, subtareas y time tracking.",
    icon: CheckSquare,
    inspiredBy: "ClickUp · Monday · Trello",
  },
  {
    slug: "chat",
    label: "Comunicación",
    description: "Canales, mensajes directos, hilos y menciones.",
    icon: MessageSquare,
    inspiredBy: "Slack",
  },
  {
    slug: "crm",
    label: "CRM",
    description: "Contactos, empresas, negocios y pipeline de ventas.",
    icon: Contact2,
    inspiredBy: "HubSpot · Salesforce",
  },
  {
    slug: "ventas",
    label: "Ventas",
    description: "Productos, cotizaciones, facturación y metas.",
    icon: TrendingUp,
    inspiredBy: "Salesforce · Apollo",
  },
  {
    slug: "marketing",
    label: "Marketing",
    description: "Campañas, segmentos, email marketing y funnels.",
    icon: Megaphone,
    inspiredBy: "HubSpot",
  },
  {
    slug: "rrhh",
    label: "Recursos Humanos",
    description: "Empleados, departamentos, ausencias y onboarding.",
    icon: Users,
    inspiredBy: "Hubstaff",
  },
  {
    slug: "finanzas",
    label: "Finanzas",
    description: "Presupuestos, flujo de caja, cuentas y transacciones.",
    icon: Wallet,
    inspiredBy: "QuickBooks",
  },
  {
    slug: "contabilidad",
    label: "Contabilidad",
    description: "Plan de cuentas, asientos, conciliación e impuestos.",
    icon: Calculator,
    inspiredBy: "QuickBooks",
  },
  {
    slug: "operaciones",
    label: "Operaciones",
    description: "Procesos, SOPs, inventario y proveedores.",
    icon: Settings2,
    inspiredBy: "Notion · monday",
  },
  {
    slug: "coworking",
    label: "Coworking",
    description: "Ubicaciones, salas, escritorios, reservas y membresías.",
    icon: Building2,
    inspiredBy: "OfficeRnD",
  },
  {
    slug: "automatizaciones",
    label: "Automatizaciones",
    description: "Workflows entre módulos e integraciones externas.",
    icon: Workflow,
    inspiredBy: "n8n",
  },
  {
    slug: "administracion",
    label: "Administración",
    description: "Usuarios, roles, integraciones y configuración de la organización.",
    icon: ShieldCheck,
    inspiredBy: "Workspace admin",
  },
  {
    slug: "jarvis",
    label: "Asistente JARVIS",
    description: "Asistente de IA que opera sobre todos los módulos.",
    icon: Bot,
    inspiredBy: "IA (Claude)",
  },
];

export const MODULE_BY_SLUG = Object.fromEntries(
  MODULES.map((m) => [m.slug, m]),
) as Record<string, ModuleDef>;
