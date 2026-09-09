/**
 * Print one region of the page on its own sheet.
 *
 * Kiosk machines have copy and paste disabled, so printing is the only way a
 * participant takes anything home. This adds two temporary classes that the
 * print rules in styles.css key off, prints, then cleans up.
 */
export function printScope(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) {
    window.print();
    return;
  }

  document.body.classList.add("printing-scoped");
  el.classList.add("print-me");

  const cleanup = () => {
    document.body.classList.remove("printing-scoped");
    el.classList.remove("print-me");
    window.removeEventListener("afterprint", cleanup);
  };

  window.addEventListener("afterprint", cleanup);
  window.print();
  // Safari does not always fire afterprint.
  window.setTimeout(cleanup, 2000);
}
