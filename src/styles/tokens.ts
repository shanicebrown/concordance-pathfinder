/**
 * THE design system. One source of truth for every visual value in the app.
 *
 * Values live as CSS custom properties in `src/styles.css` (so they theme and
 * print correctly) and are exposed here as *semantic* Tailwind class names, so
 * components never write a raw colour, size, or spacing value.
 *
 * Rules this file enforces:
 *   - names describe role, never appearance ("accentAction", not "purple600")
 *   - six type sizes, one spacing scale, three radii, three shadows
 *   - no hex codes and no arbitrary Tailwind values anywhere downstream
 */

/* ---------------------------------------------------------------- colour */

export const color = {
  /** Body copy and headings on paper. */
  textPrimary: "text-foreground",
  /** Supporting copy, hints, metadata. */
  textMuted: "text-ink-muted",
  /** Copy sitting on a brand or accent surface. */
  textInverse: "text-primary-foreground",
  /** The forest green used for section marks and links. */
  textBrand: "text-primary",
  /** The purple reserved for calls to action and statistics. */
  textAction: "text-cta",
  /** Error copy. */
  textError: "text-destructive",

  /** The page itself. */
  surfacePage: "bg-background",
  /** Any raised panel: cards, panels, popovers. */
  surfaceCard: "bg-card",
  /** Quiet green wash for notes and secondary blocks. */
  surfaceSubtle: "bg-secondary",
  /** Brand green block. */
  surfaceBrand: "bg-primary",
  /** Purple action surface. */
  surfaceAction: "bg-cta",
  /** Error surface. */
  surfaceError: "bg-destructive",

  borderSubtle: "border-border",
  borderInput: "border-input",
  borderBrand: "border-primary",
  borderAction: "border-cta",
  borderError: "border-destructive",
} as const;

/* ------------------------------------------------------------------ type */

/** Six sizes. Nothing else is allowed. */
export const text = {
  display: "t-display",
  h1: "t-h1",
  h2: "t-h2",
  h3: "t-h3",
  body: "text-base",
  caption: "t-caption",
} as const;

/** Uppercase eyebrow treatment. Uses the caption size — not a seventh size. */
export const eyebrow = "t-label";

export type TextSize = keyof typeof text;

/* --------------------------------------------------------------- spacing */

/**
 * One 4px scale. `md` is the default gap between related things, `lg` between
 * groups, `xl` between sections inside a page.
 */
export const space = {
  xs: "1", // 4px
  sm: "2", // 8px
  md: "4", // 16px
  lg: "6", // 24px
  xl: "10", // 40px
  "2xl": "16", // 64px
} as const;

export const gap = {
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-10",
} as const;

export const padding = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
} as const;

/** Minimum touch targets. Every interactive control uses one of these two. */
export const control = {
  /** 44px — secondary and inline controls. */
  base: "min-h-11",
  /** 48px — primary actions and text inputs. */
  large: "min-h-12",
} as const;

/* ---------------------------------------------------------------- radius */

/** Three radii. Square is the house style; the pill is CTAs only. */
export const radius = {
  none: "rounded-none",
  soft: "rounded-md",
  pill: "rounded-full",
} as const;

/* --------------------------------------------------------------- shadows */

/** Three shadows, defined as theme tokens in styles.css. */
export const shadow = {
  none: "shadow-none",
  /** Panels that float over the page: coach drawer, popovers. */
  panel: "shadow-panel",
  /** Pressed-board look on roadmap nodes and raised chips. */
  raised: "shadow-raised",
} as const;

/* ---------------------------------------------------------------- layout */

/** The one page width. 1200px, as a theme token. */
export const shellWidth = "max-w-shell";
/** The one horizontal page padding. */
export const shellPadding = "px-6";
/** Readable line length for prose. */
export const measure = "measure";

/* ------------------------------------------------------------ focus ring */

/** Applied by every interactive component so keyboard users can see focus. */
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
