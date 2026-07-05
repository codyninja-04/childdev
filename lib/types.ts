// Shared row shapes. These mirror the tables in
// supabase/migrations/001_initial_schema.sql. Kept hand written rather than
// generated so the app reads cleanly and the important nullability is explicit.

export type Domain =
  | 'gross_motor'
  | 'fine_motor'
  | 'language'
  | 'social_emotional'
  | 'cognitive'
  | 'self_care'
  | 'vision'
  | 'hearing';

export type Sex = 'male' | 'female' | 'not_specified';
export type AccessRole = 'parent' | 'family' | 'caregiver';

export interface Child {
  id: string;
  created_at: string;
  name: string;
  date_of_birth: string;
  sex: Sex;
  photo_url: string | null;
  is_premature: boolean;
  gestational_age_at_birth: number | null;
  has_known_conditions: string[];
  notes: string | null;
  family_invite_code: string;
}

export interface MilestoneDefinition {
  id: string;
  domain: Domain;
  age_months_typical: number;
  age_months_concern: number;
  title: string;
  description: string;
  how_to_encourage: string | null;
  when_to_ask_doctor: string | null;
  is_screened_at_hss: boolean;
}

export interface MilestoneLog {
  id: string;
  child_id: string;
  milestone_id: string;
  logged_by: string;
  achieved_at: string;
  child_age_months: number;
  notes: string | null;
  photo_url: string | null;
  video_url: string | null;
}

export interface Observation {
  id: string;
  child_id: string;
  logged_by: string;
  created_at: string;
  observation_date: string;
  child_age_months: number;
  content: string;
  tags: string[];
  photo_url: string | null;
}

export interface GrowthRecord {
  id: string;
  child_id: string;
  recorded_at: string;
  weight_kg: number | null;
  height_cm: number | null;
  head_circ_cm: number | null;
  recorded_by: string | null;
}

export interface HssVisit {
  id: string;
  child_id: string;
  age_months: number;
  visit_date: string | null;
  is_completed: boolean;
  clinic_name: string | null;
  notes: string | null;
  upcoming_reminder_sent: boolean;
}

// A milestone paired with its log status, computed for the current child age.
export type MilestoneStatus = 'achieved' | 'upcoming' | 'review' | 'concern';

export interface MilestoneWithStatus extends MilestoneDefinition {
  log: MilestoneLog | null;
  status: MilestoneStatus;
}
