import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail } from '@/lib/email/resend';
import { humanYears } from '@/lib/age';
import type { HssVisit, Child } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Runs on a Vercel cron. For every child, finds any upcoming health screening
// whose target month falls within the next two weeks, and emails the parents
// once. Protected by a shared secret so only the cron can trigger it.
export async function GET(req: Request) {
  const auth = req.headers.get('authorization');
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date();
  const horizon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const { data: visitsData } = await admin
    .from('hss_visits')
    .select('*')
    .eq('is_completed', false)
    .eq('upcoming_reminder_sent', false);
  const visits = (visitsData ?? []) as HssVisit[];

  let sent = 0;

  for (const visit of visits) {
    const { data: childData } = await admin
      .from('children')
      .select('*')
      .eq('id', visit.child_id)
      .single();
    if (!childData) continue;
    const child = childData as Child;

    // Target date is date of birth plus the visit's age in months.
    const dob = new Date(child.date_of_birth + 'T00:00:00');
    const target = new Date(dob);
    target.setMonth(target.getMonth() + visit.age_months);
    if (target < now || target > horizon) continue;

    const { data: access } = await admin
      .from('child_access')
      .select('user_id')
      .eq('child_id', child.id)
      .eq('role', 'parent');

    for (const row of access ?? []) {
      const { data: userRes } = await admin.auth.admin.getUserById(row.user_id);
      const email = userRes.user?.email;
      if (!email) continue;
      const label = visit.age_months < 24 ? `${visit.age_months} month` : humanYears(visit.age_months);
      await sendEmail({
        to: email,
        subject: `${child.name}'s ${label} health screening is coming up`,
        html: `<p>Hi,</p><p>${child.name}'s <strong>${label} health screening</strong> is due around ${target.toISOString().slice(0, 10)}. If you have not booked it yet, now is a good time to arrange a visit at your polyclinic.</p><p>Warmly,<br/>ChildDev</p>`,
      });
      sent += 1;
    }

    await admin.from('hss_visits').update({ upcoming_reminder_sent: true }).eq('id', visit.id);
  }

  return Response.json({ ok: true, sent });
}
