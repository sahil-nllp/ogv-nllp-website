'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { projectsData, type Project } from '../lib/projects-data';
import { productsData, type Product } from '../lib/ventures-products';
import Footer from '../components/Footer';
import AppWindow from '../components/ventures/AppWindow';
import ParticleText from '../components/ui/ParticleText';

/*
  /ventures: "the network".
  OGV is venture plumbing, so the page is a live schematic. OGV sits at the hub; every venture is piped
  into it with rounded right-angle pipes, and light pulses run down them.
  - Client builds are round photo nodes, packed by a small relaxation pass; a node's size is its build
    length.
  - Our products are screenshot cards. The pipe says the stage: Live flows fast, Pilot flows slow,
    In development is a dashed pipe with nothing flowing yet.
  Pipes draw in on load, nodes drift and lean toward the pointer, hovering a side lights it. Picking a
  side flies the camera into that cluster (labels stay a constant size on screen), a node opens its
  detail, and a ledger below lists the whole track. The track lives in the URL (?track=...).
*/

type Track = 'clients' | 'products';
type Orient = 'land' | 'port' | 'phone';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (n: number) => n.toLocaleString('en-AU');
const f = (n: number) => n.toFixed(1);

// ─────────────────────────────────────────────
// What the data says
// ─────────────────────────────────────────────

const sprintsOf = (p: Project) => parseFloat(p.duration ?? '') || 0;
const daysOf = (p: Project) => Number(p.duration?.match(/\((\d+)\s*days?\)/i)?.[1] ?? 0);
const hasSprints = (p: Project) => sprintsOf(p) > 0;
const sprintText = (p: Project) => (hasSprints(p) ? `${fmt(sprintsOf(p))} sprints` : 'Sprints TBC');
const N = projectsData.length;
const MAX_SPRINTS = Math.max(...projectsData.map(sprintsOf));
// Builds without a confirmed sprint count are sized like the middle build, not the smallest
const KNOWN = projectsData.filter(hasSprints).map(sprintsOf).sort((a, b) => a - b);
const MID_SPRINTS = KNOWN.length ? KNOWN[Math.floor(KNOWN.length / 2)] : 1;
const sizeOf = (p: Project) => (hasSprints(p) ? sprintsOf(p) : MID_SPRINTS);
const TOTAL_SPRINTS = Math.round(projectsData.reduce((n, p) => n + sprintsOf(p), 0));
const TOTAL_DAYS = projectsData.reduce((n, p) => n + daysOf(p), 0);
const LONGEST = projectsData.reduce((a, b) => (sprintsOf(b) > sprintsOf(a) ? b : a));

const STAGES: Product['stage'][] = ['In development', 'Pilot', 'Live'];
const STAGE_WORDS: [Product['stage'], string][] = [['Live', 'live'], ['Pilot', 'in pilot'], ['In development', 'in development']];
const PRODUCT_SUMMARY = STAGE_WORDS.map(([s, w]) => [productsData.filter((p) => p.stage === s).length, w] as const)
  .filter(([n]) => n > 0)
  .map(([n, w]) => `${n} ${w}`)
  .join(' · ');

const TRACKS: Record<Track, { name: string; meta: string; hint: string }> = {
  clients: { name: 'Client builds', meta: `${N} ventures · ${TOTAL_SPRINTS} sprints`, hint: 'Node size is build length. Pick one to open it.' },
  products: { name: 'Our products', meta: PRODUCT_SUMMARY, hint: 'Pipes flow when a product is out in the world. Pick one to open it.' },
};

// ─────────────────────────────────────────────
// The schematic: positions computed once, for a landscape and a portrait world
// ─────────────────────────────────────────────

type Box = { x: number; y: number; w: number; h: number };
type CNode = { kind: 'client'; id: string; x: number; y: number; r: number; p: Project };
type PNode = { kind: 'product'; id: string; x: number; y: number; w: number; h: number; p: Product };
type AnyNode = CNode | PNode;
type Layout = { o: Orient; w: number; h: number; hub: { x: number; y: number }; nodes: AnyNode[]; box: Record<Track | 'all', Box> };

const HUB_R = 74;
const radiusOf = (p: Project) => 30 + 38 * Math.sqrt(sizeOf(p) / MAX_SPRINTS);

// Golden-angle spiral (biggest builds near the middle), then push overlapping nodes apart
function packClients(cx: number, cy: number, rs = 1) {
  const order = projectsData.map((_, i) => i).sort((a, b) => sizeOf(projectsData[b]) - sizeOf(projectsData[a]));
  const pts: { x: number; y: number; r: number }[] = new Array(N);
  order.forEach((idx, k) => {
    const rr = 66 * Math.sqrt(k + 0.5);
    const th = k * 2.399963;
    pts[idx] = { x: cx + Math.cos(th) * rr * rs, y: cy + Math.sin(th) * rr * rs, r: radiusOf(projectsData[idx]) * rs };
  });
  for (let it = 0; it < 260; it++) {
    for (let a = 0; a < N; a++) {
      for (let b = a + 1; b < N; b++) {
        const A = pts[a];
        const B = pts[b];
        let dx = B.x - A.x;
        let dy = B.y - A.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = A.r + B.r + 36 * rs;
        if (d < min) {
          const push = (min - d) / 2;
          dx /= d;
          dy /= d;
          A.x -= dx * push;
          A.y -= dy * push;
          B.x += dx * push;
          B.y += dy * push;
        }
      }
    }
    for (const P of pts) {
      P.x += (cx - P.x) * 0.012;
      P.y += (cy - P.y) * 0.012;
    }
  }
  return pts.map((P) => ({ x: Math.round(P.x * 10) / 10, y: Math.round(P.y * 10) / 10, r: P.r }));
}

