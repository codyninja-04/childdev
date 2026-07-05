import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Loads the signed in user, or bounces to the login page. Used at the top of
// every authenticated server component and action.
export async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');
  return { supabase, user };
}

// Loads a child the current user has access to, or 404s. Every child scoped
// page runs through this so RLS and a friendly not found stay in one place.
export async function requireChild(childId: string) {
  const { supabase, user } = await requireUser();

  const { data: child } = await supabase
    .from('children')
    .select('*')
    .eq('id', childId)
    .single();

  if (!child) redirect('/children');
  return { supabase, user, child };
}
