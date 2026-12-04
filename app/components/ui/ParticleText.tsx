'use client';

import { useEffect, useRef } from 'react';

/*
  A word made of dots. The text is drawn off-screen in the inherited font and sampled into points on a
  fine grid. On load the dots fly in and assemble; the pointer (or a finger) pushes them away and they
  spring back, glowing while they are out of place. Optional loose "stars" drift around the word, and an
  optional click burst blows it apart.

  Sharpness: the canvas may sit inside a CSS-transformed parent (the ventures camera), so every frame it
  reads its real on-screen size and keeps its backing store at up to 3x the screen's pixels, and dots are
  drawn as true circles at that resolution.

  Colour: `color` fixes the ink; without it the canvas uses its CSS `color` (so it follows a theme switch).
  Without stars or twinkle the loop sleeps once every dot has settled, and wakes when the pointer comes near.
*/

type Dot = {
  x: number; y: number; vx: number; vy: number;
  tx: number; ty: number;
  s: number; a: number; tw: number; ph: number;
  star: boolean;
};

export type ParticleTextProps = {
  text: string;
  /** Canvas box, in the element's own CSS pixels (before any parent transform) */
  width: number;
  height: number;
  /** Font size in box pixels, or fit the word to this width instead */
  fontSize?: number;
  fitWidth?: number;
  weight?: number;
  letterSpacing?: string;
  /** Grid step between dots and dot radius, in box pixels */
  step: number;
  dot: number;
  /** How far the pointer pushes, in box pixels */
  repel: number;
  stars?: number;
  /** Stars sit between these fractions of the box's half-size */
  starMin?: number;
  starMax?: number;
  twinkle?: boolean;
  /** Radius around the centre that a click bursts, in box pixels; 0 for no burst */
  burst?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// "rgb(225, 227, 222)" -> [225, 227, 222]
function parseRgb(c: string): [number, number, number] {
  const m = c.match(/\d+(\.\d+)?/g);
  return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : [225, 227, 222];
}

export default function ParticleText({
  text, width, height, fontSize, fitWidth, weight = 800, letterSpacing,
  step, dot, repel, stars = 0, starMin = 0.3, starMax = 0.5, twinkle = false, burst = 0,
  color, className = '', style,
}: ParticleTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const W = width;
    const H = height;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0, on: false };
    let dots: Dot[] = [];
    let raf = 0;
    let visible = true;
    let alive = true;
    let sleeping = false;
    let ink: [number, number, number] = parseRgb(color ?? getComputedStyle(cv).color);
    let frame = 0;

    const build = () => {
      const S = 4; // sample the glyphs at 4x so dot positions follow the letter edges closely
      const off = document.createElement('canvas');
      off.width = Math.ceil(W * S);
      off.height = Math.ceil(H * S);
      const o = off.getContext('2d', { willReadFrequently: true });
      if (!o) return;
      const family = getComputedStyle(cv).fontFamily || 'sans-serif';
      let fs = fontSize ?? 100;
      const setFont = () => {
        o.font = `${weight} ${fs * S}px ${family}`;
        if (letterSpacing && 'letterSpacing' in o) (o as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = letterSpacing.endsWith('em') ? `${parseFloat(letterSpacing) * fs * S}px` : letterSpacing;
      };
      setFont();
      if (fitWidth) {
        fs = (fs * fitWidth * S) / o.measureText(text).width;
        setFont();
      }
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillStyle = '#fff';
      o.fillText(text, (W * S) / 2, (H * S) / 2 + fs * S * 0.04);
      const img = o.getImageData(0, 0, off.width, off.height).data;

      const next: Dot[] = [];
      const cx = W / 2;
      const cy = H / 2;
      for (let y = step / 2; y < H; y += step) {
        for (let x = step / 2; x < W; x += step) {
          const i = (Math.round(y * S) * off.width + Math.round(x * S)) * 4 + 3;
          if (img[i] > 120) {
            next.push({
              x: 0, y: 0, vx: 0, vy: 0, tx: x, ty: y,
              s: dot * rand(0.9, 1.08), a: rand(0.82, 1), tw: rand(0.8, 2.2), ph: rand(0, Math.PI * 2),
              star: false,
            });
          }
        }
      }
      const rMax = Math.min(W, H) / 2;
      for (let k = 0; k < stars; k++) {
        const th = rand(0, Math.PI * 2);
        const r = rMax * (starMin + Math.pow(Math.random(), 0.8) * (starMax - starMin));
        next.push({
          x: 0, y: 0, vx: 0, vy: 0, tx: cx + Math.cos(th) * r, ty: cy + Math.sin(th) * r,
          s: dot * rand(0.5, 0.9), a: rand(0.15, 0.5), tw: rand(0.5, 1.6), ph: rand(0, Math.PI * 2),
          star: true,
        });
      }
      // While the landing intro plays, its word lands on this logo, so start already formed
      const landing = document.documentElement.hasAttribute('data-intro');
      for (const d of next) {
        if (reduce || landing) {
          d.x = d.tx;
          d.y = d.ty;
        } else {
          const th = rand(0, Math.PI * 2);
          const r = rMax * rand(0.4, 1);
          d.x = cx + Math.cos(th) * r;
          d.y = cy + Math.sin(th) * r * (H / W > 0.8 ? 1 : 0.9);
        }
      }
      dots = next;
    };

    const fit = () => {
      const rect = cv.getBoundingClientRect();
      const k = rect.width / W || 1; // screen px per box px
      const ss = Math.min(3, Math.max(2, window.devicePixelRatio || 1) * 1.5);
      const want = Math.max(1, Math.min(2048, Math.round(W * k * ss)));
      if (Math.abs(cv.width - want) > want * 0.06) {
        cv.width = want;
        cv.height = Math.round((want * H) / W);
      }
      return { rect, k };
    };

    const draw = (t: number, step: boolean) => {
      const { rect, k } = fit();
      if (!color && ++frame % 12 === 0) ink = parseRgb(getComputedStyle(cv).color);
      const scale = cv.width / W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const px = (pointer.x - rect.left) / k;
      const py = (pointer.y - rect.top) / k;
      const active = step && pointer.on && px > -repel && py > -repel && px < W + repel && py < H + repel;
      // Glow: the accent green, darker when the ink is dark (light theme)
      const lum = (ink[0] * 0.299 + ink[1] * 0.587 + ink[2] * 0.114) / 255;
      const glow = lum > 0.5 ? '127, 191, 142' : '61, 122, 76';
      const inkS = ink.join(', ');
      let moving = 0;

      for (const d of dots) {
        let hx = d.tx;
        let hy = d.ty;
        if (d.star) {
          hx += Math.sin(t * 0.3 * d.tw + d.ph) * dot * 2;
          hy += Math.cos(t * 0.25 * d.tw + d.ph) * dot * 2;
        }
        if (step) {
          let ax = (hx - d.x) * 0.055;
          let ay = (hy - d.y) * 0.055;
          if (active) {
            const dx = d.x - px;
            const dy = d.y - py;
            const dist = Math.hypot(dx, dy) || 0.001;
            if (dist < repel) {
              const f = (1 - dist / repel) ** 2 * repel * 0.07;
              ax += (dx / dist) * f;
              ay += (dy / dist) * f;
            }
          }
          d.vx = (d.vx + ax) * 0.83;
          d.vy = (d.vy + ay) * 0.83;
          d.x += d.vx;
          d.y += d.vy;
          moving = Math.max(moving, Math.abs(d.vx) + Math.abs(d.vy), Math.abs(d.x - hx) + Math.abs(d.y - hy));
        }
        const away = Math.min(1, Math.hypot(d.x - hx, d.y - hy) / (repel * 0.6));
        const tw = twinkle ? 0.78 + 0.22 * Math.sin(t * d.tw * 1.6 + d.ph) : 1;
        const alpha = Math.min(1, d.a * tw + away * 0.3);
        ctx.fillStyle = `rgba(${away > 0.15 && !d.star ? glow : inkS}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.s * (1 + away * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Nothing drifting and everything home: stop until the pointer comes near again
      if (step && !stars && !twinkle && !active && moving < dot * 0.02) {
        for (const d of dots) {
          d.x = d.tx;
          d.y = d.ty;
          d.vx = 0;
          d.vy = 0;
        }
        sleeping = true;
      }
    };

    const loop = (now: number) => {
      if (sleeping) return;
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      draw(now / 1000, true);
    };
    const wake = () => {
      if (!sleeping || !alive) return;
      sleeping = false;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
      if (sleeping) {
        const r = cv.getBoundingClientRect();
        const m = repel * (r.width / W);
        if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) wake();
      }
    };
    const onOut = () => {
      pointer.on = false;
    };
    const onDown = (e: PointerEvent) => {
      if (!burst) return;
      const r = cv.getBoundingClientRect();
      const k = r.width / W || 1;
      const px = (e.clientX - r.left) / k;
      const py = (e.clientY - r.top) / k;
      if (Math.hypot(px - W / 2, py - H / 2) > burst) return;
      for (const d of dots) {
        const dx = d.x - px;
        const dy = d.y - py;
        const dist = Math.hypot(dx, dy) || 0.001;
        const f = rand(0.07, 0.15) * burst * (d.star ? 0.5 : 1);
        d.vx += (dx / dist) * f;
        d.vy += (dy / dist) * f;
      }
      wake();
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(cv);
    // The theme switch changes the ink; redraw once even while asleep
    // (the colour may transition, so sample it a few times as it settles)
    const timers: number[] = [];
    const mo = new MutationObserver(() => {
      if (color) return;
      for (const ms of [0, 150, 350, 600, 900]) {
        timers.push(window.setTimeout(() => {
          ink = parseRgb(getComputedStyle(cv).color);
          if (sleeping) draw(performance.now() / 1000, false);
        }, ms));
      }
    });
    const themed = cv.closest('[id]');
    if (themed) mo.observe(themed, { attributes: true, attributeFilter: ['class'] });

    document.fonts.ready.then(() => {
      if (!alive) return;
      build();
      if (reduce) {
        draw(0, false);
        return;
      }
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onOut);
      window.addEventListener('blur', onOut);
      raf = requestAnimationFrame(loop);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      timers.forEach(clearTimeout);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onOut);
      window.removeEventListener('blur', onOut);
    };
  }, [text, width, height, fontSize, fitWidth, weight, letterSpacing, step, dot, repel, stars, starMin, starMax, twinkle, burst, color]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      style={{ width, height, ...style }}
    />
  );
}
