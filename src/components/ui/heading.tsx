import * as React from "react";

import { cn } from "@/lib/utils";
import { text, type TextSize } from "@/styles/tokens";

type Level = 1 | 2 | 3 | 4;

const DEFAULT_SIZE: Record<Level, TextSize> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "caption",
};

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Document outline level. Always real heading markup, never a styled div. */
  level: Level;
  /** Visual size, when it must differ from the outline level. */
  size?: TextSize;
}

/**
 * The one heading. Keeping level and size separate means a page can look right
 * without breaking the outline screen-reader users navigate by.
 */
export function Heading({ level, size, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cn(text[size ?? DEFAULT_SIZE[level]], className)} {...props} />;
}
