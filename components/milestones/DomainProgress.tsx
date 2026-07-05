'use client';

import { useState } from 'react';
import { DOMAINS, STATUS_META } from '@/lib/domains';
import { ageChip } from '@/lib/age';
import { logMilestone, unlogMilestone } from '@/app/actions';
import { PhotoUpload } from '@/components/ui/PhotoUpload';
import type { Domain, MilestoneWithStatus } from '@/lib/types';

// The milestone explorer. Tabs across the top, a timeline of milestones within
// each domain, and an inline panel to log one as achieved. Everything about a
// milestone the parent might need, description, encouragement and when to ask a
// doctor, is one tap away, framed calmly.
export function DomainProgress({
  childId,
  childName,
  milestones,
}: {
  childId: string;
  childName: string;
  milestones: MilestoneWithStatus[];
}) {
  const [domain, setDomain] = useState<Domain>('gross_motor');
  const [openId, setOpenId] = useState<string | null>(null);

  const present = new Set(milestones.map((m) => m.domain));
  const domains = DOMAINS.filter((d) => present.has(d.key));
  const list = milestones.filter((m) => m.domain === domain);

  return (
    <div>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {domains.map((d) => {
          const active = d.key === domain;
          return (
            <button
              key={d.key}
              onClick={() => { setDomain(d.key); setOpenId(null); }}
              className="chip whitespace-nowrap px-3 py-1.5 text-sm transition-all"
              style={
                active
                  ? { background: d.color, color: '#fff' }
                  : { background: '#fff', color: '#4B5563', border: '1px solid #FED7AA' }
              }
            >
              {d.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-2.5">
        {list.map((m) => (
          <MilestoneRow
            key={m.id}
            m={m}
            childId={childId}
            childName={childName}
            open={openId === m.id}
            onToggle={() => setOpenId(openId === m.id ? null : m.id)}
          />
        ))}
      </div>
    </div>
  );
}

function MilestoneRow({
  m,
  childId,
  childName,
  open,
  onToggle,
}: {
  m: MilestoneWithStatus;
  childId: string;
  childName: string;
  open: boolean;
  onToggle: () => void;
}) {
  const status = STATUS_META[m.status];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onLog(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      await logMilestone(childId, m.id, form);
      onToggle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  async function onUndo() {
    setBusy(true);
    try {
      await unlogMilestone(childId, m.id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left">
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ background: status.color }}
        >
          {status.symbol}
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-ink">{m.title}</span>
          <span className="text-xs text-ink-faint">
            typical around {ageChip(m.age_months_typical)}
            {m.is_screened_at_hss && ' · checked at screening'}
          </span>
        </span>
        <span className="chip" style={{ background: `${status.color}1a`, color: status.color }}>
          {status.label}
        </span>
      </button>

      {open && (
        <div className="border-t border-border/70 bg-background/40 p-4">
          <p className="text-sm text-ink">{m.description}</p>

          {m.how_to_encourage && (
            <div className="mt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">How to encourage</p>
              <p className="mt-0.5 text-sm text-ink-soft">{m.how_to_encourage}</p>
            </div>
          )}
          {m.when_to_ask_doctor && (
            <div className="mt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">When to ask a doctor</p>
              <p className="mt-0.5 text-sm text-ink-soft">{m.when_to_ask_doctor}</p>
            </div>
          )}

          {m.log ? (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-achieved/10 px-4 py-3">
              <span className="text-sm font-medium text-achieved">
                Achieved on {m.log.achieved_at}
              </span>
              <button onClick={onUndo} disabled={busy} className="text-sm text-ink-faint hover:text-concern">
                Undo
              </button>
            </div>
          ) : (
            <form action={onLog} className="mt-4 space-y-3 rounded-xl bg-white p-4">
              <p className="text-sm font-semibold text-ink">Log this for {childName}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor={`date-${m.id}`}>Date achieved</label>
                  <input
                    id={`date-${m.id}`}
                    name="achieved_at"
                    type="date"
                    defaultValue={new Date().toISOString().slice(0, 10)}
                    max={new Date().toISOString().slice(0, 10)}
                    className="input"
                  />
                </div>
                <div>
                  <span className="label">Photo <span className="text-ink-faint">(optional)</span></span>
                  <PhotoUpload name="photo_url" label="Add" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor={`notes-${m.id}`}>Notes <span className="text-ink-faint">(optional)</span></label>
                <input id={`notes-${m.id}`} name="notes" className="input" placeholder="Where were you? How did it feel?" />
              </div>
              {error && <p className="text-sm text-concern">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? 'Saving…' : 'Mark as achieved'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
