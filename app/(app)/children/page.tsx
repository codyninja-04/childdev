import Link from 'next/link';
import Image from 'next/image';
import { requireUser } from '@/lib/session';
import { formatAge, ageInMonths } from '@/lib/age';
import { JoinFamilyForm } from '@/components/children/JoinFamilyForm';
import type { Child } from '@/lib/types';

// The home of the signed in app: every child the parent can see, plus the ways
// to add one or join a family.
export default async function ChildrenPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from('children')
    .select('*')
    .order('created_at', { ascending: true });
  const children = (data ?? []) as Child[];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Your little ones</h1>
          <p className="mt-1 text-sm text-ink-soft">Pick a child to see how they are growing.</p>
        </div>
        <Link href="/children/new" className="btn-primary">+ Add child</Link>
      </div>

      {children.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <div className="text-4xl">🐣</div>
          <h2 className="mt-3 text-lg font-bold text-ink">No children yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
            Add your child to start tracking milestones, or join a family with an invite code.
          </p>
          <div className="mt-5 flex flex-col items-center gap-3">
            <Link href="/children/new" className="btn-primary">Add your first child</Link>
            <JoinFamilyForm />
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {children.map((c) => (
              <ChildCard key={c.id} child={c} />
            ))}
          </div>
          <div className="mt-8">
            <JoinFamilyForm />
          </div>
        </>
      )}
    </div>
  );
}

function ChildCard({ child }: { child: Child }) {
  const months = ageInMonths(child.date_of_birth);
  return (
    <Link href={`/child/${child.id}`} className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-lg">
      {child.photo_url ? (
        <Image
          src={child.photo_url}
          alt={child.name}
          width={60}
          height={60}
          className="h-15 w-15 rounded-full object-cover"
          style={{ height: 60, width: 60 }}
          unoptimized
        />
      ) : (
        <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-primary/10 text-2xl">
          👶
        </div>
      )}
      <div>
        <div className="font-bold text-ink">{child.name}</div>
        <div className="text-sm text-ink-soft">{formatAge(months)}</div>
        {child.is_premature && (
          <span className="chip mt-1 bg-primary/10 text-primary-dark">corrected age in use</span>
        )}
      </div>
    </Link>
  );
}
