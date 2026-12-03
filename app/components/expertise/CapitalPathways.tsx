'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';

/*
  Capital pathways: grants, tenders and R&D tax offsets, beside a rough R&D tax offset estimator.
  Rates are the Australian R&D Tax Incentive's: companies with aggregated turnover under $20M get a
  refundable offset of their tax rate + 18.5% (43.5% for a 25% base-rate entity); larger companies get
  a non-refundable offset of their tax rate + 8.5% (38.5% at 30%), rising to +16.5% above 2% R&D
  intensity. The minimum claim is $20,000 of eligible spend. An estimate only, not tax advice.
  TODO(owner): have OGV's R&D tax adviser confirm the wording and rates before launch.
*/

const PATHWAYS = [
  {
    n: '01',
    title: 'Grants',
    copy: 'Technical roadmaps, compliance architecture and commercial submissions that make a venture competitive for federal and state programs.',
  },
  {
    n: '02',
    title: 'Tenders',
    copy: 'Solution design, delivery plans and evidence for government and enterprise tenders, shaped alongside the venture’s leaders.',
  },
  {
    n: '03',
    title: 'R&D tax offsets',
    copy: 'Core AI and software work aligned with eligible experimental activity, with the experiment logs that hold up when the claim is reviewed.',
  },
];

const MIN = 20_000;
const MAX = 3_000_000;
// The slider is logarithmic: most ventures sit between $50k and $1M, and each step should feel the same
const fromPos = (pos: number) => {
  const v = MIN * Math.pow(MAX / MIN, pos / 1000);
  const step = v < 100_000 ? 1_000 : v < 1_000_000 ? 5_000 : 25_000;
  return Math.round(v / step) * step;
};
const toPos = (v: number) => Math.round((Math.log(v / MIN) / Math.log(MAX / MIN)) * 1000);

const aud = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });

export default function CapitalPathways() {
  const [spend, setSpend] = useState(250_000);
  const [small, setSmall] = useState(true);

  const rate = small ? 0.435 : 0.385;
  const taxRate = small ? 0.25 : 0.3;
  const offset = spend * rate;
  const extra = spend * (rate - taxRate);

  return (
    <section aria-labelledby="ex-capital" className="relative w-full border-t border-[#e1e3de]/10 px-4 sm:px-6 md:px-[4vw] py-24 md:py-32">
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2 id="ex-capital" className="font-serif text-4xl md:text-6xl tracking-tighter leading-[0.95]">
            Capital,
            <br />
            <span className="italic font-light text-[#e1e3de]/70">without giving up equity.</span>
          </h2>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            Building the product is half the job. We plumb ventures for grants, tenders and R&amp;D tax offsets so growth is funded without selling the company.
          </p>
        </div>

        <div className="mt-14 md:mt-20 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <ol className="border-t border-[#e1e3de]/10">
            {PATHWAYS.map((p) => (
              <li key={p.n} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[#e1e3de]/10 py-8 md:py-10">
                <span className="font-serif text-2xl text-[#7fbf8e] tabular-nums">{p.n}</span>
                <div>
                  <h3 className="font-serif text-3xl md:text-4xl tracking-tight">{p.title}</h3>
                  <p className="mt-3 max-w-lg text-[15px] md:text-base text-[#e1e3de]/60 leading-relaxed">{p.copy}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="self-start rounded-[28px] border border-[#e1e3de]/[0.09] bg-[#141514] p-6 md:p-10 shadow-[inset_0_1px_0_rgb(225_227_222/0.06)] lg:sticky lg:top-28">
            <h3 className="font-serif text-2xl md:text-3xl tracking-tight">What could R&amp;D give back?</h3>
            <p className="mt-2 text-sm text-[#e1e3de]/50">A rough estimate under Australia’s R&amp;D Tax Incentive.</p>

            <label htmlFor="ex-spend" className="mt-8 flex items-baseline justify-between gap-4">
              <span className="text-sm text-[#e1e3de]/75">Eligible R&amp;D spend this year</span>
              <span className="font-serif text-2xl tabular-nums">{aud.format(spend)}</span>
            </label>
            <input
              id="ex-spend"
              type="range"
              min={0}
              max={1000}
              value={toPos(spend)}
              onChange={(e) => setSpend(fromPos(Number(e.target.value)))}
              aria-valuetext={aud.format(spend)}
              className="mt-4 w-full accent-[#7fbf8e] cursor-pointer"
            />
            <div className="mt-1.5 flex justify-between text-xs text-[#e1e3de]/35 tabular-nums">
              <span>$20k</span>
              <span>$3M</span>
            </div>

            <div className="mt-7">
              <span className="block text-sm text-[#e1e3de]/75">Aggregated turnover</span>
              <div role="group" aria-label="Aggregated turnover" className="mt-3 inline-flex rounded-full border border-[#e1e3de]/12 p-1">
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    type="button"
                    aria-pressed={small === v}
                    onClick={() => setSmall(v)}
                    className={`rounded-full px-4 py-2 text-sm transition-[background-color,color] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                      small === v ? 'bg-[#e1e3de] text-[#0c0d0c]' : 'text-[#e1e3de]/60 hover:text-[#e1e3de]'
                    }`}
                  >
                    {v ? 'Under $20M' : '$20M or more'}
                  </button>
                ))}
              </div>
            </div>

            <div aria-live="polite" className="mt-9 border-t border-[#e1e3de]/10 pt-7">
              <span className="text-sm text-[#e1e3de]/55">{small ? 'Refundable tax offset, about' : 'Non-refundable tax offset, at least'}</span>
              <Counter value={offset} />
              <p className="mt-3 text-sm text-[#e1e3de]/60 leading-relaxed">
                {small
                  ? 'Refundable means it can come back as cash, even before the venture is profitable.'
                  : 'It reduces tax payable, and the rate rises once R&D is more than 2% of expenses.'}{' '}
                That is about <span className="text-[#7fbf8e] tabular-nums">{aud.format(extra)}</span> more than claiming the same spend as an ordinary deduction.
              </p>
            </div>

            <Link
              href="/contact"
              className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-[#e1e3de] px-6 py-3.5 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141514]"
            >
              Check what you qualify for
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
            <p className="mt-6 text-xs text-[#e1e3de]/35 leading-relaxed">
              Estimate only, not tax advice. Uses the R&amp;D Tax Incentive offset rates for a 25% base-rate entity (under $20M) and a 30% company (larger, up to 2% R&amp;D intensity). Eligibility depends on the activities and on registration with AusIndustry.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// The offset rolls to its new value instead of jumping
function Counter({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const obj = useRef({ v: value });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      obj.current.v = value;
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    const tw = gsap.to(obj.current, { v: value, duration: 0.6, ease: 'power3.out', onUpdate: () => setShown(obj.current.v) });
    return () => {
      tw.kill();
    };
  }, [value]);

  return <p className="mt-2 font-serif text-5xl md:text-6xl tracking-tighter tabular-nums text-[#e1e3de]">{aud.format(Math.round(shown / 10) * 10)}</p>;
}
