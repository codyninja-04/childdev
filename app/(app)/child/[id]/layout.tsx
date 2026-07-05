import Image from 'next/image';
import { requireChild } from '@/lib/session';
import { correctedAgeMonths, formatAge, ageInMonths } from '@/lib/age';
import { ChildNav } from '@/components/layout/ChildNav';
import type { Child } from '@/lib/types';

// Loads and access checks the child once, paints the header with age front and
// centre, then hands off to the tab pages.
export default async function ChildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const { child } = await requireChild(params.id);
  const c = child as Child;

  const actual = ageInMonths(c.date_of_birth);
  const corrected = correctedAgeMonths(c.date_of_birth, c.is_premature, c.gestational_age_at_birth);
  const showCorrected = c.is_premature && corrected !== actual;

  return (
    <div>
      <div className="flex items-center gap-4">
        {c.photo_url ? (
          <Image
            src={c.photo_url}
            alt={c.name}
            width={56}
            height={56}
            className="rounded-full object-cover"
            style={{ height: 56, width: 56 }}
            unoptimized
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl">
            👶
          </div>
        )}
        <div>
          <h1 className="text-2xl font-extrabold leading-tight text-ink">{c.name}</h1>
          <p className="text-sm text-ink-soft">{formatAge(actual)}</p>
          {showCorrected && (
            <span className="chip mt-1 bg-primary/10 text-primary-dark">
              corrected age {formatAge(corrected)}
            </span>
          )}
        </div>
      </div>

      <ChildNav childId={c.id} />

      <div className="mt-6">{children}</div>
    </div>
  );
}
