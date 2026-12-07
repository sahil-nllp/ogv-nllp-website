import { NextResponse } from 'next/server';
import { addSubscriber, newSubscriberEmail, redeemSubscribe, send } from '../../../lib/server/forms';

// Footer newsletter, step 2: the visitor clicked the link in their email
export async function GET(req: Request) {
  const url = new URL(req.url);
  const to = (status: 'ok' | 'expired' | 'error') => NextResponse.redirect(new URL(`/subscribed?status=${status}`, url.origin), 303);
  let email: string;
  try {
    email = redeemSubscribe(url.searchParams.get('token'));
  } catch {
    return to('expired');
  }
  // They confirmed, so they are subscribed. If Resend refused the contact, OGV's note says to add
  // it by hand; only if that note can't be delivered either is the sign-up at risk, so then we
  // ask them to try again.
  const onList = await addSubscriber(email).catch((e) => (console.error(e), false));
  const inbox = process.env.CONTACT_TO;
  const noted = inbox ? await send({ to: inbox, ...newSubscriberEmail(email, onList) }).then(() => true, () => false) : false;
  return to(onList || noted ? 'ok' : 'error');
}
