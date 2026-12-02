'use client';

import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type HorizontalCtx = { section: HTMLElement; track: HTMLElement; distance: number };
export type HorizontalSetup = (move: gsap.core.Tween, ctx: HorizontalCtx) => void;

/*
  The Venture Lifecycle scroll, shared by every design variant: from 768px the section pins and the
  track is scrubbed sideways over `distance` px of vertical scroll. The track travels until its right
  edge meets the right edge of `viewportRef` (the window when omitted). `setup` receives the moving
  tween (for containerAnimation triggers) and runs inside the same matchMedia context, so everything
  it creates is reverted with it. Pass a module-level function so the effect runs once.
*/
export function useHorizontalScroll({
  sectionRef,
  trackRef,
  viewportRef,
  distance = 3000,
  setup,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  trackRef: RefObject<HTMLElement | null>;
  viewportRef?: RefObject<HTMLElement | null>;
  distance?: number;
  setup?: HorizontalSetup;
}) {
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const move = gsap.to(track, {
        x: () => -(track.scrollWidth - (viewportRef?.current?.clientWidth ?? window.innerWidth)),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 1,
          start: 'top top',
          end: `+=${distance}`,
          invalidateOnRefresh: true,
        },
      });
      setup?.(move, { section, track, distance });
    });
    return () => mm.revert();
  }, [sectionRef, trackRef, viewportRef, distance, setup]);
}
