import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { SAVE_BANNER, STORAGE_FAILED } from "@/data/curriculum";
import type { Status } from "@/lib/workbookStore";
import { STATUS_LABEL } from "@/lib/workbookStore";

export const inputClass =
  "w-full border border-input bg-background px-3 py-3 text-base min-h-[48px] focus:outline-none focus:ring-2 focus:ring-ring";

/** Shown on every fillable page. Not fine print. */
export function SaveBanner({ storageOk }: { storageOk: boolean }) {
  return (
    <div
      className={`no-print mb-6 border-l-4 p-4 ${storageOk ? "border-primary bg-secondary" : "border-destructive bg-destructive/10"}`}
      role="status"
    >
      <p className="font-medium">{storageOk ? SAVE_BANNER : STORAGE_FAILED}</p>
    </div>
  );
}

export function StatusChip({ status }: { status: Status }) {
  const tone =
    status === "done"
      ? "border-primary bg-secondary text-primary"
      : status === "in-progress"
        ? "border-cta bg-purple-50 text-cta"
        : "border-border bg-background text-ink-muted";
  return <span className={`inline-block border px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] ${tone}`}>{STATUS_LABEL[status]}</span>;
}

/** Free-text answer. Autosaves on blur; nothing is required. */
export function TextQ({
  id,
  label,
  helper,
  value,
  onSave,
  rows = 4,
}: {
  id: string;
  label: string;
  helper?: string;
  value: string;
  onSave: (v: string) => void;
  rows?: number;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <div className="mt-8 first:mt-0">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {helper && <p className="mt-1 text-sm text-ink-muted">{helper}</p>}
      <textarea
        id={id}
        rows={rows}
        className={`${inputClass} mt-2 print-lines`}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => onSave(local)}
      />
    </div>
  );
}

export function ShortQ({ id, label, value, onSave, placeholder }: { id: string; label: string; value: string; onSave: (v: string) => void; placeholder?: string }) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input id={id} className={`${inputClass} mt-1`} value={local} placeholder={placeholder} onChange={(e) => setLocal(e.target.value)} onBlur={() => onSave(local)} />
    </div>
  );
}

/** Repeatable single-line entries (interests / strengths / values, experience). */
export function EntryList({
  title,
  items,
  onChange,
  placeholder,
  addLabel = "Add",
}: {
  title: string;
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  return (
    <div className="border border-border bg-card p-4">
      <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">{title}</h4>
      <div className="mt-3 space-y-2">
        {items.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              aria-label={`${title} entry ${i + 1}`}
              className={inputClass}
              value={v}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <button
              type="button"
              aria-label={`Remove ${title} entry ${i + 1}`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="grid h-12 w-12 shrink-0 place-items-center border border-border text-ink-muted hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-ink-muted">Nothing here yet.</p>}
      </div>
      <button type="button" onClick={() => onChange([...items, ""])} className="mt-3 inline-flex min-h-[44px] items-center gap-2 border border-border px-4 text-sm font-medium">
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}

/** Repeatable multi-column rows that stack into cards on small screens. */
export function RowList<T extends Record<string, string>>({
  columns,
  rows,
  onChange,
  empty,
  addLabel,
}: {
  columns: { id: keyof T & string; label: string }[];
  rows: T[];
  onChange: (v: T[]) => void;
  empty: T;
  addLabel: string;
}) {
  return (
    <div>
      <div className="space-y-4">
        {rows.map((row, i) => (
          <div key={i} className="relative border border-border bg-card p-4">
            <button
              type="button"
              aria-label={`Remove row ${i + 1}`}
              onClick={() => onChange(rows.filter((_, j) => j !== i))}
              className="absolute right-2 top-2 grid h-11 w-11 place-items-center text-ink-muted hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <div className="grid gap-3 pr-12 md:grid-cols-2">
              {columns.map((c) => (
                <div key={c.id}>
                  <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">{c.label}</label>
                  <input
                    className={`${inputClass} mt-1`}
                    value={row[c.id] ?? ""}
                    onChange={(e) => onChange(rows.map((r, j) => (j === i ? { ...r, [c.id]: e.target.value } : r)))}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="border border-dashed border-border p-4 text-sm text-ink-muted">No rows yet. Add one when you're ready.</p>}
      </div>
      <button type="button" onClick={() => onChange([...rows, { ...empty }])} className="mt-4 inline-flex min-h-[48px] items-center gap-2 border border-border px-5 font-medium">
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}
