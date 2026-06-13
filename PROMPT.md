# PROMPT MAESTRO — Plataforma SaaS "JARVIS"

> Este documento es el **prompt de construcción** de la plataforma. Describe de forma
> completa y accionable qué se debe construir, con qué arquitectura y bajo qué criterios
> de calidad. Sirve tanto como especificación de producto como prompt para agentes de IA
> que continúen el desarrollo.

---

## 1. Visión

Construir **JARVIS**, una plataforma SaaS multi-tenant todo-en-uno para gestión integral
de empresas y espacios de trabajo, que combine lo mejor de:

- **ClickUp / Monday / Trello / Notion** → gestión de tareas, proyectos, documentos y wikis.
- **Slack** → comunicación en tiempo real (canales, mensajes directos, hilos).
- **HubSpot / Salesforce** → CRM, pipeline de ventas, contactos y empresas.
- **Apollo** → prospección y enriquecimiento de leads, secuencias de outreach.
- **Hubstaff** → control de tiempo, productividad y nóminas por horas.
- **n8n** → automatizaciones y workflows entre módulos e integraciones externas.
- **Gestión de coworking/oficinas** → reserva de espacios, salas, escritorios y membresías.

Todo orquestado por un **asistente de inteligencia artificial (JARVIS)** transversal,
capaz de leer y actuar sobre cualquier módulo mediante lenguaje natural.

## 2. Módulos funcionales

1. **Tareas y Proyectos** — espacios, listas, tableros (Kanban), tareas, subtareas,
   dependencias, estados personalizados, etiquetas, prioridades, time tracking.
2. **Comunicación (Chat)** — workspaces, canales públicos/privados, mensajes directos,
   hilos, menciones, reacciones, archivos.
3. **CRM** — contactos, empresas, negocios (deals), pipelines, actividades, notas.
4. **Ventas** — cotizaciones, productos, pedidos, facturación, embudos, metas (quotas).
5. **Marketing** — campañas, segmentos, formularios, landing pages, email marketing,
   métricas de funnel.
6. **Recursos Humanos** — empleados, departamentos, ausencias/vacaciones, onboarding,
   evaluaciones, documentos.
7. **Finanzas** — presupuestos, flujo de caja, cuentas, transacciones, reportes.
8. **Contabilidad** — plan de cuentas, asientos, conciliación, impuestos.
9. **Operaciones** — procesos, SOPs, inventario básico, proveedores.
10. **Administración** — gestión de usuarios, roles, permisos, facturación del SaaS,
    configuración de la organización.
11. **Coworking / Oficinas** — ubicaciones, salas, escritorios, reservas, membresías,
    check-in/check-out, ocupación.
12. **Automatizaciones (Workflows)** — disparadores, condiciones y acciones entre módulos
    e integraciones (estilo n8n).
13. **Asistente JARVIS (IA)** — chat conversacional con uso de herramientas (tool use)
    para consultar y modificar datos de todos los módulos.

## 3. Arquitectura técnica

- **Frontend + Backend:** Next.js 14 (App Router) + TypeScript. Un único despliegue
  full-stack (Server Components + Route Handlers).
- **UI:** Tailwind CSS, diseño limpio tipo dashboard con barra lateral de módulos.
- **Base de datos:** PostgreSQL en producción (SQLite en desarrollo) vía **Prisma ORM**.
- **Multi-tenancy:** todas las entidades de negocio cuelgan de una `Organization`.
- **Autenticación:** sesiones con JWT / proveedor OAuth (Google, Microsoft) — extensible.
- **IA:** API de Claude (`claude-opus-4-8`) vía el SDK oficial `@anthropic-ai/sdk`, con
  *adaptive thinking*, *streaming* y *tool use* para que JARVIS opere sobre los módulos.
- **Integraciones externas:** Slack, ClickUp, Google (Drive, Calendar, Gmail), Canva, etc.
  mediante conectores en `src/lib/integrations/`.

## 4. Modelo de datos (núcleo)

`Organization` → `User`/`Membership` (roles), `Workspace`, `Space`, `TaskList`, `Task`,
`Channel`, `Message`, `Contact`, `Company`, `Deal`, `Pipeline`, `Product`, `Invoice`,
`Campaign`, `Employee`, `Department`, `TimeOff`, `Account`, `Transaction`, `Location`,
`Room`, `Desk`, `Booking`, `Workflow`, `AutomationRun`, `AssistantThread`,
`AssistantMessage`.

## 5. El asistente JARVIS (requisito central)

- Chat flotante disponible en toda la app + página de chat dedicada.
- Modelo: `claude-opus-4-8`, `thinking: { type: "adaptive" }`, respuesta en *streaming*.
- **Tool use**: herramientas como `create_task`, `list_tasks`, `create_contact`,
  `create_deal`, `book_room`, `send_message`, `query_metrics`, etc. El asistente decide
  qué herramienta llamar; el backend la ejecuta sobre Prisma y devuelve el resultado.
- Contexto de la organización y del usuario inyectado en el *system prompt*.
- Memoria conversacional por hilo (`AssistantThread` / `AssistantMessage`).

## 6. Criterios de calidad

- El proyecto debe **arrancar** con `npm install && npm run dev`.
- Tipado estricto, sin `any` innecesarios.
- Componentes reutilizables; nada de duplicación entre módulos.
- Variables sensibles solo en `.env` (nunca en el repositorio).
- Código y UI en **español** (audiencia hispanohablante).

## 7. Roadmap de ejecución

1. **Fase 0 — Scaffold (este repo):** estructura del proyecto, dashboard con todos los
   módulos navegables, esquema Prisma del núcleo y asistente JARVIS conectado a Claude.
2. **Fase 1 — Tareas + CRM + Chat:** CRUD real con persistencia y vistas Kanban/tabla.
3. **Fase 2 — Ventas, Marketing, RRHH, Finanzas, Contabilidad, Operaciones.**
4. **Fase 3 — Coworking + Automatizaciones (workflows) + integraciones externas.**
5. **Fase 4 — Roles/permisos finos, facturación del SaaS, analítica y reportes.**

---

*Ejecutar este prompt = construir, como mínimo, la Fase 0 funcionando de extremo a extremo.*
