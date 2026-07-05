'use client';

import { useState } from 'react';

// Two ways to bring family in: a view-only public link for grandparents who do
// not want an account, and an invite code for co-parents who want to sign in and
// contribute. Both copy to the clipboard with one tap.
export function SharePanel({ code, shareUrl }: { code: string; shareUrl: string }) {
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(value: string, which: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="label">View-only link for grandparents</p>
        <div className="flex gap-2">
          <input readOnly value={shareUrl} className="input flex-1 text-ink-soft" />
          <button onClick={() => copy(shareUrl, 'link')} className="btn-ghost shrink-0">
            {copied === 'link' ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-faint">Anyone with this link can view the milestone feed. No sign in needed.</p>
      </div>

      <div>
        <p className="label">Invite code for co-parents and caregivers</p>
        <div className="flex gap-2">
          <input readOnly value={code} className="input flex-1 font-mono text-ink-soft" />
          <button onClick={() => copy(code, 'code')} className="btn-ghost shrink-0">
            {copied === 'code' ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-faint">
          They sign in, then paste this on their children page to join and help track.
        </p>
      </div>
    </div>
  );
}
