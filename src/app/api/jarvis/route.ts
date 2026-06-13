import type Anthropic from "@anthropic-ai/sdk";
import { getCurrentOrg } from "@/lib/db";
import {
  getAnthropic,
  JARVIS_MODEL,
  JARVIS_SYSTEM_PROMPT,
} from "@/lib/jarvis/client";
import { TOOL_DEFS, runTool } from "@/lib/jarvis/tools";

export const runtime = "nodejs";
export const maxDuration = 60;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * POST /api/jarvis
 * Recibe { messages: ChatMessage[] } y devuelve la respuesta de JARVIS en
 * streaming (texto plano). Ejecuta un bucle agéntico manual con tool use.
 */
export async function POST(req: Request) {
  let anthropic: Anthropic;
  try {
    anthropic = getAnthropic();
  } catch (e) {
    return new Response((e as Error).message, { status: 503 });
  }

  const body = (await req.json()) as { messages?: ChatMessage[] };
  const incoming = body.messages ?? [];

  const org = await getCurrentOrg();
  const ctx = { orgId: org.id };

  const messages: Anthropic.MessageParam[] = incoming.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        // Bucle agéntico: continúa mientras Claude solicite herramientas.
        for (let turn = 0; turn < 6; turn++) {
          const run = anthropic.messages.stream({
            model: JARVIS_MODEL,
            max_tokens: 4096,
            thinking: { type: "adaptive" },
            system: JARVIS_SYSTEM_PROMPT,
            tools: TOOL_DEFS,
            messages,
          });

          run.on("text", (delta) => {
            controller.enqueue(encoder.encode(delta));
          });

          const final = await run.finalMessage();

          if (final.stop_reason !== "tool_use") break;

          // Ejecutar las herramientas solicitadas y devolver los resultados.
          messages.push({ role: "assistant", content: final.content });

          const toolResults: Anthropic.ToolResultBlockParam[] = [];
          for (const block of final.content) {
            if (block.type !== "tool_use") continue;
            let result: unknown;
            try {
              result = await runTool(
                block.name,
                block.input as Record<string, unknown>,
                ctx,
              );
            } catch (err) {
              result = { error: (err as Error).message };
            }
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              content: JSON.stringify(result),
            });
          }
          messages.push({ role: "user", content: toolResults });
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(`\n\n⚠️ Error del asistente: ${(err as Error).message}`),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
