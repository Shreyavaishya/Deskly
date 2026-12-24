"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

import {
  Sparkles,
  Copy,
  Check,
  ShieldAlert,
  CircleHelp,
  Info,
  AlertCircle,
  Clock,
  Volume2,
  Square,
} from "lucide-react";

import CitationCard from "./CitationCard";
import type { ChatMessage } from "@/types/chat";

export default function AnswerPanel({
  message,
}: {
  message: ChatMessage;
}) {
  const [copied, setCopied] = useState(false);

  const [speaking, setSpeaking] = useState(false);
    const utteranceRef =
    useRef<SpeechSynthesisUtterance | null>(null);

    useEffect(() => {
    return () => {
        if (utteranceRef.current) {
        window.speechSynthesis?.cancel();
        }
    };
    }, []);

  const { response } = message;

  const statusConfig = {
    answered: {
      label: "Deskly",
      icon: Sparkles,
      color: "text-primary",
    },
    blocked: {
      label: "Request blocked",
      icon: ShieldAlert,
      color: "text-red-600",
    },
    unanswerable: {
      label: "Insufficient information",
      icon: CircleHelp,
      color: "text-amber-600",
    },
    out_of_scope: {
      label: "Outside workspace scope",
      icon: Info,
      color: "text-muted",
    },
    error: {
      label: "Unable to retrieve information",
      icon: AlertCircle,
      color: "text-red-600",
    },
  };

  const config = statusConfig[response.status];
  const StatusIcon = config.icon;

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(response.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }


function speakAnswer() {
  if (!("speechSynthesis" in window)) {
    return;
  }

  const synthesis = window.speechSynthesis;

  if (speaking) {
    synthesis.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
    return;
  }

  synthesis.cancel();

  const cleanText = response.answer
    .replace(/[*#`_]/g, "")
    .trim();

  const utterance =
    new SpeechSynthesisUtterance(cleanText);

  utterance.lang = "en-IN";
  utterance.rate = 0.95;
  utterance.pitch = 1;

  utterance.onend = () => {
    setSpeaking(false);
    utteranceRef.current = null;
  };

  utterance.onerror = () => {
    setSpeaking(false);
    utteranceRef.current = null;
  };

  utteranceRef.current = utterance;
  setSpeaking(true);
  synthesis.speak(utterance);
}

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="border-b border-border py-8"
    >
      <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted">
        Your question
      </p>

      <h2 className="mb-7 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
        {message.question}
      </h2>

      <div className="mb-4 flex items-center justify-between">
        <div className={`flex items-center gap-2 ${config.color}`}>
          <StatusIcon size={20} />
          <span className="text-sm font-semibold">
            {config.label}
          </span>
        </div>

                
        <div className="flex items-center gap-1">
        <button
            onClick={speakAnswer}
            title={speaking ? "Stop reading" : "Read aloud"}
            aria-label={speaking ? "Stop reading" : "Read aloud"}
            aria-pressed={speaking}
            className={`rounded-lg p-2 transition-colors ${
            speaking
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-surface-secondary"
            }`}
        >
            {speaking ? (
            <Square size={17} />
            ) : (
            <Volume2 size={17} />
            )}
        </button>

        <button
            onClick={copyAnswer}
            title="Copy answer"
            aria-label="Copy answer"
            className="rounded-lg p-2 text-muted hover:bg-surface-secondary"
        >
            {copied ? (
            <Check size={17} />
            ) : (
            <Copy size={17} />
            )}
        </button>
        </div>

      </div>

      <div className="space-y-4 text-base leading-8 text-slate-700 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:font-semibold">
        <ReactMarkdown skipHtml>
          {response.answer}
        </ReactMarkdown>
      </div>

      {response.citations.length > 0 && (
        <section className="mt-7">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted">
            Policy sources · {response.citations.length}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {response.citations.map((citation) => (
              <CitationCard
                key={citation.id}
                citation={citation}
              />
            ))}
          </div>
        </section>
      )}

      <div className="mt-5 flex items-center gap-1.5 text-xs text-muted">
        <Clock size={13} />
        {(response.responseTimeMs / 1000).toFixed(2)}s
      </div>
    </motion.article>
  );
}
