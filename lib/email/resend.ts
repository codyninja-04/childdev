// Thin Resend wrapper over fetch, so we do not need the SDK as a dependency.
// Returns quietly if no API key is configured, which keeps local development and
// the build working without email set up.
export async function sendEmail(opts: { to: string; subject: string; html: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { skipped: true };

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'ChildDev <reminders@childdev.sg>',
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Resend failed: ${res.status} ${detail}`);
  }
  return { skipped: false };
}
