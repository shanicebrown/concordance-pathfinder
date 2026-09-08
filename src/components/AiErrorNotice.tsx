import { AlertTriangle, RefreshCw } from "lucide-react";

/** Shown whenever an AI call fails. Never dead-ends: work is saved, retry offered. */
export function AiErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mt-6 flex gap-3 border border-border bg-secondary p-4 text-sm">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div>
        <p>{message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="mt-3 inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm font-medium">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        )}
      </div>
    </div>
  );
}
