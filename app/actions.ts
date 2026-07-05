'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireUser } from '@/lib/session';
import { ageInMonths, correctedAgeMonths } from '@/lib/age';
import type { Sex } from '@/lib/types';

// Every mutation lives here so the pages stay declarative. RLS is the real
// guard; these functions add the friendly checks and revalidation.

function str(form: FormData, key: string): string {
  return (form.get(key) as string | null)?.trim() ?? '';
}
function numOrNull(form: FormData, key: string): number | null {
  const v = str(form, key);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

// --------------------------------- Children ---------------------------------

export async function createChild(form: FormData) {
  const { supabase } = await requireUser();

  const name = str(form, 'name');
  const dob = str(form, 'date_of_birth');
  if (!name || !dob) throw new Error('A name and date of birth are needed.');

  const isPremature = str(form, 'is_premature') === 'on';
  const conditions = str(form, 'has_known_conditions')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  const { data, error } = await supabase
    .from('children')
    .insert({
      name,
      date_of_birth: dob,
      sex: (str(form, 'sex') || 'not_specified') as Sex,
      is_premature: isPremature,
      gestational_age_at_birth: isPremature ? numOrNull(form, 'gestational_age_at_birth') : null,
      has_known_conditions: conditions,
      notes: str(form, 'notes') || null,
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  revalidatePath('/children');
  redirect(`/child/${data.id}`);
}

export async function updateChild(childId: string, form: FormData) {
  const { supabase } = await requireUser();
  const isPremature = str(form, 'is_premature') === 'on';

  const { error } = await supabase
    .from('children')
    .update({
      name: str(form, 'name'),
      date_of_birth: str(form, 'date_of_birth'),
      sex: (str(form, 'sex') || 'not_specified') as Sex,
      is_premature: isPremature,
      gestational_age_at_birth: isPremature ? numOrNull(form, 'gestational_age_at_birth') : null,
      has_known_conditions: str(form, 'has_known_conditions')
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      notes: str(form, 'notes') || null,
      photo_url: str(form, 'photo_url') || null,
    })
    .eq('id', childId);

  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}`);
  revalidatePath('/children');
}

export async function deleteChild(childId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from('children').delete().eq('id', childId);
  if (error) throw new Error(error.message);
  revalidatePath('/children');
  redirect('/children');
}

// Effective age used to stamp logs, honouring premature correction.
async function effectiveAge(supabase: ReturnType<typeof createClient>, childId: string) {
  const { data } = await supabase
    .from('children')
    .select('date_of_birth, is_premature, gestational_age_at_birth')
    .eq('id', childId)
    .single();
  if (!data) return 0;
  return correctedAgeMonths(data.date_of_birth, data.is_premature, data.gestational_age_at_birth);
}

// --------------------------------- Milestones ---------------------------------

export async function logMilestone(childId: string, milestoneId: string, form: FormData) {
  const { supabase, user } = await requireUser();

  const achievedAt = str(form, 'achieved_at') || new Date().toISOString().slice(0, 10);
  const { data: child } = await supabase
    .from('children')
    .select('date_of_birth, is_premature, gestational_age_at_birth')
    .eq('id', childId)
    .single();

  const ageMonths = child
    ? correctedAgeMonths(
        child.date_of_birth,
        child.is_premature,
        child.gestational_age_at_birth,
        new Date(achievedAt + 'T00:00:00')
      )
    : 0;

  const { error } = await supabase.from('milestone_logs').upsert(
    {
      child_id: childId,
      milestone_id: milestoneId,
      logged_by: user.id,
      achieved_at: achievedAt,
      child_age_months: ageMonths,
      notes: str(form, 'notes') || null,
      photo_url: str(form, 'photo_url') || null,
    },
    { onConflict: 'child_id,milestone_id' }
  );

  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/milestones`);
  revalidatePath(`/child/${childId}`);
}

export async function unlogMilestone(childId: string, milestoneId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from('milestone_logs')
    .delete()
    .eq('child_id', childId)
    .eq('milestone_id', milestoneId);
  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/milestones`);
  revalidatePath(`/child/${childId}`);
}

// --------------------------------- Observations ---------------------------------

export async function addObservation(childId: string, form: FormData) {
  const { supabase, user } = await requireUser();
  const content = str(form, 'content');
  if (!content) throw new Error('Write a little something first.');

  const observationDate = str(form, 'observation_date') || new Date().toISOString().slice(0, 10);
  const ageMonths = await effectiveAge(supabase, childId);

  const { error } = await supabase.from('observations').insert({
    child_id: childId,
    logged_by: user.id,
    observation_date: observationDate,
    child_age_months: ageMonths,
    content,
    tags: str(form, 'tags')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    photo_url: str(form, 'photo_url') || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/journal`);
  revalidatePath(`/child/${childId}`);
}

export async function deleteObservation(childId: string, id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from('observations').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/journal`);
}

// --------------------------------- Growth ---------------------------------

export async function addGrowth(childId: string, form: FormData) {
  const { supabase, user } = await requireUser();
  const recordedAt = str(form, 'recorded_at') || new Date().toISOString().slice(0, 10);

  const weight = numOrNull(form, 'weight_kg');
  const height = numOrNull(form, 'height_cm');
  const head = numOrNull(form, 'head_circ_cm');
  if (weight === null && height === null && head === null) {
    throw new Error('Add at least one measurement.');
  }

  const { error } = await supabase.from('growth_records').insert({
    child_id: childId,
    recorded_at: recordedAt,
    weight_kg: weight,
    height_cm: height,
    head_circ_cm: head,
    recorded_by: user.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/growth`);
}

export async function deleteGrowth(childId: string, id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from('growth_records').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/growth`);
}

// --------------------------------- Screening ---------------------------------

export async function updateHssVisit(childId: string, id: string, form: FormData) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from('hss_visits')
    .update({
      is_completed: str(form, 'is_completed') === 'on',
      visit_date: str(form, 'visit_date') || null,
      clinic_name: str(form, 'clinic_name') || null,
      notes: str(form, 'notes') || null,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath(`/child/${childId}/screening`);
  revalidatePath(`/child/${childId}`);
}

// --------------------------------- Family sharing ---------------------------------

// A family member pastes an invite code to gain view access. The code check
// runs through the admin client because the joiner has no access row yet.
export async function joinByCode(form: FormData) {
  const { user } = await requireUser();
  const code = str(form, 'code').toLowerCase().replace(/\s/g, '');
  if (!code) throw new Error('Paste an invite code first.');

  const admin = createAdminClient();
  const { data: child } = await admin
    .from('children')
    .select('id')
    .eq('family_invite_code', code)
    .maybeSingle();

  if (!child) throw new Error('That invite code did not match any child.');

  const { error } = await admin
    .from('child_access')
    .upsert(
      { child_id: child.id, user_id: user.id, role: 'family' },
      { onConflict: 'child_id,user_id', ignoreDuplicates: true }
    );
  if (error) throw new Error(error.message);

  revalidatePath('/children');
  redirect(`/child/${child.id}`);
}
