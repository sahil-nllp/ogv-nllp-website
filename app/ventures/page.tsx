'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { projectsData, type Project } from '../lib/projects-data';
import { productsData, type Product } from '../lib/ventures-products';
import Footer from '../components/Footer';
import AppWindow from '../components/ventures/AppWindow';

/*
  /ventures: two tracks, chosen up front.
  The first screen is the title and two doors (Client builds, Our products). Choosing one morphs the
  doors into a compact switcher (View Transitions API where supported) and opens that track:
  - Client builds: an index of the ventures, with a sticky preview of the active one beside it
    (an accordion on smaller screens).
  - Our products: product cards on lit sage panels, from app/lib/ventures-products.ts.
  The track lives in the URL (?track=clients|products) so it can be linked and the back button
  returns to the doors.
*/

type Track = 'clients' | 'products';

const TRACKS: Record<Track, { title: string; line: string; count: string }> = {
  clients: {
    title: 'Client builds',
    line: 'Ventures we have architected and built with founders, operators and health providers.',
    count: `${projectsData.length} ventures`,
  },
  products: {
    title: 'Our products',
    line: 'Proprietary systems OGV designs, builds and runs itself.',
    count: `${productsData.length} in development`,
  },
};

const readTrack = (): Track | null => {
  const t = new URLSearchParams(window.location.search).get('track');
  return t === 'clients' || t === 'products' ? t : null;
};

// Wrap a state change in a view transition when the browser has one and motion is welcome.
function withTransition(update: () => void) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (reduce || !doc.startViewTransition) return update();
  doc.startViewTransition(() => flushSync(update));
}

