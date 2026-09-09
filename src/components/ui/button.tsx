import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { control, focusRing, radius } from "@/styles/tokens";

/**
 * The one button. Every clickable action in the app is this component or a
 * `<Link>` carrying `buttonVariants(...)`.
 *
 * `primary` and `secondary` are pill-shaped by design-system rule; everything
 * else is square, matching the Editorial Institutional 0px radius.
 */
const buttonVariants = cva(
  cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-medium",
    "transition-colors disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    focusRing,
  ),
  {
    variants: {
      variant: {
        /** Purple pill — the single most important action on a screen. */
        primary: cn(radius.pill, "bg-cta text-primary-foreground hover:bg-cta-strong"),
        /** Outlined pill — the alternative to the primary action. */
        secondary: cn(radius.pill, "border-[1.5px] border-primary text-primary hover:border-primary/70 hover:text-primary/70"),
        /** Outlined pill on a brand-green background. */
        invert: cn(radius.pill, "border-[1.5px] border-paper text-paper hover:bg-paper/10"),
        /** Square bordered button — toolbars, download rows, chips. */
        outline: cn(radius.none, "border border-input bg-background hover:border-primary"),
        /** Square filled green — in-flow confirmations inside panels. */
        solid: cn(radius.none, "bg-primary text-primary-foreground hover:bg-primary/90"),
        /** Destructive action, e.g. clearing work. */
        destructive: cn(radius.none, "bg-destructive text-destructive-foreground hover:bg-destructive/90"),
        /** No chrome. */
        ghost: cn(radius.none, "hover:bg-accent hover:text-accent-foreground"),
        /** Reads as a link but behaves as a button. */
        link: "text-primary underline underline-offset-4 hover:text-cta",
        /** Legacy shadcn alias, kept so unused primitives still type-check. */
        default: cn(radius.pill, "bg-cta text-primary-foreground hover:bg-cta-strong"),
      },
      size: {
        sm: cn(control.base, "px-4 text-sm"),
        md: cn(control.large, "px-6 text-base"),
        lg: cn(control.large, "px-8 text-base"),
        icon: cn(control.base, "w-11"),
        /** Legacy shadcn alias. */
        default: cn(control.large, "px-6 text-base"),
      },
      /** Pill variants carry their own padding; link needs none. */
      flush: { true: "min-h-0 px-0", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", flush: false },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, flush, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        className={cn(buttonVariants({ variant, size, flush }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
