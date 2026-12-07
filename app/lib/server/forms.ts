import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

/*
  Verified form submissions, with no database.

  The email field verifies itself while the visitor fills in the form:
  1. verify-email/send:  a 6-digit code goes to the address; the browser gets a signed token holding its hash.
  2. verify-email/check: the code matches, so the browser gets a signed proof for that address (2 hours).
  3. submit:             the proof must match the form's email; then the submission goes to OGV
                         (reply-to the visitor) and the visitor gets a short receipt.

  Newsletter (footer), double opt-in:
  1. subscribe:          a signed link (7 days) goes to the address.
  2. subscribe/confirm:  the link is genuine, so the address becomes a Resend contact, joins the
                         "OGV Dispatches" segment (what Broadcasts are sent to), and OGV gets a
                         note (CONTACT_TO). If Resend refuses, the note says so, so no sign-up is lost.

  Mail goes through Resend from the verified domain updates.oceangreen.ventures.
*/

export type FormKind = 'contact' | 'impact';

type FieldSpec = { label: string; required?: boolean; max: number; email?: boolean };

export const FORMS: Record<FormKind, { title: string; fields: Record<string, FieldSpec> }> = {
  contact: {
    title: 'Contact enquiry',
    fields: {
      name: { label: 'Full name', required: true, max: 120 },
      company: { label: 'Company', required: true, max: 160 },
      email: { label: 'Email', required: true, max: 200, email: true },
      message: { label: 'Message', required: true, max: 5000 },
    },
  },
  impact: {
    title: 'Social impact application',
    fields: {
      fullName: { label: 'Full name', required: true, max: 120 },
      email: { label: 'Email', required: true, max: 200, email: true },
      phone: { label: 'Phone / WhatsApp', max: 60 },
      linkedin: { label: 'LinkedIn', max: 300 },
      ventureType: { label: 'Type of venture', required: true, max: 120 },
      pathway: { label: 'Support pathway', required: true, max: 120 },
      problem: { label: 'Problem being addressed', required: true, max: 5000 },
      impact: { label: 'Societal impact', required: true, max: 5000 },
      background: { label: 'Work & background', max: 5000 },
    },
  },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TTL_MS = 10 * 60 * 1000;

export class FormError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new FormError('The form is not set up yet. Please WhatsApp us instead.', 503);
  return v;
}

export function cleanFields(kind: unknown, raw: unknown): { kind: FormKind; fields: Record<string, string> } {
  if (kind !== 'contact' && kind !== 'impact') throw new FormError('Unknown form.');
  if (!raw || typeof raw !== 'object') throw new FormError('Missing form fields.');
  const spec = FORMS[kind].fields;
  const fields: Record<string, string> = {};
  for (const [key, f] of Object.entries(spec)) {
    const v = (raw as Record<string, unknown>)[key];
    const s = typeof v === 'string' ? v.trim() : '';
    if (f.required && !s) throw new FormError(`Please fill in: ${f.label}.`);
    if (s.length > f.max) throw new FormError(`${f.label} is too long.`);
    if (f.email && s && !EMAIL.test(s)) throw new FormError('Please enter a valid email address.');
    fields[key] = s;
  }
  return { kind, fields };
}

// ── Signed tokens ──────────────────────────────────────────

const b64 = (s: string) => Buffer.from(s).toString('base64url');
const sign = (data: string) => createHmac('sha256', env('FORM_SECRET')).update(data).digest('base64url');
const codeHash = (code: string, nonce: string) => sign(`code:${nonce}:${code}`);
const normEmail = (e: string) => e.trim().toLowerCase();

type CodeToken = { t: 'code'; email: string; nonce: string; hash: string; exp: number };
type ProofToken = { t: 'proof'; email: string; exp: number };
type SubToken = { t: 'sub'; email: string; exp: number };
type Token = CodeToken | ProofToken | SubToken;

const seal = (p: Token) => {
  const body = b64(JSON.stringify(p));
  return `${body}.${sign(body)}`;
};

function unseal(token: unknown, expired: string): { p: Token; mac: string } {
  if (typeof token !== 'string') throw new FormError(expired);
  const [body, mac] = token.split('.');
  if (!body || !mac) throw new FormError(expired);
  const want = Buffer.from(sign(body));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) throw new FormError(expired);
  const p = JSON.parse(Buffer.from(body, 'base64url').toString()) as Token;
  if (Date.now() > p.exp) throw new FormError(expired);
  return { p, mac };
}

export function cleanEmail(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s || s.length > 200 || !EMAIL.test(s)) throw new FormError('Please enter a valid email address.');
  return s;
}

