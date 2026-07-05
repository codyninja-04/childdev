import { createClient } from '@/lib/supabase/server';
import { anthropic, CHILD_DEV_MODEL } from '@/lib/claude/client';
import { childDevQaSystemPrompt } from '@/lib/claude/child-dev-qa';
import { correctedAgeMonths } from '@/lib/age';
import type { Child } from '@/lib/types';

export const runtime = 'nodejs';

// Streams a calm, Singapore aware answer about a child's development. The child
// is loaded through the request session, so RLS guarantees the asker has access
// before any context reaches Claude.
export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  let body: { childId?: string; question?: string };
  try {
    body = await req.json();
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  const question = (body.question ?? '').trim();
  if (!body.childId || !question) return new Response('Missing question', { status: 400 });

  const { data: child } = await supabase
    .from('children')
    .select('*')
    .eq('id', body.childId)
    .single();
  if (!child) return new Response('Not found', { status: 404 });
  const c = child as Child;

  const ageMonths = correctedAgeMonths(c.date_of_birth, c.is_premature, c.gestational_age_at_birth);
  const system = childDevQaSystemPrompt({
    name: c.name,
    age_months: ageMonths,
    sex: c.sex,
    is_premature: c.is_premature,
    conditions: c.has_known_conditions,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const events = anthropic.messages.stream({
          model: CHILD_DEV_MODEL,
          max_tokens: 1024,
          system,
          messages: [{ role: 'user', content: question }],
        });
        events.on('text', (text) => controller.enqueue(encoder.encode(text)));
        await events.finalMessage();
        controller.close();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Something went wrong reaching Claude.';
        controller.enqueue(encoder.encode(`\n\n(Sorry, I could not answer just now: ${msg})`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
