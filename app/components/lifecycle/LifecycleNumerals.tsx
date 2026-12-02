'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { lifecycleIntro, lifecycleSteps } from './steps';
import { useHorizontalScroll, type HorizontalSetup } from './useHorizontalScroll';

/*
  Venture Lifecycle, variant A: giant numerals. Type-led and dark. Each stage is a wide frame with its
  number set enormous behind the copy; the number drifts against the scroll (parallax) while the title
  rises into place as the stage arrives. Five segments under the heading fill one after another.
*/

const DISTANCE = 3200;

const setup: HorizontalSetup = (move, { section, track, distance }) => {
  const stages = gsap.utils.toArray<HTMLElement>('.lcA-stage', track);
  stages.forEach((stage) => {
    gsap.fromTo(
      stage.querySelector('.lcA-num'),
      { xPercent: 28 },
      { xPercent: -28, ease: 'none', scrollTrigger: { trigger: stage, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }
    );
    const reveal = { trigger: stage, containerAnimation: move, start: 'left 72%', toggleActions: 'play none none reverse' };
    gsap.fromTo(stage.querySelector('.lcA-title'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: reveal });
    gsap.fromTo(stage.querySelectorAll('.lcA-fade'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.15, stagger: 0.08, ease: 'power2.out', scrollTrigger: reveal });
  });

  // progress: one segment per stage, filling in turn across the whole scroll
  const fills = section.querySelectorAll('.lcA-seg-fill');
  gsap
    .timeline({ scrollTrigger: { trigger: section, start: 'top top', end: `+=${distance}`, scrub: 1 } })
    .fromTo(fills, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1, stagger: 1 });

  // hand-off to The Journey: once the pin releases, the content lags behind the scroll, shrinks a
  // touch and fades, so the next section rises over it instead of meeting it at a hard edge
  const pinEnd = () => move.scrollTrigger?.end ?? 0;
  gsap.fromTo(
    section.querySelectorAll('.lcA-content'),
    { y: 0, scale: 1, opacity: 1 },
    {
      y: () => window.innerHeight * 0.32,
      scale: 0.95,
      opacity: 0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { start: pinEnd, end: () => pinEnd() + window.innerHeight * 0.8, scrub: true, invalidateOnRefresh: true },
    }
  );
};

export default function LifecycleNumerals() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useHorizontalScroll({ sectionRef, trackRef, distance: DISTANCE, setup });

  return (
    <section ref={sectionRef} className="lcA relative isolate w-full bg-[#0c0d0c] border-t border-stone-800 md:h-screen md:overflow-hidden flex flex-col">
      <div className="lcA-content relative z-10 w-full px-[4vw] pt-24 md:pt-28 origin-top">
        <div className="max-w-[1600px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#e1e3de] tracking-tight">Venture Lifecycle</h2>
            <p className="max-w-md text-stone-400 text-sm md:text-base leading-relaxed text-balance">{lifecycleIntro}</p>
          </div>
          <div className="hidden md:grid grid-cols-5 gap-3">
            {lifecycleSteps.map((s) => (
              <div key={s.id} className="flex flex-col gap-2">
                <div className="h-[2px] bg-[#e1e3de]/10 overflow-hidden">
                  <div className="lcA-seg-fill h-full w-full origin-left bg-[#7fbf8e]" style={{ transform: 'scaleX(0)' }} />
                </div>
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#e1e3de]/45">
                  {s.id} {s.phase}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lcA-content flex-1 flex items-center py-16 md:py-0">
        <div ref={trackRef} className="flex flex-col md:flex-row gap-24 md:gap-0 w-full md:w-max px-[4vw] md:px-0">
          {lifecycleSteps.map((step) => (
            <article key={step.id} className="lcA-stage relative shrink-0 flex items-center">
              <span aria-hidden="true" className="lcA-num font-serif select-none">{step.id}</span>
              <div className="relative z-10 flex flex-col gap-5 md:ml-[38%] max-w-[560px]">
                <span className="lcA-fade font-serif italic text-xl md:text-2xl text-[#7fbf8e]">{step.phase}</span>
                <h3 className="overflow-hidden pb-1">
                  <span className="lcA-title block font-serif text-4xl md:text-5xl xl:text-6xl leading-[1.02] tracking-tight text-[#e1e3de] text-balance">
                    {step.title}
                  </span>
                </h3>
                <p className="lcA-fade text-[17px] leading-7 text-[#e1e3de]/75 max-w-[44ch] text-pretty">{step.description}</p>
              </div>
              <span className="hidden md:block absolute right-0 top-[12%] bottom-[12%] w-px bg-[#e1e3de]/[0.08]" />
            </article>
          ))}
          <div className="hidden md:flex shrink-0 w-[34vw] items-center pl-[6vw]">
            <p className="font-serif text-5xl lg:text-6xl tracking-tight text-[#e1e3de]">
              The <span className="italic text-[#7fbf8e]">Result.</span>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .lcA .lcA-num {
          position: relative; display: block; margin-bottom: -0.35em;
          font-size: 9rem; line-height: 0.8; letter-spacing: -0.06em;
          color: transparent; -webkit-text-stroke: 1px rgb(225 227 222 / 0.14);
          background: linear-gradient(180deg, rgb(127 191 142 / 0.28), rgb(127 191 142 / 0) 72%);
          -webkit-background-clip: text; background-clip: text;
        }
        .lcA .lcA-stage { flex-direction: column; align-items: flex-start; }
        @media (min-width: 768px) {
          .lcA .lcA-stage { flex-direction: row; align-items: center; width: 80vw; height: min(54vh, 560px); padding-left: 6vw; }
          .lcA .lcA-num { position: absolute; left: 4vw; top: 50%; transform: translateY(-50%); margin: 0; font-size: clamp(12rem, 50vh, 34rem); }
        }
        @media (min-width: 1280px) { .lcA .lcA-stage { width: 64vw; } }
      `}</style>
    </section>
  );
}
