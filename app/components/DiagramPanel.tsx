'use client';

import { useEffect, useRef } from 'react';

/*
  A lit panel holding one taste-skill diagram (public/assets/diagrams/diagram.js, icons in public/assets/icons).
  The kit is loaded in the browser as a plain ES module, outside the bundle. The diagram and its pause button
  live in DOM React never renders into, so re-renders and hot reloads cannot collide with them.
*/

type DiagramHandle = { destroy: () => void };
type DiagramModule = { default: { mount: (el: HTMLElement, spec: object, opts?: object) => DiagramHandle } };

export type DiagramSpec = { alt: string; layout: string } & Record<string, unknown>;

export default function DiagramPanel({ spec, className = '' }: { spec: DiagramSpec; className?: string }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    let handle: DiagramHandle | null = null;
    let cancelled = false;
    const src = '/assets/diagrams/diagram.js';
    (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ src) as Promise<DiagramModule>)
      .then((mod) => {
        if (cancelled || !panel) return;
        const el = document.createElement('div');
        el.className = 'dg';
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', spec.alt);
        panel.appendChild(el);
        handle = mod.default.mount(el, spec, { iconBase: '/assets/icons/' });
      })
      .catch((err) => console.error('Diagram failed to load', err));
    return () => {
      cancelled = true;
      handle?.destroy();
      panel?.replaceChildren();
    };
  }, [spec]);

  return (
    <>
      {/* diagram.css lives with the kit in /public; React hoists this into <head> once */}
      {/* eslint-disable-next-line @next/next/no-css-tags -- a static kit file, kept out of the Tailwind pipeline */}
      <link rel="stylesheet" href="/assets/diagrams/diagram.css" precedence="default" />
      <div ref={panelRef} className={`panel lit-panel ${className}`} />
    </>
  );
}
