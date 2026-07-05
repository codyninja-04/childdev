// Age maths lives in one place. The rest of the app should never do date
// arithmetic inline, because premature correction and the months/years split
// are easy to get subtly wrong.

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Whole months between two dates, counting a month only once the day of month
// is reached. today defaults to now so callers can stay simple.
export function ageInMonths(dateOfBirth: string, today: Date = new Date()): number {
  const dob = new Date(dateOfBirth + 'T00:00:00');
  let months =
    (today.getFullYear() - dob.getFullYear()) * 12 +
    (today.getMonth() - dob.getMonth());
  if (today.getDate() < dob.getDate()) months -= 1;
  return Math.max(0, months);
}

export function ageInDays(dateOfBirth: string, today: Date = new Date()): number {
  const dob = new Date(dateOfBirth + 'T00:00:00');
  return Math.max(0, Math.floor((today.getTime() - dob.getTime()) / MS_PER_DAY));
}

// Corrected age for premature babies, used for the first two years. Full term
// is treated as 40 weeks; anything earlier shifts the effective age back by the
// difference. After 24 months of actual age we stop correcting, which matches
// standard practice.
export function correctedAgeMonths(
  dateOfBirth: string,
  isPremature: boolean,
  gestationalWeeks: number | null,
  today: Date = new Date()
): number {
  const actual = ageInMonths(dateOfBirth, today);
  if (!isPremature || !gestationalWeeks || actual > 24) return actual;
  const weeksEarly = Math.max(0, 40 - gestationalWeeks);
  const correction = Math.round(weeksEarly / 4.345);
  return Math.max(0, actual - correction);
}

// "18 months (1 year 6 months)" — the app shows both everywhere so nobody has
// to convert in their head.
export function formatAge(months: number): string {
  if (months < 24) {
    const label = `${months} month${months === 1 ? '' : 's'}`;
    if (months < 12) return label;
    return `${label} (${humanYears(months)})`;
  }
  return `${humanYears(months)} (${months} months)`;
}

export function humanYears(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (m === 0) return `${y} year${y === 1 ? '' : 's'}`;
  return `${y}y ${m}m`;
}

// Short chip label for a milestone's typical age, e.g. "3-4 months" or "2 years".
export function ageChip(months: number): string {
  if (months < 24) return `${months} mo`;
  return humanYears(months);
}
