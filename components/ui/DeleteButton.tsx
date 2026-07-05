'use client';

import { useState } from 'react';

// Small confirm-then-delete button. Takes a bound server action so each caller
// can pre-fill the ids it needs.
export function DeleteButton({
  action,
  confirm = 'Delete this?',
  label = 'Delete',
  className = 'text-xs text-ink-faint hover:text-concern',
}: {
  action: () => Promise<void>;
  confirm?: string;
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  async function onClick() {
    if (!window.confirm(confirm)) return;
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button onClick={onClick} disabled={busy} className={className}>
      {busy ? '…' : label}
    </button>
  );
}
