import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatAge, ageInMonths } from '@/lib/age';
import { domainMeta } from '@/lib/domains';
import type { Child, MilestoneLog, MilestoneDefinition, Observation } from '@/lib/types';

export const dynamic = 'force-dynamic';

// The grandparents' view. No account, no session: a warm, read-only feed of
// achieved milestones and journal moments, reached only by the family's random
// invite code. Everything here goes through the admin client because the viewer
// has no RLS identity.
export default async function SharePage({ params }: { params: { code: string } }) {
  const admin = createAdminClient();
  const { data: child } = await admin
    .from('children')
    .select('*')
    .eq('family_invite_code', params.code)
    .maybeSingle();

  if (!child) notFound();
  const c = child as Child;

  const [logsRes, defsRes, obsRes] = await Promise.all([
    admin.from('milestone_logs').select('*').eq('child_id', c.id).order('achieved_at', { ascending: false }),
    admin.from('milestone_definitions').select('*'),
    admin
      .from('observations')
      .select('*')
      .eq('child_id', c.id)
      .order('observation_date', { ascending: false })
      .limit(30),
  ]);

  const logs = (logsRes.data ?? []) as MilestoneLog[];
  const defs = (defsRes.data ?? []) as MilestoneDefinition[];
  const observations = (obsRes.data ?? []) as Observation[];
  const defById = new Map(defs.map((d) => [d.id, d]));

  const months = ageInMonths(c.date_of_birth);

  // Merge milestones and journal entries into one gentle, dated feed.
  type FeedItem =
    | { kind: 'milestone'; date: string; log: MilestoneLog; def: MilestoneDefinition }
    | { kind: 'observation'; date: string; obs: Observation };

  const feed: FeedItem[] = [
    ...logs
      .filter((l) => defById.has(l.milestone_id))
      .map((l) => ({ kind: 'milestone' as const, date: l.achieved_at, log: l, def: defById.get(l.milestone_id)! })),
    ...observations.map((o) => ({ kind: 'observation' as const, date: o.observation_date, obs: o })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <main className="min-h-screen">
      <header className="border-b border-border/70 bg-surface">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-5 py-6">
          {c.photo_url ? (
            <Image src={c.photo_url} alt={c.name} width={56} height={56} className="rounded-full object-cover" style={{ height: 56, width: 56 }} unoptimized />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl">👶</div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold text-ink">{c.name}</h1>
            <p className="text-sm text-ink-soft">{formatAge(months)}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-5 py-6">
        <p className="mb-5 text-center text-xs text-ink-faint">A view-only family feed, shared with love.</p>

        {feed.length === 0 ? (
          <p className="text-center text-sm text-ink-soft">Nothing shared yet. Check back soon.</p>
        ) : (
          <ul className="space-y-4">
            {feed.map((item) =>
              item.kind === 'milestone' ? (
                <li key={`m-${item.log.id}`} className="card p-5">
                  <div className="flex items-center gap-2">
                    <span className="chip text-white" style={{ background: domainMeta(item.def.domain).color }}>
                      {domainMeta(item.def.domain).label}
                    </span>
                    <span className="text-xs text-ink-faint">{item.date}</span>
                  </div>
                  <p className="mt-2 font-bold text-ink">🎉 {item.def.title}</p>
                  <p className="text-sm text-ink-soft">{item.def.description}</p>
                  {item.log.notes && <p className="mt-2 text-sm italic text-ink">“{item.log.notes}”</p>}
                  {item.log.photo_url && (
                    <Image src={item.log.photo_url} alt="" width={480} height={360} className="mt-3 max-h-80 w-full rounded-xl object-cover" unoptimized />
                  )}
                </li>
              ) : (
                <li key={`o-${item.obs.id}`} className="card p-5">
                  <span className="text-xs text-ink-faint">{item.date}</span>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{item.obs.content}</p>
                  {item.obs.photo_url && (
                    <Image src={item.obs.photo_url} alt="" width={480} height={360} className="mt-3 max-h-80 w-full rounded-xl object-cover" unoptimized />
                  )}
                </li>
              )
            )}
          </ul>
        )}

        <p className="mt-10 text-center text-xs text-ink-faint">Made with ChildDev 🐣</p>
      </div>
    </main>
  );
}
