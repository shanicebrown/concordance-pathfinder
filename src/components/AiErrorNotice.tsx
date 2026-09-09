import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";

/** Shown whenever an AI call fails. Never dead-ends: retry is always offered. */
export function AiErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Callout
      variant="info"
      className="mt-6 text-sm"
      icon={<AlertTriangle className="h-5 w-5 text-primary" />}
    >
      <p>{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-3">
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>
      )}
    </Callout>
  );
}
