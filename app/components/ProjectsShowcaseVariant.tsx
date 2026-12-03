'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Featured ventures, in the locked order from the handoff brief.
// TODO(owner): images are interim Unsplash picks; swap in authentic venture imagery when supplied.
const projects = [
  {
    title: "Embrace Healthcare Solutions",
    subtitle: "DAY 1 TO SCALE",
    description: "Plumbing the technical foundation of a regional NDIS and Aged Care provider from day one to scale—retiring rigid, off-the-shelf SaaS with bespoke, AI-native proprietary architecture.",
    image: "https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "Carlisle Health",
    subtitle: "FINANCIAL AUTOMATION & MCP INFRASTRUCTURE",
    description: "Plumbing a bespoke Radiology Pay Automation Engine with MCP architecture—delivering high-efficiency, audit-ready financial compliance at scale.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2668&auto=format&fit=crop",
  },
  {
    title: "Histopathology Labs",
    subtitle: "DIGITAL SPECIMEN INFRASTRUCTURE",
    description: "Deploying a state-of-the-art digital specimen viewing and end-to-end tracking system—delivering unbroken chain-of-custody visibility and high-precision diagnostic workflows.",
    image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "Quantum Radiology",
    subtitle: "CLINICAL ANALYTICS & RVU INTELLIGENCE",
    description: "Plumbing centralised clinical intelligence dashboards—empowering radiologists and operations teams to monitor work RVUs in real time against individual baselines and de-identified peer benchmarks.",
    image: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2680&auto=format&fit=crop",
  },
];

