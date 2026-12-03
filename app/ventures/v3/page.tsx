'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { Flip, ScrollTrigger, ScrollToPlugin } from 'gsap/all';
import { projectsData, type Project } from '../../lib/projects-data';
import { productsData, type Product } from '../../lib/ventures-products';
import Footer from '../../components/Footer';
import AppWindow from '../../components/ventures/AppWindow';

gsap.registerPlugin(Flip, ScrollTrigger, ScrollToPlugin);

/*
  /ventures/v3: "the reel".
  The choice is type: two giant rows, Client builds and Our products. Hovering one floats a preview by
  the pointer (client covers cycling, or the product window). Picking one morphs both names (Flip) into
  a compact switcher.
  - Client builds: a pinned horizontal reel, one large slide per venture. Under it the scrubber is a bar
    chart of the portfolio (bar height = build length) with a running tally of sprints and days as you
    scroll; a bar jumps to its venture. Small screens and reduced motion get a plain vertical list.
  - Our products: a light sheet rises over the page (the header turns light with it). Live products get
    feature rows; pilots and builds in progress sit in "In the workshop", each with its stage track.
  The track lives in the URL (?track=clients|products), like /ventures and /ventures/v2.
*/

type Track = 'clients' | 'products';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (n: number) => n.toLocaleString('en-AU');

// ─────────────────────────────────────────────
// What the data says
// ─────────────────────────────────────────────

const sprintsOf = (p: Project) => parseFloat(p.duration) || 0;
const daysOf = (p: Project) => Number(p.duration.match(/\((\d+)\s*days?\)/i)?.[1] ?? 0);

const N = projectsData.length;
const SPRINTS = projectsData.map(sprintsOf);
const MAX_SPRINTS = Math.max(...SPRINTS);
const TOTAL_SPRINTS = Math.round(SPRINTS.reduce((a, b) => a + b, 0));
const TOTAL_DAYS = projectsData.reduce((n, p) => n + daysOf(p), 0);
// running totals: everything built up to and including venture i
const CUM_SPRINTS = SPRINTS.map((_, i) => Math.round(SPRINTS.slice(0, i + 1).reduce((a, b) => a + b, 0)));
const CUM_DAYS = projectsData.map((_, i) => projectsData.slice(0, i + 1).reduce((n, p) => n + daysOf(p), 0));

const STAGES: Product['stage'][] = ['In development', 'Pilot', 'Live'];
const STAGE_WORDS: [Product['stage'], string][] = [['Live', 'live'], ['Pilot', 'in pilot'], ['In development', 'in development']];
const PRODUCT_SUMMARY = STAGE_WORDS.map(([s, w]) => [productsData.filter((p) => p.stage === s).length, w] as const)
  .filter(([n]) => n > 0)
  .map(([n, w]) => `${n} ${w}`)
  .join(' · ');

const TRACKS: { id: Track; n: string; name: string; meta: string; count: number }[] = [
  { id: 'clients', n: '01', name: 'Client builds', meta: `${N} ventures · ${TOTAL_SPRINTS} sprints`, count: N },
  { id: 'products', n: '02', name: 'Our products', meta: PRODUCT_SUMMARY, count: productsData.length },
];

const PREVIEW = projectsData.slice(0, 6);

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────

const readTrack = (): Track | null => {
  const t = new URLSearchParams(window.location.search).get('track');
  return t === 'clients' || t === 'products' ? t : null;
};

