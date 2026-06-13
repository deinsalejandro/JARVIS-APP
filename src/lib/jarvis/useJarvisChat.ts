"use client";

import { useState } from "react";

export interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

/** Hook compartido para conversar con JARVIS vía streaming (/api/jarvis). */
export function useJarvisChat() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(false);

  function appendToLast(chunk: string) {
    setMessages((m) => {
      const copy = [...m];
      const last = copy[copy.length - 1];
      if (last?.role === "assistant") {
        copy[copy.length - 1] = { ...last, content: last.content + chunk };
      }
      return copy;
    });
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const next: ChatMsg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setLoading(true);
    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/jarvis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      if (!res.ok || !res.body) {
        appendToLast(`\n${(await res.text()) || "No se pudo contactar al asistente."}`);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        appendToLast(decoder.decode(value, { stream: true }));
      }
    } catch (e) {
      appendToLast(`\n⚠️ ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  return { messages, loading, send };
}
