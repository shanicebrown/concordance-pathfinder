import { useEffect, useState } from "react";
import { X } from "lucide-react";

/**
 * A curriculum diagram at full card width. Click to open it larger, because
 * the labels inside the diagrams need to stay readable.
 */
export function SlideFigure({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <figure className="mt-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open larger: ${alt}`}
        className="block w-full cursor-zoom-in border border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <img src={src} alt={alt} className="w-full" loading="lazy" />
      </button>
      {caption && <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            aria-label="Close larger view"
            className="absolute right-4 top-4 grid h-12 w-12 place-items-center bg-background"
          >
            <X className="h-5 w-5" />
          </button>
          <img src={src} alt={alt} className="max-h-full w-auto max-w-full bg-background" />
        </div>
      )}
    </figure>
  );
}
