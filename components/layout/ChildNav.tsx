'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Horizontal, scrollable tab bar for a single child. Kept client side only so
// the active tab can be highlighted from the path.
export function ChildNav({ childId }: { childId: string }) {
  const pathname = usePathname();
  const base = `/child/${childId}`;
  const tabs = [
    { href: base, label: 'Overview' },
    { href: `${base}/milestones`, label: 'Milestones' },
    { href: `${base}/journal`, label: 'Journal' },
    { href: `${base}/growth`, label: 'Growth' },
    { href: `${base}/screening`, label: 'Screening' },
    { href: `${base}/ask`, label: 'Ask' },
    { href: `${base}/settings`, label: 'Settings' },
  ];

  return (
    <nav className="-mx-5 mt-5 overflow-x-auto px-5">
      <div className="flex gap-1 border-b border-border/70">
        {tabs.map((t) => {
          const active = t.href === base ? pathname === base : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'border-primary text-primary-dark'
                  : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