export default function ProjectsShowcaseVariant() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!sectionRef.current || !containerRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      // The window onto the ventures is the full screen, clipped down to a pill. Clipping (rather than
      // resizing the box) keeps every photo at full size and centred, so the pill always shows the
      // middle of the picture instead of a squashed, dark corner of it.
      const pill = () => {
        const w = Math.min(250, window.innerWidth * 0.6);
        const h = 100;
        const y = (window.innerHeight - h) / 2;
        const x = (window.innerWidth - w) / 2;
        return `inset(${y}px ${x}px ${y}px ${x}px round 100px)`;
      };
      const open = 'inset(0px 0px 0px 0px round 0px)';

      // The width to slide: one viewport per venture after the first
      const slideDistance = () => (projects.length - 1) * window.innerWidth;
      // Scroll budget: one screen to open, one per slide, half a screen holding the last venture, one to close
      const totalScrollDuration = () => slideDistance() + window.innerHeight * 2.5;

      // Toggle the global header to a dark theme while inside this specific section
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 80px", // When the section reaches the header
        end: () => `+=${totalScrollDuration() + window.innerHeight}`, // the pinned scroll plus scrolling the section off screen
        toggleClass: { targets: "#main-header", className: "theme-light" },
        invalidateOnRefresh: true,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top", // Pin immediately upon hitting the top of the section
          end: () => `+=${totalScrollDuration()}`,
          scrub: 1, // Smooth, buttery scrub
          pin: true,
          invalidateOnRefresh: true,
        }
      });

      // The text-contrast shade is only needed once the details show; while the window is a pill
      // it stays light so the pill shows the photo rather than a dark gradient
      const shades = gsap.utils.toArray<HTMLElement>('.pv-shade', sectionRef.current);
      const firstShade = shades[0];
      const lastShade = shades[shades.length - 1];

      // SCENE 1: THE EXPANSION. The pill in the centre opens out to fill the screen.
      tl.fromTo(containerRef.current,
        { clipPath: pill },
        { clipPath: open, ease: "power2.inOut", duration: 1 }
      );
      tl.fromTo(firstShade, { opacity: 0.2 }, { opacity: 1, ease: "power1.in", duration: 1 }, "<");

      // SCENE 2: the first venture's details fade in as the window finishes opening
      tl.to(contentRefs.current[0], {
         opacity: 1,
         y: 0,
         duration: 0.2,
      }, "-=0.2");

      // SCENE 3: THE HORIZONTAL SWIPES, one full screen per venture
      tl.to(trackRef.current, {
        x: () => -slideDistance(),
        ease: "none",
        duration: projects.length - 1,
      });

      // Fade in each later venture's details as its slide arrives
      projects.forEach((_, index) => {
         if (index === 0) return; // Handled above
         // Expansion (1) + (index - 1 units of sliding)
         const exactStartTime = 1 + (index - 1);
         tl.fromTo(contentRefs.current[index],
           { opacity: 0, y: 50 },
           { opacity: 1, y: 0, ease: "power2.out", duration: 0.4 },
           exactStartTime + 0.3
         );
      });

      // Hold on the last venture so it can be read before the window closes
      tl.to({}, { duration: 0.5 });

      // SCENE 4: THE COMPRESSION. The window closes back to a pill around the middle of the last
      // photo; its details fade out over the first part of the close rather than before it.
      tl.to(containerRef.current, {
        clipPath: pill,
        ease: "power2.inOut",
        duration: 1,
      });
      tl.to(contentRefs.current[projects.length - 1], {
        opacity: 0,
        y: 24,
        duration: 0.35,
      }, "<");
      tl.to(lastShade, { opacity: 0.2, ease: "power1.out", duration: 1 }, "<");

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef} 
      data-cursor-dark
      className="relative w-full h-screen bg-[#e1e3de] overflow-hidden" 
      // Reversed bg color so the dark pill expanding is stark; cursor turns dark here for contrast
    >
      
      {/* Background Section Title (Visible behind the small pill) */}
      <div className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none text-[#0c0d0c] px-4 text-center pt-32">
         <span className="font-mono text-xs tracking-[0.3em] uppercase opacity-50 mb-4">Selected Ventures</span>
         <h2 className="font-serif text-5xl md:text-7xl font-medium tracking-tighter">Featured Ventures</h2>
      </div>

      {/* 
        THE ANIMATED MASK CONTAINER 
        A full-screen window clipped to a pill: it opens out, the ventures slide past, and it closes again.
      */}
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-hidden bg-[#0c0d0c] will-change-[clip-path] z-10"
        // Starts as a pill in the centre (GSAP takes over the clip on load)
        style={{ clipPath: "inset(calc(50% - 50px) calc(50% - 125px) round 100px)" }}
      >
          {/* THE INTERNAL TRACK */}
          {/* 100vw wide panels */}
          <div 
            ref={trackRef}
            className="flex h-full will-change-transform"
            style={{ width: `${projects.length * 100}vw` }} // one 100vw panel per venture
          >
            {projects.map((project, index) => (
              <div 
                key={index}
                className="relative w-[100vw] h-full flex shrink-0 items-center justify-center p-8 md:p-24"
              >
                 {/* The Actual Project Background Image */}
                 <div 
                   className="absolute inset-0 bg-cover bg-center"
                   style={{ backgroundImage: `url(${project.image})` }}
                 />
                 
                 {/* Dark bottom-gradient overlay so the white title and body copy keep strong contrast */}
                 <div className="pv-shade absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/10" />

                 {/* The Project Details overlay */}
                 {/* This physically fades in *after* the box expands or slides over it */}
                 <div 
                   ref={el => { contentRefs.current[index] = el; }}
                   className="relative z-10 w-full max-w-5xl flex flex-col items-start gap-4 mt-auto opacity-0 translate-y-12 will-change-transform"
                 >
                    <span className="max-w-full font-mono text-[9px] md:text-xs text-[#e1e3de] tracking-[0.25em] md:tracking-[0.4em] uppercase border border-white/20 rounded-full px-4 py-1.5 backdrop-blur-md bg-black/50">
                       Venture 0{index + 1}{' // '}{project.subtitle}
                    </span>
                    <h3 className="font-serif text-5xl md:text-7xl lg:text-8xl text-white tracking-tighter leading-[0.95] mb-2 drop-shadow-lg">
                       {project.title}
                    </h3>
                    <p className="text-sm md:text-lg text-[#e1e3de]/80 max-w-2xl font-light leading-relaxed drop-shadow-md">
                       {project.description}
                    </p>
                 </div>
              </div>
            ))}
          </div>
      </div>

    </section>
  );
}
