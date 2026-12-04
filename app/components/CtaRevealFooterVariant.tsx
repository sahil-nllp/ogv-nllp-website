'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { navLinks, siteConfig } from '../lib/site-config';
import HalftoneWord from './ui/HalftoneWord';

gsap.registerPlugin(ScrollTrigger);

export default function CtaRevealFooterVariant() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftTextRef = useRef<HTMLSpanElement>(null);
  const rightTextRef = useRef<HTMLSpanElement>(null);
  const centerTextRef = useRef<HTMLDivElement>(null);
  
  const footerWrapRef = useRef<HTMLElement>(null);
  const footerInnerRef = useRef<HTMLDivElement>(null);
  const topGridRef = useRef<HTMLDivElement>(null);
  const legalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Toggle header to dark theme because this is a stark white section,
      // and keep it dark through the black footer reveal.
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 80px",
        end: () => `+=${document.documentElement.scrollHeight}`, // Keep it toggled until the absolute bottom of the page
        toggleClass: { targets: "#main-header", className: "theme-light" }
      });

      // The sequence timeline when the section is pinned
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=150%", // Pin for 1.5 viewport heights to allow the sequence to play fully
          scrub: 1, // Smooth scrolling locked to mouse wheel
          pin: true,
        }
      });

      // Step 2: While pinned, the massive center text and button physically scroll up from BELOW the screen.
      tl.fromTo(
        centerTextRef.current,
        { y: "100vh", opacity: 1 }, 
        { y: "0vh", opacity: 1, ease: "none", duration: 1.5 }, // Slightly longer duration for the heavier block
        "reveal"
      );

      // Hold the final composition so it's readable before unpinning
      tl.to({}, { duration: 0.5 });
      
      // Step 1: The small text starts splitting horizontally EXACTLY when it becomes visible.
      // We push it out slightly further (35vw instead of 32vw) so it clears the massive center text.
      gsap.to(leftTextRef.current, {
        x: "-35vw",
        ease: "none",
        scrollTrigger: {
           trigger: sectionRef.current,
           start: "top center", // Starts exactly when the text becomes visible at the bottom of the screen
           end: () => `+=${window.innerHeight * 2}`, // Continues splitting while moving up and while pinned
           scrub: 1
        }
      });
      gsap.to(rightTextRef.current, {
        x: "35vw",
        ease: "none",
        scrollTrigger: {
           trigger: sectionRef.current,
           start: "top center",
           end: () => `+=${window.innerHeight * 2}`,
           scrub: 1
        }
      });


      /* 
       * THE FOOTER CURTAIN REVEAL MECHANIC 
       * This runs concurrently with the natural unpinning. It makes the footer content sit
       * fractionally lower than its container and smoothly rise inside it, creating a classic "curtain lift" feel.
       */
      gsap.fromTo(footerInnerRef.current, 
        { y: "-40%" }, // Start it shifted up physically inside its container (looks like it was swallowed by the z-index)
        { 
          y: "0%", 
          ease: "none",
          scrollTrigger: {
            trigger: footerWrapRef.current,
            start: "top bottom", // Start mapping when the top of the footer wrapper enters the bottom of screen
            end: "bottom bottom", // Finish at the very bottom of the page (a 75vh footer never reaches the top)
            scrub: true,
          }
        }
      );

    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* CTA CURTAIN SECTION */}
      <section 
        ref={sectionRef} 
        data-cursor-dark
        className="has-light-bg relative w-full h-screen bg-[#e1e3de] text-[#0c0d0c] overflow-hidden z-20"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          
          {/* Main Huge Center Text & Button (Grouped) */}
          <div ref={centerTextRef} className="absolute flex flex-col items-center justify-center gap-12 w-full px-4 top-1/2 -translate-y-1/2 pointer-events-auto">
            <h2 className="font-serif text-[2.6rem] sm:text-5xl md:text-7xl lg:text-[7.5rem] font-light tracking-tight leading-[1.1] text-center whitespace-nowrap pointer-events-none">
               <span className="italic opacity-90">Plumbing</span> <br />
               AI infrastructure <br />
               <span className="italic opacity-90">at scale.</span>
            </h2>
            
             <a
               href={siteConfig.whatsappUrl}
               target="_blank"
               rel="noopener noreferrer"
               className="flex items-center gap-4 px-6 py-3 border border-[#0c0d0c]/30 rounded-full text-[10px] md:text-xs uppercase tracking-[0.2em] hover:bg-[#0c0d0c] hover:text-[#e1e3de] transition-all duration-500 pointer-events-auto mt-4"
             >
                Write to us, we reply quickly <span className="text-lg leading-none">→</span>
             </a>
          </div>

          {/* The Splitting Text */}
          <div className="absolute flex items-center justify-center gap-2 md:gap-4 font-mono text-[10px] md:text-xs uppercase tracking-[0.2em] w-full text-[#0c0d0c]/70">
            <span ref={leftTextRef} className="will-change-transform whitespace-nowrap">BEYOND THE HYPE</span>
            <span ref={rightTextRef} className="will-change-transform whitespace-nowrap">BUILT FOR MARKET</span>
          </div>
          
        </div>
      </section>

      {/* FOOTER REVEAL SECTION */}
      <footer ref={footerWrapRef} className="relative w-full h-[75vh] bg-[#0c0d0c] z-10 overflow-hidden flex flex-col justify-between">
        
        {/* We animate this inner container to create the parallax curtain effect */}
        <div ref={footerInnerRef} className="absolute inset-0 w-full h-full flex flex-col justify-between pt-16 md:pt-20 pb-6 will-change-transform">
           
           {/* Top Grid Area */}
           <div ref={topGridRef} className="relative z-10 w-full px-8 md:px-16 grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-4 text-[#e1e3de]">
              
              {/* Let's Talk Section: opens OGV's WhatsApp chat */}
              <div className="md:col-span-8 flex flex-col items-start justify-start">
                 <a
                   href={siteConfig.whatsappUrl}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="group font-serif text-5xl md:text-7xl mb-6 tracking-tighter inline-flex items-baseline gap-4 transition-opacity duration-500 hover:opacity-100 opacity-90"
                 >
                   <span>
                     <span className="italic font-light opacity-90 pr-[0.12em]">Let&apos;s</span>{' '}
                     <span className="bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-left-bottom bg-[length:0%_2px] group-hover:bg-[length:100%_2px] transition-[background-size] duration-500 ease-out pb-1">talk.</span>
                   </span>
                   <span className="text-2xl md:text-4xl -rotate-45 transition-transform duration-500 group-hover:rotate-0 group-hover:translate-x-1">→</span>
                 </a>
                 <a href={`mailto:${siteConfig.contactEmail}`} className="text-xs md:text-sm tracking-widest uppercase border-b border-[#e1e3de]/30 pb-1 hover:border-[#e1e3de] transition-colors">
                   {siteConfig.contactEmail}
                 </a>
              </div>

              {/* Company Column */}
              <div className="md:col-span-4 md:justify-self-end flex flex-col gap-4 font-mono text-[10px] md:text-xs uppercase tracking-widest text-[#e1e3de]/50">
                 <h4 className="text-[#e1e3de] mb-4 tracking-[0.3em] font-bold opacity-100">Company</h4>
                 {navLinks.map((link) => (
                   <Link key={link.href} href={link.href} className="hover:text-[#e1e3de] transition-colors">
                     {link.label}
                   </Link>
                 ))}
              </div>
           </div>

           {/* Enormous OGV fitted between the links and the legal bar, set as a halftone over the whole footer: the pointer is a lens, light flows
               through the letters every few seconds, and a click drops a ripple */}
           <HalftoneWord
              text={siteConfig.name}
              sizeOfWidth={0.27}
              sizeOfWidthNarrow={0.4}
              topGuard={topGridRef}
              bottomGuard={legalRef}
              gap={14}
              className="absolute inset-0 w-full h-full select-none z-0"
           />

           {/* Bottom Legal Bar */}
           <div ref={legalRef} className="relative z-10 w-full px-8 md:px-16 flex flex-col md:flex-row justify-between items-center gap-4 text-[#e1e3de]/40 font-mono text-[9px] uppercase tracking-widest pt-6 mt-auto border-t border-[#e1e3de]/10">
              <p>© {new Date().getFullYear()} OGV. All rights reserved.</p>
              <div className="flex gap-8">
                 <a href="#" className="hover:text-[#e1e3de] transition-colors">Privacy Policy</a>
                 <a href="#" className="hover:text-[#e1e3de] transition-colors">Terms of Service</a>
              </div>
           </div>

        </div>
      </footer>
    </>
  );
}
