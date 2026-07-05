'use client';

import { useState } from 'react';

// The development Q&A. Streams Claude's answer so it feels like a calm reply
// rather than a spinner. Suggested questions get parents started.
const SUGGESTIONS = [
  'Is it normal that they are not walking yet?',
  'How can I encourage more talking?',
  'What should I expect at the next screening?',
  'How much sleep is typical at this age?',
];

export function AskPanel({ childId, childName }: { childId: string; childName: string }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);

  async function ask(q: string) {
    const text = q.trim();
    if (!text || busy) return;
    setQuestion(text);
    setAnswer('');
    setBusy(true);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId, question: text }),
      });
      if (!res.body) {
        setAnswer('Sorry, no response. Please try again.');
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setAnswer((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch {
      setAnswer('Sorry, something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="card p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <label className="label" htmlFor="q">Ask about {childName}&apos;s development</label>
          <textarea
            id="q"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            className="input"
            placeholder="Type your question…"
          />
          <button type="submit" disabled={busy || !question.trim()} className="btn-primary mt-3">
            {busy ? 'Thinking…' : 'Ask'}
          </button>
        </form>

        {!answer && !busy && (
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => ask(s)} className="chip bg-primary/10 text-primary-dark hover:bg-primary/15">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {(answer || busy) && (
        <div className="card mt-4 p-5">
          <div className="prose-answer text-sm text-ink">
            {answer
              ? answer.split('\n\n').map((p, i) => <p key={i}>{p}</p>)
              : <p className="text-ink-faint">Thinking through {childName}&apos;s question…</p>}
          </div>
          {answer && !busy && (
            <p className="mt-4 border-t border-border/60 pt-3 text-xs text-ink-faint">
              This is developmental information, not medical advice. For real concerns, please see your
              polyclinic, PD, or KK Women&apos;s and Children&apos;s Hospital.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
