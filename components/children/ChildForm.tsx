'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Child } from '@/lib/types';
import { PhotoUpload } from '@/components/ui/PhotoUpload';

// Shared by the add and edit flows. The parent passes a bound server action, so
// this component only owns the fields and the little bit of conditional UI
// around premature birth.
export function ChildForm({
  action,
  child,
  submitLabel,
}: {
  action: (form: FormData) => Promise<void>;
  child?: Child;
  submitLabel: string;
}) {
  const router = useRouter();
  const [premature, setPremature] = useState(child?.is_premature ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      await action(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setBusy(false);
    }
  }

  return (
    <form action={onSubmit} className="space-y-5">
      {child && (
        <div>
          <span className="label">Photo</span>
          <PhotoUpload name="photo_url" initialUrl={child.photo_url} label="Add a photo" />
        </div>
      )}

      <div>
        <label className="label" htmlFor="name">Child&apos;s name</label>
        <input id="name" name="name" required defaultValue={child?.name} className="input" placeholder="e.g. Ariel" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="date_of_birth">Date of birth</label>
          <input
            id="date_of_birth"
            name="date_of_birth"
            type="date"
            required
            defaultValue={child?.date_of_birth}
            max={new Date().toISOString().slice(0, 10)}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="sex">Sex</label>
          <select id="sex" name="sex" defaultValue={child?.sex ?? 'not_specified'} className="input">
            <option value="not_specified">Prefer not to say</option>
            <option value="female">Girl</option>
            <option value="male">Boy</option>
          </select>
        </div>
      </div>

      <div className="card bg-background/60 p-4">
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            name="is_premature"
            defaultChecked={premature}
            onChange={(e) => setPremature(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          Born prematurely
        </label>
        {premature && (
          <div className="mt-3">
            <label className="label" htmlFor="gestational_age_at_birth">
              Weeks at birth (we use corrected age for the first 2 years)
            </label>
            <input
              id="gestational_age_at_birth"
              name="gestational_age_at_birth"
              type="number"
              min={22}
              max={40}
              defaultValue={child?.gestational_age_at_birth ?? undefined}
              className="input max-w-[160px]"
              placeholder="e.g. 34"
            />
          </div>
        )}
      </div>

      <div>
        <label className="label" htmlFor="has_known_conditions">
          Known conditions, if any <span className="text-ink-faint">(comma separated, optional)</span>
        </label>
        <input
          id="has_known_conditions"
          name="has_known_conditions"
          defaultValue={child?.has_known_conditions.join(', ')}
          className="input"
          placeholder="e.g. hearing loss"
        />
        <p className="mt-1 text-xs text-ink-faint">
          This only helps tailor the guidance. It stays private to your family.
        </p>
      </div>

      <div>
        <label className="label" htmlFor="notes">Notes <span className="text-ink-faint">(optional)</span></label>
        <textarea id="notes" name="notes" rows={2} defaultValue={child?.notes ?? ''} className="input" />
      </div>

      {error && <p className="text-sm text-concern">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Saving…' : submitLabel}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  );
}
