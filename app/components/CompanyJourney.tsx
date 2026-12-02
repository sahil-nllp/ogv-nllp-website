'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────
// FLORA SEED: deterministic pseudo-random flora
// placed on both sides of the S-curve road
// ─────────────────────────────────────────────
type FloraItem = {
  id: number;
  type: 'grass' | 'flower' | 'tallgrass';
  top: number;
  left: number;
  yPct: number;
  size: number;
  color: string;
  rotation: number;
  delay: number;
  windDuration: number;  // CSS animation duration
  windDelay: number;     // CSS animation delay (negative = staggered)
};

// Deterministic seeded RNG.
// Math.sin can differ in its last bits between Node (SSR) and the browser,
// and *10000 amplifies that, so round to 6 decimals to get identical values
// on both sides and avoid hydration mismatches.
function seededRandom(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return round(x - Math.floor(x), 6);
}

function round(value: number, decimals: number) {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

// The S-curve road passes through roughly these X points at each Y:
// Y=0% → X=50%, Y=18% → X=75%, Y=38% → X=25%, Y=58% → X=75%, Y=78% → X=25%, Y=88% → X=50% (the road ends at the last station)
// For each flora item, pick a Y%, then determine the road X% at that Y, 
// then place it slightly off to one side
function getRoadXAtY(yPct: number): number {
  // Interpolate through our bezier control points
  const segments = [
    { y0: 0, y1: 18, x0: 50, x1: 75 },
    { y0: 18, y1: 38, x0: 75, x1: 25 },
    { y0: 38, y1: 58, x0: 25, x1: 75 },
    { y0: 58, y1: 78, x0: 75, x1: 25 },
    { y0: 78, y1: 88, x0: 25, x1: 50 },
    { y0: 88, y1: 100, x0: 50, x1: 50 },
  ];
  for (const seg of segments) {
    if (yPct >= seg.y0 && yPct <= seg.y1) {
      const t = (yPct - seg.y0) / (seg.y1 - seg.y0);
      return seg.x0 + (seg.x1 - seg.x0) * t;
    }
  }
  return 50;
}

const GRASS_COLORS = [
  '#3a6b2f', '#4a7c3f', '#5c9147', '#6aab52',
  '#3d6b34', '#7db86b', '#8dc97a', '#2e5e28',
  '#517a42', '#638f4e',
];
const FLOWER_COLORS = [
  '#e8906a', '#f5c842', '#e87fa0', '#c9e87a',
  '#ffe4b5', '#d4b4e8', '#ff9eb5', '#f7e05c',
  '#fa7268', '#b5e8a0',
];
const TALLGRASS_COLORS = [
  '#2e5e28', '#3d6b34', '#4a7c3f', '#557a48', '#3f6e35',
];

// Milestone positions — keep flora off each station and off the side its copy sits on (dir -1: copy to
// the left of the marker, 1: to the right)
const MILESTONE_ZONES = [
  { top: 18, left: 75, dir: -1 },
  { top: 38, left: 25, dir: 1 },
  { top: 58, left: 75, dir: -1 },
  { top: 78, left: 25, dir: 1 },
];

function generateFlora(count: number): FloraItem[] {
  const items: FloraItem[] = [];
  let seed = 0;
  while (items.length < count) {
    const i = seed++;
    const r = (n: number) => seededRandom(i * 17 + n);
    const yPct = r(0) * 95 + 2;
    const roadX = getRoadXAtY(yPct);

    let left: number;
    let attempts = 0;
    do {
      left = r(1 + attempts) * 96 + 2;
      attempts++;
    } while (Math.abs(left - roadX) < 11 && attempts < 8);

    // Skip if too close to any milestone (within ±6% Y and ±24% X)
    // The last station's copy sits below its marker, so keep the ground under it clear too.
    const nearMilestone = MILESTONE_ZONES.some((m) => {
      const off = (left - m.left) * m.dir; // how far into the copy's side
      return Math.abs(yPct - m.top) < 6 && off > -6 && off < 50;
    }) || (yPct > 84 && Math.abs(left - 50) < 28);
    if (nearMilestone) continue;

    const typeRoll = r(8);
    const type: FloraItem['type'] = typeRoll < 0.50 ? 'grass' : typeRoll < 0.76 ? 'tallgrass' : 'flower';
    const colorArr = type === 'flower' ? FLOWER_COLORS : type === 'tallgrass' ? TALLGRASS_COLORS : GRASS_COLORS;
    const colorIdx = Math.floor(r(9) * colorArr.length);

    // Rounded so the inline styles React renders match the browser's
    // normalized CSS values during hydration.
    items.push({
      id: items.length,
      type,
      top: round(yPct, 3),
      left: round(Math.max(1, Math.min(99, left)), 3),
      yPct: yPct / 100,
      size: round(0.4 + r(10) * 1.5, 3),
      color: colorArr[colorIdx],
      rotation: round((r(11) - 0.5) * 44, 3),
      delay: r(12) * 0.25,
      windDuration: round(2.2 + r(13) * 2.0, 3),
      windDelay: round(-(r(14) * 4.0), 3),
    });
  }
  return items;
}


const FLORA = generateFlora(320);


// ─────────────────────────────────────────────
// SVG SHAPES  (filled gradient, not stroke-only)
// ─────────────────────────────────────────────
function GrassBlade({ color, size, windDuration, windDelay }: {
  color: string; size: number; windDuration: number; windDelay: number;
}) {
  const h = 26 * size;
  const w = 4.5 * size;
  const gId = `gb${color.replace('#', '')}${Math.round(size * 8)}`;
  const blades = [
    { lean: -0.75, hf: 0.80, op: 0.78 },
    { lean:  0.0,  hf: 1.00, op: 1.00 },
    { lean:  0.72, hf: 0.78, op: 0.78 },
  ];
  const bw = w * 0.4;
  const svgH = h * 1.25;
  return (
    <svg
      viewBox={`0 0 ${w * 3} ${svgH}`}
      width={w * 3} height={svgH}
      style={{
        overflow: 'visible',
        transformOrigin: 'bottom center',
        animation: `grassWind ${windDuration}s ease-in-out infinite ${windDelay}s`,
      }}
    >
      <defs>
        <linearGradient id={gId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%"   stopColor={color} stopOpacity="1" />
          <stop offset="55%"  stopColor={color} stopOpacity="0.82" />
          <stop offset="100%" stopColor={color} stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {blades.map((b, i) => {
        const bh = h * b.hf;
        const baseX = w * 1.5;
        const tipX = baseX + b.lean * w;
        const baseY = svgH;
        const tipY = baseY - bh;
        return (
          <path key={i}
            d={`M ${baseX - bw},${baseY}
              C ${baseX - bw * 0.3 + b.lean * w * 0.35},${baseY - bh * 0.52}
                ${tipX - bw * 0.1},${tipY + bh * 0.28}
                ${tipX},${tipY}
              C ${tipX + bw * 0.1},${tipY + bh * 0.28}
                ${baseX + bw * 0.3 + b.lean * w * 0.35},${baseY - bh * 0.52}
                ${baseX + bw},${baseY} Z`}
            fill={`url(#${gId})`}
            opacity={b.op}
            style={i === 1 ? { filter: 'brightness(1.18)' } : undefined}
          />
        );
      })}
    </svg>
  );
}

function TallGrass({ color, size, windDuration, windDelay }: {
  color: string; size: number; windDuration: number; windDelay: number;
}) {
  const h = 44 * size;
  const w = 3.2 * size;
  const gId = `tg${color.replace('#', '')}${Math.round(size * 8)}`;
  const blades = [
    { cx: 0.5, lean: -1.3, hf: 0.70, op: 0.65 },
    { cx: 1.5, lean: -0.4, hf: 0.88, op: 0.82 },
    { cx: 2.5, lean:  0.0, hf: 1.00, op: 1.00 },
    { cx: 3.5, lean:  0.4, hf: 0.86, op: 0.82 },
    { cx: 4.5, lean:  1.3, hf: 0.68, op: 0.65 },
  ];
  const svgW = w * 5;
  const svgH = h * 1.1;
  const bw = w * 0.25;
  return (
    <svg
      viewBox={`0 0 ${svgW} ${svgH}`}
      width={svgW} height={svgH}
      style={{
        overflow: 'visible',
        transformOrigin: 'bottom center',
        animation: `grassWind ${windDuration * 1.12}s ease-in-out infinite ${windDelay * 0.85}s`,
      }}
    >
      <defs>
        <linearGradient id={gId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%"   stopColor={color} stopOpacity="1" />
          <stop offset="65%"  stopColor={color} stopOpacity="0.72" />
          <stop offset="100%" stopColor={color} stopOpacity="0.28" />
        </linearGradient>
      </defs>
      {blades.map((b, i) => {
        const bh = h * b.hf;
        const baseX = b.cx * w;
        const tipX = baseX + b.lean * w;
        const baseY = svgH;
        const tipY = baseY - bh;
        return (
          <path key={i}
            d={`M ${baseX - bw},${baseY}
              C ${baseX - bw * 0.2 + b.lean * w * 0.38},${baseY - bh * 0.55}
                ${tipX - bw * 0.05},${tipY + bh * 0.22}
                ${tipX},${tipY}
              C ${tipX + bw * 0.05},${tipY + bh * 0.22}
                ${baseX + bw * 0.2 + b.lean * w * 0.38},${baseY - bh * 0.55}
                ${baseX + bw},${baseY} Z`}
            fill={`url(#${gId})`}
            opacity={b.op}
          />
        );
      })}
    </svg>
  );
}

function Flower({ color, size }: { color: string; size: number }) {
  const r = 5 * size;
  const stemH = 14 * size;
  return (
    <svg viewBox={`-${r * 2} -${r * 2} ${r * 4} ${stemH + r * 4}`} width={r * 4} height={stemH + r * 4} style={{ overflow: 'visible' }}>
      <line x1={0} y1={stemH + r} x2={0} y2={r} stroke={GRASS_COLORS[1]} strokeWidth={size * 1.2} strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        // Rounded: Math.cos/sin may differ in the last bits between server and client.
        const px = round(Math.cos(rad) * r * 1.5, 3);
        const py = round(Math.sin(rad) * r * 1.5, 3);
        return <ellipse key={i} cx={px} cy={py} rx={r * 0.75} ry={r * 0.5}
          fill={color} opacity={0.9}
          transform={`rotate(${deg}, ${px}, ${py})`}
        />;
      })}
      <circle cx={0} cy={0} r={r * 0.55} fill="#2a1a0a" />
      <circle cx={0} cy={0} r={r * 0.3} fill="#f5c842" opacity={0.8} />
    </svg>
  );
}

