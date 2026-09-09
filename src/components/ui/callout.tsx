import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { padding, radius } from "@/styles/tokens";

/**
 * The one callout. A left rule plus a wash — used for notes, warnings, errors
 * and confirmations, so those four never drift apart visually.
 */
const calloutVariants = cva(cn(radius.none, "border-l-4", padding.sm), {
  variants: {
    variant: {
      info: "border-primary bg-secondary",
      action: "border-cta bg-secondary",
      error: "border-destructive bg-destructive/5",
      success: "border-primary bg-secondary font-medium",
    },
  },
  defaultVariants: { variant: "info" },
});

export interface CalloutProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof calloutVariants> {
  /** Optional icon rendered before the copy. */
  icon?: React.ReactNode;
}

export function Callout({ className, variant, icon, children, ...props }: CalloutProps) {
  return (
    <div className={cn(calloutVariants({ variant }), className)} {...props}>
      {icon ? (
        <div className="flex items-start gap-3">
          <span className="mt-0.5 shrink-0" aria-hidden>
            {icon}
          </span>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export { calloutVariants };
