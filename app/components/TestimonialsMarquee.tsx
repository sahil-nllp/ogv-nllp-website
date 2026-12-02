'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// Verified outcomes shown as Field Reports cards
const outcomes = [
  {
    copy: "Bridged the metropolitan-regional divide by plumbing lean digital workflows and diagnostic infrastructure for regional healthcare providers—unlocking high-volume, sustainable care in underserved communities.",
    tag: "Outcome 01 // Regional Health Impact",
    domain: "Regional & Rural Healthcare",
  },
  {
    copy: "Worked alongside venture leaders beyond engineering—structuring technical roadmaps, compliance architecture, and commercial submissions to successfully secure competitive federal and state grants and tenders.",
    tag: "Outcome 02 // Grants & Tenders",
    domain: "Government & Capital Pathways",
  },
  {
    copy: "Aligned core AI and proprietary software development with eligible experimental frameworks—enabling venture partners to capture substantial R&D tax offsets and reinvest non-dilutive capital into growth.",
    tag: "Outcome 03 // R&D Tax Offsets",
    domain: "Venture Finance & Runway",
  },
  {
    copy: "Retired bloated, cookie-cutter SaaS stacks in favour of purpose-built, AI-native systems—eliminating recurring licence bloat while building defensible, proprietary IP from day one.",
    tag: "Outcome 04 // SaaS Retirement",
    domain: "Proprietary AI Infrastructure",
  },
  {
    copy: "Replaced manual reconciliations and siloed reporting with MCP-enabled pay automation and real-time RVU intelligence—delivering audit-ready financial compliance and peer-benchmarked clarity.",
    tag: "Outcome 05 // Automation & Analytics",
    domain: "MCP & Clinical Intelligence",
  },
];

export default function TestimonialsMarquee() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollerRef.current) return;

    // We clone the inner container so we have two identical tracks of testimonials side-by-side
    const scrollerContent = Array.from(scrollerRef.current.children);
    scrollerContent.forEach((item) => {
      const duplicatedItem = item.cloneNode(true) as HTMLElement;
      // Add aria-hidden to the clones so screen readers don't read the same cards twice
      duplicatedItem.setAttribute('aria-hidden', 'true');
      scrollerRef.current?.appendChild(duplicatedItem);
    });

    // We animate the track sliding infinitely to the left
    const ctx = gsap.context(() => {
      gsap.to(scrollerRef.current, {
        x: "-50%", // Slide exactly half the massive width (which equals one full loop of the original items)
        ease: "none",
        duration: 40, // Very slow, ambient glide
        repeat: -1,   // Infinite loop
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section className="relative w-full py-32 overflow-hidden">
      
      <div className="container mx-auto px-4 md:px-8 mb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
           <div>
              <span className="font-mono text-xs tracking-[0.3em] uppercase opacity-50 text-[#e1e3de] mb-4 block">
                 Verified Outcomes
              </span>
              <h2 className="font-serif text-4xl md:text-6xl text-[#e1e3de] tracking-tighter">
                 Field Reports.
              </h2>
           </div>
           <p className="text-sm text-[#e1e3de]/60 max-w-sm font-light">
              Measurable technical, regional, and capital outcomes delivered across our ventures—from proprietary AI builds to government tenders and R&D offsets.
           </p>
        </div>
      </div>

      {/* 
        The Continuous Marquee Track 
        It has a subtle fade on the left and right edges so cards appear and disappear cleanly
      */}
      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
        
        {/* The Flex track that holds all the cards and slides infinitely */}
        <div 
          ref={scrollerRef}
          className="flex w-max gap-8 md:gap-12 py-8 hover:[animation-play-state:paused] will-change-transform" // Optional: Pause on hover logic could go here, but GSAP is handling it now
        >
          {outcomes.map((item, idx) => (
            <div 
              key={idx} 
              className="relative flex flex-col justify-between w-[85vw] md:w-[600px] min-h-[380px] md:h-[400px] shrink-0 p-8 md:p-12 border border-[#e1e3de]/20 bg-[#e1e3de]/5 bg-gradient-to-br from-white/10 to-transparent rounded-3xl backdrop-blur-3xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] group hover:bg-[#e1e3de]/10 transition-colors duration-500 overflow-hidden"
            >
               {/* 
                 A cool technical detail: a subtle glowing grid background that appears when you hover over a card.
               */}
               <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-0 group-hover:opacity-[0.15] transition-opacity duration-700 pointer-events-none" />

               {/* Heavy iOS specular highlight on the top edge */}
               <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

               {/* Outcome Copy, led by a monospace index and live status dot */}
               <div className="relative z-10 text-[#e1e3de]">
                 <div className="flex items-center gap-3 mb-5">
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                   <span className="font-mono text-[10px] tracking-[0.3em] text-[#e1e3de]/40">
                     {String(idx + 1).padStart(2, '0')}
                   </span>
                 </div>
                 <p className="font-serif text-lg md:text-2xl leading-snug tracking-tight opacity-90">
                    {item.copy}
                 </p>
               </div>

               {/* Outcome Tag + Domain Metadata */}
               <div className="relative z-10 mt-6 pt-6 border-t border-[#e1e3de]/10">
                  <p className="font-mono text-[10px] md:text-xs text-[#e1e3de] uppercase tracking-wider mb-1">
                    {item.tag}
                  </p>
                  <p className="font-mono text-[10px] text-[#e1e3de]/50 uppercase tracking-widest">
                    {item.domain}
                  </p>
               </div>
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}
