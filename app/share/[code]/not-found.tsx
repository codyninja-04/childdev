import Link from 'next/link';

export default function ShareNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="card max-w-sm p-8 text-center">
        <div className="text-4xl">🔎</div>
        <h1 className="mt-3 text-xl font-bold text-ink">This link is not active</h1>
        <p className="mt-2 text-sm text-ink-soft">
          The family link may have changed or been turned off. Ask whoever shared it for an updated one.
        </p>
        <Link href="/" className="btn-soft mt-5">Go to ChildDev</Link>
      </div>
    </main>
  );
}
