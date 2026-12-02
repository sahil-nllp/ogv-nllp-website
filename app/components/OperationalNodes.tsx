'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DiagramPanel, { type DiagramSpec } from './DiagramPanel';

gsap.registerPlugin(ScrollTrigger);

/*
  Core Capabilities: four feature cards (card > lit panel > fragment), built to the taste-skill card rules.
  Each card shows a different kind of picture, and each loops while on screen:
  01 a lanes diagram from the taste-skill kit (public/assets/diagrams), pulsing on a 3.2 s cycle;
  02 a conversation, the agent calling tools then typing its answer (4.2 s);
  03 a network, each system sending its data into one shared record in turn (3.6 s);
  04 a timeline, funding filling the track and lighting each pathway (3.8 s). Each loop restarts when the pointer or keyboard focus enters its card,
  pauses off screen, and holds one still under prefers-reduced-motion. No card moves on scroll.
*/

const architectureDiagram: DiagramSpec = {
  layout: 'lanes',
  alt: 'A venture brief goes to OGV, which chooses the tech stack, prices the business model and maps the go-to-market in parallel.',
  input: { label: 'Venture brief', icon: 'ui:file-text', sub: 'Idea and market' },
  core: { label: 'OGV' },
  lanes: [
    { label: 'Stack chosen', icon: 'ui:boxes', done: true, sub: 'Tools and tech' },
    { label: 'Model priced', icon: 'ui:wallet', done: true, sub: 'Business model' },
    { label: 'Launch mapped', icon: 'ui:rocket', done: true, sub: 'Go-to-market' },
  ],
  motion: { cycle: 3.2 },
};

/*
  A visual's loop clock: t runs 0..cycleMs while the visual is on screen, then wraps.
  It starts at `stillT` (the busiest moment: what the server renders and what reduced motion keeps).
  Entering the card with the pointer or keyboard focus restarts it from 0.
*/
const TICK = 50;
function useLoopClock(cycleMs: number, stillT: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(stillT);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = el.closest('.card') ?? el;
    let timer: ReturnType<typeof setInterval> | undefined;
    let onScreen = false;
    const stop = () => clearInterval(timer);
    const start = () => {
      stop();
      timer = setInterval(() => setT((v) => (v + TICK) % cycleMs), TICK);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    const restart = () => {
      setT(0);
      if (onScreen) start();
    };
    card.addEventListener('pointerenter', restart);
    card.addEventListener('focusin', restart);
    return () => {
      stop();
      io.disconnect();
      card.removeEventListener('pointerenter', restart);
      card.removeEventListener('focusin', restart);
    };
  }, [cycleMs]);

  return [ref, t] as const;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 shrink-0 animate-spin motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" opacity="0.3" />
      <path d="M8 2.5a5.5 5.5 0 0 1 5.5 5.5" />
    </svg>
  );
}

/* 02: a conversation. The question is asked, the agent calls the venture's own tools, then types its answer. */
const CHAT_REPLY = "Done. Shifts that don't match the roster are flagged for your review before the pay run is approved.";
const CHAT_TOOLS = [
  { id: 'roster.read', from: 300, done: 900 },
  { id: 'payroll.reconcile', from: 900, done: 1500 },
];
function ChatFragment() {
  const [ref, t] = useLoopClock(4200, 2400);
  const typed = Math.round(CHAT_REPLY.length * clamp01((t - 1500) / 1500));
  const typing = t >= 1500 && typed < CHAT_REPLY.length;

  return (
    <div ref={ref} className="frag absolute left-6 top-8 w-[min(400px,calc(100%-48px))]">
      <div className="flex items-center justify-between px-4 h-11 border-b border-white/[0.08]">
        <span className="flex items-center gap-2 text-[13px] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7fbf8e]" />
          OGV agent
        </span>
        <span className="text-[12px] text-[#e1e3de]/50">MCP</span>
      </div>
      <div className="p-4 flex flex-col gap-3">
        <p className="self-end max-w-[85%] rounded-2xl rounded-br-md bg-[#2c2e30] px-3 py-2 text-[13px] leading-5">
          Reconcile this fortnight&apos;s pay run against the roster.
        </p>
        <div className="flex flex-wrap gap-1.5 min-h-7">
          {CHAT_TOOLS.filter((tool) => t >= tool.from).map((tool) => {
            const done = t >= tool.done;
            return (
              <span
                key={tool.id}
                className={`lc-in inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border text-[12px] font-[ui-monospace,SFMono-Regular,Menlo,monospace] transition-colors duration-300 ${
                  done ? 'border-white/10 text-[#e1e3de]/70' : 'border-[#7fbf8e]/40 bg-[#7fbf8e]/[0.12] text-[#cfe8d4]'
                }`}
              >
                <span className="text-[#7fbf8e]">{done ? <Check /> : <Spinner />}</span>
                {tool.id}
              </span>
            );
          })}
        </div>
        <p className="text-[13px] leading-5 text-[#e1e3de]/85 min-h-[60px]">
          {CHAT_REPLY.slice(0, typed)}
          {typing ? <span className="lc-caret" /> : null}
        </p>
      </div>
    </div>
  );
}

