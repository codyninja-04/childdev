import { requireChild } from '@/lib/session';
import { updateChild, deleteChild } from '@/app/actions';
import { ChildForm } from '@/components/children/ChildForm';
import { SharePanel } from '@/components/share/SharePanel';
import { DeleteButton } from '@/components/ui/DeleteButton';
import type { Child } from '@/lib/types';

export default async function SettingsPage({ params }: { params: { id: string } }) {
  const { child } = await requireChild(params.id);
  const c = child as Child;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const shareUrl = `${appUrl}/share/${c.family_invite_code}`;

  const updateAction = updateChild.bind(null, c.id);
  const deleteAction = deleteChild.bind(null, c.id);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-bold text-ink">Share with family</h2>
        <p className="mt-1 text-sm text-ink-soft">Keep grandparents and co-parents in the loop.</p>
        <div className="card mt-4 p-5">
          <SharePanel code={c.family_invite_code} shareUrl={shareUrl} />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-ink">Edit {c.name}&apos;s profile</h2>
        <div className="card mt-4 p-6">
          <ChildForm action={updateAction} child={c} submitLabel="Save changes" />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-concern">Danger zone</h2>
        <div className="card mt-4 flex items-center justify-between border-concern/30 p-5">
          <div>
            <p className="font-semibold text-ink">Delete {c.name}&apos;s profile</p>
            <p className="text-sm text-ink-soft">This removes all milestones, journal entries and records. It cannot be undone.</p>
          </div>
          <DeleteButton
            action={deleteAction}
            confirm={`Delete ${c.name}'s profile and all records? This cannot be undone.`}
            label="Delete"
            className="btn bg-concern/10 text-concern hover:bg-concern/20"
          />
        </div>
      </section>
    </div>
  );
}
