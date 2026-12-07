import { cleanEmail, confirmSubscribeEmail, send, subscribeToken, throttle } from '../../lib/server/forms';
import { handle } from '../forms/handle';

// Footer newsletter, step 1: email the visitor a link to confirm (double opt-in)
export const POST = handle(async (body, req) => {
  // Honeypot: a hidden field people never fill in. Pretend it worked so bots learn nothing.
  if (typeof body.website === 'string' && body.website) return { ok: true };
  const email = cleanEmail(body.email);
  throttle(req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local');
  const link = `${new URL(req.url).origin}/api/subscribe/confirm?token=${encodeURIComponent(subscribeToken(email))}`;
  await send({ to: email, ...confirmSubscribeEmail(link) });
  return { ok: true };
});
