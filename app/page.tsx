import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DOMAINS } from '@/lib/domains';

// Public landing page. If someone is already signed in there is no reason to
// pitch the app, so send them straight to their children.
export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect('/children');

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <span className="text-2xl">🐣</span> ChildDev
        </div>
        <Link href="/login" className="btn-soft">
          Sign in
        </Link>
      </header>

      <section className="mx-auto max-w-3xl px-6 pt-10 pb-16 text-center">
        <span className="chip bg-primary/10 text-primary-dark">Birth to 6 years · Singapore</span>
        <h1 className="mt-5 text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
          Every first, gently tracked.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink-soft">
          Log the moments that matter, see how your little one is tracking against WHO and KKH
          guidelines, keep every health screening on time, and ask about anything you are wondering.
          Grandparents can follow along too.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/login" className="btn-primary px-6 py-3 text-base">
            Start tracking, it is free
          </Link>
          <Link href="/login" className="btn-ghost px-6 py-3 text-base">
            I have an account
          </Link>
        </div>
        <p className="mt-4 text-xs text-ink-faint">
          A memory keeper and a guide, not a diagnostic tool. Always speak to your doctor about real concerns.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="text-2xl">{f.icon}</div>
              <h3 className="mt-3 font-bold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-sm text-ink-soft">{f.body}</p>
            </div>
          ))}
        </div>

        <div className="card mt-8 p-6">
          <h3 className="font-bold text-ink">Eight areas of development, all in one place</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {DOMAINS.map((d) => (
              <span
                key={d.key}
                className="chip text-white"
                style={{ backgroundColor: d.color }}
              >
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-xs text-ink-faint">
        ChildDev is for information and memory keeping. It is not a medical device and does not provide
        diagnoses. For concerns about your child&apos;s development, please see a pediatrician, your
        polyclinic, or KK Women&apos;s and Children&apos;s Hospital.
      </footer>
    </main>
  );
}

const FEATURES = [
  {
    icon: '🌱',
    title: 'Milestones that make sense',
    body: 'See what is typical for your child&apos;s exact age, with warm tips and clear signs of when to check in with a doctor.',
  },
  {
    icon: '🩺',
    title: 'Screening, never missed',
    body: 'Your Health Screening Schedule is laid out from day one, with gentle reminders as each visit approaches.',
  },
  {
    icon: '💬',
    title: 'Ask, any time',
    body: 'Claude answers your development questions with Singapore context, calmly and without alarm.',
  },
].map((f) => ({ ...f, body: f.body.replace(/&apos;/g, '’') }));
