import { requireUser } from '@/lib/session';
import { AppHeader } from '@/components/layout/AppHeader';

// Guards the whole signed in area and paints the shared header. Individual
// children are checked again in requireChild, so this only needs a user.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  return (
    <div className="min-h-screen">
      <AppHeader email={user.email} />
      <main className="mx-auto max-w-4xl px-5 py-6">{children}</main>
    </div>
  );
}
