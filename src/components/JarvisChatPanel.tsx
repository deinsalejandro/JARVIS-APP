"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Bot, User } from "lucide-react";
import { useJarvisChat } from "@/lib/jarvis/useJarvisChat";

export function JarvisChatPanel() {
  const [input, setInput] = useState("");
  const { messages, loading, send } = useJarvisChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, loading]);

  return (
    <div className="flex h-[70vh] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500">
            Conversa con JARVIS para consultar métricas, crear tareas, gestionar contactos,
            negocios y más. El asistente ejecuta acciones reales sobre tus módulos.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className="flex gap-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                m.role === "user" ? "bg-slate-200 text-slate-600" : "bg-brand-600 text-white"
              }`}
            >
              {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className="whitespace-pre-wrap pt-1 text-sm text-slate-800">
              {m.content || (loading && i === messages.length - 1 ? "…" : "")}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-3 w-3 animate-spin" /> Pensando…
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setInput("");
          void send(input);
        }}
        className="flex items-center gap-2 border-t border-slate-200 p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pregunta o pide una acción a JARVIS…"
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> Enviar
        </button>
      </form>
    </div>
  );
}
