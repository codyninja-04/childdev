'use client';

import { useState } from 'react';
import { updateHssVisit } from '@/app/actions';
import { humanYears } from '@/lib/age';
import type { HssVisit } from '@/lib/types';

// One row of the Health Screening Schedule. Collapsed it shows status; expanded
// it lets the parent record the date, clinic and mark it done.
export function ScreeningItem({ childId, visit, isNext }: { childId: string; visit: HssVisit; isNext: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSave(form: FormData) {
    setBusy(true);
    try {
      await updateHssVisit(childId, visit.id, form);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  const label = visit.age_months < 24 ? `${visit.age_months} month` : humanYears(visit.age_months);

  return (
    <div className={`card overflow-hidden ${isNext ? 'ring-2 ring-primary/30' : ''}`}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 p-4 text-left">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            visit.is_completed ? 'bg-achieved text-white' : 'bg-background text-ink-faint'
          }`}
        >
          {visit.is_completed ? '✓' : label.split(' ')[0]}
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-ink">{label} check</span>
          <span className="text-xs text-ink-faint">
            {visit.is_completed
              ? `Done${visit.visit_date ? ` · ${visit.visit_date}` : ''}${visit.clinic_name ? ` · ${visit.clinic_name}` : ''}`
              : visit.visit_date
                ? `Booked for ${visit.visit_date}`
                : 'Not booked yet'}
          </span>
        </span>
        {isNext && !visit.is_completed && <span className="chip bg-primary/10 text-primary-dark">next up</span>}
      </button>

      {open && (
        <form action={onSave} className="space-y-3 border-t border-border/70 bg-background/40 p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" name="is_completed" defaultChecked={visit.is_completed} className="h-4 w-4 accent-primary" />
            Mark this visit as done
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor={`d-${visit.id}`}>Visit date</label>
              <input id={`d-${visit.id}`} name="visit_date" type="date" defaultValue={visit.visit_date ?? ''} className="input" />
            </div>
            <div>
              <label className="label" htmlFor={`c-${visit.id}`}>Clinic</label>
              <input id={`c-${visit.id}`} name="clinic_name" defaultValue={visit.clinic_name ?? ''} className="input" placeholder="e.g. Bukit Batok Polyclinic" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor={`n-${visit.id}`}>Notes</label>
            <input id={`n-${visit.id}`} name="notes" defaultValue={visit.notes ?? ''} className="input" placeholder="Anything to remember" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}
    </div>
  );
}
