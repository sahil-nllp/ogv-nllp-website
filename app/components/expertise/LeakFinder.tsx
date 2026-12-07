'use client';

import { useState } from 'react';
import Image from 'next/image';
import { leaks, disciplineById, projectById, sprintsOf } from '../../lib/expertise-data';

/*
  Expertise hero: "find the leak". The visitor picks where their venture is stuck; the panel answers
  with the discipline that fixes it, what we would build first and then, and a client venture where we
  did it. "Read the chapter" jumps to that discipline below.
*/

export default function LeakFinder() {
  const [pick, setPick] = useState(0);
  const leak = leaks[pick];
  const d = disciplineById(leak.discipline);
  const proof = projectById(leak.proof);

  return (
    <section className="relative w-full px-4 sm:px-6 md:px-[4vw] pt-32 md:pt-40 pb-20 md:pb-28">
      <div aria-hidden="true" className="pointer-events-none absolute right-[10%] top-0 h-[50vw] w-[50vw] -translate-y-1/3 rounded-full bg-[#7fbf8e]/[0.05] blur-[120px]" />
      <div className="relative mx-auto max-w-[1600px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-12">
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95]">
            Find the leak.
            <br />
            <span className="italic font-light text-[#e1e3de]/70">We plumb the rest.</span>
          </h1>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            Venture architecture should never rate-limit ambition. Tell us where yours is stuck and see what we would build first.
          </p>
        </div>

        <fieldset className="mt-12 md:mt-16">
          <legend className="mb-4 text-sm text-[#e1e3de]/70">Where is your venture stuck?</legend>
          <div className="flex flex-wrap gap-2.5">
            {leaks.map((l, i) => {
              const on = i === pick;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPick(i)}
                  className={`rounded-full border px-4 md:px-5 py-2.5 md:py-3 text-left text-sm md:text-[15px] transition-[background-color,border-color,color,transform] duration-300 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                    on
                      ? 'border-[#7fbf8e] bg-[#7fbf8e]/[0.14] text-[#e1e3de]'
                      : 'border-[#e1e3de]/12 text-[#e1e3de]/65 hover:border-[#e1e3de]/30 hover:text-[#e1e3de]'
                  }`}
                >
                  {l.symptom}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div aria-live="polite" className="mt-6 md:mt-8">
          <article key={leak.id} className="ex-swap grid gap-2 rounded-[28px] border border-[#e1e3de]/[0.09] bg-[#141514] p-2 md:grid-cols-[1.25fr_1fr] shadow-[inset_0_1px_0_rgb(225_227_222/0.06)]">
            <div className="flex flex-col p-5 md:p-8">
              <span className="text-sm text-[#7fbf8e]">
                {d.n} · {d.title}
              </span>
              <ol className="mt-6 grid gap-5">
                <li className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-[#7fbf8e]/40 text-xs text-[#7fbf8e]">1</span>
                  <div>
                    <span className="block text-xs text-[#e1e3de]/45">First</span>
                    <p className="mt-1 font-serif text-xl md:text-2xl tracking-tight leading-snug">{leak.first}</p>
                  </div>
                </li>
                <li className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-[#e1e3de]/20 text-xs text-[#e1e3de]/60">2</span>
                  <div>
                    <span className="block text-xs text-[#e1e3de]/45">Then</span>
                    <p className="mt-1 font-serif text-xl md:text-2xl tracking-tight leading-snug text-[#e1e3de]/80">{leak.then}</p>
                  </div>
                </li>
              </ol>
              <a
                href={`#${d.id}`}
                className="group mt-8 inline-flex items-center gap-2 self-start text-sm text-[#e1e3de]/70 transition-colors hover:text-[#e1e3de] outline-none rounded focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                Read the {d.short} chapter
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
              </a>
            </div>

            <div className="group relative min-h-[260px] overflow-hidden rounded-[22px]">
              <Image
                src={proof.coverImage}
                alt={`${proof.name}: ${proof.industry}`}
                fill
                sizes="(min-width: 768px) 40vw, 92vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0c0d0c] via-[#0c0d0c]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                <span className="text-xs text-[#e1e3de]/60">Where we did it</span>
                <p className="mt-1 font-serif text-3xl tracking-tight">{proof.name}</p>
                <p className="mt-1 text-sm text-[#e1e3de]/70">
                  {proof.outcome}{sprintsOf(proof) > 0 && ` · ${sprintsOf(proof)} sprints`}
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
