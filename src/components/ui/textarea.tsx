import * as React from "react";

import { cn } from "@/lib/utils";
import { focusRing, radius } from "@/styles/tokens";

/** The one multi-line input. Same border, focus ring and type size as Input. */
export const textareaClasses = cn(
  radius.none,
  focusRing,
  "w-full border border-input bg-background px-3 py-2 text-base",
  "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60",
);

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 3, ...props }, ref) => (
    <textarea ref={ref} rows={rows} className={cn(textareaClasses, className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export { Textarea };
