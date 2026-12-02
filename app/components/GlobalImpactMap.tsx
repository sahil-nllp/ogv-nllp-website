'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ComposableMap, Geographies, Geography, Marker, Line, Sphere } from 'react-simple-maps';
import clsx from 'clsx';

gsap.registerPlugin(ScrollTrigger);

// Free, highly detailed Topology JSON hosted by react-simple-maps creator
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Default regional metrics shown in every node tooltip.
// TODO(owner): override per node below if custom per-region counts are supplied.
const DEFAULT_VENTURES_COUNT = 4;
const DEFAULT_LOCAL_SPECIALISTS = 5;

type Coordinates = [number, number]; // [Longitude, Latitude]

interface MapNode {
  id: string;
  region: string;
  city: string;
  coordinates: Coordinates;
  venturesCount?: number;
  localSpecialists?: number;
}

// OGV "HQ" - Central Hub
const HQ: MapNode = { id: "hq", region: "Australia East Coast", city: "Sydney", coordinates: [151.2093, -33.8688] };

const nodes: MapNode[] = [
  { id: "nz", region: "New Zealand", city: "Auckland", coordinates: [174.7633, -36.8485] },
  { id: "in", region: "India", city: "Mumbai", coordinates: [72.8777, 19.0760] },
  { id: "ae", region: "Middle East", city: "Dubai", coordinates: [55.2708, 25.2048] },
  { id: "uk", region: "United Kingdom", city: "London", coordinates: [-0.1276, 51.5072] },
  { id: "af", region: "Africa", city: "Johannesburg", coordinates: [28.0473, -26.2041] },
  { id: "eu", region: "European Union", city: "Berlin", coordinates: [13.4050, 52.5200] },
  { id: "us", region: "United States", city: "New York", coordinates: [-74.0060, 40.7128] },
];

const nodeById = (id: string) => [HQ, ...nodes].find((n) => n.id === id)!;

// Connecting arcs. Most radiate from the Sydney hub; the US arc runs from London
// so its great-circle path stays on screen instead of wrapping across the Pacific.
const arcs: { from: string; to: string }[] = [
  { from: "hq", to: "nz" },
  { from: "hq", to: "in" },
  { from: "hq", to: "ae" },
  { from: "hq", to: "uk" },
  { from: "hq", to: "af" },
  { from: "hq", to: "eu" },
  { from: "uk", to: "us" },
];

const allNodes = [...nodes, HQ];

const subscribeNoop = () => () => {};

type ActiveTooltip = { node: MapNode; x: number; y: number };

