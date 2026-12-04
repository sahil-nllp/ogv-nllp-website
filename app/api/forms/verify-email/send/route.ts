import { cleanEmail, codeEmail, issueCode, send, throttle } from '../../../../lib/server/forms';
import { handle } from '../../handle';

// Email a 6-digit code to the address being typed into a form
export const POST = handle(async (body, req) => {
  const email = cleanEmail(body.email);
  throttle(req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local');
  const { token, code } = issueCode(email);
  await send({ to: email, ...codeEmail(code) });
  return { token };
});