export default function VenturesPage() {
  const [track, setTrack] = useState<Track | null>(null);
  const switcherRef = useRef<HTMLDivElement>(null);

  // The URL decides the track on load and on back/forward.
  useEffect(() => {
    const sync = () => setTrack(readTrack());
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const choose = (next: Track) => {
    if (next === track) return;
    const url = `${window.location.pathname}?track=${next}`;
    // From the doors, push (so Back returns to them); between tracks, replace.
    if (track === null) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    withTransition(() => setTrack(next));
    // Switching tracks from further down the page: bring the switcher back into view.
    const top = switcherRef.current?.getBoundingClientRect().top ?? 0;
    if (track !== null && top < 0) switcherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="ventures relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-x-clip flex flex-col">
      <style>{`
        .ventures .vt-clients { view-transition-name: vt-clients; }
        .ventures .vt-products { view-transition-name: vt-products; }
        .ventures .vt-title { view-transition-name: vt-title; }
        ::view-transition-group(*) { animation-duration: 560ms; animation-timing-function: cubic-bezier(.2,.7,.2,1); }
        ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 320ms; }
        @keyframes vn-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .ventures .vn-in { animation: vn-in 520ms cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .ventures .vn-in { animation: none; } }
      `}</style>

      <div className="absolute top-0 right-0 w-[70vw] h-[70vw] -translate-y-1/2 translate-x-1/3 rounded-full bg-emerald-400/[0.025] blur-[120px] pointer-events-none" />

      <section
        className={`relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] flex flex-col ${
          track === null ? 'min-h-[100svh] pt-32 md:pt-36 pb-10' : 'pt-32 md:pt-40 pb-12'
        }`}
      >
        <div className="vt-title flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-10">
          <h1 className={`font-serif tracking-tighter leading-[0.95] ${track === null ? 'text-6xl md:text-8xl' : 'text-5xl md:text-7xl'}`}>
            Deployed <span className="italic font-light text-[#e1e3de]/70">Ventures.</span>
          </h1>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            A portfolio of proprietary AI systems, connected health ecosystems, and venture-plumbing partnerships.
          </p>
        </div>

        {track === null ? (
          <Doors onChoose={choose} />
        ) : (
          <div ref={switcherRef} className="scroll-mt-28 mt-12 md:mt-16">
            <Switcher track={track} onChoose={choose} />
          </div>
        )}
      </section>

      {track === 'clients' && <ClientsIndex key="clients" />}
      {track === 'products' && <ProductsGrid key="products" />}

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
// The two doors (first screen)
// ─────────────────────────────────────────────

const doorClass =
  'group relative flex flex-col overflow-hidden rounded-3xl border border-[#e1e3de]/[0.09] bg-[#141514] text-left shadow-[inset_0_1px_0_rgb(225_227_222/0.06)] transition-[transform,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#e1e3de]/20 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]';

function Doors({ onChoose }: { onChoose: (t: Track) => void }) {
  const covers = projectsData.slice(0, 4);
  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-12 md:mt-16 min-h-[min(62vh,640px)]">
      {/* Client builds: their photographs */}
      <button type="button" onClick={() => onChoose('clients')} className={`vt-clients ${doorClass}`}>
        <div className="relative flex-1 min-h-[220px] m-2 mb-0 grid grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-[18px]">
          {covers.map((p) => (
            <div key={p.id} className="relative overflow-hidden">
              <Image
                src={p.coverImage}
                alt=""
                fill
                sizes="(min-width: 768px) 22vw, 46vw"
                className="object-cover opacity-75 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] group-hover:opacity-95"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141514] via-transparent to-transparent pointer-events-none" />
        </div>
        <DoorText track="clients" />
      </button>

      {/* Our products: a product window on a lit panel */}
      <button type="button" onClick={() => onChoose('products')} className={`vt-products ${doorClass}`}>
        <div className="lit-panel relative flex-1 !min-h-[220px] m-2 mb-0 !rounded-[18px] flex items-center justify-center overflow-hidden">
          <AppWindow className="w-[78%] max-w-[460px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1" />
        </div>
        <DoorText track="products" />
      </button>
    </div>
  );
}

function DoorText({ track }: { track: Track }) {
  const t = TRACKS[track];
  return (
    <div className="flex flex-col gap-3 p-6 md:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl tracking-tight text-[#e1e3de]">{t.title}</h2>
        <span className="shrink-0 text-sm text-[#e1e3de]/45 tabular-nums">{t.count}</span>
      </div>
      <p className="max-w-md text-base text-[#e1e3de]/60 leading-relaxed">{t.line}</p>
      <span className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#7fbf8e]">
        {track === 'clients' ? 'Browse client builds' : 'See our products'}
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────
// The switcher (after choosing)
// ─────────────────────────────────────────────

function Switcher({ track, onChoose }: { track: Track; onChoose: (t: Track) => void }) {
  return (
    <div role="group" aria-label="Choose which ventures to show" className="grid grid-cols-2 gap-2 sm:gap-3 max-w-2xl">
      {(['clients', 'products'] as Track[]).map((t) => {
        const on = t === track;
        return (
          <button
            key={t}
            type="button"
            aria-pressed={on}
            onClick={() => onChoose(t)}
            className={`vt-${t} flex flex-col items-start gap-1 rounded-2xl border px-4 sm:px-5 py-3.5 text-left transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c] ${
              on
                ? 'border-[#7fbf8e]/60 bg-[#7fbf8e]/[0.1] text-[#e1e3de]'
                : 'border-[#e1e3de]/10 bg-[#141514] text-[#e1e3de]/60 hover:border-[#e1e3de]/25 hover:text-[#e1e3de]'
            }`}
          >
            <span className="font-serif text-xl sm:text-2xl tracking-tight">{TRACKS[t].title}</span>
            <span className={`text-xs sm:text-sm tabular-nums ${on ? 'text-[#7fbf8e]' : 'text-[#e1e3de]/40'}`}>{TRACKS[t].count}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────
// Client builds: index + sticky preview
// ─────────────────────────────────────────────

function ClientsIndex() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const p = projectsData[active];

  return (
    <section aria-label="Client builds" className="vn-in relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-20 md:pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Index */}
        <ol className="lg:col-span-7 border-t border-[#e1e3de]/10">
          {projectsData.map((proj, i) => {
            const isActive = i === active;
            const isOpen = open === i;
            return (
              <li key={proj.id} className="border-b border-[#e1e3de]/10">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`vn-detail-${proj.id}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => { setActive(i); setOpen(isOpen ? null : i); }}
                  className="group w-full grid grid-cols-[2.5rem_1fr_auto] md:grid-cols-[3.5rem_1fr_auto] items-baseline gap-x-4 py-5 md:py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-md"
                >
                  <span className={`text-sm tabular-nums transition-colors duration-300 ${isActive ? 'text-[#7fbf8e]' : 'text-[#e1e3de]/35'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex flex-col gap-1 min-w-0">
                    <span
                      className={`font-serif text-2xl md:text-4xl tracking-tight transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive ? 'text-[#e1e3de] lg:translate-x-2' : 'text-[#e1e3de]/60'
                      }`}
                    >
                      {proj.name}
                    </span>
                    <span className="text-sm text-[#e1e3de]/45 truncate">{proj.outcome}</span>
                  </span>
                  <span className="hidden sm:block text-sm text-[#e1e3de]/45 text-right">{proj.industry}</span>
                </button>

                {/* Below lg the details open in place */}
                {isOpen && (
                  <div id={`vn-detail-${proj.id}`} className="vn-in lg:hidden pb-8">
                    <ProjectDetail project={proj} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {/* Preview (lg and up) */}
        <aside aria-live="polite" className="hidden lg:block lg:col-span-5">
          <div className="sticky top-32">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#e1e3de]/[0.09] bg-[#141514]">
              {projectsData.map((proj, i) => (
                <Image
                  key={proj.id}
                  src={proj.coverImage}
                  alt={i === active ? `${proj.name}: ${proj.industry}` : ''}
                  fill
                  sizes="40vw"
                  priority={i === 0}
                  className={`object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    i === active ? 'opacity-90 scale-100' : 'opacity-0 scale-[1.03]'
                  }`}
                />
              ))}
            </div>
            <div key={p.id} className="vn-in mt-6">
              <ProjectDetail project={p} hideImage />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ProjectDetail({ project, hideImage }: { project: Project; hideImage?: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      {!hideImage && (
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#e1e3de]/[0.09]">
          <Image src={project.coverImage} alt={`${project.name}: ${project.industry}`} fill sizes="92vw" className="object-cover opacity-90" />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200/90">{project.industry}</span>
        <span className="rounded-full border border-[#e1e3de]/10 px-3 py-1 text-xs text-[#e1e3de]/60 tabular-nums">{project.duration}</span>
      </div>
      <h3 className="font-serif text-2xl md:text-3xl tracking-tight leading-snug text-[#e1e3de]">{project.outcome}.</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
        <div>
          <h4 className="mb-2.5 text-sm font-medium text-[#e1e3de]/80">Scope</h4>
          <ul className="flex flex-col gap-1.5">
            {project.scope.map((s) => (
              <li key={s} className="flex gap-2.5 text-sm text-[#e1e3de]/55 leading-snug">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#7fbf8e]/70" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        {project.tools.length > 0 && (
          <div>
            <h4 className="mb-2.5 text-sm font-medium text-[#e1e3de]/80">Stack</h4>
            <div className="flex flex-wrap gap-1.5">
              {project.tools.map((t) => (
                <span key={t} className="rounded-md border border-[#e1e3de]/10 bg-[#141514] px-2.5 py-1 text-xs text-[#e1e3de]/65">{t}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Our products: cards on lit panels
// ─────────────────────────────────────────────

function ProductsGrid() {
  return (
    <section aria-label="Our products" className="vn-in relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-20 md:pb-28">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
        {productsData.map((prod) => (
          <ProductCard key={prod.id} product={prod} />
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const body = (
    <>
      <div className="lit-panel relative !min-h-[260px] m-2 mb-0 !rounded-[16px] flex items-center justify-center overflow-hidden">
        {product.image ? (
          <Image src={product.image} alt={`${product.name} screenshot`} fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 92vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : (
          <AppWindow className="w-[80%] max-w-[380px]" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200/90">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7fbf8e]" />
            {product.stage}
          </span>
          <span className="rounded-full border border-[#e1e3de]/10 px-3 py-1 text-xs text-[#e1e3de]/60">{product.area}</span>
        </div>
        <h3 className="font-serif text-2xl md:text-3xl tracking-tight text-[#e1e3de]">{product.name}</h3>
        <p className="text-base text-[#e1e3de]/60 leading-relaxed">{product.line}</p>
        {product.url && (
          <span className="mt-auto pt-3 inline-flex items-center gap-2 text-sm font-medium text-[#7fbf8e]">
            Visit {product.name}
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </span>
        )}
      </div>
    </>
  );
  const cardClass =
    'group relative flex flex-col overflow-hidden rounded-3xl border border-[#e1e3de]/[0.09] bg-[#141514] shadow-[inset_0_1px_0_rgb(225_227_222/0.06)]';
  return product.url ? (
    <a
      href={product.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${cardClass} transition-[transform,border-color] duration-500 hover:-translate-y-0.5 hover:border-[#e1e3de]/20 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60`}
    >
      {body}
    </a>
  ) : (
    <article className={cardClass}>{body}</article>
  );
}
