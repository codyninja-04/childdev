'use client';

import { useRef, useState } from 'react';
import { addObservation } from '@/app/actions';
import { PhotoUpload } from '@/components/ui/PhotoUpload';

// Freeform journal entry. Photos are first class here because this doubles as a
// memory keeper, not just a tracker.
export function ObservationForm({ childId }: { childId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      await addObservation(childId, form);
      formRef.current?.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} action={onSubmit} className="card p-5">
      <textarea
        name="content"
        rows={3}
        required
        className="input"
        placeholder="What did they do today? A new word, a funny moment, something you want to remember…"
      />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="obs-date">Date</label>
          <input
            id="obs-date"
            name="observation_date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            max={new Date().toISOString().slice(0, 10)}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="obs-tags">Tags <span className="text-ink-faint">(optional)</span></label>
          <input id="obs-tags" name="tags" className="input" placeholder="milestone, funny, sleep" />
        </div>
      </div>
      <div className="mt-3">
        <span className="label">Photo <span className="text-ink-faint">(optional)</span></span>
        <PhotoUpload name="photo_url" label="Add a photo" />
      </div>
      {error && <p className="mt-3 text-sm text-concern">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary mt-4">
        {busy ? 'Saving…' : 'Add to journal'}
      </button>
    </form>
  );
}
