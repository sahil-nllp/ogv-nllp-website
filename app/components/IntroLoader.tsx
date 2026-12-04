'use client';

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../lib/site-config';

/*
  The landing intro: loose dots drift on a dark screen, rush together into OGV, a green pulse runs
  through the word, and it flies into the navbar logo while the page shows underneath.

  Whether it plays is decided before first paint by INTRO_SCRIPT (every full load of the home page,
  motion allowed; or any page with ?intro in the URL, to preview it): it sets <html data-intro>, which the CSS uses to show this overlay and hide the
  navbar's own logo. Removing the attribute ends it. A CSS failsafe fades the overlay if this never runs.
*/

export const INTRO_SCRIPT = `try{if(/[?&]intro/.test(location.search)||(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)){document.documentElement.setAttribute('data-intro','')}}catch(e){}`;

// Timeline, in seconds from when the script starts
const GATHER = 0.5; // dots start heading for the word
const GATHER_LEN = 0.55;
const PULSE = 1.0;
const PULSE_LEN = 0.4;
const FLY = 1.2; // the word heads for the navbar
const FLY_LEN = 0.6;
const END = FLY + FLY_LEN;

const INK: [number, number, number] = [225, 227, 222];
const GREEN: [number, number, number] = [127, 191, 142];

type Dot = { sx: number; sy: number; vx: number; vy: number; tx: number; ty: number; d: number; r: number; a: number };

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const outCubic = (p: number) => 1 - (1 - p) ** 3;
const outBack = (p: number) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
const inOutCubic = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export default function IntroLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const cv = canvasRef.current;
    const ctx = cv?.getContext('2d');
    // Not playing: the CSS keeps the overlay hidden, nothing to do
    if (!html.hasAttribute('data-intro') || !root || !cv || !ctx) return;
    // The script is running: the canvas paints the dark screen from here, and the CSS failsafe is not needed
    root.style.animation = 'none';
    root.style.background = 'transparent';

    let raf = 0;
    let alive = true;
    let skipAt = 0;
    const finish = () => {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(raf);
      html.removeAttribute('data-intro');
      setGone(true);
    };

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw < 640;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(vw * dpr);
    cv.height = Math.round(vh * dpr);

    const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
    const text = siteConfig.name;
    const fsBig = Math.min(vw * (phone ? 0.36 : 0.26), vh * 0.34);
    const dots: Dot[] = [];
    const ambient: Dot[] = [];
    let wordW = 1;

    // The word's letter shapes, sampled into dots on a grid (word space: px at fsBig, centred on 0,0)
    const build = () => {
      const S = 2;
      const off = document.createElement('canvas');
      const o = off.getContext('2d', { willReadFrequently: true });
      if (!o) return;
      const setFont = (fs: number) => {
        o.font = `800 ${fs}px ${family}`;
        if ('letterSpacing' in o) (o as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${-0.025 * fs}px`;
      };
      setFont(fsBig * S);
      wordW = o.measureText(text).width / S;
      off.width = Math.ceil(wordW * S * 1.2);
      off.height = Math.ceil(fsBig * S * 1.4);
      setFont(fsBig * S);
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillStyle = '#fff';
      o.fillText(text, off.width / 2, off.height / 2 + fsBig * S * 0.04);
      const img = o.getImageData(0, 0, off.width, off.height).data;

      const step = fsBig / (phone ? 30 : 40);
      const hw = off.width / S / 2;
      const hh = off.height / S / 2;
      for (let y = step / 2; y < hh * 2; y += step) {
        for (let x = step / 2; x < hw * 2; x += step) {
          if (img[(Math.round(y * S) * off.width + Math.round(x * S)) * 4 + 3] < 120) continue;
          const th = Math.random() * Math.PI * 2;
          dots.push({
            sx: (Math.random() - 0.5) * vw * 1.1,
            sy: (Math.random() - 0.5) * vh * 1.1,
            vx: Math.cos(th) * 14,
            vy: Math.sin(th) * 14,
            tx: x - hw,
            ty: y - hh,
            // further from the centre lands a little later, so the word fills from the middle out
            d: Math.random() * 0.1 + (Math.abs(x - hw) / hw) * 0.08,
            r: step * 0.36 * (0.9 + Math.random() * 0.2),
            a: 0.82 + Math.random() * 0.18,
          });
        }
      }
      // Loose dots that never join the word, for depth
      const n = phone ? 50 : 110;
      for (let i = 0; i < n; i++) {
        const th = Math.random() * Math.PI * 2;
        ambient.push({
          sx: (Math.random() - 0.5) * vw, sy: (Math.random() - 0.5) * vh,
          vx: Math.cos(th) * 10, vy: Math.sin(th) * 10, tx: 0, ty: 0, d: 0,
          r: 0.6 + Math.random() * 1.1, a: 0.1 + Math.random() * 0.3,
        });
      }
    };

    // Where the navbar logo is right now (the header may still be settling)
    const target = () => {
      const el = document.querySelector<HTMLElement>('[data-intro-target]');
      if (!el) return { x: vw / 2, y: 60, k: 20 / fsBig };
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: Math.min(r.width / wordW, (20 / fsBig) * 1.1) };
    };

    let t0 = 0;
    const frame = (now: number) => {
      if (!alive) return;
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;

      // A tap, scroll or key fades the intro out at once
      if (skipAt) {
        const q = clamp((now - skipAt) / 250);
        root.style.opacity = String(1 - q);
        if (q >= 1) return finish();
        raf = requestAnimationFrame(frame);
        return;
      }

      const fly = inOutCubic(clamp((t - FLY) / FLY_LEN));
      const tg = fly > 0 ? target() : null;
      const cx = tg ? lerp(vw / 2, tg.x, fly) : vw / 2;
      const cy = tg ? lerp(vh / 2, tg.y, fly) : vh / 2;
      const k = tg ? Math.exp(lerp(0, Math.log(tg.k), fly)) : 1;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      // The dark screen lifts as the word leaves
      const bg = 1 - clamp((t - FLY - 0.05) / (FLY_LEN * 0.75));
      ctx.fillStyle = `rgba(12, 13, 12, ${bg})`;
      ctx.fillRect(0, 0, vw, vh);

      // Loose dots
      const amb = Math.min(clamp(t / 0.4), bg);
      for (const d of ambient) {
        const x = vw / 2 + d.sx + d.vx * t;
        const y = vh / 2 + d.sy + d.vy * t;
        ctx.fillStyle = `rgba(${INK.join(',')}, ${d.a * amb})`;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft green glow behind the word as the pulse runs
      const pulse = clamp((t - PULSE) / PULSE_LEN);
      const glowA = Math.sin(pulse * Math.PI) * 0.22 * (1 - fly);
      if (glowA > 0.01) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, wordW * 0.7 * k);
        g.addColorStop(0, `rgba(${GREEN.join(',')}, ${glowA})`);
        g.addColorStop(1, `rgba(${GREEN.join(',')}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, vw, vh);
      }

      const sweep = lerp(-wordW * 0.7, wordW * 0.7, pulse);
      const band = fsBig * 0.16;
      const fade = 1 - clamp((t - END + 0.12) / 0.12); // hand over to the real logo at the very end
      for (const d of dots) {
        // Drifting until its moment, then pulled into the letter
        const start = GATHER + d.d;
        const tt = Math.min(t, start);
        const ox = d.sx + d.vx * tt;
        const oy = d.sy + d.vy * tt;
        const p = clamp((t - start) / GATHER_LEN);
        const e = outBack(p);
        const wx = lerp(ox, d.tx, e);
        const wy = lerp(oy, d.ty, e);
        // Green while travelling (like the navbar dots when pushed), then the pulse sweeping across
        const travel = p > 0 ? (1 - outCubic(p)) * 0.8 : 0.35;
        const hit = pulse > 0 && pulse < 1 ? Math.exp(-(((d.tx - sweep) / band) ** 2)) : 0;
        const m = Math.max(travel, hit);
        const a = (p > 0 ? lerp(0.45, d.a, outCubic(p)) : 0.45 * clamp(t / 0.4)) * fade;
        ctx.fillStyle = `rgba(${Math.round(lerp(INK[0], GREEN[0], m))}, ${Math.round(lerp(INK[1], GREEN[1], m))}, ${Math.round(lerp(INK[2], GREEN[2], m))}, ${a})`;
        ctx.beginPath();
        ctx.arc(cx + wx * k, cy + wy * k, Math.max(0.35, d.r * k * (1 + hit * 0.4)), 0, Math.PI * 2);
        ctx.fill();
      }

      // The navbar logo takes over just before the end
      if (t >= END - 0.12 && html.hasAttribute('data-intro')) html.removeAttribute('data-intro');
      if (t >= END) return finish();
      raf = requestAnimationFrame(frame);
    };

    const skip = () => {
      if (!skipAt && alive) {
        skipAt = performance.now();
        html.removeAttribute('data-intro');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey) skip();
    };
    window.addEventListener('pointerdown', skip, { passive: true });
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    window.addEventListener('keydown', onKey);

    // Wait briefly for the brand font so the dots form the real letters, then go
    const font = document.fonts?.load(`800 100px ${family}`) ?? Promise.resolve();
    Promise.race([font, new Promise((r) => setTimeout(r, 400))]).then(() => {
      if (!alive) return;
      build();
      raf = requestAnimationFrame(frame);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={rootRef} id="ogv-intro" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
