'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { Flip } from 'gsap/all';
import { projectsData, type Project } from '../../lib/projects-data';
import { productsData, type Product } from '../../lib/ventures-products';
import Footer from '../../components/Footer';
import AppWindow from '../../components/ventures/AppWindow';

gsap.registerPlugin(Flip);

/*
  /ventures/v2: "the fork".
  One stage split down the middle; the seam leans toward the pointer. Choosing a side sweeps it across
  the stage and folds the other into a slim strip that switches back. Below it:
  - Client builds: a grid that reads its own data. Filters come from the projects (health or not, AI
    work, capital raising), builds sort by length, every card carries a bar of its build against the
    longest, and the banner totals the sprints and days. Filtering and sorting morph with Flip; a card
    opens into a detail panel (its image morphs across) with previous / next and arrow keys.
  - Our products: a pipeline from In development to Live, each product in its stage's column.
  The track lives in the URL (?track=clients|products), like /ventures.
*/

type Track = 'clients' | 'products';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─────────────────────────────────────────────
// What the data says
// ─────────────────────────────────────────────

const sprintsOf = (p: Project) => parseFloat(p.duration) || 0;
const daysOf = (p: Project) => Number(p.duration.match(/\((\d+)\s*days?\)/i)?.[1] ?? 0);
const textOf = (p: Project) => [p.industry, p.outcome, ...p.scope, ...p.tools].join(' ');
const isHealth = (p: Project) => /health|tele|medic|pandemic|ppg/i.test(p.industry);

const FILTERS: { id: string; label: string; test: (p: Project) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'health', label: 'Health', test: isHealth },
  { id: 'beyond', label: 'Beyond health', test: (p) => !isHealth(p) },
  { id: 'ai', label: 'AI & models', test: (p) => /\bAI\b|algorithm|model/i.test(textOf(p)) },
  { id: 'capital', label: 'Capital raising', test: (p) => /capital/i.test([p.outcome, ...p.scope].join(' ')) },
];

const SORTS = [
  { id: 'default', label: 'Our order' },
  { id: 'longest', label: 'Longest build' },
  { id: 'shortest', label: 'Shortest build' },
] as const;
type SortId = (typeof SORTS)[number]['id'];

const MAX_SPRINTS = Math.max(...projectsData.map(sprintsOf));
const TOTAL_SPRINTS = Math.round(projectsData.reduce((n, p) => n + sprintsOf(p), 0));
const TOTAL_DAYS = projectsData.reduce((n, p) => n + daysOf(p), 0);

const STAGES: Product['stage'][] = ['In development', 'Pilot', 'Live'];

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────

const readTrack = (): Track | null => {
  const t = new URLSearchParams(window.location.search).get('track');
  return t === 'clients' || t === 'products' ? t : null;
};

