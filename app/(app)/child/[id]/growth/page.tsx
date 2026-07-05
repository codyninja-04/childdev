import { requireChild } from '@/lib/session';
import { ageInMonths } from '@/lib/age';
import { deleteGrowth } from '@/app/actions';
import { GrowthForm } from '@/components/growth/GrowthForm';
import { GrowthChart, type Point } from '@/components/growth/GrowthChart';
import { DeleteButton } from '@/components/ui/DeleteButton';
import type { Child, GrowthRecord } from '@/lib/types';

export default async function GrowthPage({ params }: { params: { id: string } }) {
  const { supabase, child } = await requireChild(params.id);
  const c = child as Child;

  const { data } = await supabase
    .from('growth_records')
    .select('*')
    .eq('child_id', c.id)
    .order('recorded_at', { ascending: true });
  const records = (data ?? []) as GrowthRecord[];

  const pts = (key: keyof GrowthRecord): Point[] =>
    records
      .filter((r) => r[key] != null)
      .map((r) => ({ x: ageInMonths(c.date_of_birth, new Date(r.recorded_at + 'T00:00:00')), y: Number(r[key]) }));

  const reversed = [...records].reverse();

  return (
    <div className="space-y-6">
      <GrowthForm childId={c.id} />

      {records.length === 0 ? (
        <p className="text-center text-sm text-ink-soft">
          No measurements yet. Add height, weight or head circumference to see {c.name}&apos;s growth trend.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <GrowthChart title="Weight" unit=" kg" color="#EA580C" points={pts('weight_kg')} />
            <GrowthChart title="Height" unit=" cm" color="#3B82F6" points={pts('height_cm')} />
            <GrowthChart title="Head" unit=" cm" color="#14B8A6" points={pts('head_circ_cm')} />
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background/60 text-left text-xs uppercase tracking-wide text-ink-faint">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Weight</th>
                    <th className="px-4 py-2.5">Height</th>
                    <th className="px-4 py-2.5">Head</th>
                    <th className="px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {reversed.map((r) => (
                    <tr key={r.id} className="border-t border-border/60">
                      <td className="px-4 py-2.5 text-ink">{r.recorded_at}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{r.weight_kg != null ? `${r.weight_kg} kg` : '—'}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{r.height_cm != null ? `${r.height_cm} cm` : '—'}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{r.head_circ_cm != null ? `${r.head_circ_cm} cm` : '—'}</td>
                      <td className="px-4 py-2.5 text-right">
                        <DeleteButton action={deleteGrowth.bind(null, c.id, r.id)} confirm="Delete this measurement?" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-xs text-ink-faint">
            Trends are for your own reference. For percentile charts and any concerns, your polyclinic or PD
            plots against the full WHO growth standards.
          </p>
        </>
      )}
    </div>
  );
}
