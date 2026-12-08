import type { Metadata } from 'next';
import Link from 'next/link';

// Where the newsletter confirm link lands
export const metadata: Metadata = {
  title: { absolute: 'Subscription | Ocean Green Ventures (OGV)' },
  robots: { index: false, follow: false },
};

const COPY = {
  ok: {
    title: ['You’re', 'subscribed.'],
    body: 'Thanks for confirming. Dispatches on venture plumbing, proprietary AI infrastructure and non-dilutive capital will land in your inbox.',
  },
  expired: {
    title: ['Link', 'expired.'],
    body: 'This confirmation link has expired or isn’t valid. Enter your email in the footer again and we’ll send a fresh one.',
  },
  error: {
    title: ['Not quite', 'there.'],
    body: 'We couldn’t finish your subscription just now. Please try the link again in a minute.',
  },
} as const;

export default async function SubscribedPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const c = COPY[status === 'expired' || status === 'error' ? status : 'ok'];
  return (
    <main className="relative min-h-[100svh] bg-[#0c0d0c] text-[#e1e3de] flex items-center px-4 sm:px-6 md:px-[4vw]">
      <div className="max-w-2xl pt-28 pb-20">
        <h1 className="font-serif text-6xl md:text-8xl tracking-tighter leading-[0.95]">
          {c.title[0]} <span className="italic font-light opacity-80">{c.title[1]}</span>
        </h1>
        <p className="mt-8 text-lg md:text-xl text-[#e1e3de]/60 font-light leading-relaxed">{c.body}</p>
        <Link
          href="/"
          className="group mt-12 inline-flex items-center gap-2 rounded-xl bg-[#e1e3de] px-6 py-3.5 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
        >
          Back to OGV
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </main>
  );
}