// ─────────────────────────────────────────────
// MILESTONES
// `year` is the venture year the station marks; the HUD counts up through them.
// ─────────────────────────────────────────────
const milestones = [
  {
    label: "Year 01", year: 1, dataPoint: "HYPOTHESIS_FORMED_01",
    title: "The Genesis Node",
    description: "OGV was established on a singular hypothesis: venture architecture shouldn’t be a rate-limiter, but a structured, methodical foundation that drives speed and commercial efficacy.",
    top: 18, left: 75, align: "left",
  },
  {
    label: "Year 04", year: 4, dataPoint: "MODELS_INTEGRATED: 14",
    title: "Systems Integration",
    description: "As our portfolio expanded, we realised the need for systems-level thinking to orchestrate every moving part of a venture.",
    top: 38, left: 25, align: "right",
  },
  {
    label: "Year 07", year: 7, dataPoint: "NODES_DEPLOYED: 42+",
    title: "Scale & Replication",
    description: "Our venture-plumbing methodology was perfected. What took years to design could now be deployed in months.",
    top: 58, left: 75, align: "left",
  },
  {
    label: "Year 10", year: 10, dataPoint: "HEALTH_ECOSYSTEMS: 05",
    title: "Ecosystem Mastery",
    description: "Having proven our model across a multitude of ventures, we channelled our mastery into healthcare systems and connected digital health ecosystems.",
    top: 78, left: 25, align: "right",
  },
  {
    label: "Present Day", year: 12, dataPoint: "STATUS: OPTIMISING",
    title: "Optimising Our Plumbing Methodology",
    description: "Continuously refining our AI-enabled venture-plumbing engine—connecting tools, stacks, capital pathways, and execution to take new ventures from concept to market faster than ever.",
    top: 88, left: 50, align: "center",
  }
];

