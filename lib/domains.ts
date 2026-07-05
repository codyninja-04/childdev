import type { Domain, MilestoneDefinition, MilestoneLog, MilestoneWithStatus } from './types';

// Display metadata for the eight developmental domains. Order here is the order
// domains appear in the tabs. Colours match tailwind.config.ts.
export const DOMAINS: { key: Domain; label: string; short: string; color: string; blurb: string }[] = [
  { key: 'gross_motor', label: 'Gross Motor', short: 'Motor', color: '#3B82F6', blurb: 'Rolling, sitting, crawling, walking, running.' },
  { key: 'fine_motor', label: 'Fine Motor', short: 'Fine', color: '#0EA5E9', blurb: 'Reaching, grasping, drawing, using a spoon.' },
  { key: 'language', label: 'Language', short: 'Language', color: '#8B5CF6', blurb: 'Babbling, first words, sentences, understanding.' },
  { key: 'social_emotional', label: 'Social & Emotional', short: 'Social', color: '#F59E0B', blurb: 'Smiling, bonding, sharing, playing with others.' },
  { key: 'cognitive', label: 'Cognitive', short: 'Thinking', color: '#14B8A6', blurb: 'Curiosity, problem solving, pretend play.' },
  { key: 'self_care', label: 'Self Care', short: 'Self Care', color: '#EC4899', blurb: 'Feeding, dressing, toileting independence.' },
  { key: 'vision', label: 'Vision', short: 'Vision', color: '#6366F1', blurb: 'Tracking, focusing, recognising faces.' },
  { key: 'hearing', label: 'Hearing', short: 'Hearing', color: '#10B981', blurb: 'Responding to sound, turning to voices.' },
];

export function domainMeta(key: Domain) {
  return DOMAINS.find((d) => d.key === key) ?? DOMAINS[0];
}

// Given a milestone, its log (if any) and the child's effective age, decide how
// it should read. This is the single source of truth for the status colours.
//  - achieved: logged
//  - upcoming: not logged yet, still before the concern age
//  - review:   at or approaching the concern age, worth a gentle check
//  - concern:  well past the concern age with no log
export function statusFor(
  def: MilestoneDefinition,
  log: MilestoneLog | null,
  effectiveAgeMonths: number
): MilestoneWithStatus['status'] {
  if (log) return 'achieved';
  if (effectiveAgeMonths < def.age_months_concern) return 'upcoming';
  if (effectiveAgeMonths < def.age_months_concern + 3) return 'review';
  return 'concern';
}

export function withStatus(
  defs: MilestoneDefinition[],
  logs: MilestoneLog[],
  effectiveAgeMonths: number
): MilestoneWithStatus[] {
  const byMilestone = new Map(logs.map((l) => [l.milestone_id, l]));
  return defs
    .map((def) => {
      const log = byMilestone.get(def.id) ?? null;
      return { ...def, log, status: statusFor(def, log, effectiveAgeMonths) };
    })
    .sort((a, b) => a.age_months_typical - b.age_months_typical);
}

export const STATUS_META: Record<
  MilestoneWithStatus['status'],
  { label: string; color: string; symbol: string }
> = {
  achieved: { label: 'Achieved', color: '#16A34A', symbol: '✓' },
  upcoming: { label: 'Upcoming', color: '#94A3B8', symbol: '○' },
  review: { label: 'Worth a check', color: '#D97706', symbol: '◑' },
  concern: { label: 'Worth a check', color: '#DC2626', symbol: '!' },
};
