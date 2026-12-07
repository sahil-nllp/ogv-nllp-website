'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { disciplines, projectById, sprintsOf, daysOf, type Discipline } from '../../lib/expertise-data';

/*
  The four disciplines as chapters. On large screens a sticky index on the left follows the reader
  (scroll-spy) with a progress rail; each chapter says what we build and shows the client ventures it
  shipped in, with their combined sprints and days worked out from the project data.
*/

export default function Disciplines() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = listRef.current;
    if (!root) return;
    const chapters = Array.from(root.querySelectorAll<HTMLElement>('.ex-chapter'));
    // A chapter is "current" while it crosses the middle band of the viewport
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="ex-disciplines" className="relative w-full border-t border-[#e1e3de]/10 px-4 sm:px-6 md:px-[4vw] py-24 md:py-32">
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2 id="ex-disciplines" className="font-serif text-4xl md:text-6xl tracking-tighter leading-[0.95]">
            Four disciplines,
            <br />
            <span className="italic font-light text-[#e1e3de]/70">one system.</span>
          </h2>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            Each one stands on its own. Plumbed together, they take a venture from first brief to funded scale without a hand-off in between.
          </p>
        </div>

        <div className="mt-16 md:mt-24 grid gap-12 lg:grid-cols-[minmax(240px,300px)_1fr] lg:gap-20">
          <nav aria-label="Disciplines" className="hidden lg:block">
            <div className="sticky top-32 flex gap-6">
              <div aria-hidden="true" className="relative w-px bg-[#e1e3de]/10">
                <span
                  className="absolute left-0 top-0 w-px bg-[#7fbf8e] transition-[height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ height: `${((active + 1) / disciplines.length) * 100}%` }}
                />
              </div>
              <ol className="grid gap-1">
                {disciplines.map((d, i) => (
                  <li key={d.id}>
                    <a
                      href={`#${d.id}`}
                      aria-current={i === active ? 'true' : undefined}
                      className={`group grid grid-cols-[2rem_1fr] gap-2 rounded-lg py-3 pr-2 text-left transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                        i === active ? 'text-[#e1e3de]' : 'text-[#e1e3de]/40 hover:text-[#e1e3de]/75'
                      }`}
                    >
                      <span className={`text-sm tabular-nums pt-0.5 ${i === active ? 'text-[#7fbf8e]' : ''}`}>{d.n}</span>
                      <span className="text-[15px] leading-snug">{d.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div ref={listRef} className="grid gap-24 md:gap-36">
            {disciplines.map((d, i) => (
              <Chapter key={d.id} d={d} i={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Chapter({ d, i }: { d: Discipline; i: number }) {
  const proofs = d.proof.map(projectById);
  const sprints = Math.round(proofs.reduce((n, p) => n + sprintsOf(p), 0));
  const days = proofs.reduce((n, p) => n + daysOf(p), 0);
  const wideFirst = proofs.length % 2 === 1;

  return (
    <article id={d.id} data-i={i} className="ex-chapter scroll-mt-28">
      <div className="flex items-baseline gap-4 md:gap-6">
        <span className="font-serif text-2xl md:text-3xl text-[#7fbf8e] tabular-nums">{d.n}</span>
        <h3 className="font-serif text-4xl md:text-5xl xl:text-6xl tracking-tighter leading-[0.95] text-balance">{d.title}</h3>
      </div>
      <p className="mt-6 max-w-2xl text-lg md:text-xl text-[#e1e3de]/65 font-light leading-relaxed">{d.lead}</p>

      <div className="mt-10 md:mt-14 grid gap-10 md:grid-cols-[1fr_1.35fr] md:gap-12">
        <div>
          <h4 className="text-sm text-[#e1e3de]/50">What we build</h4>
          <ul className="mt-4 border-t border-[#e1e3de]/10">
            {d.builds.map((b) => (
              <li key={b} className="flex items-start gap-3 border-b border-[#e1e3de]/10 py-4 text-[15px] md:text-base text-[#e1e3de]/85">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-[#7fbf8e]">
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {b}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-[#e1e3de]/50 tabular-nums">
            Shipped in {proofs.length} client ventures · {sprints} sprints · {days.toLocaleString('en-AU')} days of build
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 self-start">
          {proofs.map((p, k) => (
            <div
              key={p.id}
              className={`group relative overflow-hidden rounded-[20px] border border-[#e1e3de]/[0.09] bg-[#141514] ${
                wideFirst && k === 0 ? 'col-span-2 aspect-[16/8]' : 'aspect-[4/3.4]'
              }`}
            >
              <Image
                src={p.coverImage}
                alt={`${p.name}: ${p.industry}`}
                fill
                sizes={wideFirst && k === 0 ? '(min-width: 1024px) 40vw, 92vw' : '(min-width: 1024px) 20vw, 46vw'}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0c0d0c]/90 via-[#0c0d0c]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-4">
                <p className="font-serif text-lg md:text-xl tracking-tight leading-tight">{p.name}</p>
                <p className="mt-0.5 text-xs text-[#e1e3de]/65">
                  {p.industry}{sprintsOf(p) > 0 && ` · ${sprintsOf(p)} sprints`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
