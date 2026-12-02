'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Footer from '../components/Footer';
import { siteConfig } from '../lib/site-config';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────
// Content (copy per handoff brief §10)
// ─────────────────────────────────────────────

const pathways = [
  {
    id: '01',
    label: '01 // 100% OGV-FUNDED',
    copy: 'Full technical, digital, and operational venture plumbing underwritten entirely by OGV for high-impact social initiatives starting with zero backing.',
  },
  {
    id: '02',
    label: '02 // PAY WHAT YOU CAN AFFORD',
    copy: 'Accessible, sliding-scale technical execution designed so early-stage charities and social enterprises never get rate-limited by agency fees.',
  },
];

const impactVentures = [
  {
    id: '01',
    tag: 'IMPACT 01 // CHARITIES',
    title: '100% Collective',
    url: 'https://100pc.org.au/',
    domain: '100pc.org.au',
    copy: 'Plumbing the digital storefront and transparent operating model for an Australian not-for-profit social enterprise directing 100% of net profits from everyday essentials to frontline Australian charities.',
    glow: 'from-emerald-400/25',
  },
  {
    id: '02',
    tag: 'IMPACT 02 // MENTAL HEALTH',
    title: 'Sheets & Giggles',
    url: 'https://sheetsandgiggles.com.au/',
    domain: 'sheetsandgiggles.com.au',
    copy: 'Building the e-commerce and brand infrastructure for a purpose-led consumer venture turning sustainable everyday wash essentials into ongoing support and awareness for mental health.',
    glow: 'from-sky-400/20',
  },
  {
    id: '03',
    tag: 'IMPACT 03 // DOMESTIC VIOLENCE',
    title: 'Dee Doe',
    url: 'https://www.deedoe.com.au/',
    domain: 'deedoe.com.au',
    copy: 'Deploying a trauma-informed advocacy platform and memoir launch hub—complete with integrated crisis-support signposting and instant Quick Exit safety architecture for domestic violence awareness.',
    glow: 'from-violet-400/20',
  },
];

const ventureTypes = [
  'Registered Charity',
  'Not-for-Profit',
  'Social Enterprise',
  'Early-Stage Initiative / Idea',
  'Other',
] as const;

const supportPathways = [
  '100% OGV-Funded Venture',
  'Pay What You Can Afford',
  "Unsure — Let's Discuss",
] as const;

// ─────────────────────────────────────────────
// Form model & validation
// ─────────────────────────────────────────────

type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  ventureType: string;
  pathway: string;
  problem: string;
  impact: string;
  background: string;
  linkedin: string;
};

type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

const initialValues: FormValues = {
  fullName: '',
  email: '',
  phone: '',
  ventureType: '',
  pathway: '',
  problem: '',
  impact: '',
  background: '',
  linkedin: '',
};

// Order matters: used to focus the first invalid field on submit.
const fieldOrder: FieldName[] = [
  'fullName',
  'email',
  'phone',
  'ventureType',
  'pathway',
  'problem',
  'impact',
  'background',
  'linkedin',
];

// The DOM id that should receive focus for each field.
const focusTarget: Record<FieldName, string> = {
  fullName: 'si-fullName',
  email: 'si-email',
  phone: 'si-phone',
  ventureType: 'si-ventureType-0',
  pathway: 'si-pathway-0',
  problem: 'si-problem',
  impact: 'si-impact',
  background: 'si-background',
  linkedin: 'si-linkedin',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normaliseUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(normaliseUrl(value));
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.');
  } catch {
    return false;
  }
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.fullName.trim()) errors.fullName = 'Please enter your full name.';

  if (!values.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Please enter a valid email address, e.g. name@example.org.';

  if (!values.ventureType) errors.ventureType = 'Please select the type of venture.';
  if (!values.pathway) errors.pathway = 'Please select the support pathway you are requesting.';

  if (!values.problem.trim()) errors.problem = 'Please tell us what problem you are addressing.';
  if (!values.impact.trim()) errors.impact = 'Please describe who benefits and the impact it will create.';

  if (values.linkedin.trim() && !isValidUrl(values.linkedin))
    errors.linkedin = 'Please enter a valid URL, e.g. https://www.linkedin.com/in/your-name.';

  return errors;
}

