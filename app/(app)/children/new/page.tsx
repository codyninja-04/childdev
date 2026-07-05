import Link from 'next/link';
import { requireUser } from '@/lib/session';
import { createChild } from '@/app/actions';
import { ChildForm } from '@/components/children/ChildForm';

export default async function NewChildPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-xl">
      <Link href="/children" className="text-sm text-ink-soft hover:text-ink">← Back</Link>
      <h1 className="mt-3 text-2xl font-extrabold text-ink">Add your child</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Just the basics to start. You can add a photo and more details later.
      </p>
      <div className="card mt-6 p-6">
        <ChildForm action={createChild} submitLabel="Create profile" />
      </div>
    </div>
  );
}
