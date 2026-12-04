'use client';

import { useEffect, useRef, type RefObject } from 'react';

/*
  A giant word set as a halftone: a grid of dots, each sized by how much of the letter covers its cell.
  At rest it is faint. Three things light it up, all in the accent green:
  - the pointer is a lens: dots near it swell, and the grid outside the letters shows faintly around it
  - "flow": every few seconds a band of light runs through the letters, like water through a pipe
  - a click or tap drops a ripple ring that spreads out through the word
  The dots never move, so the word stays readable; only their size and colour change.
  The canvas covers its whole container (the footer), so the faint grid the lens and ripples uncover runs
  edge to edge. The word is fitted into the clear band between two guard elements, so it never clips.
*/

type Cell = { x: number; y: number; cover: number };

const INK = [225, 227, 222];
const GLOW = [127, 191, 142];

export default function HalftoneWord({
  text,
  className = '',
  /** Font size as a fraction of the canvas width */
  sizeOfWidth = 0.19,
  /** The same, on canvases narrower than 640px (phones) */
  sizeOfWidthNarrow,
  /** The word sits below this element... */
  topGuard,
  /** ...and its letters end just above this one */
  bottomGuard,
  /** Space kept between the letters and the guards, css px */
  gap = 24,
}: {
  text: string;
  className?: string;
  sizeOfWidth?: number;
  sizeOfWidthNarrow?: number;
  topGuard?: RefObject<HTMLElement | null>;
  bottomGuard?: RefObject<HTMLElement | null>;
  gap?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let g = 8; // grid step, css px
    let inside: Cell[] = [];
    let outside: Cell[] = [];
    let raf = 0;
    let visible = false;
    let alive = true;
    let ready = false;
    const pointer = { x: -9999, y: -9999, on: false };
    const lens = { x: -9999, y: -9999, a: 0 }; // eased lens position and strength
    const ripples: { x: number; y: number; t0: number }[] = [];

    const build = () => {
      const rect = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      g = Math.max(5, Math.round(W / 190));
      // Draw the word into a mask at 1x and read how much of each cell it covers
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const o = off.getContext('2d', { willReadFrequently: true });
      if (!o) return;
      const family = getComputedStyle(cv).fontFamily || 'sans-serif';
      const setFont = (size: number) => {
        o.font = `800 ${size}px ${family}`;
        if ('letterSpacing' in o) (o as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${-0.02 * size}px`;
      };
      // Measure the ink at a reference size, then fit: no wider than asked, no taller than the clear band
      setFont(100);
      o.textBaseline = 'alphabetic';
      const m = o.measureText(text);
      const ascent = m.actualBoundingBoxAscent / 100;
      const descent = m.actualBoundingBoxDescent / 100;
      const inkW = m.width / 100;
      const top = topGuard?.current ? topGuard.current.getBoundingClientRect().bottom - rect.top + gap : gap;
      const bottom = bottomGuard?.current ? bottomGuard.current.getBoundingClientRect().top - rect.top - gap : H - gap;
      const want = W * (W < 640 && sizeOfWidthNarrow ? sizeOfWidthNarrow : sizeOfWidth);
      const fitH = Math.max(0, bottom - top) / (ascent + descent);
      // A floor, so a crowded phone footer still gets a word (it may then sit behind the links, faintly)
      const fs = Math.min(want, (W * 0.94) / inkW, Math.max(fitH, W * 0.2));
      setFont(fs);
      o.textAlign = 'center';
      o.fillStyle = '#fff';
      o.fillText(text, W / 2, bottom - descent * fs);
      const img = o.getImageData(0, 0, W, H).data;

      inside = [];
      outside = [];
      for (let y = g / 2; y < H; y += g) {
        for (let x = g / 2; x < W; x += g) {
          // Average coverage over a few samples in the cell, for soft edges
          let sum = 0;
          let n = 0;
          for (let sy = -1; sy <= 1; sy++) {
            for (let sx = -1; sx <= 1; sx++) {
              const px = Math.min(W - 1, Math.max(0, Math.round(x + sx * g * 0.3)));
              const py = Math.min(H - 1, Math.max(0, Math.round(y + sy * g * 0.3)));
              sum += img[(py * W + px) * 4 + 3];
              n++;
            }
          }
          const cover = sum / n / 255;
          if (cover > 0.04) inside.push({ x, y, cover });
          else outside.push({ x, y, cover: 0 });
        }
      }
      ready = true;
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);

      // Ease the lens toward the pointer, and fade it in and out
      lens.x += (pointer.x - lens.x) * 0.14;
      lens.y += (pointer.y - lens.y) * 0.14;
      lens.a += ((pointer.on ? 1 : 0) - lens.a) * 0.06;
      const LR = Math.max(120, W * 0.14); // lens radius

      // A band of light flowing left to right every few seconds
      const period = 5.5;
      const sigma = W * 0.06;
      const span = W + sigma * 8;
      const flowX = ((t % period) / period) * span - sigma * 4;

      // Ripples: rings that spread and fade over 1.6s
      for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t0 > 1.6) ripples.splice(i, 1);

      const maxR = g * 0.5;
      for (const c of inside) {
        let e = 0;
        // flow, with a slight wobble so the band is not a straight wall
        const fx = c.x - flowX - Math.sin(c.y * 0.02 + t) * sigma * 0.3;
        e += Math.exp(-(fx * fx) / (2 * sigma * sigma)) * 0.75;
        if (lens.a > 0.01) {
          const d = Math.hypot(c.x - lens.x, c.y - lens.y);
          if (d < LR) e += (1 - d / LR) ** 1.6 * lens.a * 1.1;
        }
        for (const r of ripples) {
          const age = t - r.t0;
          const rad = age * W * 0.45;
          const d = Math.hypot(c.x - r.x, c.y - r.y);
          const band = (d - rad) / (g * 4);
          e += Math.exp(-band * band) * (1 - age / 1.6) * 1.1;
        }
        e = Math.min(1, e);
        const rad = maxR * c.cover * (0.38 + e * 0.62);
        const alpha = 0.1 + e * 0.9;
        const r = Math.round(INK[0] + (GLOW[0] - INK[0]) * e);
        const gg = Math.round(INK[1] + (GLOW[1] - INK[1]) * e);
        const b = Math.round(INK[2] + (GLOW[2] - INK[2]) * e);
        ctx.fillStyle = `rgba(${r}, ${gg}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // The empty grid across the whole footer: hidden at rest, uncovered faintly by the lens and by ripple rings
      if (lens.a > 0.02 || ripples.length) {
        ctx.fillStyle = `rgb(${INK.join(', ')})`;
        for (const c of outside) {
          let k = 0;
          if (lens.a > 0.02) {
            const d = Math.hypot(c.x - lens.x, c.y - lens.y);
            if (d < LR) k = (1 - d / LR) * lens.a;
          }
          for (const r of ripples) {
            const age = t - r.t0;
            const band = (Math.hypot(c.x - r.x, c.y - r.y) - age * W * 0.45) / (g * 5);
            if (band > -3 && band < 3) k = Math.max(k, Math.exp(-band * band) * (1 - age / 1.6) * 0.8);
          }
          if (k < 0.02) continue;
          ctx.globalAlpha = k * 0.24;
          ctx.beginPath();
          ctx.arc(c.x, c.y, maxR * 0.16 * (0.5 + k), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || !ready || document.hidden) return;
      draw(now / 1000);
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inBox: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      // The lens snaps to where the pointer enters rather than sliding in from off-screen
      if (!pointer.on && p.inBox) {
        lens.x = p.x;
        lens.y = p.y;
      }
      pointer.on = p.inBox;
    };
    const onOut = () => {
      pointer.on = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      if (!p.inBox || reduce) return;
      ripples.push({ x: p.x, y: p.y, t0: performance.now() / 1000 });
      if (ripples.length > 5) ripples.shift();
    };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });
    io.observe(cv);
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!alive) return;
        build();
        if (reduce) draw(1.2); // a still frame, the flow band mid-word
      }, 120);
    });

    document.fonts.ready.then(() => {
      if (!alive) return;
      build();
      ro.observe(cv);
      if (reduce) {
        draw(1.2);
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
      window.clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onOut);
      window.removeEventListener('blur', onOut);
    };
  }, [text, sizeOfWidth, sizeOfWidthNarrow, topGuard, bottomGuard, gap]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
