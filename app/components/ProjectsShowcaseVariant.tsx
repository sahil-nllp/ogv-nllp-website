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
      // The total width we need to slide (number of projects minus 1, times viewport width)
      const slideDistance = (projects.length - 1) * window.innerWidth;
      const totalScrollDuration = slideDistance + window.innerHeight * 2;

      // Toggle the global header to a dark theme while inside this specific section
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 80px", // When the section reaches the header
        end: () => `+=${totalScrollDuration + window.innerHeight}`, // Stay dark for the entire pinned scroll PLUS the time it takes to scroll the section off screen
        toggleClass: { targets: "#main-header", className: "theme-light" }
      });
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top", // Pin immediately upon hitting the top of the section
          end: `+=${totalScrollDuration}`, // Extend scroll distance: 1 raw scroll for expansion + raw scrolls per slide + 1 raw scroll for compression
          scrub: 1, // Smooth, buttery scrub
          pin: true,
        }
      });

      /* 
       * SCENE 1: THE EXPANSION 
       * Starts as a tiny pill in the center of the screen.
       * Expands horizontally and vertically until it perfectly fills the viewport.
       */
      tl.to(containerRef.current, {
        width: "100vw", // Full screen
        height: "100vh",
        xPercent: -50,  // Keep it centered!
        yPercent: -50,
        x: 0,          
        y: 0,
        borderRadius: "0px", 
        ease: "power2.inOut",
        duration: 1, 
      });

      /* 
       * SCENE 2: THE CONTENT FADES IN
       * Once the container is full screen, fade in the content for Project 1
       */
      tl.to(contentRefs.current[0], {
         opacity: 1,
         y: 0,
         duration: 0.2, // Quick fade
      }, "-=0.2"); // Overlap slightly with the end of the expansion

      /* 
       * SCENE 3: THE HORIZONTAL SWIPES 
       * We now physically pull the internal track to the left, 
       * "swiping" to the subsequent projects by the exact width of our half-screen container (50vw).
       */
      tl.to(trackRef.current, {
        x: -slideDistance,
        ease: "none",
        duration: projects.length - 1, 
      });
      
      // Fade in the content for all subsequent projects identically as they slide into view
      projects.forEach((_, index) => {
         if (index === 0) return; // Handled above
         
         // Calculate the exact time point in the timeline when this slide enters the screen perfectly
         // Expansion (1) + (index - 1 units of sliding)
         const exactStartTime = 1 + (index - 1);
         
         // As it enters, fade it in and slide it up slightly for polish
         tl.fromTo(contentRefs.current[index], 
           { opacity: 0, y: 50 },
           { 
             opacity: 1, 
             y: 0, 
             ease: "power2.out",
             duration: 0.4
           }, 
           // Trigger this fade shortly after this specific slide starts getting pulled into view
           exactStartTime + 0.3 
         );
      });

      /* 
       * SCENE 4: THE COMPRESSION 
       * After the final sweep finishes, compress the container back down into a tiny pill
       * that floats up towards the top of the screen as you scroll away.
       */
      
      // First, quickly fade out the very last project's text before we crush the box
      tl.to(contentRefs.current[projects.length - 1], {
        opacity: 0,
        duration: 0.1,
      });

      // Crush the box back down into a tiny oval, floating in the center
      tl.to(containerRef.current, {
        width: "250px",
        height: "100px",
        top: "50%", 
        left: "50%",                 
        xPercent: -50,
        yPercent: -50,
        x: 0,
        y: 0,
        borderRadius: "100px",         
        ease: "power2.inOut",
        duration: 1, 
      });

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
        This is the box that starts tiny, expands to 50vw/100vh on the left, and shrinks down.
      */}
      <div 
        ref={containerRef}
        className="absolute top-1/2 left-1/2 overflow-hidden bg-[#0c0d0c] will-change-transform shadow-[30px_0_50px_rgba(0,0,0,0.5)] border-[#0c0d0c]/10 z-10"
        // Starts as a tiny pill in the center
        style={{
          width: "250px", 
          height: "100px", 
          borderRadius: "100px",
          transform: "translate(-50%, -50%)" 
        }}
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
                 <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/10" />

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
