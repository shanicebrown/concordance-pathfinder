import * as React from "react";

import { cn } from "@/lib/utils";
import { measure, shellPadding, shellWidth } from "@/styles/tokens";
import { Heading } from "@/components/ui/heading";

/**
 * The one page shell. Every route renders inside this, so max width, gutters
 * and vertical rhythm are identical everywhere.
 */
export function PageShell({
  className,
  width = "default",
  children,
}: {
  className?: string;
  /** `wide` drops the max width for full-bleed pages like the home hero. */
  width?: "default" | "wide";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto py-10 md:py-16",
        shellPadding,
        width === "default" && shellWidth,
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * The one page header: eyebrow, H1, standfirst. Using it everywhere is what
 * keeps heading hierarchy and top spacing consistent across routes.
 */
export function PageHeader({
  eyebrow: eyebrowText,
  title,
  intro,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-10", className)}>
      {eyebrowText && <div className="t-label text-cta">{eyebrowText}</div>}
      <Heading level={1} className={cn(eyebrowText && "mt-3")}>
        {title}
      </Heading>
      {intro && <p className={cn("mt-4 text-muted-foreground", measure)}>{intro}</p>}
      {children}
    </header>
  );
}

/** A titled band inside a page. Gives every section the same top rhythm. */
export function PageSection({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-12", className)}>
      {title && <Heading level={2} className="mb-6">{title}</Heading>}
      {children}
    </section>
  );
}
