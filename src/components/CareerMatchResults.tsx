import type { CareerMatch } from "@/lib/ai-schemas";

/** Structured career matches. Nothing here is free text from the model. */
export function CareerMatchResults({ match }: { match: CareerMatch }) {
  return (
    <div className="mt-8 space-y-4">
      {match.topFields.map((f, i) => (
        <article key={f.field + i} className="bg-card border border-border rounded-xl p-6">
          <div className="text-xs uppercase tracking-wider text-primary font-semibold">Career field</div>
          <h3 className="text-2xl font-semibold mt-1">{f.field}</h3>
          <p className="mt-3 max-w-[68ch]">{f.whyItFits}</p>

          <dl className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
            <div>
              <dt className="text-muted-foreground">A good starting role</dt>
              <dd className="font-medium">{f.suggestedStartingRole}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Training from the workbook</dt>
              <dd className="font-medium">{f.certificationsFromCurriculum.join(", ") || "None listed"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">How long training usually takes</dt>
              <dd className="font-medium">{f.typicalTrainingDuration}</dd>
            </div>
          </dl>

          {f.raisedDespiteZeroScore && (
            <p className="mt-4 border-l-4 border-primary bg-secondary p-3 text-sm">
              You didn't pick this one on the assessment. We're raising it anyway because: {f.raisedDespiteZeroScore}
            </p>
          )}
        </article>
      ))}

      {match.thingsToConsider.length > 0 && (
        <section className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-xl font-semibold">Things to consider</h3>
          <ul className="mt-3 space-y-1 text-sm">
            {match.thingsToConsider.map((t, i) => (
              <li key={i}>• {t}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
