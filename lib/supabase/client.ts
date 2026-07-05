'use client';

import { createBrowserClient } from '@supabase/ssr';

// Browser side Supabase client, used by the auth pages and the client
// components that read or write rows the signed in parent has access to. RLS
// keeps everyone scoped to the children they are on.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