export default function VenturesForkPage() {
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

  return (
    <main className="vfork relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-x-clip flex flex-col">
      <style>{`
        @keyframes vf-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .vfork .vf-in { animation: vf-in 560ms cubic-bezier(.2,.7,.2,1) both; }
        @keyframes vf-fade { from { opacity: 0; } to { opacity: 1; } }
        .vfork .vf-fade { animation: vf-fade 320ms ease both; }
        @keyframes vf-panel { from { transform: translateX(32px); opacity: 0; } to { transform: none; opacity: 1; } }
        .vfork .vf-panel { animation: vf-panel 420ms cubic-bezier(.2,.7,.2,1) both; }
        @keyframes vf-ring { from { transform: scale(1); opacity: .7; } to { transform: scale(2.4); opacity: 0; } }
        .vfork .vf-ring { animation: vf-ring 1.8s cubic-bezier(.2,.7,.2,1) infinite; }
        @keyframes vf-flow { from { left: 0%; } to { left: 100%; } }
        .vfork .vf-flow { animation: vf-flow 3.2s cubic-bezier(.45,0,.25,1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .vfork .vf-in, .vfork .vf-fade, .vfork .vf-panel { animation: none; }
          .vfork .vf-ring, .vfork .vf-flow { animation: none; opacity: 0; }
        }
      `}</style>

      <section className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pt-32 md:pt-36">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-10 mb-8 md:mb-10">
          <h1 className="font-serif text-5xl md:text-7xl tracking-tighter leading-[0.95]">
            Deployed <span className="italic font-light text-[#e1e3de]/70">Ventures.</span>
          </h1>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            A portfolio of proprietary AI systems, connected health ecosystems, and venture-plumbing partnerships.
          </p>
        </div>
        <Fork track={track} ready={ready} onChoose={choose} />
      </section>

      {track === 'clients' && <ClientsGrid key="clients" />}
      {track === 'products' && <ProductsPipeline key="products" />}

      {track !== null && (
        <section className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-24 md:pb-32">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-[#e1e3de]/10 pt-10 md:pt-12">
            <h2 className="font-serif text-3xl md:text-4xl tracking-tight">
              Ready to <span className="italic font-light opacity-90">build?</span>
            </h2>
            <Link
              href="/contact"
              className="group self-start inline-flex items-center gap-2 rounded-xl bg-[#e1e3de] px-6 py-3.5 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
            >
              Start a venture
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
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
// The fork: one stage, two sides, a seam that leans toward the pointer
// ─────────────────────────────────────────────

function Fork({ track, ready, onChoose }: { track: Track | null; ready: boolean; onChoose: (t: Track) => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const split = useRef({ v: 50 });
  const first = useRef(true);
  const [hover, setHover] = useState<Track | null>(null);

  const paint = useCallback(() => stageRef.current?.style.setProperty('--split', split.current.v.toFixed(2)), []);
  const lean = useCallback(
    (v: number, duration: number, ease = 'power3.out') =>
      gsap.to(split.current, { v, duration: reduceMotion() ? 0 : duration, ease, overwrite: true, onUpdate: paint }),
    [paint]
  );

  // Choosing sweeps the seam to the far edge; returning to the doors brings it back to the middle.
  useEffect(() => {
    if (!ready) return;
    const target = track === 'clients' ? 100 : track === 'products' ? 0 : 50;
    lean(target, first.current ? 0 : 0.95, 'power3.inOut');
    first.current = false;
  }, [track, ready, lean]);

  // Before a choice, the seam follows the pointer a little (fine pointers only).
  const onMove = (e: React.PointerEvent) => {
    if (track !== null || e.pointerType !== 'mouse') return;
    const r = stageRef.current!.getBoundingClientRect();
    const wide = r.width >= r.height;
    const t = wide ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
    lean(50 + (t - 0.5) * -32, 0.8); // the side under the pointer grows
    setHover(t < 0.5 ? 'clients' : 'products');
  };
  const onLeave = () => {
    if (track !== null) return;
    lean(50, 0.9);
    setHover(null);
  };

  const state = (t: Track) => (track === null ? 'idle' : track === t ? 'active' : 'folded');

  return (
    <div
      ref={stageRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ ['--split' as string]: 50 }}
      className={`relative flex flex-col md:flex-row gap-2 transition-[height] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
        track === null ? 'h-[74svh] md:h-[min(64vh,600px)]' : 'h-[300px] md:h-[280px]'
      }`}
    >
      <Side
        track="clients"
        state={state('clients')}
        lit={hover === 'clients'}
        onChoose={onChoose}
        style={{ flexGrow: 'var(--split)' as unknown as number }}
      />
      <Side
        track="products"
        state={state('products')}
        lit={hover === 'products'}
        onChoose={onChoose}
        style={{ flexGrow: 'calc(100 - var(--split))' as unknown as number }}
      />

      {/* The junction on the seam, before a choice */}
      {track === null && (
        <div
          aria-hidden="true"
          className="vf-fade pointer-events-none absolute z-30 hidden md:flex items-center justify-center w-12 h-12 -translate-x-1/2 -translate-y-1/2 top-1/2"
          style={{ left: 'calc(var(--split) * 1%)' }}
        >
          <span className="vf-ring absolute inset-0 rounded-full border border-[#7fbf8e]/60" />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#e1e3de]/15 bg-[#0c0d0c] text-sm text-[#e1e3de]/70">
            ⇆
          </span>
        </div>
      )}
    </div>
  );
}

type SideState = 'idle' | 'active' | 'folded';

function Side({
  track,
  state,
  lit,
  onChoose,
  style,
}: {
  track: Track;
  state: SideState;
  lit: boolean;
  onChoose: (t: Track) => void;
  style: React.CSSProperties;
}) {
  const isClients = track === 'clients';
  const title = isClients ? 'Client builds' : 'Our products';
  const covers = projectsData.slice(0, 6);

  return (
    <div
      style={style}
      className={`group relative basis-0 min-w-0 min-h-[64px] md:min-h-0 md:min-w-[76px] overflow-hidden rounded-3xl border ${
        isClients ? 'border-[#e1e3de]/[0.09] bg-[#141514]' : 'border-transparent'
      }`}
    >
      {/* Ground: the clients' photographs, or the lit sage panel */}
      {isClients ? (
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-1">
          {covers.map((p) => (
            <div key={p.id} className="relative overflow-hidden">
              <Image
                src={p.coverImage}
                alt=""
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className={`object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  lit || state === 'active' ? 'opacity-60 scale-[1.03]' : 'opacity-35'
                }`}
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0c] via-[#0c0d0c]/55 to-[#0c0d0c]/20" />
        </div>
      ) : (
        // .lit-panel is position: relative outside Tailwind's layers, so an absolute wrapper places it
        <div aria-hidden="true" className="absolute inset-0">
        <div className="lit-panel h-full !min-h-0 !rounded-3xl">
          <div
            className={`absolute right-[6%] top-[10%] w-[min(46%,440px)] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hidden sm:block ${
              state === 'folded' ? 'opacity-0' : lit ? 'opacity-100 -translate-y-1.5' : 'opacity-100'
            }`}
          >
            <AppWindow />
          </div>
        </div>
        </div>
      )}

      {/* The whole side is the button while it can be chosen */}
      {state !== 'active' && (
        <button
          type="button"
          onClick={() => onChoose(track)}
          aria-label={state === 'folded' ? `Switch to ${title}` : `Show ${title}`}
          className="absolute inset-0 z-20 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/70"
        />
      )}

      <div className={`relative z-10 h-full ${isClients ? 'text-[#e1e3de]' : 'text-[#1f261d]'}`}>
        {state === 'folded' ? (
          <Folded title={title} isClients={isClients} />
        ) : (
          <div key={state} className="vf-fade flex h-full flex-col justify-end gap-3 p-6 md:p-10">
            <span className={`text-sm tabular-nums ${isClients ? 'text-[#7fbf8e]' : 'text-[#3d7a4c]'}`}>
              {isClients ? `${projectsData.length} ventures` : `${productsData.length} in development`}
            </span>
            <h2 className={`font-serif tracking-tight leading-[0.95] whitespace-nowrap ${state === 'active' ? 'text-4xl md:text-6xl' : 'text-4xl md:text-6xl lg:text-7xl'}`}>
              {title}
            </h2>
            {state === 'idle' ? (
              <>
                <p className={`max-w-sm text-base leading-relaxed ${isClients ? 'text-[#e1e3de]/65' : 'text-[#1f261d]/70'}`}>
                  {isClients
                    ? 'Ventures we have architected and built with founders, operators and health providers.'
                    : 'Proprietary systems OGV designs, builds and runs itself.'}
                </p>
                <span className={`mt-1 inline-flex items-center gap-2 text-sm font-medium ${isClients ? 'text-[#7fbf8e]' : 'text-[#3d7a4c]'}`}>
                  {isClients ? 'Browse client builds' : 'See our products'}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </>
            ) : isClients ? (
              <dl className="mt-1 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                <Stat label="ventures" value={projectsData.length} />
                <Stat label="sprints" value={TOTAL_SPRINTS} />
                <Stat label="days of build" value={TOTAL_DAYS} />
              </dl>
            ) : (
              <p className="max-w-md text-base leading-relaxed text-[#1f261d]/70">
                Proprietary systems OGV designs, builds and runs itself.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  const ref = useRef<HTMLElement>(null);
  // Count up once when the banner appears.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion()) return;
    const n = { v: 0 };
    const tw = gsap.to(n, { v: value, duration: 1.1, ease: 'power2.out', delay: 0.35, onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString('en-AU'); } });
    return () => { tw.kill(); };
  }, [value]);
  return (
    <div className="flex items-baseline gap-2">
      <dt className="sr-only">{label}</dt>
      <dd ref={ref} className="font-serif text-2xl md:text-3xl text-[#e1e3de] tabular-nums">{value.toLocaleString('en-AU')}</dd>
      <span aria-hidden="true" className="text-[#e1e3de]/50">{label}</span>
    </div>
  );
}

function Folded({ title, isClients }: { title: string; isClients: boolean }) {
  return (
    <div className="vf-fade flex h-full items-center justify-between gap-3 px-6 md:flex-col md:justify-center md:px-0 md:py-6">
      <span className={`font-serif text-xl tracking-tight md:[writing-mode:vertical-rl] md:rotate-180 whitespace-nowrap ${isClients ? '' : 'text-[#1f261d]'}`}>
        {title}
      </span>
      <span aria-hidden="true" className={`text-sm ${isClients ? 'text-[#7fbf8e]' : 'text-[#3d7a4c]'}`}>
        {isClients ? '←' : '→'}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────
// Client builds: a grid that reads its own data
// ─────────────────────────────────────────────

function ClientsGrid() {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<SortId>('default');
  const [openId, setOpenId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const openFrom = useRef<Flip.FlipState | null>(null);

  const test = FILTERS.find((f) => f.id === filter)!.test;
  const ordered = useMemo(() => {
    const list = [...projectsData];
    if (sort === 'longest') list.sort((a, b) => sprintsOf(b) - sprintsOf(a));
    if (sort === 'shortest') list.sort((a, b) => sprintsOf(a) - sprintsOf(b));
    return list;
  }, [sort]);
  const visible = ordered.filter(test);

  // Record where every card is, then let React move them; the layout effect animates the difference.
  const remember = () => {
    if (!gridRef.current || reduceMotion()) return;
    flipState.current = Flip.getState(gridRef.current.querySelectorAll('.vf-card'));
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.6,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.45, delay: 0.15 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.3 }),
    });
  }, [filter, sort]);

  const open = (id: string, img: HTMLElement | null) => {
    openFrom.current = img && !reduceMotion() ? Flip.getState(img) : null;
    setOpenId(id);
  };

  return (
    <section aria-label="Client builds" className="vf-in relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pt-10 md:pt-14 pb-20 md:pb-28">
      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 md:mb-10">
        <div role="group" aria-label="Filter client builds" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = projectsData.filter(f.test).length;
            const on = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => { if (!on) { remember(); setFilter(f.id); } }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                  on ? 'border-[#7fbf8e] bg-[#7fbf8e]/[0.14] text-[#e1e3de]' : 'border-[#e1e3de]/15 text-[#e1e3de]/70 hover:border-[#e1e3de]/40 hover:text-[#e1e3de]'
                }`}
              >
                {f.label}
                <span className={`tabular-nums text-xs ${on ? 'text-[#7fbf8e]' : 'text-[#e1e3de]/40'}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="Sort client builds" className="flex items-center gap-1 rounded-full border border-[#e1e3de]/10 p-1 self-start">
          {SORTS.map((s) => {
            const on = s.id === sort;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => { if (!on) { remember(); setSort(s.id); } }}
                className={`rounded-full px-3.5 py-2 text-sm transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                  on ? 'bg-[#e1e3de] text-[#0c0d0c]' : 'text-[#e1e3de]/60 hover:text-[#e1e3de]'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">{`${visible.length} ventures shown`}</p>

      {/* Grid: every card stays mounted (hidden when filtered out) so Flip can animate it in and out */}
      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5">
        {ordered.map((p) => (
          <ClientCard key={p.id} project={p} hidden={!test(p)} onOpen={open} />
        ))}
      </div>

      {/* Portalled to <body>: this section's z-10 is a stacking context that would keep the panel under the header */}
      {openId && createPortal(
        <Detail
          list={visible}
          id={openId}
          fromRef={openFrom}
          onNavigate={setOpenId}
          onClose={() => setOpenId(null)}
        />,
        document.body,
      )}
    </section>
  );
}

function ClientCard({ project, hidden, onOpen }: { project: Project; hidden: boolean; onOpen: (id: string, img: HTMLElement | null) => void }) {
  const imgRef = useRef<HTMLDivElement>(null);
  const share = sprintsOf(project) / MAX_SPRINTS;
  return (
    <button
      type="button"
      data-flip-id={project.id}
      data-card={project.id}
      onClick={() => onOpen(project.id, imgRef.current)}
      style={{ display: hidden ? 'none' : undefined }}
      className="vf-card group flex flex-col overflow-hidden rounded-3xl border border-[#e1e3de]/[0.09] bg-[#141514] text-left shadow-[inset_0_1px_0_rgb(225_227_222/0.06)] transition-[border-color,translate] duration-500 hover:-translate-y-0.5 hover:border-[#e1e3de]/20 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
    >
      <div ref={imgRef} data-flip-id={`img-${project.id}`} className="relative m-2 mb-0 aspect-[16/10] overflow-hidden rounded-[18px]">
        <Image
          src={project.coverImage}
          alt=""
          fill
          sizes="(min-width: 1280px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="object-cover opacity-85 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-2xl md:text-[1.75rem] tracking-tight leading-tight text-[#e1e3de]">{project.name}</h3>
          <span className="mt-1 shrink-0 rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-2.5 py-0.5 text-xs text-emerald-200/90">
            {project.industry}
          </span>
        </div>
        <p className="text-sm text-[#e1e3de]/55 leading-relaxed">{project.outcome}</p>
        {/* The build, against the longest one */}
        <div className="mt-auto pt-2 flex items-center gap-3">
          <div className="h-[3px] flex-1 rounded-full bg-[#e1e3de]/10 overflow-hidden">
            <div className="h-full rounded-full bg-[#7fbf8e]" style={{ width: `${Math.max(4, share * 100)}%` }} />
          </div>
          <span className="shrink-0 text-xs text-[#e1e3de]/50 tabular-nums">{sprintsOf(project)} sprints</span>
        </div>
      </div>
    </button>
  );
}

function Detail({
  list,
  id,
  fromRef,
  onNavigate,
  onClose,
}: {
  list: Project[];
  id: string;
  fromRef: React.MutableRefObject<Flip.FlipState | null>;
  onNavigate: (id: string) => void;
  onClose: () => void;
}) {
  const index = Math.max(0, list.findIndex((p) => p.id === id));
  const p = list[index] ?? projectsData.find((x) => x.id === id)!;
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  const closeRef = useRef<HTMLButtonElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  // The card's image travels into the panel.
  useLayoutEffect(() => {
    const state = fromRef.current;
    fromRef.current = null;
    if (state && imgRef.current) {
      Flip.from(state, { targets: imgRef.current, duration: 0.65, ease: 'power3.inOut', absolute: true, scale: true });
    }
  }, [fromRef, id]);

  // Focus in, Escape out, arrows between ventures; focus goes back to the card on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && list.length > 1) onNavigate(next.id);
      if (e.key === 'ArrowLeft' && list.length > 1) onNavigate(prev.id);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus?.({ preventScroll: true });
    };
    // Re-bind when the venture changes so the arrows know its neighbours.
  }, [onClose, onNavigate, next.id, prev.id, list.length]);

  return (
    <div className="fixed inset-0 z-[100] flex justify-end text-[#e1e3de]" role="dialog" aria-modal="true" aria-labelledby="vf-detail-title">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="vf-fade absolute inset-0 bg-[#0c0d0c]/75 backdrop-blur-sm cursor-default" />
      <div data-lenis-prevent className="vf-panel relative h-full w-full max-w-[640px] overflow-y-auto overscroll-contain border-l border-[#e1e3de]/10 bg-[#111211] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="text-sm text-[#e1e3de]/45 tabular-nums">
            {index + 1} of {list.length}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onNavigate(prev.id)} disabled={list.length < 2} aria-label={`Previous: ${prev.name}`} className="h-11 w-11 rounded-full border border-[#e1e3de]/15 text-[#e1e3de]/70 hover:border-[#e1e3de]/40 hover:text-[#e1e3de] disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60">←</button>
            <button type="button" onClick={() => onNavigate(next.id)} disabled={list.length < 2} aria-label={`Next: ${next.name}`} className="h-11 w-11 rounded-full border border-[#e1e3de]/15 text-[#e1e3de]/70 hover:border-[#e1e3de]/40 hover:text-[#e1e3de] disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60">→</button>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="h-11 w-11 rounded-full bg-[#e1e3de] text-[#0c0d0c] hover:bg-white outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60">✕</button>
          </div>
        </div>

        <div ref={imgRef} data-flip-id={`img-${p.id}`} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#e1e3de]/[0.09]">
          <Image src={p.coverImage} alt={`${p.name}: ${p.industry}`} fill sizes="640px" className="object-cover" />
        </div>

        <div key={p.id} className="vf-in flex flex-col gap-6 px-1 sm:px-2 pt-7 pb-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200/90">{p.industry}</span>
            <span className="rounded-full border border-[#e1e3de]/10 px-3 py-1 text-xs text-[#e1e3de]/60 tabular-nums">{p.duration}</span>
          </div>
          <div className="flex flex-col gap-2">
            <h2 id="vf-detail-title" className="font-serif text-4xl md:text-5xl tracking-tight">{p.name}</h2>
            <p className="text-lg text-[#e1e3de]/70 leading-relaxed">{p.outcome}.</p>
          </div>

          {/* Its build, placed among all of them */}
          <div className="flex flex-col gap-2">
            <div className="relative h-8">
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#e1e3de]/12" />
              {projectsData.map((x) => (
                <span
                  key={x.id}
                  title={`${x.name}: ${sprintsOf(x)} sprints`}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${
                    x.id === p.id ? 'h-3.5 w-3.5 bg-[#7fbf8e] shadow-[0_0_0_5px_rgb(127_191_142/0.18)] z-10' : 'h-2 w-2 bg-[#e1e3de]/25'
                  }`}
                  style={{ left: `${(sprintsOf(x) / MAX_SPRINTS) * 100}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-[#e1e3de]/40">
              <span>Shorter builds</span>
              <span>{sprintsOf(p)} of {MAX_SPRINTS} sprints</span>
              <span>Longer builds</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <h3 className="mb-3 text-sm font-medium text-[#e1e3de]/80">Scope</h3>
              <ul className="flex flex-col gap-2">
                {p.scope.map((s) => (
                  <li key={s} className="flex gap-2.5 text-sm text-[#e1e3de]/60 leading-snug">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#7fbf8e]/70" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            {p.tools.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-medium text-[#e1e3de]/80">Stack</h3>
                <div className="flex flex-wrap gap-1.5">
                  {p.tools.map((t) => (
                    <span key={t} className="rounded-md border border-[#e1e3de]/10 bg-[#141514] px-2.5 py-1 text-xs text-[#e1e3de]/65">{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Our products: a pipeline from In development to Live
// ─────────────────────────────────────────────

function ProductsPipeline() {
  return (
    <section aria-label="Our products" className="vf-in relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pt-10 md:pt-14 pb-20 md:pb-28">
      {/* The pipe: stages joined by a line, with a pulse running along it */}
      <div aria-hidden="true" className="relative hidden md:block mb-8 h-6">
        <div className="absolute left-[16.66%] right-[16.66%] top-1/2 h-px bg-[#e1e3de]/12">
          <span className="vf-flow absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7fbf8e] shadow-[0_0_12px_2px_rgb(127_191_142/0.5)]" />
        </div>
        {STAGES.map((s, i) => (
          <span
            key={s}
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#7fbf8e]/70 bg-[#0c0d0c]"
            style={{ left: `${16.66 + i * 33.33}%` }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-5">
        {STAGES.map((stage) => {
          const items = productsData.filter((p) => p.stage === stage);
          return (
            <div key={stage} className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-3 md:justify-center">
                <h3 className="font-serif text-2xl tracking-tight">{stage}</h3>
                <span className="text-sm text-[#e1e3de]/40 tabular-nums md:hidden">{items.length}</span>
              </div>
              {items.length ? (
                items.map((p) => <ProductCard key={p.id} product={p} />)
              ) : (
                <div className="flex min-h-[160px] items-center justify-center rounded-3xl border border-dashed border-[#e1e3de]/12 text-sm text-[#e1e3de]/35">
                  Nothing at this stage yet
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const cardClass = 'group relative flex flex-col overflow-hidden rounded-3xl border border-[#e1e3de]/[0.09] bg-[#141514] shadow-[inset_0_1px_0_rgb(225_227_222/0.06)]';
  const body = (
    <>
      <div className="lit-panel relative !min-h-[180px] m-2 mb-0 !rounded-[16px] flex items-center justify-center overflow-hidden">
        {product.image ? (
          <Image src={product.image} alt={`${product.name} screenshot`} fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : (
          <AppWindow className="w-[78%] max-w-[300px]" />
        )}
      </div>
      <div className="flex flex-col gap-2 p-5 md:p-6">
        <span className="self-start rounded-full border border-[#e1e3de]/10 px-2.5 py-0.5 text-xs text-[#e1e3de]/60">{product.area}</span>
        <h4 className="font-serif text-2xl tracking-tight text-[#e1e3de]">{product.name}</h4>
        <p className="text-sm text-[#e1e3de]/60 leading-relaxed">{product.line}</p>
      </div>
    </>
  );
  return product.url ? (
    <a href={product.url} target="_blank" rel="noopener noreferrer" className={`${cardClass} transition-[transform,border-color] duration-500 hover:-translate-y-0.5 hover:border-[#e1e3de]/20 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60`}>
      {body}
    </a>
  ) : (
    <article className={cardClass}>{body}</article>
  );
}