const ROAD_END = 88; // the road stops at the last station, which leaves room for its copy below

// Split a tag like "NODES_DEPLOYED: 42+" so its number can count up when the station lights.
function splitTag(tag: string) {
  const m = tag.match(/^(.*?)(\d+)(\+?)$/);
  return m ? { prefix: m[1], digits: m[2], plus: m[3] } : null;
}

// Venture year at a point on the road, stepping between the stations' years.
const YEAR_STOPS = [{ at: 0, year: 1 }, ...milestones.map((m) => ({ at: m.top, year: m.year }))];
function yearAt(y: number) {
  for (let i = 1; i < YEAR_STOPS.length; i++) {
    const a = YEAR_STOPS[i - 1], b = YEAR_STOPS[i];
    if (y <= b.at) return Math.floor(a.year + ((y - a.at) / (b.at - a.at)) * (b.year - a.year));
  }
  return YEAR_STOPS[YEAR_STOPS.length - 1].year;
}

const BEZIERS = [
  [{ x: 50, y: 0 }, { x: 50, y: 8 }, { x: 75, y: 8 }, { x: 75, y: 18 }],
  [{ x: 75, y: 18 }, { x: 75, y: 28 }, { x: 25, y: 28 }, { x: 25, y: 38 }],
  [{ x: 25, y: 38 }, { x: 25, y: 48 }, { x: 75, y: 48 }, { x: 75, y: 58 }],
  [{ x: 75, y: 58 }, { x: 75, y: 68 }, { x: 25, y: 68 }, { x: 25, y: 78 }],
  [{ x: 25, y: 78 }, { x: 25, y: 83 }, { x: 50, y: 83 }, { x: 50, y: ROAD_END }],
];
const bezierPath = BEZIERS.map(([p0, p1, p2, p3], i) =>
  `${i === 0 ? `M ${p0.x},${p0.y} ` : ''}C ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`
).join(' ');