/* 03: a network. Each system sends its data along its line into one shared record, in turn. */
const HUB = { x: 50, y: 52 };
const SYSTEMS = [
  { name: 'Clinic', x: 20, y: 22 },
  { name: 'Pathology', x: 80, y: 22 },
  { name: 'Imaging', x: 20, y: 82 },
  { name: 'Payroll', x: 80, y: 82 },
];
const SEND_START = 200;
const SEND_GAP = 750;
const SEND_DUR = 800;
/* the line from a system to the hub: a quadratic curve that leaves the tile level with the hub */
const curvePoint = (s: { x: number; y: number }, f: number) => {
  const cx = s.x;
  const cy = HUB.y;
  const u = 1 - f;
  return { x: u * u * s.x + 2 * u * f * cx + f * f * HUB.x, y: u * u * s.y + 2 * u * f * cy + f * f * HUB.y };
};
function NetworkVisual() {
  const [ref, t] = useLoopClock(3600, SEND_START + SEND_GAP + SEND_DUR * 0.5);
  const arrived = SYSTEMS.map((_, i) => t >= SEND_START + i * SEND_GAP + SEND_DUR);
  const lastArrival = arrived.lastIndexOf(true);

  return (
    <div ref={ref} className="absolute inset-0">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
        {SYSTEMS.map((s, i) => {
          const active = t >= SEND_START + i * SEND_GAP && !arrived[i];
          return (
            <path
              key={s.name}
              d={`M${s.x} ${s.y}Q${s.x} ${HUB.y} ${HUB.x} ${HUB.y}`}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth={active ? 1.75 : 1.25}
              stroke={active ? '#3d7a4c' : 'rgb(31 38 29 / 0.22)'}
              style={{ transition: 'stroke 300ms ease' }}
            />
          );
        })}
      </svg>

      {/* the light travelling along the active line */}
      {SYSTEMS.map((s, i) => {
        const f = (t - SEND_START - i * SEND_GAP) / SEND_DUR;
        if (f < 0 || f > 1) return null;
        const p = curvePoint(s, f);
        return <span key={s.name} className="lc-spark" style={{ left: `${p.x}%`, top: `${p.y}%` }} />;
      })}

      {SYSTEMS.map((s, i) => {
        const sending = t >= SEND_START + i * SEND_GAP && !arrived[i];
        return (
          <span key={s.name} className={`lc-chip ${sending ? 'is-lit' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className={`w-1.5 h-1.5 rounded-full ${arrived[i] || sending ? 'bg-[#7fbf8e]' : 'bg-[#e1e3de]/30'}`} />
            {s.name}
          </span>
        );
      })}

      <span className="lc-chip lc-chip--hub" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }}>
        {lastArrival >= 0 ? <span key={lastArrival} className="lc-ring" /> : null}
        <span className="text-[#7fbf8e]"><Check /></span>
        Shared record
      </span>
    </div>
  );
}

/* 04: a timeline. Funding fills the track and each pathway lights as it is reached, ending in runway without equity. */
const MILESTONES = [
  { x: 14, title: 'Grant lodged', sub: 'Technical roadmap', up: true, shift: '-25%' },
  { x: 38, title: 'Tender awarded', sub: 'Solution design', up: false, shift: '-50%' },
  { x: 62, title: 'R&D offset claimed', sub: 'Experiment log', up: true, shift: '-50%' },
  { x: 86, title: 'Runway funded', sub: 'No equity given', up: false, shift: '-75%', end: true },
];
const TRACK_FROM = 6;
const TRACK_SPAN = 80; // the track ends at the last milestone
function TimelineVisual() {
  const [ref, t] = useLoopClock(3800, 1900);
  const p = clamp01((t - 200) / 2600);
  const head = TRACK_FROM + TRACK_SPAN * p;

  const chipBody = (m: (typeof MILESTONES)[number], lit: boolean) => (
    <>
      <span className="flex items-center gap-1.5 text-[13px] font-medium">
        {lit ? (
          <span className="text-[#7fbf8e] lc-pop">
            <Check />
          </span>
        ) : null}
        {m.title}
      </span>
      <span className="text-[12px] text-[#e1e3de]/45">{m.sub}</span>
    </>
  );

  return (
    <div ref={ref} className="absolute inset-0">
      {/* across the panel from 640px: labels alternate above and below the track */}
      <div className="hidden sm:block absolute inset-0">
        <div className="absolute top-1/2 h-px bg-[#1f261d]/20" style={{ left: `${TRACK_FROM}%`, width: `${TRACK_SPAN}%` }}>
          <div className="w-full origin-left bg-[#3d7a4c]" style={{ transform: `scaleX(${p})`, height: 2, marginTop: -0.5 }} />
        </div>
        {MILESTONES.map((m) => {
          const lit = head >= m.x;
          return (
            <div key={m.title} className="absolute top-1/2" style={{ left: `${m.x}%` }}>
              <span className={`lc-mark ${lit ? 'is-lit' : ''} ${m.end ? 'lc-mark--end' : ''}`} />
              <span className={`lc-tick ${m.up ? 'lc-tick--up' : 'lc-tick--down'}`} />
              <div
                className={`lc-chip lc-chip--card ${lit ? 'is-lit' : ''}`}
                style={m.up ? { transform: `translateX(${m.shift})`, bottom: 22 } : { transform: `translateX(${m.shift})`, top: 22 }}
              >
                {chipBody(m, lit)}
              </div>
            </div>
          );
        })}
      </div>

      {/* on a phone the track runs down the panel, labels to its right */}
      <div className="sm:hidden absolute inset-0">
        <div className="absolute left-8 w-px bg-[#1f261d]/20" style={{ top: `${TRACK_FROM}%`, height: `${TRACK_SPAN}%` }}>
          <div className="h-full origin-top bg-[#3d7a4c]" style={{ transform: `scaleY(${p})`, width: 2, marginLeft: -0.5 }} />
        </div>
        {MILESTONES.map((m) => {
          const lit = head >= m.x;
          return (
            <div key={m.title} className="absolute left-8" style={{ top: `${m.x}%` }}>
              <span className={`lc-mark ${lit ? 'is-lit' : ''} ${m.end ? 'lc-mark--end' : ''}`} />
              <div className={`lc-chip lc-chip--card ${lit ? 'is-lit' : ''}`} style={{ transform: 'translateY(-50%)', left: 22, top: 0 }}>
                {chipBody(m, lit)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const nodes = [
  {
    id: '01',
    title: 'Venture Architecture & Go-to-Market',
    description:
      'We connect the parts that actually matter: tools, tech stacks, business models and go-to-market execution, designed as one architecture so the build and the launch pull in the same direction.',
    span: 'md:col-span-2',
    visual: 'diagram' as const,
  },
  {
    id: '02',
    title: 'Proprietary AI & MCP Engineering',
    description:
      'Bespoke AI workflows and MCP servers engineered into the core of the product, and owned outright as defensible IP rather than rented through another licence.',
    span: '',
    visual: <ChatFragment />,
  },
  {
    id: '03',
    title: 'Connected Health Ecosystems',
    description:
      'Digital health systems for providers, clinics and diagnostic networks, connected so records, results and reporting move between them instead of sitting in silos.',
    span: '',
    visual: <NetworkVisual />,
  },
  {
    id: '04',
    title: 'Non-Dilutive Capital Pathways',
    description:
      'Grants, tenders and R&D tax offsets. We build the technical roadmaps, compliance architecture and submissions that make a venture competitive for them, so growth is funded without giving up equity.',
    span: 'md:col-span-2',
    visual: <TimelineVisual />,
  },
];

export default function OperationalNodes() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Section heading eases in once; the cards themselves never animate on scroll.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', once: true },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="capabilities relative w-full bg-[#0c0d0c] px-[4vw] py-24 md:py-32 xl:py-40 border-t border-stone-800"
    >
      <div className="max-w-[1600px] mx-auto flex flex-col gap-16 md:gap-24">
        {/* Section Header */}
        <div ref={headerRef} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#e1e3de] tracking-tight">Core Capabilities</h2>
          <p className="max-w-md text-stone-400 text-sm md:text-base leading-relaxed text-balance">
            We don&apos;t just draft roadmaps; we plumb the systems. Four capabilities, one
            foundation: venture architecture, proprietary AI, connected health ecosystems and non-dilutive capital.
          </p>
        </div>

        {/* Card group */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {nodes.map((node) => (
            <article key={node.id} className={`card ${node.span}`}>
              <div className="px-8 pt-8 flex flex-col gap-3">
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#e1e3de]/40">{node.id}</span>
                <h3 className="text-[20px] leading-7 font-medium tracking-[-0.01em] text-[#e1e3de]">{node.title}</h3>
                <p className="text-[16px] leading-6 text-[#e1e3de]/80 max-w-xl text-pretty">{node.description}</p>
              </div>

              {node.visual === 'diagram' ? (
                <DiagramPanel spec={architectureDiagram} />
              ) : (
                <div className="panel lit-panel" aria-hidden="true">
                  {node.visual}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      <style>{`
        .capabilities .card {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 32px;
          border-radius: 20px;
          background: #141514;
          border: 1px solid rgb(225 227 222 / 0.09);
          box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.05);
          overflow: hidden;
        }
        /* the lit panel (globals.css .lit-panel) sits inset 8px with a nested radius */
        .capabilities .panel { margin: auto 8px 8px; }
        .capabilities .panel:not(:has(> .dg)) { height: var(--p-h); }
        /* a row that has just finished: its tick settles in */
        @keyframes lc-pop { from { transform: scale(0.4); opacity: 0; } to { transform: none; opacity: 1; } }
        .capabilities .lc-pop { display: inline-flex; animation: lc-pop 280ms cubic-bezier(.2,.7,.2,1); }
        @media (prefers-reduced-motion: reduce) { .capabilities .lc-pop { animation: none; } }
        /* 02: tool tags arrive, the caret types */
        @keyframes lc-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        .capabilities .lc-in { animation: lc-in 260ms cubic-bezier(.2,.7,.2,1); }
        @keyframes lc-blink { 50% { opacity: 0; } }
        .capabilities .lc-caret { display: inline-block; width: 2px; height: 14px; margin-left: 2px; vertical-align: -2px; background: #7fbf8e; animation: lc-blink 0.9s steps(1) infinite; }
        /* 03 and 04: dark chips drawn straight on the lit panel */
        .capabilities .lc-chip {
          position: absolute; z-index: 2; transform: translate(-50%, -50%);
          display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px;
          border-radius: 999px; background: #1c1d20; color: #e1e3de; font-size: 13px; white-space: nowrap;
          border: 1px solid rgb(225 227 222 / 0.12);
          box-shadow: 0 10px 24px -14px rgb(20 30 18 / 0.6);
          transition: border-color 300ms ease, color 300ms ease;
        }
        .capabilities .lc-chip.is-lit { border-color: rgb(127 191 142 / 0.55); color: #cfe8d4; }
        .capabilities .lc-chip--hub { height: 40px; padding: 0 16px; font-weight: 500; }
        .capabilities .lc-chip--card { left: 0; height: auto; padding: 10px 12px; border-radius: 10px; flex-direction: column; align-items: flex-start; gap: 2px; }
        .capabilities .lc-spark {
          position: absolute; z-index: 1; width: 8px; height: 8px; border-radius: 999px; background: #3d7a4c;
          transform: translate(-50%, -50%);
          box-shadow: 0 0 0 4px rgb(61 122 76 / 0.18), 0 0 14px 2px rgb(61 122 76 / 0.45);
        }
        @keyframes lc-ring { from { transform: scale(1); opacity: 0.9; } to { transform: scale(1.25, 1.9); opacity: 0; } }
        .capabilities .lc-ring { position: absolute; inset: -1px; border-radius: inherit; border: 1px solid #7fbf8e; pointer-events: none; animation: lc-ring 650ms ease-out forwards; }
        .capabilities .lc-mark {
          position: absolute; left: 0; top: 0; z-index: 1; width: 12px; height: 12px; border-radius: 999px;
          transform: translate(-50%, -50%); background: #eef0e8; border: 1.5px solid rgb(31 38 29 / 0.3);
          transition: background 300ms ease, border-color 300ms ease, box-shadow 300ms ease;
        }
        .capabilities .lc-mark.is-lit { background: #3d7a4c; border-color: #3d7a4c; box-shadow: 0 0 0 5px rgb(61 122 76 / 0.18); }
        .capabilities .lc-mark--end { width: 16px; height: 16px; }
        .capabilities .lc-tick { position: absolute; left: 0; width: 1px; height: 14px; background: rgb(31 38 29 / 0.25); }
        .capabilities .lc-tick--up { bottom: 8px; }
        .capabilities .lc-tick--down { top: 8px; }
        @media (prefers-reduced-motion: reduce) {
          .capabilities .lc-in, .capabilities .lc-caret, .capabilities .lc-ring { animation: none; }
        }
        /* in a wide panel the fragment sits centred, as the diagram above it does */
        @media (min-width: 768px) {
          .capabilities .frag--centre { left: 50%; transform: translateX(-50%); }
        }
        @media (max-width: 639px) {
          .capabilities .card .px-8 { padding-left: 24px; padding-right: 24px; padding-top: 24px; }
          .capabilities .panel { --p-h: 284px; }
          /* the timeline runs down the panel on a phone: give its four stops room */
          .capabilities .card:last-child .panel { --p-h: 340px; }
          .capabilities .frag { left: 16px; top: 24px; width: calc(100% - 32px); }
        }
      `}</style>
    </section>
  );
}
