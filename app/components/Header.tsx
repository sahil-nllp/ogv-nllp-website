'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import clsx from 'clsx';
import { navLinks, siteConfig } from '../lib/site-config';
import ParticleText from './ui/ParticleText';

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const headerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname() ?? '/';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Entrance animation drops the pill from top
    gsap.fromTo(
      headerRef.current,
      { y: -100, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out', delay: 0.5 }
    );
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 w-[92%] md:w-auto">
        <header
          ref={headerRef}
          id="main-header"
          className="group/header flex items-center justify-between md:justify-center gap-8 md:gap-12 px-2 py-2 md:px-4 md:py-2.5 transition-colors duration-700 bg-[#e1e3de]/5 [&.theme-light]:bg-[#0c0d0c]/5 backdrop-blur-2xl border border-[#e1e3de]/10 [&.theme-light]:border-[#0c0d0c]/10 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.5)] [&.theme-light]:shadow-[0_8px_32px_rgba(0,0,0,0.05)]"
        >
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label={`${siteConfig.name} home`}
            className="text-[#e1e3de] group-[.theme-light]/header:text-[#0c0d0c] font-extrabold tracking-tight text-xl transition-colors duration-700 pl-4 md:pl-6 outline-none rounded-full focus-visible:ring-2 focus-visible:ring-emerald-400/60"
          >
            {/* The wordmark in dots: the hidden text keeps the header's size, the canvas draws over it.
                The landing intro flies its word into this spot (data-intro-target). */}
            <span data-intro-target className="relative inline-block">
              <span aria-hidden="true" className="invisible">{siteConfig.name}</span>
              <ParticleText
                text={siteConfig.name}
                width={112}
                height={56}
                fontSize={20}
                letterSpacing="-0.025em"
                step={1.1}
                dot={0.5}
                repel={15}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              />
            </span>
          </Link>

          {/* Center Navigation Links - Hidden on Mobile (the menu sheet below takes over) */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-12">
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'group relative flex items-center justify-center whitespace-nowrap text-[10px] uppercase tracking-[0.2em] font-medium transition-colors duration-700',
                    active
                      ? 'text-[#e1e3de] group-[.theme-light]/header:text-[#0c0d0c]'
                      : 'text-stone-400 group-[.theme-light]/header:text-stone-600 hover:text-[#e1e3de] group-[.theme-light]/header:hover:text-[#0c0d0c]'
                  )}
                >
                  {/* Glass Droplet Pill: shown on hover, and always shown for the active route */}
                  <span
                    className={clsx(
                      'absolute -inset-x-5 -inset-y-3 z-0 bg-[#e1e3de]/10 group-[.theme-light]/header:bg-[#0c0d0c]/5 border border-[#e1e3de]/20 group-[.theme-light]/header:border-[#0c0d0c]/10 backdrop-blur-xl rounded-full origin-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_8px_16px_rgba(0,0,0,0.2)] group-[.theme-light]/header:shadow-none',
                      active
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100'
                    )}
                  />

                  {/* Text */}
                  <span className="relative z-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[1px]">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: the contact page, plus the menu button on mobile */}
          <div className="flex flex-shrink-0 items-center gap-1.5 z-20">
            <Link
              href="/contact"
              className="flex items-center justify-center text-[10px] uppercase tracking-[0.2em] text-[#0c0d0c] group-[.theme-light]/header:text-[#e1e3de] bg-[#e1e3de] group-[.theme-light]/header:bg-[#0c0d0c] font-bold rounded-full hover:scale-105 active:scale-95 transition-all duration-700 px-6 py-2.5 md:px-8 md:py-3.5"
              style={{ letterSpacing: '0.2em' }} // letter spacing forces right gap
            >
              <span style={{ transform: 'translateX(2px)' }}>CONTACT</span>
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
              className="md:hidden grid h-10 w-10 place-items-center rounded-full text-[#e1e3de] group-[.theme-light]/header:text-[#0c0d0c] transition-[background-color,color,transform] duration-300 hover:bg-[#e1e3de]/10 group-[.theme-light]/header:hover:bg-[#0c0d0c]/5 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              <span aria-hidden="true" className="flex w-[18px] flex-col gap-[5px]">
                <span className="h-[1.5px] w-full rounded-full bg-current" />
                <span className="h-[1.5px] w-2/3 self-end rounded-full bg-current" />
              </span>
            </button>
          </div>
        </header>
      </div>

      {menuOpen && createPortal(<MobileMenu pathname={pathname} onClose={closeMenu} />, document.body)}
    </>
  );
}

// Full-screen menu for phones: the four pages set large, then the two ways to get in touch
function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      data-lenis-prevent
      className="nav-sheet fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-[#0c0d0c] text-[#e1e3de] md:hidden"
    >
      <div className="mx-auto mt-8 flex w-[92%] items-center justify-between rounded-full border border-[#e1e3de]/10 bg-[#e1e3de]/5 px-2 py-2">
        <Link href="/" onClick={onClose} aria-label={`${siteConfig.name} home`} className="pl-4 text-xl font-extrabold tracking-tight">
          {/* Same dotted wordmark as the header bar; the sheet is always dark, so the ink is fixed */}
          <span className="relative inline-block">
            <span aria-hidden="true" className="invisible">{siteConfig.name}</span>
            <ParticleText
              text={siteConfig.name}
              width={112}
              height={56}
              fontSize={20}
              letterSpacing="-0.025em"
              step={1.1}
              dot={0.5}
              repel={15}
              color="rgb(225, 227, 222)"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          </span>
        </Link>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="grid h-10 w-10 place-items-center rounded-full transition-[background-color,transform] duration-300 hover:bg-[#e1e3de]/10 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <nav aria-label="Primary" className="mt-14 px-[8%]">
        <ol className="border-t border-[#e1e3de]/10">
          {navLinks.map((link, i) => {
            const active = isActivePath(pathname, link.href);
            return (
              <li key={link.href} className="nav-sheet-item border-b border-[#e1e3de]/10" style={{ animationDelay: `${0.06 + i * 0.05}s` }}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className="group flex items-center justify-between gap-4 py-5 outline-none focus-visible:text-[#7fbf8e]"
                >
                  <span className={clsx('font-serif text-4xl tracking-tight transition-colors duration-300', active ? 'text-[#e1e3de]' : 'text-[#e1e3de]/70 group-active:text-[#e1e3de]')}>
                    {link.label}
                  </span>
                  {active ? (
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#7fbf8e] shadow-[0_0_10px_rgb(127_191_142/0.7)]" />
                  ) : (
                    <span aria-hidden="true" className="text-lg text-[#e1e3de]/30 transition-transform duration-300 group-active:translate-x-1">→</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="nav-sheet-item mt-auto grid gap-3 px-[8%] pb-10 pt-12" style={{ animationDelay: '0.3s' }}>
        <Link
          href="/contact"
          onClick={onClose}
          className="flex items-center justify-between rounded-2xl bg-[#e1e3de] px-6 py-4 text-sm font-medium text-[#0c0d0c] active:scale-[0.98] transition-transform"
        >
          Start a venture
          <span aria-hidden="true">→</span>
        </Link>
        {siteConfig.whatsappNumber && (
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-[#e1e3de]/15 px-6 py-4 text-sm font-medium active:scale-[0.98] transition-transform"
          >
            Message us on WhatsApp
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </div>
  );
}