export default function GlobalImpactMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<(SVGPathElement | null)[]>([]);
  const dotsRef = useRef<(SVGGElement | null)[]>([]);
  const [active, setActive] = useState<ActiveTooltip | null>(null);
  // The map's projected SVG paths come from trig that can differ in the last
  // digits between Node and the browser, which causes hydration mismatches.
  // Render the map on the client only (false on the server and during hydration).
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);

  // Anchor the tooltip just above the marker that was hovered or tapped
  const showTooltip = (node: MapNode, target: Element) => {
    const container = mapContainerRef.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    const dot = target.getBoundingClientRect();
    setActive({
      node,
      x: dot.left + dot.width / 2 - box.left,
      y: dot.top - box.top,
    });
  };

  useEffect(() => {
    if (!isClient || !sectionRef.current || !mapContainerRef.current) return;

    const ctx = gsap.context(() => {
      // Setup timeline for when section enters
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top center", // Start drawing when the section is halfway up the screen
          end: "bottom center",
          toggleActions: "play none none reverse", // Play on enter, reverse on leave back
        }
      });

      // 1. Initial Map Fade & Scale
      tl.fromTo(mapContainerRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 1.5, ease: "power3.out" }
      );

      // 2. Pulse Dots In
      tl.fromTo(dotsRef.current,
        { scale: 0, opacity: 0, transformOrigin: "center center" },
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          stagger: { each: 0.05, from: "random" },
          ease: "back.out(1.7)"
        },
        "-=0.5" // Overlap with map fade
      );

      // 3. Draw Connecting Lines (using stroke-dashoffset trick)
      linesRef.current.forEach((line) => {
        if (!line) return;
        const length = line.getTotalLength();
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });

        tl.to(line, {
          strokeDashoffset: 0,
          duration: 1.2,
          ease: "power2.inOut"
        }, "-=0.2"); // Start drawing slightly after dots appear
      });

    });

    return () => ctx.revert();
  }, [isClient]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-32 bg-[#0c0d0c] overflow-hidden flex flex-col items-center z-10"
      id="global-impact"
    >

      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] rounded-full bg-[#e1e3de]/[0.02] blur-[100px] pointer-events-none" />

      {/* Section Header */}
      <div className="relative z-20 w-full px-8 md:px-16 mb-16 md:mb-24 flex flex-col md:flex-row justify-between md:items-end gap-8">
        <div>
          <h3 className="font-serif text-4xl md:text-6xl text-[#e1e3de] tracking-tighter leading-[1.1]">
            <span className="italic font-light opacity-90">Global expertise.</span> <br />
            Deployed locally.
          </h3>
        </div>
        <div className="max-w-xs md:text-right">
          <p className="text-xs md:text-sm text-[#e1e3de]/60 leading-relaxed">
            Through an international network of builders, specialists, and operators, OGV draws in global expertise to plumb and deploy high-impact systems right where you operate.
          </p>
        </div>
      </div>

      {/* Interactive Map Container */}
      <div
        ref={mapContainerRef}
        className="relative w-full max-w-7xl mx-auto px-4 md:px-16 aspect-[2/1] md:aspect-[2.5/1]"
        // Tapping empty map space dismisses the tooltip on touch devices
        onClick={() => setActive(null)}
      >

        {/* Node Tooltip (anchored above the active marker) */}
        <div
          role="tooltip"
          aria-hidden={!active}
          className={clsx(
            "absolute z-30 pointer-events-none transition-[opacity,transform] duration-300 ease-out",
            "-translate-x-1/2 -translate-y-full -mt-3 w-52",
            "bg-[#1a1b1a]/90 backdrop-blur-xl border border-[#e1e3de]/10 rounded-xl px-5 py-4",
            "shadow-[0_0_30px_rgba(0,0,0,0.5)] text-left",
            active ? "opacity-100 scale-100" : "opacity-0 scale-95"
          )}
          style={{ left: active?.x ?? 0, top: active?.y ?? 0 }}
        >
          {active && (
            <>
              <div className="flex items-center gap-2 mb-3">
                <span className={clsx(
                  "w-1.5 h-1.5 rounded-full animate-pulse",
                  active.node.id === 'hq' ? "bg-[#fdf5cc] shadow-[0_0_8px_#fdf5cc]" : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                )} />
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#e1e3de]/60">
                  {active.node.id === 'hq' ? 'Central Hub' : 'Active Node'}
                </p>
              </div>
              <p className="font-serif text-xl text-[#e1e3de] leading-tight">{active.node.region}</p>
              <p className="text-[10px] uppercase tracking-widest text-[#e1e3de]/40 mb-3">{active.node.city}</p>
              <div className="w-full h-[1px] bg-[#e1e3de]/10 mb-3" />
              <dl className="font-mono text-[10px] uppercase tracking-widest text-[#e1e3de]/70 space-y-1">
                <div className="flex justify-between gap-4">
                  <dt>Ventures count</dt>
                  <dd className="text-[#e1e3de]">{active.node.venturesCount ?? DEFAULT_VENTURES_COUNT}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Local specialists</dt>
                  <dd className="text-[#e1e3de]">{active.node.localSpecialists ?? DEFAULT_LOCAL_SPECIALISTS}</dd>
                </div>
              </dl>
            </>
          )}
        </div>

        {/* The D3/Composable Map */}
        {isClient && (
        <ComposableMap
          projection="geoEqualEarth" // A beautiful oval globe projection that bounds the lines
          projectionConfig={{
            scale: 170,
            rotate: [-70, 0, 0], // Centred so every node from New York to Auckland sits on the visible face
            center: [0, 0] // Keep center 0,0 when using rotate for longitude shifting
          }}
          className="w-full h-full"
          style={{ width: "100%", height: "100%" }}
        >
          {/* Subtle Background Ocean Sphere to define the "World" boundary */}
          <Sphere
            id="ocean-sphere"
            fill="#e1e3de"
            fillOpacity={0.01}
            stroke="#e1e3de"
            strokeOpacity={0.05}
            strokeWidth={1}
          />

          {/* Base Countries */}
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#1a1b1a" // Dark charcoal land
                  stroke="#e1e3de" // Light oyster borders
                  strokeWidth={0.5}
                  strokeOpacity={0.15}
                  style={{
                    default: { outline: "none" },
                    hover: { outline: "none", fill: "#212221" }, // Subtle lighter on hover
                    pressed: { outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>

          {/* Connecting arcs between nodes */}
          {arcs.map((arc, i) => (
            <Line
              key={`line-${arc.from}-${arc.to}`}
              from={nodeById(arc.from).coordinates}
              to={nodeById(arc.to).coordinates}
              stroke="#e1e3de"
              strokeWidth={1}
              strokeOpacity={0.3}
              strokeLinecap="round"
              className="map-line drop-shadow-[0_0_8px_rgba(225,227,222,0.5)]"
              ref={(el) => { linesRef.current[i] = el; }}
            />
          ))}

          {/* The Glowing Nodes (Markers) */}
          {allNodes.map((node, i) => (
            <Marker
              key={`marker-${node.id}`}
              coordinates={node.coordinates}
              onMouseEnter={(e) => showTooltip(node, e.currentTarget)}
              onMouseLeave={() => setActive(null)}
              onClick={(e) => {
                // Tap support for touch devices: toggle this node's tooltip
                e.stopPropagation();
                if (active?.node.id === node.id) setActive(null);
                else showTooltip(node, e.currentTarget);
              }}
              tabIndex={0}
              aria-label={`${node.region}: ${node.venturesCount ?? DEFAULT_VENTURES_COUNT} ventures, ${node.localSpecialists ?? DEFAULT_LOCAL_SPECIALISTS} local specialists`}
              onFocus={(e) => showTooltip(node, e.currentTarget)}
              onBlur={() => setActive(null)}
              className="cursor-pointer group outline-none"
            >
              <g ref={(el) => { dotsRef.current[i] = el; }}>
                {/* Enlarged invisible hit area so markers are easy to tap */}
                <circle cx={0} cy={0} r={12} fill="transparent" />
                {/* Outer Glow Halo (Only visible on hover or if HQ) */}
                <circle
                  cx={0}
                  cy={0}
                  r={8}
                  fill={node.id === 'hq' ? "#fdf5cc" : "#e1e3de"}
                  opacity={node.id === 'hq' || active?.node.id === node.id ? 0.3 : 0}
                  className={clsx(
                    "transition-opacity duration-300 pointer-events-none",
                    node.id !== 'hq' && "group-hover:opacity-40"
                  )}
                  style={{ filter: "blur(4px)" }}
                />
                {/* Inner Solid Dot */}
                <circle
                  cx={0}
                  cy={0}
                  r={3}
                  fill={node.id === 'hq' ? "#fdf5cc" : "#e1e3de"}
                  stroke="#0c0d0c"
                  strokeWidth={1}
                />
              </g>
            </Marker>
          ))}
        </ComposableMap>
        )}

      </div>
    </section>
  );
}
