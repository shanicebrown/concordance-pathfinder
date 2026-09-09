import * as React from "react";

import { cn } from "@/lib/utils";
import { control, focusRing, radius } from "@/styles/tokens";

/** The one single-line input. Square, 48px tall, always focus-visible. */
export const inputClasses = cn(
  radius.none,
  control.large,
  focusRing,
  "w-full border border-input bg-background px-3 text-base",
  "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60",
);

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} type={type} className={cn(inputClasses, className)} {...props} />
  ),
);
Input.displayName = "Input";

export { Input };