function boxOf(items: { x0: number; y0: number; x1: number; y1: number }[], padBy: number): Box {
  const x0 = Math.min(...items.map((b) => b.x0)) - padBy;
  const y0 = Math.min(...items.map((b) => b.y0)) - padBy;
  const x1 = Math.max(...items.map((b) => b.x1)) + padBy;
  const y1 = Math.max(...items.map((b) => b.y1)) + padBy;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// The product list split in two, in order: the first half takes the line nearest the hub
const productHalves = (): [Product[], Product[]] => {
  const half = Math.ceil(productsData.length / 2);
  return [productsData.slice(0, half), productsData.slice(half)];
};

// Phones: two equal halves around the hub, like the desktop split turned upright.
// Clients as a compact cluster above, all four products as a 2 x 2 block below.
function buildPhoneLayout(): Layout {
  const w = 1000;
  const packed = packClients(500, 0, 0.8);
  const top = Math.min(...packed.map((P) => P.y - P.r));
  const clients: CNode[] = projectsData.map((p, i) => ({ kind: 'client', id: p.id, p, ...packed[i], y: packed[i].y - top }));
  const clusterH = Math.max(...clients.map((n) => n.y + n.r));
  const hub = { x: 500, y: clusterH + 110 + HUB_R };

  // Product rows sized so the lower half matches the cluster's height
  const below = hub.y + HUB_R + 110;
  const gap = 56;
  const cardW = 430;
  const shotH = Math.round(cardW * 0.625);
  const devH = Math.max(150, Math.round(clusterH - shotH - gap));
  const [row0, row1] = productHalves();
  const rowH = (row: Product[]) => (row.some((p) => p.image) ? shotH : devH);
  const h0 = rowH(row0);
  const colX = (i: number, n: number) => 500 + (i - (n - 1) / 2) * (cardW + 50);
  const products: PNode[] = [
    ...row0.map((p, i): PNode => ({ kind: 'product', id: p.id, p, w: cardW, h: h0, x: colX(i, row0.length), y: below + h0 / 2 })),
    ...row1.map((p, i): PNode => ({ kind: 'product', id: p.id, p, w: cardW, h: rowH(row1), x: colX(i, row1.length), y: below + h0 + gap + rowH(row1) / 2 })),
  ];

  const cBoxes = clients.map((n) => ({ x0: n.x - n.r, y0: n.y - n.r, x1: n.x + n.r, y1: n.y + n.r }));
  const pBoxes = products.map((n) => ({ x0: n.x - n.w / 2, y0: n.y - n.h / 2, x1: n.x + n.w / 2, y1: n.y + n.h / 2 }));
  const hubBox = { x0: hub.x - HUB_R, y0: hub.y - HUB_R, x1: hub.x + HUB_R, y1: hub.y + HUB_R };
  const all = boxOf([...cBoxes, ...pBoxes, hubBox], 10);
  return {
    o: 'phone', w, h: all.y + all.h, hub,
    nodes: [...clients, ...products],
    box: { clients: boxOf(cBoxes, 16), products: boxOf(pBoxes, 16), all },
  };
}

function buildLayout(o: Orient): Layout {
  if (o === 'phone') return buildPhoneLayout();
  const land = o === 'land';
  const w = land ? 1600 : 1000;
  const h = land ? 1000 : 1560;
  const hub = land ? { x: 850, y: 500 } : { x: 500, y: 810 };
  const packed = packClients(land ? 400 : 500, land ? 500 : 400);
  const clients: CNode[] = projectsData.map((p, i) => ({ kind: 'client', id: p.id, p, ...packed[i] }));

  // Products sit in two lines in list order (columns on landscape, rows on portrait): the first
  // half nearest the hub. Screenshot cards are full size, in-development slots smaller.
  const spread = (i: number, n: number, step: number) => (i - (n - 1) / 2) * step;
  const sizeOfCard = (p: Product) => (p.image ? { w: 300, h: 188 } : { w: 190, h: 120 });
  const [near, far] = productHalves();
  const maxOf = (line: Product[], k: 'w' | 'h') => Math.max(0, ...line.map((p) => sizeOfCard(p)[k]));
  const nearX = 1185;
  const farX = nearX + maxOf(near, 'w') / 2 + 40 + maxOf(far, 'w') / 2;
  const nearY = 1130;
  const farY = nearY + maxOf(near, 'h') / 2 + 62 + maxOf(far, 'h') / 2;
  const place = (line: Product[], lineX: number, lineY: number) =>
    line.map((p, i): PNode => {
      const { w, h } = sizeOfCard(p);
      return {
        kind: 'product', id: p.id, p, w, h,
        x: land ? lineX : 500 + spread(i, line.length, maxOf(line, 'w') + 40),
        y: land ? 500 + spread(i, line.length, maxOf(line, 'h') + 100) : lineY,
      };
    });
  const products: PNode[] = [...place(near, nearX, nearY), ...place(far, farX, farY)];

  const cBoxes = clients.map((n) => ({ x0: n.x - n.r, y0: n.y - n.r, x1: n.x + n.r, y1: n.y + n.r + 26 }));
  const pBoxes = products.map((n) => ({ x0: n.x - n.w / 2, y0: n.y - n.h / 2, x1: n.x + n.w / 2, y1: n.y + n.h / 2 + 26 }));
  const hubBox = { x0: hub.x - HUB_R, y0: hub.y - HUB_R, x1: hub.x + HUB_R, y1: hub.y + HUB_R };
  return {
    o, w, h, hub,
    nodes: [...clients, ...products],
    box: { clients: boxOf(cBoxes, 24), products: boxOf(pBoxes, 24), all: boxOf([...cBoxes, ...pBoxes, hubBox], 20) },
  };
}

const LAYOUTS: Record<Orient, Layout> = { land: buildLayout('land'), port: buildLayout('port'), phone: buildLayout('phone') };

// Pipes: out of the hub, along a shared manifold, then across to the node, corners rounded
const CORNER = 18;
function pipeH(x0: number, y0: number, xm: number, x1: number, y1: number) {
  const dy = y1 - y0;
  if (Math.abs(dy) < 1) return `M${f(x0)} ${f(y0)}H${f(x1)}`;
  const sy = dy < 0 ? -1 : 1;
  const s1 = xm < x0 ? -1 : 1;
  const s2 = x1 < xm ? -1 : 1;
  const r = Math.min(CORNER, Math.abs(dy) / 2, Math.abs(xm - x0), Math.abs(x1 - xm));
  return `M${f(x0)} ${f(y0)}H${f(xm - s1 * r)}Q${f(xm)} ${f(y0)} ${f(xm)} ${f(y0 + sy * r)}V${f(y1 - sy * r)}Q${f(xm)} ${f(y1)} ${f(xm + s2 * r)} ${f(y1)}H${f(x1)}`;
}
function pipeV(x0: number, y0: number, ym: number, x1: number, y1: number) {
  const dx = x1 - x0;
  if (Math.abs(dx) < 1) return `M${f(x0)} ${f(y0)}V${f(y1)}`;
  const sx = dx < 0 ? -1 : 1;
  const s1 = ym < y0 ? -1 : 1;
  const s2 = y1 < ym ? -1 : 1;
  const r = Math.min(CORNER, Math.abs(dx) / 2, Math.abs(ym - y0), Math.abs(y1 - ym));
  return `M${f(x0)} ${f(y0)}V${f(ym - s1 * r)}Q${f(x0)} ${f(ym)} ${f(x0 + sx * r)} ${f(ym)}H${f(x1 - sx * r)}Q${f(x1)} ${f(ym)} ${f(x1)} ${f(ym + s2 * r)}V${f(y1)}`;
}
function route(L: Layout, n: AnyNode, ox = 0, oy = 0) {
  const { hub } = L;
  const x = n.x + ox;
  const y = n.y + oy;
  if (L.o === 'phone') {
    if (n.kind === 'client') return pipeV(hub.x, hub.y - HUB_R, hub.y - HUB_R - 55, x, y + n.r);
    const top = y - n.h / 2;
    const ym = hub.y + HUB_R + 55;
    const firstRow = top < ym + 120;
    if (firstRow) return pipeV(hub.x, hub.y + HUB_R, ym, x, top);
    // second row: a short dashed link down from the card above (what comes next on that line)
    return `M${f(x)} ${f(top - 56)}V${f(top)}`;
  }
  if (L.o === 'land') {
    return n.kind === 'client'
      ? pipeH(hub.x - HUB_R, hub.y, hub.x - HUB_R - 70, x + n.r, y)
      : pipeH(hub.x + HUB_R, hub.y, hub.x + HUB_R + 70, x - n.w / 2, y);
  }
  return n.kind === 'client'
    ? pipeV(hub.x, hub.y - HUB_R, hub.y - HUB_R - 60, x, y + n.r)
    : pipeV(hub.x, hub.y + HUB_R, hub.y + HUB_R + 60, x, y - n.h / 2);
}

// Room the overlays need, in screen pixels
function insetsFor(o: Orient, focus: Track | null, cw: number) {
  const side = Math.max(16, cw * 0.04);
  if (o === 'phone') return { l: 14, r: 14, t: 180, b: 190 };
  if (!focus) return o === 'land' ? { l: side, r: side, t: 215, b: 150 } : { l: side, r: side, t: 220, b: 190 };
  // landscape: the title takes a left column so the cluster can fill the rest
  return o === 'land' ? { l: Math.max(side, cw * 0.34), r: side, t: 120, b: 60 } : { l: side, r: side, t: 260, b: 110 };
}

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────

const readTrack = (): Track | null => {
  const t = new URLSearchParams(window.location.search).get('track');
  return t === 'clients' || t === 'products' ? t : null;
};

type Open = { kind: 'client' | 'product'; id: string } | null;

export default function VenturesNetworkPage() {
  const [urlTrack, setTrack] = useState<Track | null | undefined>(undefined);
  const track = urlTrack ?? null;
  const [open, setOpen] = useState<Open>(null);

  useEffect(() => {
    const sync = () => setTrack(readTrack());
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const choose = useCallback(
    (next: Track | null) => {
      if (next === track) return;
      const url = next ? `${window.location.pathname}?track=${next}` : window.location.pathname;
      if (track === null) window.history.pushState(null, '', url);
      else window.history.replaceState(null, '', url);
      setTrack(next);
    },
    [track]
  );

  const other: Track | null = track === 'clients' ? 'products' : track === 'products' ? 'clients' : null;

  // Phones: the hero's taps land on the directory, on the matching tab
  const [phoneTab, setPhoneTab] = useState<Track>('clients');
  const jump = useCallback((t: Track) => {
    setPhoneTab(t);
    const el = document.getElementById('directory');
    if (el) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 8, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, []);

  return (
    <main className="vnet relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-x-clip flex flex-col">
      <style>{`
        .vnet .vn-grid { background-image: radial-gradient(circle, rgb(225 227 222 / .085) 1px, transparent 1.5px); }
        .vnet .vn-pipe { fill: none; stroke: rgb(225 227 222 / .16); stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-dasharray: 1 1; animation: vn-draw 1.1s cubic-bezier(.6,0,.2,1) both; }
        .vnet .vn-pipe-dash { fill: none; stroke: rgb(225 227 222 / .22); stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-dasharray: 5 7; animation: vn-fade 1.2s ease both; }
        .vnet .vn-pulse { fill: none; stroke: #7fbf8e; stroke-width: 2.5; stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: .05 1; animation: vn-flow var(--dur, 3.2s) linear infinite; filter: drop-shadow(0 0 4px rgb(127 191 142 / .7)); }
        @keyframes vn-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes vn-flow { from { stroke-dashoffset: .05; } to { stroke-dashoffset: -1; } }
        @keyframes vn-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes vn-pop { from { scale: .2; opacity: 0; } to { scale: 1; opacity: 1; } }
        @keyframes vn-ring { from { transform: scale(1); opacity: .6; } to { transform: scale(2.2); opacity: 0; } }
        @keyframes vn-spin { to { transform: rotate(360deg); } }
        @keyframes vn-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .vnet .vn-pop { animation: vn-pop .7s cubic-bezier(.2,.9,.3,1.2) backwards; }
        .vnet .vn-ring { animation: vn-ring 2.4s cubic-bezier(.2,.7,.2,1) infinite; }
        .vnet .vn-spin { animation: vn-spin 40s linear infinite; }
        .vnet .vn-up { animation: vn-up 600ms cubic-bezier(.2,.7,.2,1) both; }
        .vnet .vn-fade { animation: vn-fade 500ms ease both; }
        .vnet .vn-side { transition: opacity .6s ease; }
        .vnet [data-hover=clients] .vn-side-p, .vnet [data-hover=products] .vn-side-c { opacity: .22; }
        .vnet [data-focus=clients] .vn-side-p, .vnet [data-focus=products] .vn-side-c { opacity: .05; pointer-events: none; }
        .vnet .vn-label { opacity: 0; transition: opacity .4s ease; }
        .vnet [data-focus=clients] .vn-label.vn-side-c, .vnet [data-focus=products] .vn-label.vn-side-p, .vnet .vn-label[data-on] { opacity: 1; }
        @media (prefers-reduced-motion: reduce) {
          .vnet .vn-pipe, .vnet .vn-pipe-dash, .vnet .vn-pop, .vnet .vn-up, .vnet .vn-fade { animation: none; }
          .vnet .vn-pulse, .vnet .vn-ring { animation: none; opacity: 0; }
          .vnet .vn-spin { animation: none; }
        }
      `}</style>

      <Network track={track} onChoose={choose} onOpen={setOpen} onJump={jump} />
      <PhoneDirectory tab={phoneTab} onTab={setPhoneTab} onOpen={setOpen} />

      {track === 'clients' && <div className="hidden sm:block"><ClientLedger key="clients" onOpen={(id) => setOpen({ kind: 'client', id })} /></div>}
      {track === 'products' && <div className="hidden sm:block"><ProductLedger key="products" onOpen={(id) => setOpen({ kind: 'product', id })} /></div>}

      {track !== null && other && (
        <section className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-24 md:pb-32">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-[#e1e3de]/10 pt-10 md:pt-12">
            <h2 className="font-serif text-3xl md:text-4xl tracking-tight">
              Ready to <span className="italic font-light opacity-90">build?</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  choose(other);
                  window.scrollTo({ top: 0 });
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#e1e3de]/15 px-6 py-3.5 text-sm font-medium transition-[border-color,transform] duration-300 hover:border-[#e1e3de]/40 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                See {TRACKS[other].name.toLowerCase()}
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

      {open && createPortal(<Detail open={open} onClose={() => setOpen(null)} />, document.body)}
    </main>
  );
}

// ─────────────────────────────────────────────
// The network stage
// ─────────────────────────────────────────────

function Network({ track, onChoose, onOpen, onJump }: { track: Track | null; onChoose: (t: Track | null) => void; onOpen: (o: Open) => void; onJump: (t: Track) => void }) {
  const stageRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pipeRefs = useRef<(SVGPathElement | null)[][]>([]);
  const cam = useRef({ tx: 0, ty: 0, s: 1 });
  const placed = useRef(false);
  const trackRef = useRef<Track | null>(track);
  const layoutRef = useRef<Layout | null>(null);
  const pointer = useRef({ x: 0, y: 0, on: false });
  const visible = useRef(true);
  const hoverRef = useRef<Track | null>(null);

  const [orient, setOrient] = useState<Orient | null>(null);
  const [hover, setHover] = useState<Track | null>(null);
  const L = useMemo(() => (orient ? LAYOUTS[orient] : null), [orient]);


  const apply = useCallback(() => {
    const w = worldRef.current;
    if (!w) return;
    const { tx, ty, s } = cam.current;
    w.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
    w.style.setProperty('--inv', String(1 / s));
    const g = gridRef.current;
    if (g) {
      g.style.backgroundSize = `${26 * s}px ${26 * s}px`;
      g.style.backgroundPosition = `${tx}px ${ty}px`;
    }
  }, []);

  const targetFor = useCallback((lay: Layout, focus: Track | null) => {
    const stage = stageRef.current;
    const cw = stage?.clientWidth ?? 1440;
    const ch = stage?.clientHeight ?? 900;
    const ins = insetsFor(lay.o, focus, cw);
    const box = lay.box[focus ?? 'all'];
    const aw = Math.max(80, cw - ins.l - ins.r);
    const ah = Math.max(80, ch - ins.t - ins.b);
    const fit = Math.min(aw / lay.box.all.w, ah / lay.box.all.h);
    const s = Math.min(aw / box.w, ah / box.h, fit * 2.4);
    return { s, tx: ins.l + aw / 2 - (box.x + box.w / 2) * s, ty: ins.t + ah / 2 - (box.y + box.h / 2) * s };
  }, []);

  // Pick the world that suits the stage's shape; re-fit the camera on resize
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => {
      const next: Orient = stage.clientWidth < 640 ? 'phone' : stage.clientWidth <= stage.clientHeight ? 'port' : 'land';
      setOrient((o) => (o === next ? o : next));
      const lay = layoutRef.current;
      if (lay && lay.o === next) {
        gsap.killTweensOf(cam.current);
        Object.assign(cam.current, targetFor(lay, trackRef.current));
        apply();
      }
    });
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
    });
    io.observe(stage);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [apply, targetFor]);

  // Fly the camera when the track (or the world) changes
  useLayoutEffect(() => {
    trackRef.current = track;
    layoutRef.current = L;
    if (!L) return;
    const t = targetFor(L, track);
    if (!placed.current || reduceMotion()) {
      gsap.killTweensOf(cam.current);
      Object.assign(cam.current, t);
      apply();
      placed.current = true;
    } else {
      gsap.to(cam.current, { ...t, duration: 1.3, ease: 'expo.inOut', overwrite: true, onUpdate: apply });
    }
    hoverRef.current = null;
  }, [track, L, apply, targetFor]);

  // Drift, lean toward the pointer, and keep every pipe attached to its node
  useEffect(() => {
    if (!L || reduceMotion()) return;
    const off = L.nodes.map(() => ({ x: 0, y: 0 }));
    const tick = () => {
      if (!visible.current) return;
      const t = gsap.ticker.time;
      const P = pointer.current;
      L.nodes.forEach((n, k) => {
        let dx = Math.sin(t * 0.5 + k * 1.7) * 5;
        let dy = Math.cos(t * 0.42 + k * 2.3) * 5;
        if (P.on) {
          const ddx = P.x - n.x;
          const ddy = P.y - n.y;
          const d = Math.hypot(ddx, ddy);
          if (d < 240) {
            const pull = (1 - d / 240) * 0.14;
            dx += ddx * pull;
            dy += ddy * pull;
          }
        }
        const o = off[k];
        o.x += (dx - o.x) * 0.1;
        o.y += (dy - o.y) * 0.1;
        const el = nodeRefs.current[k];
        if (el) el.style.transform = `translate(${f(o.x)}px, ${f(o.y)}px)`;
        const lab = labelRefs.current[k];
        if (lab) lab.style.transform = `translate(${f(o.x)}px, ${f(o.y)}px) translateX(-50%)`;
        const d = route(L, n, o.x, o.y);
        pipeRefs.current[k]?.forEach((p) => p?.setAttribute('d', d));
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [L]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !L || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const { tx, ty, s } = cam.current;
    const x = (e.clientX - rect.left - tx) / s;
    const y = (e.clientY - rect.top - ty) / s;
    pointer.current = { x, y, on: true };
    if (track === null) {
      const side: Track = (L.o === 'land' ? x < L.hub.x : y < L.hub.y) ? 'clients' : 'products';
      if (hoverRef.current !== side) {
        hoverRef.current = side;
        setHover(side);
      }
    }
  };
  const onLeave = () => {
    pointer.current.on = false;
    hoverRef.current = null;
    setHover(null);
  };

  const shownHover = track === null ? hover : null;

  return (
    <section
      ref={stageRef}
      aria-label="Ventures network"
      data-focus={track ?? 'none'}
      data-hover={shownHover ?? 'none'}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden"
    >
      <div ref={gridRef} aria-hidden="true" className="vn-grid absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,transparent,#0c0d0c_92%)]" />

      {L && (
        <div ref={worldRef} className="absolute left-0 top-0 origin-top-left will-change-transform" style={{ width: L.w, height: L.h }}>
          <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={L.w} height={L.h} viewBox={`0 0 ${L.w} ${L.h}`}>
            {L.nodes.map((n, k) => {
              const d = route(L, n);
              const side = n.kind === 'client' ? 'vn-side vn-side-c' : 'vn-side vn-side-p';
              const set = (j: number) => (el: SVGPathElement | null) => {
                (pipeRefs.current[k] ??= [])[j] = el;
              };
              const delay = { animationDelay: `${0.15 + k * 0.05}s` };
              if (n.kind === 'product' && n.p.stage === 'In development') {
                return (
                  <g key={n.id} className={side}>
                    <path ref={set(0)} d={d} className="vn-pipe-dash" style={delay} />
                  </g>
                );
              }
              const live = n.kind === 'product' && n.p.stage === 'Live';
              const pilot = n.kind === 'product' && n.p.stage === 'Pilot';
              const dur = live ? 2 : pilot ? 4.2 : 3.4;
              const pulses = live ? 2 : 1;
              return (
                <g key={n.id} className={side}>
                  <path ref={set(0)} d={d} pathLength={1} className="vn-pipe" style={delay} />
                  {Array.from({ length: pulses }, (_, j) => (
                    <path
                      key={j}
                      ref={set(j + 1)}
                      d={d}
                      pathLength={1}
                      className="vn-pulse"
                      style={{ ['--dur' as string]: `${dur}s`, animationDelay: `${-((k * 0.61 + j * dur * 0.5) % dur)}s` }}
                    />
                  ))}
                </g>
              );
            })}
          </svg>

          {/* The hub */}
          <div aria-hidden="true" className="absolute" style={{ left: L.hub.x - HUB_R, top: L.hub.y - HUB_R, width: HUB_R * 2, height: HUB_R * 2 }}>
            <span className="vn-ring absolute inset-0 rounded-full border border-[#7fbf8e]/50" />
            <span className="vn-ring absolute inset-0 rounded-full border border-[#7fbf8e]/50" style={{ animationDelay: '1.2s' }} />
            <span className="vn-spin absolute -inset-3 rounded-full border border-dashed border-[#e1e3de]/20" />
            <span className="vn-pop absolute inset-0 rounded-full border border-[#e1e3de]/20 bg-[#141514] shadow-[0_0_60px_-10px_rgb(127_191_142/0.35)]" />
            {/* OGV in dots: it assembles on load, scatters from the pointer and springs back */}
            <ParticleText
              text="OGV"
              width={Math.round(HUB_R * 4.4)}
              height={Math.round(HUB_R * 4.4)}
              fitWidth={HUB_R * 1.72}
              step={HUB_R / 38}
              dot={HUB_R / 105}
              repel={HUB_R * 0.52}
              stars={90}
              starMin={0.16}
              starMax={0.95}
              twinkle
              burst={HUB_R}
              color="rgb(225, 227, 222)"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          </div>

          {L.nodes.map((n, k) => {
            const mine = track !== null && (n.kind === 'client' ? track === 'clients' : track === 'products');
            const act = () => {
              if (orient === 'phone') return onJump(n.kind === 'client' ? 'clients' : 'products');
              if (mine) onOpen({ kind: n.kind, id: n.id });
              else onChoose(n.kind === 'client' ? 'clients' : 'products');
            };
            const ref = (el: HTMLDivElement | null) => {
              nodeRefs.current[k] = el;
            };
            const delay = { animationDelay: `${0.55 + k * 0.045}s` };
            const hoverOn = (on: boolean) => () => {
              const lab = labelRefs.current[k];
              if (lab) lab.toggleAttribute('data-on', on);
            };
            return n.kind === 'client' ? (
              <div key={n.id} ref={ref} onPointerEnter={hoverOn(true)} onPointerLeave={hoverOn(false)} className="vn-node vn-side vn-side-c absolute" style={{ left: n.x - n.r, top: n.y - n.r, width: n.r * 2, height: n.r * 2 }}>
                <button
                  type="button"
                  tabIndex={mine ? 0 : -1}
                  onClick={act}
                  aria-label={`${n.p.name}, ${n.p.industry}, ${sprintText(n.p)}`}
                  className="vn-pop group relative block h-full w-full rounded-full outline-none transition-[scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.07] focus-visible:ring-2 focus-visible:ring-emerald-400/70"
                  style={delay}
                >
                  <span className="absolute inset-0 overflow-hidden rounded-full border border-[#e1e3de]/20 bg-[#141514] transition-colors duration-300 group-hover:border-[#7fbf8e]">
                    <Image src={n.p.coverImage} alt="" fill sizes="180px" className="object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
                  </span>
                </button>
              </div>
            ) : (
              <div key={n.id} ref={ref} onPointerEnter={hoverOn(true)} onPointerLeave={hoverOn(false)} className="vn-node vn-side vn-side-p absolute" style={{ left: n.x - n.w / 2, top: n.y - n.h / 2, width: n.w, height: n.h }}>
                <button
                  type="button"
                  tabIndex={mine ? 0 : -1}
                  onClick={act}
                  aria-label={`${n.p.placeholder ? 'Product in development' : n.p.name}, ${n.p.stage}`}
                  className={`vn-pop group relative block h-full w-full overflow-hidden rounded-[14px] outline-none transition-[scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-emerald-400/70 ${
                    n.p.image ? 'border border-[#e1e3de]/20 bg-[#141514]' : 'border border-dashed border-[#e1e3de]/25 bg-[#0c0d0c]'
                  }`}
                  style={delay}
                >
                  {n.p.image ? (
                    <Image src={n.p.image} alt="" fill sizes="(min-width: 1024px) 440px, 60vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center opacity-40">
                      <AppWindow className="w-[70%]" />
                    </span>
                  )}
                  <span
                    className="absolute left-[6%] top-[8%] inline-flex items-center gap-1.5 rounded-full bg-[#0c0d0c]/80 px-2 py-0.5 text-[#e1e3de]/90 backdrop-blur"
                    // capped, so the chip never outgrows its card when the camera is far out
                    style={{ fontSize: 'calc(11px * min(var(--inv, 1), 1.4))' }}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${n.p.stage === 'Live' ? 'bg-[#7fbf8e]' : n.p.stage === 'Pilot' ? 'bg-[#d8c46a]' : 'bg-[#e1e3de]/40'}`} />
                    {n.p.stage}
                  </span>
                </button>
              </div>
            );
          })}

          {/* Labels sit in their own layer above every node; they keep a constant size on screen */}
          {L.nodes.map((n, k) => (
            <span
              key={`label-${n.id}`}
              ref={(el) => {
                labelRefs.current[k] = el;
              }}
              aria-hidden="true"
              className={`vn-label vn-side ${n.kind === 'client' ? 'vn-side-c' : 'vn-side-p'} pointer-events-none absolute whitespace-nowrap rounded-full bg-[#0c0d0c]/80 text-[#e1e3de] backdrop-blur-sm`}
              style={{
                left: n.x,
                top: n.kind === 'client' ? n.y + n.r : n.y + n.h / 2,
                transform: 'translateX(-50%)',
                marginTop: 'calc(6px * var(--inv, 1))',
                padding: 'calc(2px * var(--inv, 1)) calc(9px * var(--inv, 1))',
                fontSize: 'calc(13px * var(--inv, 1))',
              }}
            >
              {n.kind === 'client' ? n.p.name : n.p.placeholder ? 'In development' : n.p.name}
            </span>
          ))}
        </div>
      )}

      {/* Overlays */}
      {track === null || orient === 'phone' ? (
        <>
          <div key="ov-top" className="vn-fade pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col md:flex-row md:items-start justify-between gap-4 px-4 sm:px-6 md:px-[4vw] pt-28 md:pt-32">
            <h1 className="font-serif text-4xl md:text-6xl tracking-tighter leading-[0.95]">
              Deployed <span className="italic font-light text-[#e1e3de]/70">Ventures.</span>
            </h1>
            <p className="hidden md:block max-w-sm text-base text-[#e1e3de]/55 font-light leading-relaxed">
              Every venture we have plumbed, piped into one place. Pick a side.
            </p>
          </div>
          <div key="ov-bottom" className="vn-fade absolute inset-x-0 bottom-0 z-10 grid grid-cols-1 sm:grid-cols-2 items-end gap-5 sm:gap-4 px-4 sm:px-6 md:px-[4vw] pb-6 md:pb-10">
            {(['clients', 'products'] as Track[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => (orient === 'phone' ? onJump(t) : onChoose(t))}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  hoverRef.current = t;
                  setHover(t);
                }}
                className={`group flex flex-col gap-2 outline-none rounded-md focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${t === 'products' ? 'items-end text-right' : 'items-start text-left'}`}
              >
                <span className="text-xs md:text-sm text-[#e1e3de]/50 tabular-nums">{TRACKS[t].meta}</span>
                <span className={`flex items-center gap-3 md:gap-4 ${t === 'products' ? 'flex-row-reverse' : ''}`}>
                  <span
                    className={`font-serif text-3xl sm:text-4xl md:text-6xl tracking-tighter leading-none transition-colors duration-500 ${
                      shownHover && shownHover !== t ? 'text-[#e1e3de]/35' : 'text-[#e1e3de]'
                    }`}
                  >
                    {TRACKS[t].name}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`hidden sm:grid h-11 w-11 md:h-14 md:w-14 shrink-0 place-items-center rounded-full border border-[#e1e3de]/20 transition-[transform,background-color,color] duration-500 group-hover:bg-[#e1e3de] group-hover:text-[#0c0d0c] ${
                      t === 'products' ? 'group-hover:-rotate-45' : 'rotate-180 group-hover:rotate-[225deg]'
                    }`}
                  >
                    →
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div key={`top-${track}`} className="vn-up pointer-events-none absolute inset-x-0 top-0 z-10 px-4 sm:px-6 md:px-[4vw] pt-28 md:pt-32 landscape:md:max-w-[34vw] landscape:md:pt-40">
            <button
              type="button"
              onClick={() => onChoose(null)}
              className="pointer-events-auto group inline-flex items-center gap-2 text-sm text-[#e1e3de]/60 transition-colors hover:text-[#e1e3de] outline-none rounded focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
              The whole network
            </button>
            <h1 className="mt-3 font-serif text-4xl md:text-6xl tracking-tighter leading-[0.95]">{TRACKS[track].name}</h1>
            <p className="mt-3 text-sm md:text-base text-[#e1e3de]/55 tabular-nums">{TRACKS[track].meta}</p>
            <p className="mt-6 hidden max-w-xs text-sm text-[#e1e3de]/45 leading-relaxed landscape:md:block">{TRACKS[track].hint}</p>
          </div>
          <div key={`bottom-${track}`} className="vn-up absolute bottom-0 right-0 z-10 px-4 sm:px-6 md:px-[4vw] pb-6 md:pb-8">
            <button
              type="button"
              onClick={() => onChoose(track === 'clients' ? 'products' : 'clients')}
              className="group inline-flex items-center gap-2 rounded-full border border-[#e1e3de]/15 bg-[#0c0d0c]/70 px-5 py-3 text-sm backdrop-blur transition-[border-color,transform] duration-300 hover:border-[#e1e3de]/40 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              {track === 'clients' ? 'Our products' : 'Client builds'}
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
}

// ─────────────────────────────────────────────
// Ledgers below the stage
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
// Phones: the directory under the hero, two tabs of big tappable cards
// ─────────────────────────────────────────────

function PhoneDirectory({ tab, onTab, onOpen }: { tab: Track; onTab: (t: Track) => void; onOpen: (o: Open) => void }) {
  const byBuild = [...projectsData].sort((a, b) => sizeOf(b) - sizeOf(a));
  const shown = productsData.filter((p) => !p.placeholder);
  const coming = productsData.filter((p) => p.placeholder);
  // Switching tabs from deep in a list starts the new list at its top
  const pick = (t: Track) => {
    onTab(t);
    const el = document.getElementById('directory');
    if (el && el.getBoundingClientRect().top < 0) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 8 });
  };
  return (
    <section id="directory" aria-label="Ventures directory" className="relative z-10 w-full px-4 pb-20 sm:hidden">
      {/* Sticky tabs, clear of the floating header */}
      <div className="sticky top-[5.75rem] z-20 -mx-4 bg-[#0c0d0c]/85 px-4 py-3 backdrop-blur-md">
        <div role="tablist" aria-label="Ventures" className="grid grid-cols-2 gap-1 rounded-full border border-[#e1e3de]/10 bg-[#e1e3de]/[0.04] p-1">
          {(['clients', 'products'] as Track[]).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => pick(t)}
              className={`rounded-full px-3 py-2.5 text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                tab === t ? 'bg-[#e1e3de] text-[#0c0d0c]' : 'text-[#e1e3de]/65'
              }`}
            >
              {TRACKS[t].name}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 mb-5 text-sm text-[#e1e3de]/50 tabular-nums">{TRACKS[tab].meta}</p>

      {tab === 'clients' ? (
        <ul key="clients" className="vn-up grid grid-cols-2 gap-3">
          {byBuild.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onOpen({ kind: 'client', id: p.id })}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#e1e3de]/10 bg-[#141514] text-left outline-none active:scale-[0.98] transition-transform focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                <Image src={p.coverImage} alt="" fill sizes="50vw" className="object-cover opacity-85" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#0c0d0c] via-[#0c0d0c]/45 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3">
                  <span className="font-serif text-lg leading-tight tracking-tight">{p.name}</span>
                  <span className="text-xs text-[#9fd3ab]">{p.industry}</span>
                  <span className="text-[11px] text-[#e1e3de]/50 tabular-nums">{sprintText(p)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div key="products" className="vn-up">
        <ul className="flex flex-col gap-4">
          {shown.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onOpen({ kind: 'product', id: p.id })}
                className="block w-full overflow-hidden rounded-2xl border border-[#e1e3de]/10 bg-[#141514] text-left outline-none active:scale-[0.99] transition-transform focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                <span className={`relative block aspect-[16/10] w-full ${p.image ? '' : 'border-b border-dashed border-[#e1e3de]/15 bg-[#0c0d0c]'}`}>
                  {p.image ? (
                    <Image src={p.image} alt="" fill sizes="92vw" className="object-cover object-top" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center opacity-35">
                      <AppWindow className="w-[55%]" />
                    </span>
                  )}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0c0d0c]/80 px-2.5 py-1 text-xs backdrop-blur">
                    <span className={`h-1.5 w-1.5 rounded-full ${p.stage === 'Live' ? 'bg-[#7fbf8e]' : p.stage === 'Pilot' ? 'bg-[#d8c46a]' : 'bg-[#e1e3de]/40'}`} />
                    {p.stage}
                  </span>
                </span>
                <span className="flex flex-col gap-1.5 p-4">
                  <span className={`font-serif text-xl tracking-tight ${p.placeholder ? 'text-[#e1e3de]/50' : ''}`}>{p.placeholder ? 'In development' : p.name}</span>
                  <span className="text-xs text-[#9fd3ab]">{p.area}</span>
                  {!p.placeholder && <span className="text-sm leading-relaxed text-[#e1e3de]/60">{p.line}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {coming.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-3" aria-label="Products in development">
            {coming.map((p) => (
              <li key={p.id} className="flex aspect-[4/3] flex-col justify-between rounded-2xl border border-dashed border-[#e1e3de]/15 p-3.5">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#e1e3de]/55">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e1e3de]/40" />
                  In development
                </span>
                <span className="opacity-30"><AppWindow className="w-[70%]" /></span>
                <span className="text-xs text-[#e1e3de]/40">Not public yet</span>
              </li>
            ))}
          </ul>
        )}
        </div>
      )}
    </section>
  );
}

function ClientLedger({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section aria-label="Every client build" className="vn-up relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] py-16 md:py-24">
      <div className="mb-8 md:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-3">
        <h2 className="font-serif text-3xl md:text-5xl tracking-tighter">Every client build</h2>
        <p className="text-sm md:text-base text-[#e1e3de]/55 tabular-nums">
          {fmt(TOTAL_SPRINTS)} sprints · {fmt(TOTAL_DAYS)} days of build · longest: {LONGEST.name}
        </p>
      </div>
      <ol className="border-t border-[#e1e3de]/10">
        {projectsData.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onOpen(p.id)}
              className="group grid w-full grid-cols-[2.25rem_1fr_auto] md:grid-cols-[3rem_1.1fr_0.9fr_1.4fr_14rem] items-center gap-x-4 gap-y-1 border-b border-[#e1e3de]/10 py-4 md:py-5 text-left transition-colors duration-300 hover:bg-[#e1e3de]/[0.03] outline-none focus-visible:bg-[#e1e3de]/[0.05]"
            >
              <span className="text-sm tabular-nums text-[#e1e3de]/35">{pad(i + 1)}</span>
              <span className="font-serif text-xl md:text-2xl tracking-tight transition-transform duration-500 group-hover:translate-x-1">{p.name}</span>
              <span className="text-sm text-[#7fbf8e] md:text-[#e1e3de]/55 justify-self-end md:justify-self-start">{p.industry}</span>
              <span className="hidden md:block text-sm text-[#e1e3de]/55 truncate">{p.outcome}</span>
              <span className="col-span-3 md:col-span-1 col-start-2 md:col-start-auto flex items-center gap-3 text-sm">
                <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#e1e3de]/10">
                  <span className="block h-full origin-left rounded-full bg-[#7fbf8e] transition-transform duration-700" style={{ transform: `scaleX(${sprintsOf(p) / MAX_SPRINTS})` }} />
                </span>
                <span className="w-24 text-right tabular-nums text-[#e1e3de]/60">{hasSprints(p) ? `${fmt(sprintsOf(p))} sprints` : '—'}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProductLedger({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section aria-label="Every product" className="vn-up relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] py-16 md:py-24">
      <div className="mb-8 md:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-3">
        <h2 className="font-serif text-3xl md:text-5xl tracking-tighter">
          Built and run <span className="italic font-light">by OGV.</span>
        </h2>
        <p className="text-sm md:text-base text-[#e1e3de]/55 tabular-nums">{PRODUCT_SUMMARY}</p>
      </div>
      <ul className="border-t border-[#e1e3de]/10">
        {productsData.map((p) => (
          <li key={p.id} className="grid gap-4 md:grid-cols-[1.4fr_0.7fr_1fr_auto] md:items-center border-b border-[#e1e3de]/10 py-6 md:py-7">
            <button type="button" onClick={() => onOpen(p.id)} className="group text-left outline-none rounded focus-visible:ring-2 focus-visible:ring-emerald-400/60">
              <span className={`block font-serif text-2xl md:text-3xl tracking-tight transition-transform duration-500 group-hover:translate-x-1 ${p.placeholder ? 'text-[#e1e3de]/45' : ''}`}>
                {p.placeholder ? 'In development' : p.name}
              </span>
              <span className="mt-1.5 block text-[#e1e3de]/55 leading-snug">{p.line}</span>
            </button>
            <span className="text-sm text-[#e1e3de]/50">{p.area}</span>
            <StageTrack stage={p.stage} />
            {p.url ? (
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="justify-self-start md:justify-self-end inline-flex items-center gap-1.5 rounded-full border border-[#e1e3de]/15 px-4 py-2 text-sm transition-colors duration-300 hover:border-[#7fbf8e] hover:text-[#7fbf8e] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                Visit <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="justify-self-start md:justify-self-end text-sm text-[#e1e3de]/30">Not public yet</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function StageTrack({ stage }: { stage: Product['stage'] }) {
  const at = STAGES.indexOf(stage);
  const last = STAGES.length - 1;
  return (
    <div role="img" aria-label={`Stage: ${stage}`} className="w-full max-w-xs">
      <div className="relative mx-1.5 h-4">
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#e1e3de]/15" />
        <span className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#7fbf8e]" style={{ width: `${(at / last) * 100}%` }} />
        {STAGES.map((s, i) => (
          <span
            key={s}
            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${i <= at ? 'border-[#7fbf8e] bg-[#7fbf8e]' : 'border-[#e1e3de]/25 bg-[#0c0d0c]'}`}
            style={{ left: `${(i / last) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-[#e1e3de]/40">
        {STAGES.map((s, i) => (
          <span key={s} className={i === at ? 'font-medium text-[#e1e3de]' : ''}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Detail panel
// ─────────────────────────────────────────────

function Detail({ open, onClose }: { open: NonNullable<Open>; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const client = open.kind === 'client' ? projectsData.find((p) => p.id === open.id) : undefined;
  const product = open.kind === 'product' ? productsData.find((p) => p.id === open.id) : undefined;
  const title = client?.name ?? (product?.placeholder ? 'In development' : product?.name) ?? '';
  const eyebrow = client?.eyebrow ?? product?.eyebrow;

  return (
    <div className="vnet fixed inset-0 z-[100] flex justify-end text-[#e1e3de]" role="dialog" aria-modal="true" aria-labelledby="vn-detail-title">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="vn-fade absolute inset-0 cursor-default bg-[#0c0d0c]/75 backdrop-blur-sm" />
      <div data-lenis-prevent className="vn-up relative h-full w-full max-w-[620px] overflow-y-auto overscroll-contain border-l border-[#e1e3de]/10 bg-[#111211] p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-[#e1e3de]/45">{client ? 'Client build' : 'OGV product'}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 place-items-center rounded-full border border-[#e1e3de]/15 transition-colors hover:border-[#e1e3de]/40 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
          >
            ✕
          </button>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#e1e3de]/10 bg-[#141514]">
          {client && <Image src={client.coverImage} alt={`${client.name}: ${client.industry}`} fill sizes="(min-width: 640px) 580px, 92vw" className="object-cover" />}
          {product?.image && <Image src={product.image} alt={`${product.name} website`} fill sizes="(min-width: 640px) 580px, 92vw" className="object-cover object-top" />}
          {product && !product.image && (
            <div className="absolute inset-0">
              <div className="lit-panel h-full !min-h-0 !rounded-none" />
              <div className="absolute inset-0 grid place-items-center">
                <AppWindow className="w-[70%]" />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          {client && (
            <>
              <span className="rounded-full border border-[#7fbf8e]/30 bg-[#7fbf8e]/10 px-3 py-1 text-[#7fbf8e]">{client.industry}</span>
              {client.duration && <span className="rounded-full border border-[#e1e3de]/10 px-3 py-1 text-[#e1e3de]/60 tabular-nums">{client.duration}</span>}
            </>
          )}
          {product && (
            <>
              <span className="rounded-full border border-[#7fbf8e]/30 bg-[#7fbf8e]/10 px-3 py-1 text-[#7fbf8e]">{product.stage}</span>
              <span className="rounded-full border border-[#e1e3de]/10 px-3 py-1 text-[#e1e3de]/60">{product.area}</span>
            </>
          )}
        </div>

        {eyebrow && <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.14em] text-[#e1e3de]/45 leading-relaxed">{eyebrow}</p>}
        <h2 id="vn-detail-title" className={`${eyebrow ? 'mt-2' : 'mt-5'} font-serif text-4xl md:text-5xl tracking-tighter leading-[0.95]`}>
          {title}
        </h2>
        <p className="mt-4 text-lg text-[#e1e3de]/70 font-light leading-snug">{client ? client.description : product?.description ?? product?.line}</p>

        {client && (
          <>
            {hasSprints(client) && (
              <div className="mt-6 flex items-center gap-3 text-sm">
                <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#e1e3de]/10">
                  <span className="block h-full origin-left rounded-full bg-[#7fbf8e]" style={{ transform: `scaleX(${sprintsOf(client) / MAX_SPRINTS})` }} />
                </span>
                <span className="tabular-nums text-[#e1e3de]/55">
                  {fmt(sprintsOf(client))} of {fmt(MAX_SPRINTS)} sprints (longest build)
                </span>
              </div>
            )}
            {(client.scope.length > 0 || client.tools.length > 0) && (
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="mb-3 text-sm font-medium">Scope</h3>
                <ul className="grid gap-2 text-sm text-[#e1e3de]/65">
                  {client.scope.map((s) => (
                    <li key={s} className="flex gap-2.5">
                      <span aria-hidden="true" className="text-[#7fbf8e]">•</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 text-sm font-medium">Stack</h3>
                <div className="flex flex-wrap gap-1.5">
                  {client.tools.map((t) => (
                    <span key={t} className="rounded-lg border border-[#e1e3de]/10 px-2.5 py-1 text-xs text-[#e1e3de]/65">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            )}
          </>
        )}

        {product && (
          <div className="mt-8">
            <StageTrack stage={product.stage} />
            {product.url && (
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#e1e3de] px-6 py-3.5 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                Visit {product.name}
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
