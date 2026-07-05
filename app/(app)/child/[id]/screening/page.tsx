import { requireChild } from '@/lib/session';
import { correctedAgeMonths } from '@/lib/age';
import { ScreeningItem } from '@/components/screening/ScreeningItem';
import type { Child, HssVisit } from '@/lib/types';

export default async function ScreeningPage({ params }: { params: { id: string } }) {
  const { supabase, child } = await requireChild(params.id);
  const c = child as Child;
  const age = correctedAgeMonths(c.date_of_birth, c.is_premature, c.gestational_age_at_birth);

  const { data } = await supabase
    .from('hss_visits')
    .select('*')
    .eq('child_id', c.id)
    .order('age_months');
  const visits = (data ?? []) as HssVisit[];

  const nextVisit =
    visits.find((v) => !v.is_completed && v.age_months >= age) ?? visits.find((v) => !v.is_completed);

  return (
    <div>
      <h2 className="text-lg font-bold text-ink">Health Screening Schedule</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Singapore&apos;s recommended checks from birth to six. Tick each one off as you go, and jot down
        which clinic you visited.
      </p>

      <div className="mt-5 space-y-2.5">
        {visits.map((v) => (
          <ScreeningItem key={v.id} childId={c.id} visit={v} isNext={v.id === nextVisit?.id} />
        ))}
      </div>
    </div>
  );
}
