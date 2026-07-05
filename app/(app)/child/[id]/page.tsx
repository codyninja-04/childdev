import Link from 'next/link';
import { requireChild } from '@/lib/session';
import { correctedAgeMonths } from '@/lib/age';
import { DOMAINS, withStatus, domainMeta } from '@/lib/domains';
import type { Child, MilestoneDefinition, MilestoneLog, HssVisit, Observation } from '@/lib/types';

// The overview is deliberately reassuring. It leads with what has been achieved,
// keeps anything "worth a check" gentle and actionable, and points to the next
// screening so nothing slips.
export default async function ChildOverviewPage({ params }: { params: { id: string } }) {
  const { supabase, child } = await requireChild(params.id);
  const c = child as Child;
  const effAge = correctedAgeMonths(c.date_of_birth, c.is_premature, c.gestational_age_at_birth);

  const [defsRes, logsRes, hssRes, obsRes] = await Promise.all([
    supabase.from('milestone_definitions').select('*'),
    supabase.from('milestone_logs').select('*').eq('child_id', c.id),
    supabase.from('hss_visits').select('*').eq('child_id', c.id).order('age_months'),
    supabase
      .from('observations')
      .select('*')
      .eq('child_id', c.id)
      .order('observation_date', { ascending: false })
      .limit(3),
  ]);

  const defs = (defsRes.data ?? []) as MilestoneDefinition[];
  const logs = (logsRes.data ?? []) as MilestoneLog[];
  const hss = (hssRes.data ?? []) as HssVisit[];
  const observations = (obsRes.data ?? []) as Observation[];

  const all = withStatus(defs, logs, effAge);
  const dueForReview = all.filter((m) => m.status === 'review' || m.status === 'concern');
  const nextVisit = hss.find((v) => !v.is_completed && v.age_months >= effAge) ?? hss.find((v) => !v.is_completed);

  // Per domain counts of what is relevant so far (typical age already reached).
  const domainRows = DOMAINS.map((d) => {
    const relevant = all.filter((m) => m.domain === d.key && m.age_months_typical <= effAge + 2);
    const achieved = relevant.filter((m) => m.status === 'achieved').length;
    return { ...d, achieved, total: relevant.length };
  }).filter((r) => r.total > 0);

  return (
    <div className="space-y-6">
      {dueForReview.length > 0 && (
        <div className="card border-review/40 bg-review/5 p-5">
          <h2 className="font-bold text-ink">A gentle heads up</h2>
          <p className="mt-1 text-sm text-ink-soft">
            A few things are worth keeping an eye on. This is not a diagnosis, just a nudge to mention them
            at {c.name}&apos;s next check up if they are not happening yet.
          </p>
          <ul className="mt-3 space-y-1.5">
            {dueForReview.slice(0, 4).map((m) => (
              <li key={m.id} className="flex items-center gap-2 text-sm text-ink">
                <span className="h-2 w-2 rounded-full" style={{ background: domainMeta(m.domain).color }} />
                {m.title}
              </li>
            ))}
          </ul>
          <Link href={`/child/${c.id}/milestones`} className="btn-soft mt-4">Review milestones</Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold text-ink">Development so far</h2>
          <div className="mt-4 space-y-3">
            {domainRows.map((d) => (
              <div key={d.key}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{d.label}</span>
                  <span className="text-ink-faint">{d.achieved}/{d.total}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-background">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: `${d.total ? (d.achieved / d.total) * 100 : 0}%`,
                      background: d.color,
                    }}
                  />
                </div>
              </div>
            ))}
            {domainRows.length === 0 && (
              <p className="text-sm text-ink-soft">
                Start logging milestones to see progress across each area.
              </p>
            )}
          </div>
          <Link href={`/child/${c.id}/milestones`} className="btn-ghost mt-4 w-full">
            Open milestones
          </Link>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-bold text-ink">Next health screening</h2>
            {nextVisit ? (
              <>
                <p className="mt-2 text-2xl font-extrabold text-primary-dark">
                  {nextVisit.age_months} month visit
                </p>
                <p className="text-sm text-ink-soft">
                  {nextVisit.visit_date
                    ? `Booked for ${nextVisit.visit_date}`
                    : 'Not booked yet.'}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-ink-soft">All scheduled visits are done. Lovely.</p>
            )}
            <Link href={`/child/${c.id}/screening`} className="btn-ghost mt-4 w-full">
              View schedule
            </Link>
          </div>

          <div className="card p-5">
            <h2 className="font-bold text-ink">Ask about {c.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Wondering about anything? Get calm, evidence based answers with Singapore context.
            </p>
            <Link href={`/child/${c.id}/ask`} className="btn-soft mt-3 w-full">Ask a question</Link>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-ink">Recent journal</h2>
          <Link href={`/child/${c.id}/journal`} className="text-sm font-semibold text-primary-dark hover:underline">
            View all →
          </Link>
        </div>
        {observations.length === 0 ? (
          <p className="mt-2 text-sm text-ink-soft">
            No notes yet. The journal is a lovely place to capture the little things.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {observations.map((o) => (
              <li key={o.id} className="border-l-2 border-border pl-3">
                <p className="text-sm text-ink">{o.content}</p>
                <p className="text-xs text-ink-faint">{o.observation_date}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
