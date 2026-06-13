import Link from "next/link";
import { prisma, getCurrentOrg } from "@/lib/db";
import { ModulePage } from "@/components/ModulePage";
import { Card, Field, Empty } from "@/components/ui";
import { SubmitButton } from "@/components/forms";
import { createChannel, postMessage } from "@/lib/actions/chat";
import { Hash } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ChatPage({
  searchParams,
}: {
  searchParams: { c?: string };
}) {
  let channels: { id: string; name: string }[] = [];
  let messages: { id: string; body: string; createdAt: Date }[] = [];
  let activeId = searchParams.c ?? "";

  try {
    const org = await getCurrentOrg();
    channels = await prisma.channel.findMany({
      where: { workspace: { orgId: org.id } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    if (!activeId && channels[0]) activeId = channels[0].id;
    if (activeId) {
      messages = await prisma.message.findMany({
        where: { channelId: activeId },
        select: { id: true, body: true, createdAt: true },
        orderBy: { createdAt: "asc" },
        take: 100,
      });
    }
  } catch {
    /* DB sin inicializar */
  }

  const post = postMessage.bind(null, activeId);

  return (
    <ModulePage slug="chat">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Card className="!p-3">
            <form action={createChannel} className="mb-3 space-y-2">
              <Field label="Nuevo canal" name="name" placeholder="general" required />
              <SubmitButton label="Crear canal" />
            </form>
            <div className="space-y-1">
              {channels.map((ch) => (
                <Link
                  key={ch.id}
                  href={`/chat?c=${ch.id}`}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                    ch.id === activeId
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Hash className="h-4 w-4" /> {ch.name}
                </Link>
              ))}
              {channels.length === 0 && (
                <p className="px-2 py-3 text-xs text-slate-400">Crea tu primer canal.</p>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {activeId ? (
            <Card className="flex h-[60vh] flex-col !p-0">
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {messages.map((m) => (
                  <div key={m.id} className="text-sm">
                    <span className="text-slate-800">{m.body}</span>
                    <span className="ml-2 text-xs text-slate-300">
                      {new Date(m.createdAt).toLocaleTimeString("es", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
                {messages.length === 0 && (
                  <p className="text-sm text-slate-400">No hay mensajes en este canal.</p>
                )}
              </div>
              <form action={post} className="flex items-center gap-2 border-t border-slate-200 p-3">
                <input
                  name="body"
                  placeholder="Escribe un mensaje…"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
                />
                <SubmitButton label="Enviar" />
              </form>
            </Card>
          ) : (
            <Empty>Selecciona o crea un canal para empezar a conversar.</Empty>
          )}
        </div>
      </div>
    </ModulePage>
  );
}
