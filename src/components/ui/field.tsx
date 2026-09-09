import * as React from "react";

import { cn } from "@/lib/utils";
import { Input, type InputProps } from "@/components/ui/input";
import { Textarea, type TextareaProps } from "@/components/ui/textarea";

/**
 * A labelled control. Using this instead of a bare `<label>` next to an input
 * is what guarantees the label is actually associated with the field, which
 * matters for anyone using a screen reader.
 */
export function Field({
  label,
  hint,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Labelled single-line input. */
export function TextField({
  label,
  hint,
  id,
  className,
  ...props
}: InputProps & { label: string; hint?: React.ReactNode }) {
  const auto = React.useId();
  const fieldId = id ?? auto;
  return (
    <Field label={label} hint={hint} htmlFor={fieldId} className={className}>
      <Input id={fieldId} {...props} />
    </Field>
  );
}

/** Labelled multi-line input. */
export function TextAreaField({
  label,
  hint,
  id,
  className,
  ...props
}: TextareaProps & { label: string; hint?: React.ReactNode }) {
  const auto = React.useId();
  const fieldId = id ?? auto;
  return (
    <Field label={label} hint={hint} htmlFor={fieldId} className={className}>
      <Textarea id={fieldId} {...props} />
    </Field>
  );
}
