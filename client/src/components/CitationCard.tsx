
"use client";

import { FileText, ChevronDown } from "lucide-react";
import type { Citation } from "@/types/chat";

export default function CitationCard({
  citation,
}: {
  citation: Citation;
}) {
  return (
    <details className="group rounded-xl border border-border bg-surface transition-colors hover:border-blue-300">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <FileText size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {citation.title}
          </p>

          <p className="mt-1 text-xs text-muted">
            {citation.section}
          </p>
        </div>

        <ChevronDown
          size={16}
          className="shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>

      <div className="space-y-2 border-t border-border px-4 py-3 text-xs text-muted">
        <p>
          Source:{" "}
          <span className="break-all font-mono">
            {citation.source}
          </span>
        </p>

        <p>
          Retrieval similarity:{" "}
          {citation.similarity.toFixed(3)}
        </p>
      </div>
    </details>
  );
}
