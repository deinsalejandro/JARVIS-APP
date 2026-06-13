# JARVIS — Plataforma SaaS todo-en-uno

Plataforma SaaS multi-tenant que combina **gestión de tareas** (ClickUp/Monday/Trello),
**comunicación** (Slack), **CRM** (HubSpot/Salesforce), **ventas** (Apollo), **marketing**,
**recursos humanos** (Hubstaff), **finanzas**, **contabilidad**, **operaciones**,
**coworking** y **automatizaciones** (n8n) — todo orquestado por un **asistente de
inteligencia artificial (JARVIS)** construido sobre Claude.

> El documento [`PROMPT.md`](./PROMPT.md) contiene el **prompt maestro** que especifica la
> plataforma completa. Este repositorio es la **ejecución de la Fase 0** de ese prompt.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** para la interfaz
- **Prisma ORM** (SQLite en desarrollo, PostgreSQL en producción)
- **Claude** (`claude-opus-4-8`) vía `@anthropic-ai/sdk` — asistente con *tool use* y *streaming*

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
#   → añade tu ANTHROPIC_API_KEY (https://console.anthropic.com)

# 3. Crear la base de datos y cargar datos de ejemplo
npm run db:push
npm run db:seed

# 4. Arrancar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## El asistente JARVIS

JARVIS está disponible como **widget flotante** en toda la app y como **página dedicada**
(`/jarvis`). Conversa en lenguaje natural y ejecuta acciones reales sobre la base de datos
mediante *tool use*. Ejemplos:

- *"Dame un resumen de la organización"*
- *"Crea una tarea: preparar propuesta para Acme con prioridad alta"*
- *"Añade el contacto Ana Pérez, ana@empresa.com, cargo CEO"*
- *"Crea un negocio: Acme Enterprise por 24000"*
- *"¿Qué salas de coworking hay disponibles?"*

Las herramientas viven en [`src/lib/jarvis/tools.ts`](./src/lib/jarvis/tools.ts) y el
endpoint con el bucle agéntico en [`src/app/api/jarvis/route.ts`](./src/app/api/jarvis/route.ts).

## Estructura

```
src/
├── app/
│   ├── (app)/              # área con barra lateral + asistente
│   │   ├── dashboard/      # inicio con métricas
│   │   ├── tareas/         # Kanban (datos reales)
│   │   ├── crm/            # tabla de contactos (datos reales)
│   │   ├── coworking/      # salas (datos reales)
│   │   └── …               # resto de módulos
│   └── api/jarvis/         # endpoint del asistente (streaming + tool use)
├── components/             # Sidebar, asistente, plantillas de módulo
└── lib/
    ├── db.ts               # cliente Prisma + organización activa
    ├── modules.ts          # catálogo de módulos / navegación
    └── jarvis/             # cliente Claude, herramientas y hook de chat
prisma/
├── schema.prisma           # modelo de datos de todos los módulos
└── seed.ts                 # datos de ejemplo
```

## Roadmap

Ver [`PROMPT.md`](./PROMPT.md) §7. La Fase 0 (este repo) entrega el dashboard con todos los
módulos navegables, el modelo de datos del núcleo y el asistente JARVIS funcionando de
extremo a extremo. Las siguientes fases incorporan el CRUD completo módulo a módulo, las
automatizaciones y las integraciones externas (Slack, ClickUp, Google, etc.).

## Despliegue

La guía detallada de instalación y despliegue (Docker, manual, integraciones) está en
[`Guía de Instalación y Despliegue de JARVIS.md`](./Gu%C3%ADa%20de%20Instalaci%C3%B3n%20y%20Despliegue%20de%20JARVIS.md).

## Licencia

[MIT](./LICENSE).
