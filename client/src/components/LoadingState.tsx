
import { LoaderCircle } from "lucide-react";

export default function LoadingState({
  question,
}: {
  question: string;
}) {
  return (
    <div role="status" className="py-8">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted">
        Your question
      </p>

      <h2 className="mb-6 text-2xl font-semibold tracking-tight">
        {question}
      </h2>

      <div className="flex items-center gap-3 text-sm text-primary">
        <LoaderCircle
          size={19}
          className="animate-spin"
        />
        Finding the relevant information...
      </div>

      <div className="mt-6 animate-pulse space-y-3">
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-4/5 rounded bg-slate-200" />
        <div className="h-3 w-3/5 rounded bg-slate-200" />
      </div>
    </div>
  );
}
