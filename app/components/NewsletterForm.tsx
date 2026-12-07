'use client';

import { useState } from 'react';

// Footer newsletter: posts to /api/subscribe, which emails a confirm link (double opt-in)
type State = { s: 'idle' | 'sending' } | { s: 'sent'; email: string } | { s: 'error'; msg: string };

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>({ s: 'idle' });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.s === 'sending') return;
    const website = (new FormData(e.currentTarget).get('website') as string) || '';
    setState({ s: 'sending' });
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setState({ s: 'sent', email: email.trim() });
      setEmail('');
    } catch (err) {
      setState({ s: 'error', msg: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    }
  };

  if (state.s === 'sent') {
    return (
      <div role="status" className="max-w-md border-b border-[#7fbf8e]/40 pb-4">
        <p className="text-sm text-[#e1e3de]">
          Check your inbox. We sent a confirmation link to <span className="text-[#9fd3ab]">{state.email}</span>.
        </p>
        <button type="button" onClick={() => setState({ s: 'idle' })} className="mt-2 text-xs text-[#e1e3de]/45 underline-offset-4 hover:text-[#e1e3de] hover:underline">
          Use a different address
        </button>
      </div>
    );
  }

  const sending = state.s === 'sending';
  return (
    <form onSubmit={submit} className="max-w-md">
      <div className="relative flex items-center group">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          required
          maxLength={200}
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state.s === 'error') setState({ s: 'idle' });
          }}
          placeholder="ENTER EMAIL ADDRESS"
          aria-invalid={state.s === 'error' || undefined}
          aria-describedby={state.s === 'error' ? 'newsletter-error' : undefined}
          className="w-full bg-transparent border-b border-[#e1e3de]/20 pb-4 pr-10 text-sm text-[#e1e3de] font-mono tracking-widest placeholder:text-[#e1e3de]/20 focus:outline-none focus:border-[#e1e3de] transition-colors"
        />
        {/* Honeypot: hidden from people, tempting to bots */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <button
          type="submit"
          disabled={sending}
          aria-label={sending ? 'Subscribing' : 'Subscribe'}
          className="absolute right-0 bottom-4 text-[#e1e3de]/50 hover:text-[#e1e3de] disabled:opacity-60 transition-colors outline-none focus-visible:text-[#e1e3de] focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded"
        >
          {sending ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="animate-spin">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1" strokeDasharray="38 12" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="1" strokeLinecap="square" strokeLinejoin="miter" />
            </svg>
          )}
        </button>
      </div>
      <p id="newsletter-error" role="alert" className="mt-3 min-h-[1.25rem] text-xs text-[#e8a598]">
        {state.s === 'error' ? state.msg : ''}
      </p>
    </form>
  );
}
