import { requireChild } from '@/lib/session';
import { AskPanel } from '@/components/ask/AskPanel';
import type { Child } from '@/lib/types';

export default async function AskPage({ params }: { params: { id: string } }) {
  const { child } = await requireChild(params.id);
  const c = child as Child;

  return (
    <div>
      <h2 className="text-lg font-bold text-ink">Ask about {c.name}</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Calm, evidence based answers drawn from WHO and KKH guidance, with your child&apos;s age and context
        in mind. Never a diagnosis.
      </p>
      <div className="mt-5">
        <AskPanel childId={c.id} childName={c.name} />
      </div>
    </div>
  );
}
