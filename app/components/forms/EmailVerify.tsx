'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/*
  Inline email verification. As soon as the address looks complete, a "Verify" button shows inside the field
  (and the code is sent on its own when the visitor leaves the field). Six code slots open under the field;
  once the code matches, the field shows a green check and the form gets a proof to send with the submission.
  Editing the address afterwards starts over.
*/

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = 'idle' | 'sending' | 'sent' | 'checking' | 'verified';

async function post(url: string, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Something went wrong. Please try again.');
  return data;
}

const norm = (e: string) => e.trim().toLowerCase();

export function useEmailVerification(email: string) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [proof, setProof] = useState('');
  const [sentTo, setSentTo] = useState(''); // the address the current code or proof belongs to
  const token = useRef('');

  // Editing the address after a code went out starts over: everything reads as fresh until a new send
  const stale = sentTo !== '' && sentTo !== norm(email);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const looksValid = EMAIL_PATTERN.test(email.trim());

  const sendCode = useCallback(async () => {
    if (!EMAIL_PATTERN.test(email.trim())) return;
    const address = norm(email);
    const resend = sentTo === address;
    setStatus('sending');
    setError('');
    setNotice('');
    setProof('');
    if (!resend) {
      setSentTo('');
      setCooldown(0);
    }
    try {
      const data = await post('/api/forms/verify-email/send', { email: email.trim() });
      token.current = String(data.token);
      setSentTo(address);
      setStatus('sent');
      setCooldown(30);
      if (resend) setNotice('A new code is on its way.');
    } catch (e) {
      setStatus(resend ? 'sent' : 'idle');
      setError((e as Error).message);
    }
  }, [email, sentTo]);

  const checkCode = useCallback(async (code: string) => {
    setStatus('checking');
    setError('');
    setNotice('');
    try {
      const data = await post('/api/forms/verify-email/check', { token: token.current, code });
      setProof(String(data.proof));
      setStatus('verified');
      return true;
    } catch (e) {
      setStatus('sent');
      setError((e as Error).message);
      return false;
    }
  }, []);

  const effective: Status = stale ? 'idle' : status;

  /** Send on its own once, when the visitor leaves a complete address that has no code yet */
  const onEmailBlur = useCallback(() => {
    if (looksValid && effective === 'idle' && !error) sendCode();
  }, [looksValid, effective, error, sendCode]);

  return {
    status: effective,
    /** a code has gone out to this exact address (so a send in progress is a resend) */
    hasCode: !stale && sentTo !== '',
    verified: effective === 'verified',
    proof: stale ? '' : proof,
    looksValid,
    error: stale ? '' : error,
    notice: stale ? '' : notice,
    cooldown: stale ? 0 : cooldown,
    sendCode,
    checkCode,
    onEmailBlur,
  };
}

export type EmailVerification = ReturnType<typeof useEmailVerification>;