/** Step 1: a 6-digit code for this address, and a token holding its hash (10 minutes) */
export function issueCode(email: string): { token: string; code: string } {
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const nonce = b64(String(randomInt(0, 2 ** 47)) + Date.now());
  return { token: seal({ t: 'code', email: normEmail(email), nonce, hash: codeHash(code, nonce), exp: Date.now() + TTL_MS }), code };
}

// Best-effort brute-force guard: wrong guesses per token, per server instance
const misses = new Map<string, number>();

/** Step 2: the code matches, so hand back a proof that this address is verified (2 hours, time to finish the form) */
export function redeemCode(token: unknown, code: unknown): { email: string; proof: string } {
  const expired = 'This code has expired. Please send a new one.';
  const { p, mac } = unseal(token, expired);
  if (p.t !== 'code' || typeof code !== 'string') throw new FormError(expired);
  const tries = misses.get(mac) ?? 0;
  if (tries >= 5) throw new FormError('Too many wrong codes. Please send a new one.', 429);
  if (codeHash(code.replace(/\D/g, ''), p.nonce) !== p.hash) {
    misses.set(mac, tries + 1);
    const left = 4 - tries;
    throw new FormError(`That code doesn't match. ${left > 0 ? `${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Please send a new one.'}`);
  }
  misses.delete(mac);
  return { email: p.email, proof: seal({ t: 'proof', email: p.email, exp: Date.now() + 2 * 60 * 60 * 1000 }) };
}

/** Newsletter step 1: a confirm-link token for this address (7 days) */
export function subscribeToken(email: string): string {
  return seal({ t: 'sub', email: normEmail(email), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
}

/** Newsletter step 2: the confirm link is ours and unexpired; returns the address */
export function redeemSubscribe(token: unknown): string {
  const { p } = unseal(token, 'This link has expired.');
  if (p.t !== 'sub') throw new FormError('This link has expired.');
  return p.email;
}

/** On submit: the proof must be ours, unexpired, and for the address in the form */
export function checkProof(proof: unknown, email: string) {
  const msg = 'Please verify your email address before sending.';
  const { p } = unseal(proof, msg);
  if (p.t !== 'proof' || p.email !== normEmail(email)) throw new FormError(msg);
}

// Best-effort rate limit on sending codes: per IP, per server instance
const sends = new Map<string, number[]>();
export function throttle(ip: string) {
  const now = Date.now();
  const recent = (sends.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) throw new FormError('Too many requests. Please wait a few minutes and try again.', 429);
  recent.push(now);
  sends.set(ip, recent);
}

// ── Mail ───────────────────────────────────────────────────

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const shell = (inner: string) => `<!doctype html><html><body style="margin:0;background:#f3f4f1;padding:32px 16px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0c0d0c">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;border:1px solid #e1e3de">
<div style="font-weight:800;letter-spacing:-0.02em;font-size:20px;margin-bottom:24px">OGV</div>
${inner}
<div style="margin-top:32px;padding-top:16px;border-top:1px solid #e1e3de;font-size:12px;color:#6b6f6a">Ocean Green Ventures</div>
</div></body></html>`;

export async function send(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('MAIL_FROM'),
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    console.error('Resend error', res.status, await res.text().catch(() => ''));
    throw new FormError('We could not send the email just now. Please try again in a minute.', 502);
  }
}

export function codeEmail(code: string) {
  return {
    subject: `${code} is your OGV verification code`,
    text: `Your OGV verification code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
    html: shell(`<p style="margin:0 0 16px;font-size:15px;line-height:1.6">Enter this code on the OGV site to confirm your email address:</p>
<div style="font-size:34px;font-weight:700;letter-spacing:0.3em;padding:16px 20px;background:#f3f4f1;border-radius:12px;text-align:center">${code}</div>
<p style="margin:16px 0 0;font-size:13px;color:#6b6f6a;line-height:1.6">It expires in 10 minutes. If you didn't request this, you can ignore this email.</p>`),
  };
}

export function submissionEmail(kind: FormKind, fields: Record<string, string>) {
  const spec = FORMS[kind];
  const who = fields.name || fields.fullName || fields.email;
  const rows = Object.entries(spec.fields).map(([k, f]) => [f.label, fields[k] || 'Not provided'] as const);
  return {
    subject: `${spec.title}: ${who}`,
    text: `${spec.title} (email verified)\n\n${rows.map(([l, v]) => `${l}:\n${v}`).join('\n\n')}`,
    html: shell(`<p style="margin:0 0 4px;font-size:18px;font-weight:600">${esc(spec.title)}</p>
<p style="margin:0 0 24px;font-size:13px;color:#3d7a4c">Email verified · reply to this email to answer ${esc(who)}</p>
${rows
  .map(
    ([l, v]) => `<div style="margin-bottom:16px"><div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#6b6f6a;margin-bottom:4px">${esc(l)}</div><div style="font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(v)}</div></div>`,
  )
  .join('')}`),
  };
}

export function receiptEmail(kind: FormKind, fields: Record<string, string>) {
  const first = (fields.name || fields.fullName || '').split(/\s+/)[0];
  const what = kind === 'impact' ? 'social impact application' : 'message';
  return {
    subject: kind === 'impact' ? 'We have your OGV social impact application' : 'We have your message — OGV',
    text: `Hi ${first || 'there'},\n\nThanks, we've received your ${what} and will reply to this address soon.\n\nOGV`,
    html: shell(`<p style="margin:0 0 12px;font-size:15px;line-height:1.6">Hi ${esc(first || 'there')},</p>
<p style="margin:0;font-size:15px;line-height:1.6">Thanks, we've received your ${what} and will reply to this address soon.</p>`),
  };
}

// ── Newsletter ─────────────────────────────────────────────

const resend = (path: string, method: string, body?: unknown) =>
  fetch(`https://api.resend.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

// The Resend segment newsletter subscribers join ("OGV Dispatches"); Broadcasts are sent to it.
// Not a secret: it only names the list. RESEND_SEGMENT_ID overrides it.
const NEWSLETTER_SEGMENT = '64f4cade-abff-4e4c-9723-5d226f48d307';

/** Make a confirmed subscriber a Resend contact (subscribed) in the newsletter segment.
    Returns false, after logging why, if Resend refused; the caller then tells OGV to add them by hand. */
export async function addSubscriber(email: string): Promise<boolean> {
  const segment = process.env.RESEND_SEGMENT_ID || NEWSLETTER_SEGMENT;
  const created = await resend('/contacts', 'POST', {
    email,
    unsubscribed: false,
    ...(segment ? { segments: [{ id: segment }] } : {}),
  });
  if (created.ok) return true;
  const why = `${created.status} ${await created.text().catch(() => '')}`;

  // Most likely they're already a contact (e.g. subscribing again after unsubscribing):
  // resubscribe them, then make sure they're in the segment.
  const who = encodeURIComponent(email);
  const updated = await resend(`/contacts/${who}`, 'PATCH', { unsubscribed: false });
  const joined = segment ? await resend(`/contacts/${who}/segments/${encodeURIComponent(segment)}`, 'POST') : updated;
  if (updated.ok && joined.ok) return true;
  console.error('Resend contact error', why, '| update', updated.status, '| segment', joined.status);
  return false;
}

export function confirmSubscribeEmail(link: string) {
  return {
    subject: 'Confirm your OGV subscription',
    text: `Confirm you'd like OGV dispatches on venture plumbing, proprietary AI infrastructure and non-dilutive capital:

${link}

The link works for 7 days. If you didn't ask for this, ignore this email and you won't be subscribed.`,
    html: shell(`<p style="margin:0 0 16px;font-size:15px;line-height:1.6">Confirm you'd like OGV dispatches on venture plumbing, proprietary AI infrastructure and non-dilutive capital.</p>
<a href="${esc(link)}" style="display:inline-block;background:#0c0d0c;color:#e1e3de;text-decoration:none;font-size:15px;font-weight:600;padding:14px 22px;border-radius:12px">Confirm subscription</a>
<p style="margin:16px 0 0;font-size:13px;color:#6b6f6a;line-height:1.6">The link works for 7 days. If you didn't ask for this, ignore this email and you won't be subscribed.</p>`),
  };
}

export function newSubscriberEmail(email: string, onList: boolean) {
  const todo = 'Resend did not accept this contact automatically, so add it by hand in Resend: Audience, then Add contacts (and to your newsletter segment).';
  return {
    subject: `${onList ? 'New subscriber' : 'Action needed: new subscriber'}: ${email}`,
    text: `${email} confirmed their subscription to OGV dispatches.${onList ? '' : `

${todo}`}`,
    html: shell(`<p style="margin:0 0 4px;font-size:18px;font-weight:600">New subscriber</p>
<p style="margin:0;font-size:15px;line-height:1.6">${esc(email)} confirmed their subscription to OGV dispatches.</p>${
      onList ? '' : `<p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:#9a4a2e">${esc(todo)}</p>`
    }`),
  };
}