export default function VenturesReelPage() {
  // undefined until the URL has been read on the client
  const [urlTrack, setTrack] = useState<Track | null | undefined>(undefined);
  const track = urlTrack ?? null;
  const ready = urlTrack !== undefined;

  useEffect(() => {
    const sync = () => setTrack(readTrack());
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const choose = useCallback(
    (next: Track) => {
      if (next === track) return;
      const url = `${window.location.pathname}?track=${next}`;
      if (track === null) window.history.pushState(null, '', url);
      else window.history.replaceState(null, '', url);
      setTrack(next);
    },
    [track]
  );

  const other = TRACKS.find((t) => t.id !== track);

  return (
    <main className="vreel relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-x-clip flex flex-col">
      <style>{`
        @keyframes vr-fade { from { opacity: 0; } to { opacity: 1; } }
        .vreel .vr-fade { animation: vr-fade 520ms ease 200ms both; }
        .vreel .vr-show { animation: vr-fade 600ms ease both; }
        @keyframes vr-rise { from { transform: translateY(90px); opacity: 0; } to { transform: none; opacity: 1; } }
        .vreel .vr-rise { animation: vr-rise 900ms cubic-bezier(.16,1,.3,1) both; }
        @keyframes vr-ring { from { transform: scale(1); opacity: .8; } to { transform: scale(2.6); opacity: 0; } }
        .vreel .vr-ring { animation: vr-ring 1.8s cubic-bezier(.2,.7,.2,1) infinite; }
        .vreel .vr-slide { transition: opacity 500ms ease, border-color 500ms ease; }
        .vreel .vr-slide[data-dim] { opacity: .38; }
        @media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
          .vreel .vr-pin { height: 100vh; overflow: hidden; padding-top: 7.25rem; }
          .vreel .vr-track { flex-direction: row; width: max-content; flex: 1 1 0; min-height: 0; padding-bottom: 1.25rem; }
          .vreel .vr-slide { width: min(70vw, 1100px); grid-template-columns: 1.2fr 1fr; grid-template-rows: 1fr; }
          .vreel .vr-photo { aspect-ratio: auto; }
          .vreel .vr-tally { order: 2; }
        }
        @media (prefers-reduced-motion: reduce) {
          .vreel .vr-fade, .vreel .vr-show, .vreel .vr-rise { animation: none; }
          .vreel .vr-ring { animation: none; opacity: 0; }
        }
      `}</style>

      <section className={`relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pt-32 md:pt-36 ${track === null ? 'min-h-[100svh]' : ''}`}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-10">
          <h1 className="font-serif text-4xl md:text-5xl tracking-tighter leading-[0.95]">
            Deployed <span className="italic font-light text-[#e1e3de]/70">Ventures.</span>
          </h1>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            A portfolio of proprietary AI systems, connected health ecosystems, and venture-plumbing partnerships.
          </p>
        </div>
        <Choice track={track} ready={ready} onChoose={choose} />
      </section>

      {track === 'clients' && <ClientsReel key="clients" />}
      {track === 'products' && <ProductsSheet key="products" />}

      {track !== null && other && (
        <section className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pt-10 pb-24 md:pb-32">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-[#e1e3de]/10 pt-10 md:pt-12">
            <h2 className="font-serif text-3xl md:text-4xl tracking-tight">
              Ready to <span className="italic font-light opacity-90">build?</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  choose(other.id);
                  window.scrollTo({ top: 0 });
                }}
                className="group inline-flex items-center gap-2 rounded-xl border border-[#e1e3de]/15 px-6 py-3.5 text-sm font-medium transition-[border-color,transform] duration-300 hover:border-[#e1e3de]/40 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                See {other.name.toLowerCase()}
              </button>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#e1e3de] px-6 py-3.5 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
              >
                Start a venture
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      <div className="relative z-20 w-full mt-auto">
        <Footer />
      </div>
    </main>
  );
}

// ─────────────────────────────────────────────
// The choice: two giant rows that fold into a switcher
// ─────────────────────────────────────────────

function Choice({ track, ready, onChoose }: { track: Track | null; ready: boolean; onChoose: (t: Track) => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const compact = track !== null;

  const pick = (t: Track) => {
    if (t === track) return;
    if (listRef.current && !reduceMotion()) flipState.current = Flip.getState(listRef.current.querySelectorAll('.vr-name'));
    onChoose(t);
  };

  // The names keep their flip ids across both layouts, so they glide and shrink into the switcher
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, { duration: 0.85, ease: 'power3.inOut', scale: true });
  }, [track]);

  return (
    <div style={{ visibility: ready ? undefined : 'hidden' }}>
      {compact ? (
        <div ref={listRef} role="group" aria-label="Choose what to see" className="mt-10 md:mt-12 flex flex-wrap items-end gap-x-8 md:gap-x-12 gap-y-4 border-b border-[#e1e3de]/10">
          {TRACKS.map((t) => {
            const on = t.id === track;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => pick(t.id)}
                className="group relative flex items-baseline gap-3 pb-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-sm"
              >
                <span
                  data-flip-id={`name-${t.id}`}
                  className={`vr-name inline-block origin-bottom-left font-serif text-3xl sm:text-4xl md:text-5xl tracking-tighter leading-none transition-colors duration-500 ${
                    on ? 'text-[#e1e3de]' : 'text-[#e1e3de]/30 group-hover:text-[#e1e3de]/70'
                  }`}
                >
                  {t.name}
                </span>
                <span className={`vr-fade text-sm tabular-nums ${on ? 'text-[#7fbf8e]' : 'text-[#e1e3de]/35'}`}>{t.count}</span>
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-px left-0 right-0 h-[2px] origin-left bg-[#7fbf8e] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${on ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </button>
            );
          })}
        </div>
      ) : (
        <ChoiceRows listRef={listRef} onPick={pick} />
      )}
    </div>
  );
}

