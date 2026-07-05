'use client';

import { useRef, useState } from 'react';
import { addGrowth } from '@/app/actions';

export function GrowthForm({ childId }: { childId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      await addGrowth(childId, form);
      formRef.current?.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} action={onSubmit} className="card p-5">
      <h2 className="font-bold text-ink">Add a measurement</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="recorded_at">Date</label>
          <input
            id="recorded_at"
            name="recorded_at"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            max={new Date().toISOString().slice(0, 10)}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="weight_kg">Weight (kg)</label>
          <input id="weight_kg" name="weight_kg" type="number" step="0.01" min="0" className="input" placeholder="e.g. 8.4" />
        </div>
        <div>
          <label className="label" htmlFor="height_cm">Height (cm)</label>
          <input id="height_cm" name="height_cm" type="number" step="0.1" min="0" className="input" placeholder="e.g. 72" />
        </div>
        <div>
          <label className="label" htmlFor="head_circ_cm">Head (cm)</label>
          <input id="head_circ_cm" name="head_circ_cm" type="number" step="0.1" min="0" className="input" placeholder="e.g. 45" />
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-concern">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary mt-4">
        {busy ? 'Saving…' : 'Save measurement'}
      </button>
    </form>
  );
}
