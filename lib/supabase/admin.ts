import { createClient } from '@supabase/supabase-js';

// Service role client that bypasses RLS. Used only in two narrow places:
//  - the public family share page, which reads a child by its invite code for
//    a viewer who has no account and no session
//  - the reminder cron, which needs to scan screening visits across families
// Never import this into a client component.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
