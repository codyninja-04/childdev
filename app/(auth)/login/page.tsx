'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

// Google OAuth sign in. Kept to a single button because that is the only path,
// and parents should not have to think about it.
export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${appUrl}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="card w-full max-w-sm p-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-lg font-extrabold text-ink">
          <span className="text-2xl">🐣</span> ChildDev
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-ink">Welcome</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Sign in to track your little one&apos;s development and keep the whole family in the loop.
        </p>

        <button onClick={signIn} disabled={loading} className="btn-ghost mt-6 w-full py-3">
          <GoogleMark />
          {loading ? 'Redirecting…' : 'Continue with Google'}
        </button>

        {error && <p className="mt-4 text-sm text-concern">{error}</p>}

        <p className="mt-6 text-xs text-ink-faint">
          By continuing you agree that ChildDev is an informational tool, not medical advice.
        </p>
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
