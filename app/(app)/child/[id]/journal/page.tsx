import Image from 'next/image';
import { requireChild } from '@/lib/session';
import { formatAge } from '@/lib/age';
import { deleteObservation } from '@/app/actions';
import { ObservationForm } from '@/components/journal/ObservationForm';
import { DeleteButton } from '@/components/ui/DeleteButton';
import type { Child, Observation } from '@/lib/types';

export default async function JournalPage({ params }: { params: { id: string } }) {
  const { supabase, child } = await requireChild(params.id);
  const c = child as Child;

  const { data } = await supabase
    .from('observations')
    .select('*')
    .eq('child_id', c.id)
    .order('observation_date', { ascending: false })
    .order('created_at', { ascending: false });
  const observations = (data ?? []) as Observation[];

  return (
    <div className="space-y-6">
      <ObservationForm childId={c.id} />

      {observations.length === 0 ? (
        <p className="text-center text-sm text-ink-soft">
          No entries yet. Little notes here become a lovely record over the years.
        </p>
      ) : (
        <ul className="space-y-4">
          {observations.map((o) => (
            <li key={o.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs text-ink-faint">
                  {o.observation_date} · {formatAge(o.child_age_months)}
                </div>
                <DeleteButton
                  action={deleteObservation.bind(null, c.id, o.id)}
                  confirm="Delete this journal entry?"
                />
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{o.content}</p>
              {o.photo_url && (
                <Image
                  src={o.photo_url}
                  alt=""
                  width={480}
                  height={360}
                  className="mt-3 max-h-80 w-full rounded-xl object-cover"
                  unoptimized
                />
              )}
              {o.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {o.tags.map((t) => (
                    <span key={t} className="chip bg-primary/10 text-primary-dark">#{t}</span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