function ChoiceRows({ listRef, onPick }: { listRef: React.RefObject<HTMLDivElement | null>; onPick: (t: Track) => void }) {
  const [hover, setHover] = useState<Track | null>(null);
  const [frame, setFrame] = useState(0);
  const previewRef = useRef<HTMLDivElement>(null);
  const qx = useRef<gsap.QuickToFunc | null>(null);
  const qy = useRef<gsap.QuickToFunc | null>(null);
  const placed = useRef(false);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    qx.current = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    qy.current = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
  }, []);

  // While Client builds is hovered, the preview flicks through the client covers
  useEffect(() => {
    if (hover !== 'clients' || reduceMotion()) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % PREVIEW.length), 720);
    return () => window.clearInterval(id);
  }, [hover]);

  const follow = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !previewRef.current) return;
    const w = previewRef.current.offsetWidth;
    const h = previewRef.current.offsetHeight;
    // sit right of the pointer, or left of it near the right edge
    const x = e.clientX + 28 + w > window.innerWidth - 16 ? e.clientX - 28 - w : e.clientX + 28;
    const y = clamp(e.clientY - h / 2, 16, window.innerHeight - h - 16);
    if (!placed.current || reduceMotion()) {
      gsap.set(previewRef.current, { x, y });
      qx.current?.(x);
      qy.current?.(y);
      placed.current = true;
    } else {
      qx.current?.(x);
      qy.current?.(y);
    }
  };

  return (
    <>
      <div
        ref={listRef}
        className="group/rows mt-10 md:mt-14 border-b border-[#e1e3de]/10"
        onPointerMove={follow}
        onPointerLeave={() => {
          setHover(null);
          placed.current = false;
        }}
      >
        {TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onPick(t.id)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(t.id)}
            className="vr-row group grid w-full grid-cols-[1fr_auto] md:grid-cols-[3rem_1fr_auto] items-center gap-x-4 md:gap-x-6 border-t border-[#e1e3de]/10 py-6 md:py-8 text-left transition-opacity duration-500 group-hover/rows:opacity-30 hover:!opacity-100 outline-none focus-visible:!opacity-100 focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0c0d0c]"
          >
            <span className="hidden md:block self-start pt-[1.4vw] text-sm tabular-nums text-[#e1e3de]/40">{t.n}</span>
            <span className="min-w-0">
              <span className="block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[1.2vw]">
                <span data-flip-id={`name-${t.id}`} className="vr-name inline-block origin-bottom-left font-serif text-[11vw] md:text-[8.2vw] 2xl:text-[132px] leading-[0.9] tracking-tighter">
                  {t.name}
                </span>
              </span>
              <span className="mt-3 block text-sm text-[#e1e3de]/50 md:hidden">{t.meta}</span>
            </span>
            <span className="flex items-center gap-6">
              <span className="hidden md:block text-right text-sm text-[#e1e3de]/50 tabular-nums">{t.meta}</span>
              <span
                aria-hidden="true"
                className="grid h-12 w-12 md:h-16 md:w-16 place-items-center rounded-full border border-[#e1e3de]/15 text-lg md:text-xl transition-[transform,background-color,color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-45 group-hover:border-[#e1e3de] group-hover:bg-[#e1e3de] group-hover:text-[#0c0d0c]"
              >
                →
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Pointer preview: mouse only */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-40 hidden [@media(hover:hover)_and_(pointer:fine)]:block w-[320px] h-[210px] transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hover ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#e1e3de]/10 bg-[#141514] shadow-[0_30px_60px_-28px_rgba(0,0,0,0.85)]">
          {PREVIEW.map((p, i) => (
            <Image
              key={p.id}
              src={p.coverImage}
              alt=""
              fill
              sizes="320px"
              className={`object-cover transition-opacity duration-300 ${hover === 'clients' && i === frame ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
          {hover === 'clients' && (
            <span className="absolute bottom-3 left-3 rounded-full bg-[#0c0d0c]/70 px-2.5 py-1 text-xs text-[#e1e3de]/85 backdrop-blur">
              {PREVIEW[frame].name}
            </span>
          )}
          <div className={`absolute inset-0 transition-opacity duration-300 ${hover === 'products' ? 'opacity-100' : 'opacity-0'}`}>
            <div className="absolute inset-0">
              <div className="lit-panel h-full !min-h-0 !rounded-none" />
            </div>
            <div className="absolute inset-0 grid place-items-center">
              <AppWindow className="w-[78%]" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────
// Client builds: the reel
// ─────────────────────────────────────────────

function ClientsReel() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const jumpTo = useRef<((i: number) => void) | null>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const pin = pinRef.current;
      const track = trackRef.current;
      if (!pin || !track) return;
      const dist = () => Math.max(0, track.scrollWidth - pin.clientWidth);
      // where the slides sit along the track, so the active one is the one nearest the middle
      const measure = () => {
        const s = track.children as HTMLCollectionOf<HTMLElement>;
        return { step: s.length > 1 ? s[1].offsetLeft - s[0].offsetLeft : 1, c0: s[0].offsetLeft + s[0].offsetWidth / 2 };
      };
      let m = measure();

      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          // the reel travels a little faster than the page scrolls, so 14 ventures don't take forever
          end: () => `+=${dist() * 0.7}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefresh: () => {
            m = measure();
          },
          onUpdate: (self) => {
            const x = self.progress * dist();
            const i = clamp(Math.round((x + pin.clientWidth / 2 - m.c0) / m.step), 0, N - 1);
            setActive((a) => (a === i ? a : i));
          },
        },
      });

      jumpTo.current = (i: number) => {
        const st = tween.scrollTrigger;
        if (!st) return;
        const d = dist();
        const p = d ? clamp((m.c0 + i * m.step - pin.clientWidth / 2) / d, 0, 1) : 0;
        gsap.to(window, { scrollTo: st.start + p * (st.end - st.start), duration: 0.9, ease: 'power2.inOut', overwrite: true });
      };
      setPinned(true);

      return () => {
        jumpTo.current = null;
        setPinned(false);
      };
    });
    return () => mm.revert();
  }, []);

  const jump = (i: number) => {
    if (jumpTo.current) jumpTo.current(i);
    else document.getElementById(`vr-slide-${projectsData[i].id}`)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section aria-label="Client builds" className="vr-show relative z-10 w-full mt-8 md:mt-10">
      <div ref={pinRef} className="vr-pin relative flex w-full flex-col">
        <div className="vr-tally order-first w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-8 lg:pb-7">
          <Tally active={pinned ? active : -1} onJump={jump} live={pinned} />
        </div>
        <div ref={trackRef} className="vr-track flex flex-col gap-5 lg:gap-6 px-4 sm:px-6 md:px-[4vw]">
          {projectsData.map((p, i) => (
            <Slide key={p.id} p={p} i={i} dim={pinned && i !== active} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Tally({ active, onJump, live }: { active: number; onJump: (i: number) => void; live: boolean }) {
  const at = Math.max(active, 0);
  return (
    <div className="flex flex-col lg:flex-row lg:items-end gap-5 lg:gap-12">
      {live && (
        <div className="flex shrink-0 gap-10" aria-live="polite">
          <Figure value={fmt(CUM_SPRINTS[at])} total={fmt(TOTAL_SPRINTS)} label="sprints built so far" />
          <Figure value={fmt(CUM_DAYS[at])} total={fmt(TOTAL_DAYS)} label="days of build" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="mb-2.5 text-xs text-[#e1e3de]/40">Every venture by build length · pick one to jump to it</p>
        <div className="flex h-12 items-end gap-1 lg:gap-1.5">
          {projectsData.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onJump(i)}
              aria-label={`${p.name}, ${fmt(SPRINTS[i])} sprints`}
              aria-current={i === active ? 'true' : undefined}
              className="group flex h-full flex-1 items-end rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              <span
                className={`block w-full rounded-[3px] transition-colors duration-300 ${
                  i === active
                    ? 'bg-[#7fbf8e]'
                    : i < active
                      ? 'bg-[#e1e3de]/40 group-hover:bg-[#e1e3de]/70'
                      : 'bg-[#e1e3de]/[0.13] group-hover:bg-[#e1e3de]/45'
                }`}
                style={{ height: `${Math.max(10, (SPRINTS[i] / MAX_SPRINTS) * 100)}%` }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Figure({ value, total, label }: { value: string; total: string; label: string }) {
  return (
    <div>
      <div className="font-serif text-4xl tracking-tight leading-none tabular-nums">
        {value}
        <span className="text-lg text-[#e1e3de]/35"> / {total}</span>
      </div>
      <div className="mt-2 text-xs text-[#e1e3de]/45">{label}</div>
    </div>
  );
}

function Slide({ p, i, dim }: { p: Project; i: number; dim: boolean }) {
  const sprints = SPRINTS[i];
  return (
    <article
      id={`vr-slide-${p.id}`}
      aria-label={`${p.name}, venture ${i + 1} of ${N}`}
      data-dim={dim ? '' : undefined}
      className="vr-slide group grid shrink-0 scroll-mt-28 gap-4 lg:gap-8 rounded-[28px] border border-[#e1e3de]/[0.09] bg-[#141514] p-2 lg:p-3 shadow-[inset_0_1px_0_rgb(225_227_222/0.06)]"
    >
      <div className="vr-photo relative aspect-[16/10] overflow-hidden rounded-[20px]">
        <Image
          src={p.coverImage}
          alt={`${p.name}: ${p.industry}`}
          fill
          sizes="(min-width: 1024px) 40vw, 92vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex min-h-0 flex-col p-3 pb-4 lg:py-5 lg:pr-6 lg:pl-0">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="rounded-full border border-[#7fbf8e]/30 bg-[#7fbf8e]/10 px-3 py-1 text-xs text-[#7fbf8e]">{p.industry}</span>
          <span className="tabular-nums text-[#e1e3de]/40">
            {pad(i + 1)} / {pad(N)}
          </span>
        </div>
        <h3 className="mt-5 font-serif text-4xl lg:text-5xl xl:text-6xl tracking-tighter leading-[0.95]">{p.name}</h3>
        <p className="mt-3 text-lg text-[#e1e3de]/70 font-light leading-snug">{p.outcome}.</p>
        <ul className="mt-5 grid gap-1.5 text-sm text-[#e1e3de]/60">
          {p.scope.slice(0, 4).map((s) => (
            <li key={s} className="flex gap-2.5">
              <span aria-hidden="true" className="text-[#7fbf8e]">•</span>
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          <div className="flex flex-wrap gap-1.5">
            {p.tools.slice(0, 3).map((t) => (
              <span key={t} className="rounded-lg border border-[#e1e3de]/10 px-2.5 py-1 text-xs text-[#e1e3de]/60">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3 text-sm">
            <span className="tabular-nums text-[#e1e3de]/80">{fmt(sprints)} sprints</span>
            <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#e1e3de]/10">
              <span className="block h-full origin-left rounded-full bg-[#7fbf8e]" style={{ transform: `scaleX(${sprints / MAX_SPRINTS})` }} />
            </span>
            <span className="tabular-nums text-[#e1e3de]/45">{fmt(daysOf(p))} days</span>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────
// Our products: a light sheet
// ─────────────────────────────────────────────

function ProductsSheet() {
  const sheetRef = useRef<HTMLElement>(null);
  const live = productsData.filter((p) => p.stage === 'Live');
  // furthest along first
  const building = productsData.filter((p) => p.stage !== 'Live').sort((a, b) => STAGES.indexOf(b.stage) - STAGES.indexOf(a.stage));

  // The header pill turns light while it sits over the sheet. The trigger is the section around the sheet,
  // which never moves, so the sheet's rise animation can't skew where this starts.
  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: sheetRef.current,
      start: 'top+=32 72px',
      end: 'bottom 72px',
      toggleClass: { targets: '#main-header', className: 'theme-light' },
    });
    return () => {
      st.kill();
      document.getElementById('main-header')?.classList.remove('theme-light');
    };
  }, []);

  return (
    <section ref={sheetRef} aria-label="Our products" className="relative z-10 w-full px-2 sm:px-3 pt-8">
      <div className="vr-rise relative overflow-hidden rounded-[32px] md:rounded-[44px] bg-[#e6e9e2] text-[#1f261d]">
        <div className="mx-auto max-w-[1576px] px-2 sm:px-3 md:px-[calc(4vw-12px)] py-16 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-12 md:mb-16">
            <h2 className="font-serif text-4xl md:text-6xl tracking-tighter leading-[0.95]">
              Built and run <span className="italic font-light">by OGV.</span>
            </h2>
            <p className="text-base md:text-lg text-[#1f261d]/60 tabular-nums">{PRODUCT_SUMMARY}</p>
          </div>

          {live.length > 0 && (
            <>
              <h3 className="mb-5 flex items-center gap-2.5 text-sm font-medium">
                <LiveDot />
                Live now
              </h3>
              <div className="grid gap-4 md:gap-5">
                {live.map((p, i) => (
                  <Feature key={p.id} p={p} flip={i % 2 === 1} />
                ))}
              </div>
            </>
          )}

          {building.length > 0 && (
            <div className={live.length > 0 ? 'mt-16 md:mt-24' : ''}>
              <h3 className="mb-2 text-sm font-medium text-[#1f261d]/70">In the workshop</h3>
              <ul className="border-t border-[#1f261d]/[0.12]">
                {building.map((p) => (
                  <WorkshopRow key={p.id} p={p} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function LiveDot() {
  return (
    <span aria-hidden="true" className="relative flex h-2 w-2">
      <span className="vr-ring absolute inset-0 rounded-full bg-[#3d7a4c]" />
      <span className="relative h-2 w-2 rounded-full bg-[#3d7a4c]" />
    </span>
  );
}

function Feature({ p, flip }: { p: Product; flip: boolean }) {
  return (
    <article className="group grid items-center gap-4 md:gap-10 rounded-[28px] border border-[#1f261d]/[0.08] bg-[#f3f5f0] p-2 md:p-3 md:grid-cols-[1.25fr_1fr] transition-[translate,box-shadow] duration-500 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-32px_rgb(31_38_29/0.45)]">
      <div className={`relative aspect-[16/10] overflow-hidden rounded-[22px] bg-[radial-gradient(120%_90%_at_70%_15%,#2b3b2d,#111311)] ${flip ? 'md:order-last' : ''}`}>
        {p.image ? (
          <Image src={p.image} alt={`${p.name} screenshot`} fill sizes="(min-width: 768px) 50vw, 92vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <AppWindow className="w-[72%] transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
        )}
      </div>
      <div className="p-4 md:p-6 lg:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#3d7a4c]/10 px-3 py-1 text-xs font-medium text-[#3d7a4c]">
          <LiveDot />
          Live
        </span>
        <h4 className="mt-5 font-serif text-4xl md:text-5xl tracking-tighter leading-[0.95]">{p.name}</h4>
        <p className="mt-4 max-w-md text-lg text-[#1f261d]/70 leading-snug">{p.line}</p>
        <p className="mt-6 text-sm text-[#1f261d]/50">{p.area}</p>
        {p.url && (
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1f261d] px-5 py-3 text-sm font-medium text-[#e6e9e2] transition-[background-color,transform] duration-300 hover:bg-[#0c0d0c] active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-[#3d7a4c]"
          >
            Visit {p.name}
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}

function WorkshopRow({ p }: { p: Product }) {
  return (
    <li className="grid gap-4 md:gap-8 md:grid-cols-[1.3fr_0.7fr_1fr] md:items-center border-b border-[#1f261d]/[0.12] py-6 md:py-8">
      <div>
        <h4 className="font-serif text-2xl md:text-3xl tracking-tight">{p.name}</h4>
        <p className="mt-1.5 text-[#1f261d]/65">{p.line}</p>
      </div>
      <p className="text-sm text-[#1f261d]/55">{p.area}</p>
      <StageTrack stage={p.stage} />
    </li>
  );
}

function StageTrack({ stage }: { stage: Product['stage'] }) {
  const at = STAGES.indexOf(stage);
  const last = STAGES.length - 1;
  return (
    <div role="img" aria-label={`Stage: ${stage}`} className="w-full max-w-sm md:justify-self-end">
      <div className="relative mx-1.5 h-4">
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#1f261d]/15" />
        <span className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#3d7a4c]" style={{ width: `${(at / last) * 100}%` }} />
        {STAGES.map((s, i) => (
          <span
            key={s}
            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
              i <= at ? 'border-[#3d7a4c] bg-[#3d7a4c]' : 'border-[#1f261d]/25 bg-[#e6e9e2]'
            }`}
            style={{ left: `${(i / last) * 100}%` }}
          >
            {i === at && <span className="vr-ring absolute -inset-0.5 rounded-full border border-[#3d7a4c]" />}
          </span>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-[#1f261d]/45">
        {STAGES.map((s, i) => (
          <span key={s} className={i === at ? 'font-medium text-[#1f261d]' : ''}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
