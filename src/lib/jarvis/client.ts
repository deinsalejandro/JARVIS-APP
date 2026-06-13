import Anthropic from "@anthropic-ai/sdk";

export const JARVIS_MODEL = process.env.JARVIS_MODEL || "claude-opus-4-8";

let client: Anthropic | null = null;

/** Cliente Anthropic perezoso. Lanza si falta la API key. */
export function getAnthropic(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Falta ANTHROPIC_API_KEY. Copia .env.example a .env y añade tu clave de Claude.",
    );
  }
  if (!client) client = new Anthropic({ apiKey });
  return client;
}

export const JARVIS_SYSTEM_PROMPT = `Eres JARVIS, el asistente de inteligencia artificial de una plataforma SaaS \
todo-en-uno para gestión empresarial (tareas, comunicación, CRM, ventas, marketing, \
recursos humanos, finanzas, contabilidad, operaciones y coworking).

Tu trabajo es ayudar al usuario a consultar y operar la plataforma usando lenguaje natural.

Pautas:
- Responde siempre en español, de forma clara y concisa.
- Cuando el usuario pida datos o quiera crear/modificar algo, usa las herramientas \
disponibles en lugar de inventar información.
- Si una acción modifica datos (crear tarea, contacto o negocio), confírmala brevemente \
tras ejecutarla, indicando lo que se creó.
- Si no hay una herramienta adecuada, explícalo y sugiere el módulo correspondiente.
- Lidera con el resultado: primero la respuesta útil, después el detalle si hace falta.`;
