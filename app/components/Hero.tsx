'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';

gsap.registerPlugin(ScrollTrigger);

// About paragraph, split into words for the scroll-driven reveal.
// Segments marked bold render in extra-bold (the OGV name).
const aboutSegments: { text: string; bold?: boolean }[] = [
  { text: 'Venture architecture should never rate-limit ambition. In a world where AI has made product building faster, cheaper and more democratic,' },
  { text: 'OGV', bold: true },
  { text: 'helps founders, operators and organisations connect the parts that actually matter — tools, tech stacks, business models, capital pathways and go-to-market execution — plumbing the technical systems, proprietary AI workflows and commercial infrastructure a venture needs, from day one to scale.' },
];
const aboutWords = aboutSegments.flatMap((seg) =>
  seg.text.split(' ').map((word) => ({ word, bold: !!seg.bold }))
);

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null); // This is now the outer wrapper
  const textRef = useRef<HTMLHeadingElement>(null);
  const aboutTextRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Desktop: the video pins and grows across the 200vh hero while the headline scrolls past.
    // Phones: a plain stacked layout (headline, video, paragraph), so nothing pins or scales.
    const mm = gsap.matchMedia(containerRef);
    mm.add({ desktop: '(min-width: 768px)', mobile: '(max-width: 767px)' }, (ctx) => {
      const desktop = !!ctx.conditions?.desktop;

      if (desktop) {
        // Pin the image container for the 200vh scroll distance
        ScrollTrigger.create({
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: imageContainerRef.current,
          pinSpacing: false, // Don't add spacing, it's absolute
        });

        // Scale the outer wrapper of the image so the whole block gets bigger
        gsap.to([imageRef.current, ctaRef.current], {
          scale: 1.5,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });

        // Fade in the CTA over the lower part of the image as you scroll down
        gsap.fromTo(ctaRef.current,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            pointerEvents: 'auto',
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top -5%',      // Wait until scrolled down 5%
              end: 'top -20%',       // Fully visible quickly
              scrub: true,
            }
          }
        );
      }

      // The about paragraph drifts in from the right as it enters the screen
      gsap.fromTo(aboutTextRef.current,
        { opacity: 0, x: desktop ? 80 : 0, y: desktop ? 0 : 24 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: aboutTextRef.current,
            start: 'top 100%',
            end: 'top 70%',
            scrub: 1,
          }
        }
      );

      // Scroll-driven "load" reveal: each word brightens from dim to full in reading order,
      // tied to scroll position so the text fills in as you scroll and un-fills on the way back
      const words = aboutTextRef.current?.querySelectorAll('.about-word');
      if (words && words.length) {
        gsap.fromTo(words,
          { opacity: 0.12, y: 6, filter: 'blur(3px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'none',
            stagger: 0.12,
            scrollTrigger: {
              trigger: aboutTextRef.current,
              start: desktop ? 'top 85%' : 'top 80%',
              end: desktop ? 'bottom 90%' : 'bottom 70%',
              scrub: 0.6,
            }
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative flex w-full flex-col bg-[#0c0d0c] overflow-hidden md:block md:h-[200vh]" // Desktop: the entire 200vh scrollable area; phones: a stacked column
    >
      
      {/* Pinned Left Image Container */}
      <div 
        ref={imageContainerRef}
        className="relative order-2 z-0 mt-10 w-full px-5 md:order-none md:mt-0 md:absolute md:top-0 md:left-0 md:flex md:h-screen md:w-1/2 md:items-center md:px-0 md:pl-[clamp(2.5rem,15vw,12rem)] md:pointer-events-none"
      >
        <div className="relative flex w-full items-center justify-center pointer-events-auto md:w-auto">
          {/* Main Image Base */}
          <div 
            ref={imageRef} 
            className="h-[min(56svh,520px)] w-full flex-shrink-0 origin-center md:h-[58vh] md:w-[28vw]"
            style={{ willChange: 'transform' }}
          >
            <div className="relative w-full h-full overflow-hidden rounded-2xl">
              <div className="absolute inset-0 w-full h-full">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover object-center"
                >
                  <source src="/assets/hero-vid.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
          </div>

          {/* New Overlay CTA Button Wrapper (Isolates GSAP animation from CSS hover delays) */}
          <div ref={ctaRef} className="absolute bottom-[8%] z-20 origin-center md:bottom-[10%] md:opacity-0 md:pointer-events-none" style={{ willChange: 'transform' }}>
            <Link 
              href="/contact"
              className="flex items-center justify-center gap-3 px-6 md:px-8 py-3 md:py-4 rounded-full overflow-hidden border border-white/20 bg-black/40 backdrop-blur-md transition-all duration-500 hover:bg-black/60 hover:border-white/40 hover:scale-[1.05] group pointer-events-auto"
            >
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              
              <span className="relative z-10 font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]">
                Connect with us
              </span>
              
              <svg 
                className="relative z-10 w-3 md:w-4 h-3 md:h-4 text-[#e1e3de] -rotate-45 transition-transform duration-500 group-hover:rotate-0 group-hover:translate-x-1" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor" 
                strokeWidth={1.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Custom Metallic Text Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes customMetallicShine {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        .custom-metallic-text {
          background: linear-gradient(
            110deg,
            #1e1f1e 0%,
            #ffffff 15%,
            #8a8d86 30%,
            #3a3c39 50%,
            #ffffff 70%,
            #8a8d86 85%,
            #1e1f1e 100%
          );
          background-size: 200% auto;
          color: transparent;
          -webkit-background-clip: text;
          background-clip: text;
          animation: customMetallicShine 7s linear infinite;
        }
      `}} />

      {/* Main Huge Text Overlay - Scrolls Naturally */}
      {/* Positioned at the top of the 200vh container, so it leaves the screen as you scroll down */}
      <div className="relative order-1 z-10 w-full px-5 pt-36 pointer-events-none overflow-visible md:order-none md:absolute md:top-[50vh] md:left-1/2 md:w-1/2 md:-translate-y-1/2 md:px-[3vw] md:pt-0">
        <h1 ref={textRef} className="select-none">
          <span className="block font-playfair text-[13vw] leading-[1.02] tracking-[-0.04em] font-bold custom-metallic-text md:text-[5vw] md:leading-[1.1]">
            We plumb ideas into market ready ventures.
          </span>
        </h1>
      </div>

      {/* Scroll indicator - absolute positioned within the top 100vh */}
      <div className="absolute top-[85vh] right-8 hidden flex-col items-center gap-2 z-20 opacity-35 md:flex">
        <div className="w-[1px] h-16 bg-stone-400" />
        <span className="text-[9px] uppercase tracking-[0.2em] text-stone-400 font-medium rotate-90 origin-center translate-x-7">
          Scroll
        </span>
      </div>

      {/* Right Column "About Context" - one paragraph centred in the second viewport (100vh to 200vh) */}
      <div
        className="relative order-3 z-10 w-full px-5 py-24 pointer-events-auto md:order-none md:absolute md:top-0 md:right-0 md:flex md:h-[200vh] md:w-1/2 md:flex-col md:justify-center md:py-0 md:pt-[100vh] md:pl-[4vw] md:pr-[8vw]"
      >
        <div ref={aboutTextRef} className="max-w-3xl lg:max-w-4xl xl:max-w-5xl">
          {/* Font scales with both viewport width and height so the whole paragraph always fits the column */}
          <p className="text-[1.4rem] md:text-[length:clamp(1.25rem,min(2.6vw,4.2vh),2.75rem)] leading-[1.25] text-[#e1e3de] font-serif tracking-wide text-pretty">
            {aboutWords.map(({ word, bold }, i) => (
              <span key={i}>
                <span className={`about-word inline-block will-change-[opacity,transform]${bold ? ' font-extrabold' : ''}`}>{word}</span>
                {i < aboutWords.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>
      </div>

    </section>
  );
}
