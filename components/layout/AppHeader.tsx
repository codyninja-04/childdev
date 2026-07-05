import Link from 'next/link';
import { SignOutButton } from './SignOutButton';

// Slim top bar shared across the signed in app. The child specific navigation
// lives lower down, inside each child's own layout.
export function AppHeader({ email }: { email?: string | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3">
        <Link href="/children" className="flex items-center gap-2 font-extrabold text-ink">
          <span className="text-xl">🐣</span> ChildDev
        </Link>
        <div className="flex items-center gap-4">
          {email && <span className="hidden text-xs text-ink-faint sm:inline">{email}</span>}
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
