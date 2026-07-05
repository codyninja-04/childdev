import { requireChild } from '@/lib/session';
import { correctedAgeMonths } from '@/lib/age';
import { withStatus, STATUS_META } from '@/lib/domains';
import { DomainProgress } from '@/components/milestones/DomainProgress';
import type { Child, MilestoneDefinition, MilestoneLog } from '@/lib/types';

export default async function MilestonesPage({ params }: { params: { id: string } }) {
  const { supabase, child } = await requireChild(params.id);
  const c = child as Child;
  const effAge = correctedAgeMonths(c.date_of_birth, c.is_premature, c.gestational_age_at_birth);

  const [defsRes, logsRes] = await Promise.all([
    supabase.from('milestone_definitions').select('*').order('age_months_typical'),
    supabase.from('milestone_logs').select('*').eq('child_id', c.id),
  ]);

  const defs = (defsRes.data ?? []) as MilestoneDefinition[];
  const logs = (logsRes.data ?? []) as MilestoneLog[];
  const milestones = withStatus(defs, logs, effAge);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {(['achieved', 'upcoming', 'review'] as const).map((s) => (
          <span key={s} className="flex items-center gap-1.5 text-xs text-ink-soft">
            <span
              className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white"
              style={{ background: STATUS_META[s].color }}
            >
              {STATUS_META[s].symbol}
            </span>
            {STATUS_META[s].label}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-ink-soft">
        Milestones for {c.name}, drawn from WHO and KKH guidance. Every child grows on their own timeline,
        so ranges are typical, not deadlines.
      </p>

      <div className="mt-5">
        <DomainProgress childId={c.id} childName={c.name} milestones={milestones} />
      </div>
    </div>
  );
}
