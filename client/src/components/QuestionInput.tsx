
"use client";

import { ArrowUpRight, Mic } from "lucide-react";

interface QuestionInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  onVoice?: () => void;
  listening?: boolean;
}

export default function QuestionInput({
  value,
  onChange,
  onSubmit,
  loading = false,
  onVoice,
  listening = false,
}: QuestionInputProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (value.trim() && !loading) {
          onSubmit();
        }
      }}
      className="rounded-2xl border border-border bg-surface p-4 shadow-[0_8px_40px_rgba(23,37,84,0.04)] transition-all focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/5 sm:p-5"
    >
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();

            if (value.trim() && !loading) {
              onSubmit();
            }
          }
        }}
        placeholder="What would you like to know today?"
        aria-label="Ask Deskly a question"
        rows={2}
        maxLength={2000}
        className="w-full resize-none bg-transparent p-2 text-base leading-relaxed placeholder:text-slate-400 focus:outline-none"
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onVoice}
          disabled={!onVoice || loading}
          aria-label="Ask using voice"
          title={onVoice ? "Ask using voice" : "Voice coming soon"}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors disabled:opacity-40 ${
            listening
              ? "bg-red-50 text-red-600"
              : "text-muted hover:bg-surface-secondary"
          }`}
        >
          <Mic size={18} />

          <span className="hidden sm:inline">
            {listening ? "Listening..." : "Ask with voice"}
          </span>
        </button>

        <button
          type="submit"
          disabled={!value.trim() || loading}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
        >
          {loading ? "Thinking..." : "Ask Deskly"}
          <ArrowUpRight size={17} />
        </button>
      </div>
    </form>
  );
}
