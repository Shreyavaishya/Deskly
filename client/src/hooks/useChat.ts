
"use client";

import { useRef, useState } from "react";
import { askDeskly } from "@/lib/api";
import type { ChatMessage } from "@/types/chat";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingQuestion, setPendingQuestion] = useState("");
  const busy = useRef(false);

  async function sendQuestion(question: string) {
    const text = question.trim();

    if (!text || busy.current) return;

    busy.current = true;
    setLoading(true);
    setError("");
    setPendingQuestion(text);

    try {
      const response = await askDeskly(text);

      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          question: text,
          response,
        },
      ]);

      setPendingQuestion("");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  function resetChat() {
    if (busy.current) return;

    setMessages([]);
    setError("");
    setPendingQuestion("");
  }

  return {
    messages,
    loading,
    error,
    pendingQuestion,
    sendQuestion,
    resetChat,
  };
}