function Check({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={2.2}>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Sits inside the email field, on the right: "Verify" once the address looks complete, then "Code sent",
 * then a green check. Give the input enough right padding (pr-28) and wrap both in a `relative` box.
 */
export function EmailVerifyBadge({ v, right = 'right-0' }: { v: EmailVerification; right?: string }) {
  const base = `absolute ${right} top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs font-medium whitespace-nowrap`;
  if (v.status === 'verified') {
    return (
      <span className={`${base} text-[#9fd3ab]`}>
        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#7fbf8e]/15">
          <Check className="h-3 w-3" />
        </span>
        Verified
      </span>
    );
  }
  if (v.hasCode) {
    return <span className={`${base} text-[#e1e3de]/45`}>{v.status === 'sending' ? 'Sending…' : 'Code sent'}</span>;
  }
  if (!v.looksValid) return null;
  return (
    <button
      type="button"
      onClick={v.sendCode}
      disabled={v.status === 'sending'}
      className={`${base} rounded-full bg-[#e1e3de]/[0.08] px-3 py-1.5 text-[#e1e3de] transition-colors duration-300 hover:bg-[#e1e3de]/15 disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60`}
    >
      {v.status === 'sending' ? 'Sending…' : 'Verify'}
    </button>
  );
}

/** Under the email field: the six code slots while a code is out, and any send error. */
export default function EmailVerifyCode({ v, email, id }: { v: EmailVerification; email: string; id: string }) {
  const open = v.hasCode && v.status !== 'verified';
  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${open || (!v.hasCode && v.error) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
    >
      <div className="overflow-hidden">
        {open ? (
          <CodeSlots key={norm(email)} v={v} email={email} id={id} />
        ) : v.error ? (
          <p role="alert" className="pt-2 text-sm text-rose-300">{v.error}</p>
        ) : null}
      </div>
    </div>
  );
}

function CodeSlots({ v, email, id }: { v: EmailVerification; email: string; id: string }) {
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { status } = v;

  useEffect(() => {
    if (status === 'sent' && !v.error) inputRef.current?.focus();
  }, [status, v.error]);

  return (
    <div className="pt-4">
      <label htmlFor={`${id}-code`} className="block text-xs text-[#e1e3de]/50">
        Code sent to <span className="text-[#e1e3de]/80 [overflow-wrap:anywhere]">{email.trim()}</span>
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="relative">
          {/* One real input (paste and one-time-code autofill work), drawn as six slots */}
          <input
            ref={inputRef}
            id={`${id}-code`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            disabled={status === 'checking'}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(next);
              // A wrong code clears the slots so the next attempt starts fresh
              if (next.length === 6) v.checkCode(next).then((ok) => !ok && setCode(''));
            }}
            aria-invalid={!!v.error}
            aria-describedby={v.error ? `${id}-code-error` : undefined}
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
          />
          <div aria-hidden="true" className={`flex gap-2 ${status === 'checking' ? 'opacity-50' : ''}`}>
            {Array.from({ length: 6 }, (_, i) => {
              const active = focused && (i === code.length || (code.length === 6 && i === 5));
              return (
                <span
                  key={i}
                  className={`grid h-11 w-9 place-items-center border-b-2 font-mono text-xl text-[#e1e3de] transition-colors duration-200 ${
                    v.error ? 'border-rose-400/70' : active ? 'border-[#7fbf8e]' : code[i] ? 'border-[#e1e3de]/50' : 'border-[#e1e3de]/15'
                  }`}
                >
                  {code[i] ?? (active ? <span className="h-5 w-px animate-pulse bg-[#7fbf8e]" /> : '')}
                </span>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setCode('');
            v.sendCode();
          }}
          disabled={v.cooldown > 0 || status === 'sending'}
          className="text-xs text-[#e1e3de]/60 underline-offset-4 hover:text-[#e1e3de] hover:underline disabled:text-[#e1e3de]/30 disabled:no-underline outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-sm"
        >
          {status === 'checking' ? 'Checking…' : status === 'sending' ? 'Sending…' : v.cooldown > 0 ? `Resend in ${v.cooldown}s` : 'Resend code'}
        </button>
      </div>
      <div aria-live="polite" className="min-h-[1.5rem] pt-2 text-xs">
        {v.error ? (
          <p id={`${id}-code-error`} className="text-rose-300">{v.error}</p>
        ) : v.notice ? (
          <p className="text-[#9fd3ab]">{v.notice}</p>
        ) : (
          <p className="text-[#e1e3de]/35">Not there? Check your spam folder.</p>
        )}
      </div>
    </div>
  );
}

/** Posts a verified form. */
export function useFormSubmit(kind: 'contact' | 'impact') {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = useCallback(
    async (fields: Record<string, string>, proof: string, website = '') => {
      setBusy(true);
      setError('');
      try {
        await post('/api/forms/submit', { kind, fields, proof, website });
        setDone(true);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [kind],
  );
  return { done, busy, error, setError, submit };
}
