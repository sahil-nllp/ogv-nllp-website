import { FormError, checkProof, cleanFields, receiptEmail, send, submissionEmail } from '../../../lib/server/forms';
import { handle } from '../handle';

// Deliver a form whose email was verified: to OGV (reply-to the visitor), plus a receipt to the visitor
export const POST = handle(async (body) => {
  // Honeypot: a hidden field people never fill in. Pretend it worked so bots learn nothing.
  if (typeof body.website === 'string' && body.website) return { ok: true };
  const { kind, fields } = cleanFields(body.kind, body.fields);
  checkProof(body.proof, fields.email);
  const to = process.env.CONTACT_TO;
  if (!to) throw new FormError('The form is not set up yet. Please WhatsApp us instead.', 503);
  await send({ to, replyTo: fields.email, ...submissionEmail(kind, fields) });
  // The receipt is a courtesy: the submission is already delivered, so a failure here is not an error
  await send({ to: fields.email, ...receiptEmail(kind, fields) }).catch(() => {});
  return { ok: true };
});
