import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { SAVE_BANNER } from "@/data/curriculum";
import type { Status } from "@/lib/workbookStore";
import { STATUS_LABEL } from "@/lib/workbookStore";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

/** Shown on every fillable page. Not fine print. */
export function SaveBanner() {
  return (
    <Callout variant="action" className="mb-6" role="status">
      <p className="font-medium">{SAVE_BANNER}</p>
    </Callout>
  );
}

export function StatusChip({ status }: { status: Status }) {
  const variant = status === "done" ? "default" : status === "in-progress" ? "accent" : "outline";
  return <Badge variant={variant}>{STATUS_LABEL[status]}</Badge>;
}

/** Free-text answer. Saves on blur; nothing is required. */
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
      <Textarea
        id={id}
        rows={rows}
        className="mt-2"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => onSave(local)}
      />
    </div>
  );
}

export function ShortQ({
  id,
  label,
  value,
  onSave,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        className="mt-1"
        value={local}
        placeholder={placeholder}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => onSave(local)}
      />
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
    <Card pad="sm">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">{title}</h4>
      <div className="mt-3 space-y-2">
        {items.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input
              aria-label={`${title} entry ${i + 1}`}
              value={v}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <Button
              variant="outline"
              size="icon"
              aria-label={`Remove ${title} entry ${i + 1}`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="h-12 w-12 shrink-0 text-ink-muted hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-ink-muted">Nothing here yet.</p>}
      </div>
      <Button variant="outline" size="sm" onClick={() => onChange([...items, ""])} className="mt-3">
        <Plus className="h-4 w-4" /> {addLabel}
      </Button>
    </Card>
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
          <Card key={i} pad="sm" className="relative">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove row ${i + 1}`}
              onClick={() => onChange(rows.filter((_, j) => j !== i))}
              className="absolute right-2 top-2 text-ink-muted hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <div className="grid gap-3 pr-12 md:grid-cols-2">
              {columns.map((c) => (
                <div key={c.id}>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    {c.label}
                  </label>
                  <Input
                    aria-label={c.label}
                    className="mt-1"
                    value={row[c.id] ?? ""}
                    onChange={(e) =>
                      onChange(rows.map((r, j) => (j === i ? { ...r, [c.id]: e.target.value } : r)))
                    }
                  />
                </div>
              ))}
            </div>
          </Card>
        ))}
        {rows.length === 0 && (
          <p className="border border-dashed border-border p-4 text-sm text-ink-muted">
            No rows yet. Add one when you're ready.
          </p>
        )}
      </div>
      <Button variant="outline" onClick={() => onChange([...rows, { ...empty }])} className="mt-4">
        <Plus className="h-4 w-4" /> {addLabel}
      </Button>
    </div>
  );
}