const setMask = (el: HTMLElement | null, mask: string) => {
  if (!el) return;
  el.style.webkitMaskImage = mask;
  el.style.maskImage = mask;
};

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function CompanyJourney() {
  const containerRef = useRef<HTMLElement>(null);
  const travelerRef = useRef<HTMLDivElement>(null);
  const flamingoRef = useRef<SVGSVGElement>(null);
  const legARef = useRef<SVGGElement>(null);
  const legBRef = useRef<SVGGElement>(null);
  const legPhase = useRef<number>(0);
  const lastProgress = useRef<number>(0);
  const milestoneRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Flora refs array — parallel to FLORA array
  const floraRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Track which flora items have bloomed
  const bloomed = useRef<boolean[]>(new Array(FLORA.length).fill(false));
  // Background tint overlay ref
  const tintRef = useRef<HTMLDivElement>(null);
  // The road is laid just ahead of the traveller; the stretch behind it is lit
  const roadRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const hudYearRef = useRef<HTMLSpanElement>(null);
  const hudFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (!travelerRef.current || !containerRef.current) return;
      const container = containerRef.current;

      const buildPathMath = () => {
        const points: { x: number; y: number }[] = [];
        for (const [p0, p1, p2, p3] of BEZIERS) {
          for (let i = 0; i <= 1000; i++) {
            const t = i / 1000;
            const u = 1 - t;
            const x = (u*u*u)*p0.x + 3*(u*u)*t*p1.x + 3*u*(t*t)*p2.x + (t*t*t)*p3.x;
            const y = (u*u*u)*p0.y + 3*(u*u)*t*p1.y + 3*u*(t*t)*p2.y + (t*t*t)*p3.y;
            points.push({ x, y });
          }
        }
        return points;
      };

      const pathData = buildPathMath();

      const getExactPoint = (targetY: number) => {
        let bestPt = pathData[0];
        let minDiff = 999;
        const estIndex = Math.floor((targetY / ROAD_END) * pathData.length);
        const searchWindow = 500;
        const start = Math.max(0, estIndex - searchWindow);
        const end = Math.min(pathData.length, estIndex + searchWindow);
        for (let i = start; i < end; i++) {
          const diff = Math.abs(targetY - pathData[i].y);
          if (diff < minDiff) {
            minDiff = diff;
            bestPt = pathData[i];
          }
        }
        return bestPt;
      };

      // Helper: update flamingo color and scale
      const updateFlamingo = (p: number) => {
        if (!flamingoRef.current) return;
        const scale = 0.5 + p * 0.6;
        gsap.set(flamingoRef.current, { scale, transformOrigin: 'bottom center' });
        const r = Math.round(136 + p * (232 - 136));
        const g = Math.round(136 + p * (144 - 136));
        const b = Math.round(136 + p * (106 - 136));
        const colour = `rgb(${r},${g},${b})`;
        const paths = flamingoRef.current.querySelectorAll('[data-flamingo-body]');
        paths.forEach((el) => (el as SVGElement).setAttribute('fill', colour));
      };

      // ── Stations: each lights when the flamingo reaches it, and its tag number counts up ──
      const stations = milestoneRefs.current.map((el, i) => {
        const count = el?.querySelector<HTMLElement>('[data-count]') ?? null;
        const tag = splitTag(milestones[i].dataPoint);
        return { el, count, tag, lit: false, tween: null as gsap.core.Tween | null };
      });
      const zero = (s: (typeof stations)[number]) => {
        if (s.count && s.tag) s.count.textContent = '0'.repeat(s.tag.digits.length) + s.tag.plus;
      };
      if (!reduce) stations.forEach(zero);

      const setStation = (s: (typeof stations)[number], lit: boolean) => {
        if (s.lit === lit) return;
        s.lit = lit;
        s.el?.classList.toggle('is-lit', lit);
        if (reduce || !s.count || !s.tag) return;
        s.tween?.kill();
        if (!lit) return zero(s);
        const { digits, plus } = s.tag;
        const n = { v: 0 };
        s.tween = gsap.to(n, {
          v: parseInt(digits, 10), duration: 0.9, ease: 'power2.out',
          onUpdate: () => { if (s.count) s.count.textContent = String(Math.round(n.v)).padStart(digits.length, '0') + plus; },
        });
      };

      // Set initial state
      updateFlamingo(0);
      if (reduce) {
        // Everything already grown and laid; only the flamingo walks.
        floraRefs.current.forEach((el) => { if (el) { gsap.set(el, { scaleY: 1, scaleX: 1, opacity: 1 }); el.classList.add('is-bloomed'); } });
        bloomed.current.fill(true);
        setMask(roadRef.current, 'none');
      }

      // ── Road laid ahead: always drawn to 82% of the screen height, so it grows in from the top as
      // the section arrives and then keeps a short stretch ahead of the flamingo (who walks at 50%) ──
      ScrollTrigger.create({
        trigger: container,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: () => {
          if (reduce) return;
          const rect = container.getBoundingClientRect();
          const tip = Math.max(0, ((window.innerHeight * 0.82 - rect.top) / rect.height) * 100);
          setMask(roadRef.current, `linear-gradient(to bottom, #000 ${Math.max(0, tip - 4)}%, transparent ${tip}%)`);
        },
      });

      ScrollTrigger.create({
        trigger: container,
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onToggle: (self) => hudRef.current?.classList.toggle('is-on', self.isActive),
        onUpdate: (self) => {
          if (!travelerRef.current) return;

          // The flamingo stops at the last station; the page then carries it up and away.
          const y = Math.min(self.progress * 100, ROAD_END);
          const pt1 = getExactPoint(y);
          const pt2 = getExactPoint(Math.min(y + 0.1, ROAD_END));

          const w = container.offsetWidth;
          const h = container.offsetHeight;

          const dxPixel = ((pt2.x - pt1.x) / 100) * w;
          const dyPixel = ((pt2.y - pt1.y) / 100) * h;
          let rotation = Math.atan2(dyPixel, dxPixel) * (180 / Math.PI) - 90;
          if (y >= ROAD_END - 0.1) rotation = 0;

          gsap.set(travelerRef.current, {
            left: `${pt1.x}%`,
            top: `${pt1.y}%`,
            rotation,
            transformOrigin: 'bottom center'
          });

          updateFlamingo(Math.min(self.progress / (ROAD_END / 100), 1));

          // ── Leg animation (still once it has arrived) ──
          const delta = y < ROAD_END ? self.progress - lastProgress.current : 0;
          lastProgress.current = self.progress;
          legPhase.current += delta * 200;
          const liftA = Math.max(0, Math.sin(legPhase.current)) * 14;
          const liftB = Math.max(0, Math.sin(legPhase.current + Math.PI)) * 14;
          if (legARef.current) legARef.current.setAttribute('transform', `translate(0, ${-liftA})`);
          if (legBRef.current) legBRef.current.setAttribute('transform', `translate(0, ${-liftB})`);

          // ── The road behind the flamingo lights up ──
          setMask(trailRef.current, `linear-gradient(to bottom, #000 ${Math.max(0, y - 0.6)}%, transparent ${y}%)`);

          // ── Stations ──
          stations.forEach((s, i) => setStation(s, y >= milestones[i].top - 0.2));

          // ── HUD: venture year and distance travelled ──
          if (hudYearRef.current) hudYearRef.current.textContent = String(yearAt(y)).padStart(2, '0');
          if (hudFillRef.current) hudFillRef.current.style.transform = `scaleX(${y / ROAD_END})`;

          // ── Flora bloom: trigger items the flamingo has passed ──
          if (!reduce) FLORA.forEach((flora, idx) => {
            if (!bloomed.current[idx] && self.progress >= flora.yPct) {
              bloomed.current[idx] = true;
              const el = floraRefs.current[idx];
              if (el) {
                el.classList.add('is-bloomed');
                gsap.fromTo(el,
                  { scaleY: 0, scaleX: 0.4, opacity: 0, transformOrigin: 'bottom center' },
                  {
                    scaleY: 1, scaleX: 1, opacity: 1,
                    duration: 0.5 + flora.delay,
                    ease: 'back.out(2.5)',
                    delay: flora.delay * 0.5,
                    transformOrigin: 'bottom center'
                  }
                );
              }
            }
            // Fade OUT flora that is ahead of the flamingo (un-bloom on scroll up)
            if (bloomed.current[idx] && self.progress < flora.yPct - 0.005) {
              bloomed.current[idx] = false;
              const el = floraRefs.current[idx];
              if (el) {
                el.classList.remove('is-bloomed');
                gsap.to(el, { scaleY: 0, scaleX: 0.4, opacity: 0, duration: 0.2, transformOrigin: 'bottom center' });
              }
            }
          });

          // ── Background tint: a feathered mask so the 'alive' zone blends in with no hard edge ──
          const revealPct = self.progress * 100;
          const fadeStart = Math.max(0, revealPct - 10);
          const fadeEnd   = Math.min(100, revealPct + 4);
          setMask(tintRef.current, `linear-gradient(to bottom, black 0%, black ${fadeStart}%, rgba(0,0,0,0.3) ${fadeEnd}%, transparent ${Math.min(100, fadeEnd + 6)}%)`);
        }
      });

      // Hard-reset everything when user scrolls back above the section
      ScrollTrigger.create({
        trigger: container,
        start: 'top bottom',
        onLeaveBack: () => {
          setMask(tintRef.current, 'linear-gradient(to bottom, black 0%, transparent 0%)');
          setMask(trailRef.current, 'linear-gradient(to bottom, black 0%, transparent 0%)');
          stations.forEach((s) => setStation(s, false));
          if (reduce) return;
          bloomed.current.fill(false);
          floraRefs.current.forEach(el => {
            if (el) { el.classList.remove('is-bloomed'); gsap.set(el, { scaleY: 0, scaleX: 0.4, opacity: 0 }); }
          });
        },
      });

      if (reduce) return;

      // ── Heading: arrives with the section, the rules drawing out and the title rising ──
      gsap.timeline({ scrollTrigger: { trigger: container, start: 'top 92%', end: 'top 30%', scrub: true } })
        .fromTo('.jr-rule', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
        .fromTo('.jr-eyebrow', { opacity: 0, letterSpacing: '0.5em' }, { opacity: 1, letterSpacing: '0.2em', ease: 'none' }, 0)
        .fromTo('.jr-title', { yPercent: 105 }, { yPercent: 0, ease: 'power2.out' }, 0.15);

      // ── Station copy: lines rise in just before the flamingo arrives ──
      milestones.forEach((m, index) => {
        const el = milestoneRefs.current[index];
        if (!el) return;
        gsap.fromTo(el.querySelectorAll('.jr-reveal'), { opacity: 0, y: 16 }, {
          opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out',
          scrollTrigger: { trigger: container, start: `${m.top}% 72%`, toggleActions: 'play none none reverse' },
        });
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="journey relative w-full h-[400vh] bg-[#0c0d0c] overflow-x-clip"
    >
      <style>{`
        @keyframes grassWind {
          0%, 100% { transform: rotate(0deg); }
          35%       { transform: rotate(2.5deg); }
          70%       { transform: rotate(-1.5deg); }
        }
        /* only grown plants sway */
        .journey .jr-flora:not(.is-bloomed) svg { animation-play-state: paused !important; }

        .journey .jr-station {
          position: absolute; width: 10px; height: 10px; border-radius: 999px;
          transform: translate(-50%, -50%); background: #0c0d0c; border: 2px solid rgb(225 227 222 / 0.7);
          transition: background 400ms ease, border-color 400ms ease, box-shadow 400ms ease;
        }
        .journey .jr-station::after {
          content: ''; position: absolute; inset: -2px; border-radius: inherit; border: 1px solid #7fbf8e; opacity: 0;
        }
        .journey .is-lit .jr-station { background: #7fbf8e; border-color: #7fbf8e; box-shadow: 0 0 0 6px rgb(127 191 142 / 0.14), 0 0 22px 2px rgb(127 191 142 / 0.35); }
        .journey .is-lit .jr-station::after { animation: jr-ping 900ms cubic-bezier(.2,.7,.2,1) 1; }
        @keyframes jr-ping { from { transform: scale(1); opacity: 0.9; } to { transform: scale(4.2); opacity: 0; } }
        .journey .jr-tag { transition: border-color 400ms ease, color 400ms ease, background 400ms ease; }
        .journey .is-lit .jr-tag { border-color: rgb(127 191 142 / 0.4); color: #cfe8d4; background: rgb(127 191 142 / 0.08); }
        .journey .jr-year { transition: color 400ms ease; }
        .journey .is-lit .jr-year { color: #7fbf8e; }
        @keyframes jr-blink { 50% { opacity: 0.25; } }
        .journey .jr-live { animation: jr-blink 1.6s ease-in-out infinite; }

        .journey .jr-hud { opacity: 0; transform: translateY(8px); transition: opacity 400ms ease, transform 400ms ease; }
        .journey .jr-hud.is-on { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) {
          .journey .is-lit .jr-station::after, .journey .jr-live { animation: none; }
        }
      `}</style>

      {/* Feathered top edge: the section rises over the Venture Lifecycle as it recedes */}
      <div aria-hidden="true" className="hidden md:block absolute inset-x-0 bottom-full h-[38vh] pointer-events-none bg-gradient-to-b from-transparent to-[#0c0d0c]" />

      {/* ── BACKGROUND TINT OVERLAY ──
          Soft feathered gradient mask—no hard border lines */}
      <div
        ref={tintRef}
        className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, #0d1f09 0%, #0e1f0a 30%, #111f0d 60%, #0d1a09 80%, #0c1408 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 0%)',
          maskImage: 'linear-gradient(to bottom, black 0%, transparent 0%)',
        }}
      />

      {/* ── FLORA LAYER ── Grass blades and flowers that bloom when the flamingo passes */}
      <div className="absolute top-0 left-0 w-full h-full z-5 pointer-events-none">
        {FLORA.map((flora, i) => (
          <div
            key={flora.id}
            ref={el => { floraRefs.current[i] = el; }}
            className="jr-flora"
            style={{
              position: 'absolute',
              top: `${flora.top}%`,
              left: `${flora.left}%`,
              transform: `translateX(-50%) rotate(${flora.rotation}deg) scaleY(0) scaleX(0.4)`,
              opacity: 0,
              transformOrigin: 'bottom center',
            }}
          >
            {flora.type === 'grass' && <GrassBlade color={flora.color} size={flora.size} windDuration={flora.windDuration} windDelay={flora.windDelay} />}
            {flora.type === 'tallgrass' && <TallGrass color={flora.color} size={flora.size} windDuration={flora.windDuration} windDelay={flora.windDelay} />}
            {flora.type === 'flower' && <Flower color={flora.color} size={flora.size} />}
          </div>
        ))}
      </div>

      {/* ── HEADER ── scrolls away with the page */}
      <div className="relative w-full pt-24 md:pt-32 pb-8 px-6 text-center z-30 pointer-events-none">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="flex items-center gap-3">
            <div className="jr-rule w-8 md:w-12 h-[1px] bg-stone-700 origin-right" />
            <span className="jr-eyebrow text-[10px] md:text-xs font-mono text-stone-500 tracking-[0.2em] uppercase">12 Years of Evolution</span>
            <div className="jr-rule w-8 md:w-12 h-[1px] bg-stone-700 origin-left" />
          </div>
          <h2 className="overflow-hidden pb-2">
            <span className="jr-title block font-serif text-5xl md:text-7xl text-[#e1e3de] tracking-tight">The Journey.</span>
          </h2>
        </div>
      </div>

      {/* ── ROAD + FLAMINGO + MILESTONES ── */}
      <div className="absolute top-0 left-0 w-full h-full z-10">
        {/* Road, laid just ahead of the flamingo */}
        <div ref={roadRef} className="absolute inset-0 pointer-events-none"
          style={{ WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, transparent 0%)', maskImage: 'linear-gradient(to bottom, #000 0%, transparent 0%)' }}>
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={bezierPath} fill="none" stroke="#2a2a2a" strokeWidth="24"
              vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
            <path d={bezierPath} fill="none" stroke="#121312" strokeWidth="22"
              vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
            <path d={bezierPath} fill="none" stroke="#e1e3de" strokeWidth="1.5"
              strokeDasharray="16 24" vectorEffect="non-scaling-stroke" className="opacity-20" />
          </svg>
        </div>
        {/* The stretch already travelled: its centre line lit green */}
        <div ref={trailRef} className="absolute inset-0 pointer-events-none"
          style={{ WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, transparent 0%)', maskImage: 'linear-gradient(to bottom, #000 0%, transparent 0%)' }}>
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={bezierPath} fill="none" stroke="#7fbf8e" strokeWidth="2"
              strokeDasharray="16 24" vectorEffect="non-scaling-stroke" opacity="0.85" />
          </svg>
        </div>

        {/* ── THE FLAMINGO TRAVELER ── */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-30">
          <div
            ref={travelerRef}
            className="traveler-car absolute transform -translate-x-1/2 -translate-y-full flex items-end justify-center"
            style={{ left: '50%', top: '0%' }}
          >
            {/* The Flamingo SVG — viewBox clipped exactly at foot tips (y=124)
                 so -translate-y-full on parent places feet exactly on the road center */}
            <svg
              ref={flamingoRef}
              viewBox="0 0 80 124"
              width="46"
              height="92"
              style={{
                display: 'block',
                transformOrigin: 'bottom center',
                transform: 'scale(0.5)'
              }}
            >
              {/* === BODY === */}
              <ellipse cx="40" cy="62" rx="18" ry="14" data-flamingo-body fill="#888888" />
              <path d="M 28,60 Q 40,72 52,60" fill="none" stroke="#0c0d0c" strokeWidth="1.2" opacity="0.4" />

              {/* === NECK & HEAD === */}
              <path
                d="M 40,50 C 40,40 52,36 50,26 C 48,18 38,14 38,10"
                fill="none" stroke="#888888" strokeWidth="5" strokeLinecap="round"
                data-flamingo-body
              />
              <ellipse cx="38" cy="8" rx="5.5" ry="4.5" data-flamingo-body fill="#888888" />
              <path d="M 33,7 Q 27,8 26,11 Q 28,13 33,10 Z" fill="#e8c46a" />
              <path d="M 33,10 Q 28,13 26,11" fill="none" stroke="#0c0d0c" strokeWidth="0.8" opacity="0.5"/>
              <circle cx="35.5" cy="6" r="1.2" fill="#0c0d0c" />
              <circle cx="35.1" cy="5.7" r="0.4" fill="white" opacity="0.7" />

              {/* === LEGS — scroll-driven stride === */}
              <g ref={legARef}>
                <line x1="38" y1="74" x2="34" y2="116" stroke="#e8906a" strokeWidth="2.5" strokeLinecap="round" data-flamingo-body />
                <path d="M 34,116 L 27,120 M 34,116 L 34,123" stroke="#e8906a" strokeWidth="1.8" strokeLinecap="round" data-flamingo-body />
              </g>
              <g ref={legBRef}>
                <line x1="42" y1="74" x2="46" y2="116" stroke="#e8906a" strokeWidth="2.5" strokeLinecap="round" data-flamingo-body />
                <path d="M 46,116 L 53,120 M 46,116 L 46,123" stroke="#e8906a" strokeWidth="1.8" strokeLinecap="round" data-flamingo-body />
              </g>

              {/* Feather highlight */}
              <ellipse cx="40" cy="58" rx="10" ry="6" fill="white" opacity="0.06" />
            </svg>
          </div>
        </div>

        {/* ── MILESTONES ── */}
        {milestones.map((m, i) => {
          const tag = splitTag(m.dataPoint);
          return (
            <div
              key={m.label}
              ref={el => { milestoneRefs.current[i] = el; }}
              className="absolute z-20 w-px h-px pointer-events-auto"
              style={{ top: `${m.top}%`, left: `${m.left}%` }}
            >
              <div className="jr-station" />
              <div className={`absolute
                ${m.align === 'left' ? 'w-[240px] md:w-[350px] right-full top-1/2 -translate-y-1/2 mr-6 md:mr-10 text-right' :
                  m.align === 'right' ? 'w-[240px] md:w-[350px] left-full top-1/2 -translate-y-1/2 ml-6 md:ml-10 text-left' :
                  'w-[min(440px,86vw)] top-full left-1/2 -translate-x-1/2 mt-8 md:mt-12 text-center'}
              `}>
                <div className={`flex flex-col gap-2 md:gap-3 ${m.align === 'left' ? 'items-end' : m.align === 'right' ? 'items-start' : 'items-center'}`}>
                  <div className={`flex flex-col gap-1 ${m.align === 'left' ? 'items-end' : m.align === 'right' ? 'items-start' : 'items-center'}`}>
                    <span className="jr-reveal jr-year font-mono text-[10px] md:text-xs text-stone-500 tracking-[0.2em] uppercase">{m.label}</span>
                    <div className="jr-reveal jr-tag inline-flex items-center gap-2 bg-[#e1e3de]/5 border border-[#e1e3de]/10 px-2 md:px-3 py-1 md:py-1.5 rounded text-[8px] md:text-[9px] font-mono tracking-widest text-[#e1e3de]/80 tabular-nums">
                      {!tag && <span className="jr-live w-1.5 h-1.5 rounded-full bg-[#7fbf8e]" />}
                      <span>
                        [{tag ? <>{tag.prefix}<span data-count>{tag.digits}{tag.plus}</span></> : m.dataPoint}]
                      </span>
                    </div>
                  </div>
                  <h3 className="jr-reveal font-serif text-2xl md:text-4xl text-[#e1e3de] leading-tight mt-1 md:mt-2 text-balance">{m.title}</h3>
                  <p className="jr-reveal text-stone-400 text-xs md:text-sm leading-relaxed text-balance">{m.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── HUD: the venture year, ticking as the flamingo walks ── */}
      <div ref={hudRef} aria-hidden="true" className="jr-hud hidden md:flex fixed right-[4vw] bottom-8 z-40 flex-col items-end gap-2 pointer-events-none">
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#e1e3de]/45">Venture year</span>
        <div className="flex items-baseline gap-2">
          <span ref={hudYearRef} className="font-serif text-5xl leading-none text-[#e1e3de] tabular-nums">01</span>
          <span className="font-mono text-xs text-[#e1e3de]/45">/ 12</span>
        </div>
        <div className="w-28 h-[2px] bg-[#e1e3de]/10 overflow-hidden">
          <div ref={hudFillRef} className="h-full w-full origin-left bg-[#7fbf8e]" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
    </section>
  );
}
