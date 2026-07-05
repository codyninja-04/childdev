'use client';

import { useState } from 'react';
import { joinByCode } from '@/app/actions';

// Grandparents and co-parents paste the invite code here to gain view access.
export function JoinFamilyForm() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-sm font-semibold text-primary-dark hover:underline">
        Have an invite code? Join a family →
      </button>
    );
  }

  async function onSubmit(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      await joinByCode(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join.');
      setBusy(false);
    }
  }

  return (
    <form action={onSubmit} className="card flex flex-wrap items-end gap-3 p-4">
      <div className="flex-1">
        <label className="label" htmlFor="code">Invite code</label>
        <input id="code" name="code" className="input" placeholder="paste the code your family shared" required />
      </div>
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? 'Joining…' : 'Join'}
      </button>
      {error && <p className="w-full text-sm text-concern">{error}</p>}
    </form>
  );
}