function buildEmailBody(values: FormValues): string {
  const orNone = (v: string) => v.trim() || 'Not provided';
  return [
    'SOCIAL IMPACT APPLICATION — OGV',
    '',
    '1. FOUNDER NAME & CONTACT DETAILS',
    `Full Name: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    `Phone / WhatsApp: ${orNone(values.phone)}`,
    '',
    '2. TYPE OF VENTURE',
    values.ventureType,
    '',
    '3. SUPPORT PATHWAY REQUESTED',
    values.pathway,
    '',
    '4. WHAT PROBLEM ARE YOU ADDRESSING?',
    values.problem.trim(),
    '',
    '5. SOCIETAL IMPACT',
    values.impact.trim(),
    '',
    '6. BRIEF WORK & BACKGROUND HISTORY',
    orNone(values.background),
    `LinkedIn: ${values.linkedin.trim() ? normaliseUrl(values.linkedin) : 'Not provided'}`,
  ].join('\n');
}

function buildMailto(values: FormValues): string {
  const subject = `Social Impact Application — ${values.fullName.trim()}`;
  return `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    buildEmailBody(values),
  )}`;
}

// ─────────────────────────────────────────────
// Shared styles
// ─────────────────────────────────────────────

const labelClass = 'block font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/60 mb-3';
const inputBase =
  'block w-full bg-[#0c0d0c]/60 border rounded-xl px-4 py-3.5 text-base text-[#e1e3de] placeholder:text-[#e1e3de]/25 outline-none transition-colors duration-300 focus-visible:border-[#e1e3de]/60 focus-visible:ring-2 focus-visible:ring-emerald-400/40';
const inputOk = 'border-[#e1e3de]/10 hover:border-[#e1e3de]/25';
const inputBad = 'border-rose-400/60';

function OptionalTag() {
  return <span className="ml-2 normal-case tracking-normal text-[#e1e3de]/35">(optional)</span>;
}

function RequiredTag() {
  return (
    <span className="ml-1 text-emerald-400/80" aria-hidden="true">
      *
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm text-rose-300">
      {message}
    </p>
  );
}

function PillGroup({
  name,
  legend,
  options,
  value,
  error,
  onChange,
}: {
  name: 'ventureType' | 'pathway';
  legend: ReactNode;
  options: readonly string[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const errorId = `si-${name}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined} aria-required="true">
      <legend className={labelClass}>{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option, i) => (
          <label key={option} htmlFor={`si-${name}-${i}`} className="relative cursor-pointer">
            <input
              type="radio"
              id={`si-${name}-${i}`}
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span
              className={`inline-flex items-center rounded-full border px-4 py-2.5 text-sm transition-colors duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#121312] peer-checked:border-[#e1e3de] peer-checked:bg-[#e1e3de] peer-checked:text-[#0c0d0c] ${
                error
                  ? 'border-rose-400/50 text-[#e1e3de]/80'
                  : 'border-[#e1e3de]/15 text-[#e1e3de]/80 hover:border-[#e1e3de]/40 hover:text-[#e1e3de]'
              }`}
            >
              {option}
            </span>
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────

export default function SocialImpactPage() {
  const containerRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const pathwaysRef = useRef<HTMLDivElement>(null);
  const venturesHeaderRef = useRef<HTMLDivElement>(null);
  const venturesGridRef = useRef<HTMLDivElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero entrance
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current.children,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.2 },
        );
      }

      // Pathway strip
      if (pathwaysRef.current) {
        gsap.fromTo(
          pathwaysRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: { trigger: pathwaysRef.current, start: 'top 85%', toggleActions: 'play none none none' },
          },
        );
      }

      // Ventures header + cards
      if (venturesHeaderRef.current) {
        gsap.fromTo(
          venturesHeaderRef.current,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: venturesHeaderRef.current, start: 'top 80%', toggleActions: 'play none none none' },
          },
        );
      }
      if (venturesGridRef.current) {
        gsap.fromTo(
          venturesGridRef.current.children,
          { opacity: 0, y: 30, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: { trigger: venturesGridRef.current, start: 'top 80%', toggleActions: 'play none none none' },
          },
        );
      }

      // Form section
      if (formSectionRef.current) {
        gsap.fromTo(
          formSectionRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: { trigger: formSectionRef.current, start: 'top 80%', toggleActions: 'play none none none' },
          },
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Move focus to the confirmation once the email client has been opened.
  useEffect(() => {
    if (submitted) confirmationRef.current?.focus();
  }, [submitted]);

  const setField = (name: FieldName, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // After the first submit attempt, re-validate live so errors clear as they are fixed.
    if (attempted) setErrors(validate(next));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setAttempted(true);

    const firstInvalid = fieldOrder.find((name) => nextErrors[name]);
    if (firstInvalid) {
      document.getElementById(focusTarget[firstInvalid])?.focus();
      return;
    }

    window.location.href = buildMailto(values);
    setSubmitted(true);
  };

  const errorCount = Object.keys(errors).length;

  // Helpers for text inputs/textareas
  const describedBy = (name: FieldName, hintId?: string) =>
    [hintId, errors[name] ? `si-${name}-error` : undefined].filter(Boolean).join(' ') || undefined;
  const fieldClass = (name: FieldName) => `${inputBase} ${errors[name] ? inputBad : inputOk}`;

  return (
    <main
      ref={containerRef}
      className="relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-hidden pt-32 md:pt-40 pb-4 flex flex-col items-center"
    >
      {/* Background Ambient Glows */}
      <div className="absolute top-0 right-0 w-[80vw] h-[80vw] -translate-y-1/2 translate-x-1/3 rounded-full bg-[#fdf5cc]/[0.02] blur-[100px] pointer-events-none" />
      <div className="absolute top-[30%] left-0 w-[50vw] h-[50vw] -translate-x-1/2 rounded-full bg-emerald-400/[0.025] blur-[120px] pointer-events-none" />

      {/* ───────── A. Hero & Manifesto ───────── */}
      <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-20 md:pb-28 relative z-10">
        <div ref={heroRef} className="flex flex-col max-w-5xl">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <span className="w-2 h-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/60">
              SOCIAL IMPACT // VENTURES FOR GOOD
            </p>
          </div>

          <h1 className="font-serif text-[2.6rem] leading-[1.1] sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter mb-10 md:mb-14 break-words">
            <span className="italic font-light opacity-90">Plumbing ventures</span> for social good.
          </h1>

          <p className="text-lg md:text-xl text-[#e1e3de]/60 font-light leading-relaxed max-w-3xl">
            We don’t just plumb commercial digital ventures—we also architect and build ventures engineered for social
            good. Early-stage impact founders often face the steepest technical hurdles at the exact moment they have
            the least capital and support. To bridge that gap, OGV backs high-conviction social ventures from their
            infancy through two dedicated pathways:{' '}
            <strong className="font-medium text-[#e1e3de]">100% OGV-Funded Builds</strong> for qualifying initiatives,
            or flexible <strong className="font-medium text-[#e1e3de]">Pay-What-You-Can-Afford</strong> partnerships.
          </p>
        </div>
      </section>

      {/* ───────── B. Two Support Pathways ───────── */}
      <section
        aria-labelledby="si-pathways-heading"
        className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-24 md:pb-32 relative z-10"
      >
        <h2 id="si-pathways-heading" className="sr-only">
          Two support pathways
        </h2>
        <div ref={pathwaysRef} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {pathways.map((p) => (
            <div
              key={p.id}
              className="group relative rounded-3xl border border-stone-800 bg-[#121312] hover:bg-[#161816] transition-colors duration-500 overflow-hidden"
            >
              <div className="relative z-10 flex flex-col h-full p-8 md:p-12 gap-10 md:gap-16">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400/80">{p.label}</p>
                  <div className="w-8 h-8 relative flex items-center justify-center opacity-40 shrink-0" aria-hidden="true">
                    <div className="absolute w-full h-[1px] bg-[#e1e3de]" />
                    <div className="absolute h-full w-[1px] bg-[#e1e3de]" />
                  </div>
                </div>
                <p className="text-stone-300 text-base md:text-lg leading-relaxed max-w-xl">{p.copy}</p>
              </div>
              <div className="absolute -bottom-[50%] -right-[20%] w-[100%] aspect-square bg-stone-800/20 blur-[100px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
            </div>
          ))}
        </div>
      </section>

      {/* ───────── C. Featured Social Impact Ventures ───────── */}
      <section
        aria-labelledby="si-ventures-heading"
        className="w-full border-t border-stone-800 relative z-10"
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] py-24 md:py-32 flex flex-col gap-14 md:gap-20">
          <div ref={venturesHeaderRef} className="flex flex-col gap-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/50">
              Featured Social Impact Ventures
            </p>
            <h2
              id="si-ventures-heading"
              className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#e1e3de] tracking-tight"
            >
              <span className="italic font-light opacity-90">Impact ventures</span> in the field.
            </h2>
          </div>

          <div ref={venturesGridRef} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {impactVentures.map((v) => (
              <a
                key={v.id}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col rounded-3xl border border-stone-800 bg-[#121312] hover:bg-[#161816] hover:border-stone-700 transition-colors duration-500 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
              >
                {/* TODO(owner): replace with captured hero visual of the live site */}
                <div
                  className="relative m-3 mb-0 aspect-[16/10] rounded-2xl overflow-hidden border border-[#e1e3de]/[0.06] bg-gradient-to-br from-[#1a1c1a] via-[#121312] to-[#0c0d0c]"
                  aria-hidden="true"
                >
                  <div
                    className={`absolute -top-1/3 -left-1/4 w-[90%] aspect-square rounded-full bg-gradient-to-br ${v.glow} to-transparent blur-3xl opacity-70 group-hover:opacity-100 transition-opacity duration-700`}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(225,227,222,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(225,227,222,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
                  {/* Mock browser chrome */}
                  <div className="absolute top-0 inset-x-0 flex items-center gap-1.5 px-4 py-3 border-b border-[#e1e3de]/[0.06]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e1e3de]/20" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e1e3de]/20" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e1e3de]/20" />
                  </div>
                  <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 gap-3">
                    <span className="font-serif text-3xl sm:text-4xl text-[#e1e3de] tracking-tight leading-none transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                      {v.title}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/50">
                      {v.domain}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 flex flex-col flex-1 p-8 md:p-10 gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400/80">{v.tag}</p>
                    <span className="font-mono text-[10px] text-stone-600 tracking-widest">{v.id}</span>
                  </div>
                  <h3 className="font-serif text-2xl md:text-3xl text-[#e1e3de] leading-tight">{v.title}</h3>
                  <p className="text-stone-400 text-sm leading-relaxed">{v.copy}</p>
                  <span className="mt-auto pt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/70 group-hover:text-[#e1e3de] transition-colors">
                    Visit live site
                    <svg
                      className="w-3.5 h-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                    <span className="sr-only">(opens in a new tab)</span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── D. Qualification & Intake Form ───────── */}
      <section
        id="apply"
        aria-labelledby="si-apply-heading"
        className="w-full border-t border-stone-800 relative z-10 scroll-mt-32"
      >
        <div
          ref={formSectionRef}
          className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] py-24 md:py-32 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16"
        >
          {/* Intro */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="lg:sticky lg:top-32 flex flex-col">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/50 mb-4">
                Qualification &amp; Intake
              </p>
              <h2
                id="si-apply-heading"
                className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.1] mb-8"
              >
                <span className="italic font-light opacity-90">Apply</span> for a Funded Venture.
              </h2>
              <p className="text-lg text-[#e1e3de]/60 font-light leading-relaxed max-w-md">
                Building a venture for social good from the ground up? To apply for a fully OGV-funded build or a
                Pay-What-You-Can partnership, tell us what you’re solving below.
              </p>
            </div>
          </div>

          {/* Form card */}
          <div className="lg:col-span-7">
            <div className="relative w-full rounded-3xl border border-stone-800 bg-[#121312] p-6 sm:p-8 md:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#e1e3de]/20 to-transparent pointer-events-none" />

              {submitted ? (
                <div role="status" aria-live="polite" className="flex flex-col gap-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400/80">
                      Application drafted
                    </p>
                  </div>
                  <h3
                    ref={confirmationRef}
                    tabIndex={-1}
                    className="font-serif text-3xl md:text-4xl tracking-tight leading-tight outline-none"
                  >
                    <span className="italic font-light opacity-90">Almost there,</span> {values.fullName.trim()}.
                  </h3>
                  <p className="text-base md:text-lg text-[#e1e3de]/70 leading-relaxed">
                    We’ve opened your email client with your application pre-filled and addressed to{' '}
                    <span className="text-[#e1e3de]">{siteConfig.contactEmail}</span>. Please review it and press
                    send from there to complete your submission.
                  </p>
                  <p className="text-sm text-[#e1e3de]/50 leading-relaxed">
                    If your email client didn’t open, use the button below to try again, or email us directly at{' '}
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="underline underline-offset-4 decoration-[#e1e3de]/30 hover:text-[#e1e3de] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-sm"
                    >
                      {siteConfig.contactEmail}
                    </a>
                    .
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <a
                      href={buildMailto(values)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#e1e3de]/20 bg-[#e1e3de]/[0.05] font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-[#e1e3de]/10 hover:border-[#e1e3de]/40 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                    >
                      Reopen email
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-transparent font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/60 hover:text-[#e1e3de] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                    >
                      Edit application
                    </button>
                  </div>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-12">
                  <p className="text-xs text-[#e1e3de]/40">
                    Fields marked <span className="text-emerald-400/80">*</span> are required.
                  </p>

                  {/* 1. Founder Name & Contact Details */}
                  <fieldset className="flex flex-col gap-6">
                    <legend className="font-serif text-xl md:text-2xl text-[#e1e3de] mb-6">
                      Founder Name &amp; Contact Details
                    </legend>

                    <div>
                      <label htmlFor="si-fullName" className={labelClass}>
                        Full Name
                        <RequiredTag />
                      </label>
                      <input
                        id="si-fullName"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.fullName}
                        onChange={(e) => setField('fullName', e.target.value)}
                        aria-invalid={errors.fullName ? true : undefined}
                        aria-describedby={describedBy('fullName')}
                        className={fieldClass('fullName')}
                      />
                      <FieldError id="si-fullName-error" message={errors.fullName} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="si-email" className={labelClass}>
                          Email
                          <RequiredTag />
                        </label>
                        <input
                          id="si-email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          required
                          value={values.email}
                          onChange={(e) => setField('email', e.target.value)}
                          aria-invalid={errors.email ? true : undefined}
                          aria-describedby={describedBy('email')}
                          className={fieldClass('email')}
                        />
                        <FieldError id="si-email-error" message={errors.email} />
                      </div>

                      <div>
                        <label htmlFor="si-phone" className={labelClass}>
                          Phone / WhatsApp
                          <OptionalTag />
                        </label>
                        <input
                          id="si-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={values.phone}
                          onChange={(e) => setField('phone', e.target.value)}
                          aria-describedby={describedBy('phone')}
                          className={fieldClass('phone')}
                        />
                        <FieldError id="si-phone-error" message={errors.phone} />
                      </div>
                    </div>
                  </fieldset>

                  {/* 2. Type of Venture */}
                  <PillGroup
                    name="ventureType"
                    legend={
                      <>
                        Type of Venture
                        <RequiredTag />
                      </>
                    }
                    options={ventureTypes}
                    value={values.ventureType}
                    error={errors.ventureType}
                    onChange={(v) => setField('ventureType', v)}
                  />

                  {/* 3. Support Pathway Requested */}
                  <PillGroup
                    name="pathway"
                    legend={
                      <>
                        Support Pathway Requested
                        <RequiredTag />
                      </>
                    }
                    options={supportPathways}
                    value={values.pathway}
                    error={errors.pathway}
                    onChange={(v) => setField('pathway', v)}
                  />

                  {/* 4. Problem */}
                  <div>
                    <label htmlFor="si-problem" className={labelClass}>
                      What Problem Are You Addressing?
                      <RequiredTag />
                    </label>
                    <textarea
                      id="si-problem"
                      name="problem"
                      rows={5}
                      required
                      value={values.problem}
                      onChange={(e) => setField('problem', e.target.value)}
                      aria-invalid={errors.problem ? true : undefined}
                      aria-describedby={describedBy('problem')}
                      className={`${fieldClass('problem')} resize-y min-h-[8rem]`}
                    />
                    <FieldError id="si-problem-error" message={errors.problem} />
                  </div>

                  {/* 5. Societal Impact */}
                  <div>
                    <label htmlFor="si-impact" className={labelClass}>
                      Societal Impact
                      <RequiredTag />
                    </label>
                    <p id="si-impact-hint" className="-mt-1 mb-3 text-sm text-[#e1e3de]/50">
                      Who benefits from this venture, and what impact will it create?
                    </p>
                    <textarea
                      id="si-impact"
                      name="impact"
                      rows={5}
                      required
                      value={values.impact}
                      onChange={(e) => setField('impact', e.target.value)}
                      aria-invalid={errors.impact ? true : undefined}
                      aria-describedby={describedBy('impact', 'si-impact-hint')}
                      className={`${fieldClass('impact')} resize-y min-h-[8rem]`}
                    />
                    <FieldError id="si-impact-error" message={errors.impact} />
                  </div>

                  {/* 6. Brief Work & Background History */}
                  <fieldset className="flex flex-col gap-6">
                    <legend className="font-serif text-xl md:text-2xl text-[#e1e3de] mb-6">
                      Brief Work &amp; Background History
                    </legend>
                    <div>
                      <label htmlFor="si-background" className={labelClass}>
                        Work &amp; Background
                        <OptionalTag />
                      </label>
                      <textarea
                        id="si-background"
                        name="background"
                        rows={4}
                        value={values.background}
                        onChange={(e) => setField('background', e.target.value)}
                        aria-describedby={describedBy('background')}
                        className={`${fieldClass('background')} resize-y min-h-[7rem]`}
                      />
                      <FieldError id="si-background-error" message={errors.background} />
                    </div>
                    <div>
                      <label htmlFor="si-linkedin" className={labelClass}>
                        LinkedIn URL
                        <OptionalTag />
                      </label>
                      <input
                        id="si-linkedin"
                        name="linkedin"
                        type="url"
                        inputMode="url"
                        autoComplete="url"
                        placeholder="https://www.linkedin.com/in/your-name"
                        value={values.linkedin}
                        onChange={(e) => setField('linkedin', e.target.value)}
                        aria-invalid={errors.linkedin ? true : undefined}
                        aria-describedby={describedBy('linkedin')}
                        className={fieldClass('linkedin')}
                      />
                      <FieldError id="si-linkedin-error" message={errors.linkedin} />
                    </div>
                  </fieldset>

                  {/* Submit */}
                  <div className="flex flex-col gap-4">
                    {attempted && errorCount > 0 && (
                      <p role="alert" className="text-sm text-rose-300">
                        Please review the {errorCount === 1 ? 'highlighted field' : `${errorCount} highlighted fields`}{' '}
                        above.
                      </p>
                    )}
                    <button
                      type="submit"
                      className="group relative flex items-center justify-between gap-4 w-full px-6 sm:px-8 py-4 rounded-xl overflow-hidden border border-[#e1e3de]/20 bg-[#e1e3de]/[0.05] transition-all duration-500 hover:bg-[#e1e3de]/10 hover:border-[#e1e3de]/40 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121312]"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                      <span className="relative z-10 font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#e1e3de] text-left">
                        SUBMIT IMPACT APPLICATION
                      </span>
                      <span
                        aria-hidden="true"
                        className="relative z-10 text-[#e1e3de] transition-transform duration-500 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </button>
                    <p className="text-center font-mono text-[8px] uppercase tracking-widest text-[#e1e3de]/30 pt-2">
                      Submitting opens your email client with your application ready to send
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Global Footer */}
      <div className="relative z-20 w-full mt-auto">
        <Footer />
      </div>
    </main>
  );
}
