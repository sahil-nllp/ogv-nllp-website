import { NextResponse } from 'next/server';
import { FormError } from '../../lib/server/forms';

// Shared JSON handling: FormErrors become their message and status, anything else a generic 500
export function handle(fn: (body: Record<string, unknown>, req: Request) => Promise<unknown>) {
  return async (req: Request) => {
    try {
      const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body || typeof body !== 'object') throw new FormError('Bad request.');
      return NextResponse.json(await fn(body, req));
    } catch (e) {
      if (!(e instanceof FormError)) console.error(e);
      const err = e instanceof FormError ? e : new FormError('Something went wrong. Please try again.', 500);
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
  };
}
