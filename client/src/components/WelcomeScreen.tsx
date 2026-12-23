
"use client";

import { motion, useReducedMotion } from "framer-motion";

import {
  ArrowUpRight,
  BookOpen,
  Database,
  ShieldCheck,
} from "lucide-react";

import QuestionInput from "./QuestionInput";

const suggestions = [
  {
    label: "My leave balance",
    question: "How many leave days do I have remaining?",
  },
  {
    label: "Reset my password",
    question: "How do I reset my password?",
  },
  {
    label: "Remote work policy",
    question: "What is the company remote work policy?",
  },
  {
    label: "VPN issues",
    question: "How do I troubleshoot VPN connection issues?",
  },
];

interface WelcomeScreenProps {
  question: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export default function WelcomeScreen({
  question,
  onChange,
  onSubmit,
}: WelcomeScreenProps) {
  const reduceMotion = useReducedMotion();

  return (
    <main
      id="assistant"
      className="mx-auto w-full max-w-7xl px-6 lg:px-12"
    >
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.45 }}
        className="max-w-4xl pb-16 pt-20 sm:pt-28 lg:pt-32"
      >
        <div className="mb-7 flex items-center gap-2.5">
          <span className="size-2 rounded-full bg-primary" />

          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.17em] text-muted sm:text-xs">
            Your intelligent workplace assistant
          </span>
        </div>

        <h1 className="text-[clamp(3rem,7.5vw,6.5rem)] font-semibold leading-[0.99] tracking-[-0.065em]">
          Less searching.
          <br />
          <span className="text-primary">
            More working.
          </span>
        </h1>

        <p className="mb-10 mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          From leave balances to IT troubleshooting.
          Get the answers you need, backed by company
          policies.
        </p>

        <div className="max-w-3xl">
          <QuestionInput
            value={question}
            onChange={onChange}
            onSubmit={onSubmit}
          />

          <div className="mt-7">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
              Popular questions
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => onChange(item.question)}
                  className="group flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-xs font-medium transition-colors hover:border-blue-300 hover:bg-primary-soft hover:text-primary sm:text-sm"
                >
                  {item.label}

                  <ArrowUpRight
                    size={13}
                    className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      <section
        id="capabilities"
        className="grid gap-8 border-t border-border py-8 sm:grid-cols-3"
      >
        <div className="flex items-start gap-3">
          <BookOpen size={21} className="mt-0.5 text-primary" />

          <div>
            <p className="text-sm font-medium">
              Grounded in company policies
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Answers backed by relevant sources.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ShieldCheck size={21} className="mt-0.5 text-primary" />

          <div>
            <p className="text-sm font-medium">
              Privacy-conscious by design
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Sensitive information redaction.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Database size={21} className="mt-0.5 text-primary" />

          <div>
            <p className="text-sm font-medium">
              Connected employee data
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Employee records retrieved through MCP.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
