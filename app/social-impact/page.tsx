'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Image from 'next/image';
import Footer from '../components/Footer';
import EmailVerifyCode, { EmailVerifyBadge, useEmailVerification, useFormSubmit } from '../components/forms/EmailVerify';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────
// Content (copy per handoff brief §10)
// ─────────────────────────────────────────────

const pathways = [
  {
    id: '01',
    title: '100% OGV-funded',
    copy: 'Full technical, digital, and operational venture plumbing underwritten entirely by OGV for high-impact social initiatives starting with zero backing.',
  },
  {
    id: '02',
    title: 'Pay what you can afford',
    copy: 'Accessible, sliding-scale technical execution designed so early-stage charities and social enterprises never get rate-limited by agency fees.',
  },
];

const impactVentures = [
  {
    id: '01',
    tag: 'Charities',
    title: '100% Collective',
    url: 'https://100pc.org.au/',
    domain: '100pc.org.au',
    copy: 'Plumbing the digital storefront and transparent operating model for an Australian not-for-profit social enterprise directing 100% of net profits from everyday essentials to frontline Australian charities.',
    shot: '/assets/impact/100pc.webp',
  },
  {
    id: '02',
    tag: 'Mental health',
    title: 'Sheets & Giggles',
    url: 'https://sheetsandgiggles.com.au/',
    domain: 'sheetsandgiggles.com.au',
    copy: 'Building the e-commerce and brand infrastructure for a purpose-led consumer venture turning sustainable everyday wash essentials into ongoing support and awareness for mental health.',
    shot: '/assets/impact/sheets-and-giggles.webp',
  },
  {
    id: '03',
    tag: 'Domestic violence',
    title: 'Dee Doe',
    url: 'https://www.deedoe.com.au/',
    domain: 'deedoe.com.au',
    copy: 'Deploying a trauma-informed advocacy platform and memoir launch hub—complete with integrated crisis-support signposting and instant Quick Exit safety architecture for domestic violence awareness.',
    shot: '/assets/impact/dee-doe.webp',
  },
  {
    id: '04',
    tag: 'Public safety',
    title: 'Argus Tradecraft',
    url: 'https://argustradecraft.com.au/',
    domain: 'argustradecraft.com.au',
    copy: 'Plumbing the secure digital front door for an Australian OSINT training venture—equipping national security, law enforcement and investigative teams to geolocate imagery without ever exposing sensitive material, backed by sovereign-hosted sessions and government-ready procurement.',
    shot: '/assets/impact/argus-tradecraft.webp',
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

// The form runs in three short steps; each lists the fields it validates before moving on.
const steps: { id: string; title: string; hint: string; fields: FieldName[] }[] = [
  { id: 'you', title: 'About you', hint: 'Name and how to reach you', fields: ['fullName', 'email', 'phone', 'linkedin'] },
  { id: 'venture', title: 'Your venture', hint: 'What it is and the support you need', fields: ['ventureType', 'pathway'] },
  { id: 'impact', title: 'Problem & impact', hint: 'What you are solving, and for whom', fields: ['problem', 'impact', 'background'] },
];

const pickErrors = (all: FormErrors, fields: FieldName[]): FormErrors =>
  Object.fromEntries(fields.filter((name) => all[name]).map((name) => [name, all[name]]));

// ─────────────────────────────────────────────
// Shared styles
// ─────────────────────────────────────────────

const labelClass = 'block text-sm font-medium text-[#e1e3de]/80 mb-2.5';
const inputBase =
  'block w-full bg-[#0c0d0c]/60 border rounded-xl px-4 py-3.5 text-base text-[#e1e3de] placeholder:text-[#e1e3de]/25 outline-none transition-colors duration-300 focus-visible:border-[#e1e3de]/60 focus-visible:ring-2 focus-visible:ring-emerald-400/40';
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-medium transition-[background-color,border-color,color,transform] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121312] active:scale-[0.98]';
const btnPrimary = `${btnBase} bg-[#e1e3de] text-[#0c0d0c] hover:bg-white`;
const btnGhost = `${btnBase} border border-[#e1e3de]/15 text-[#e1e3de]/80 hover:border-[#e1e3de]/40 hover:text-[#e1e3de]`;
const inputOk = 'border-[#e1e3de]/10 hover:border-[#e1e3de]/25';
const inputBad = 'border-rose-400/60';

function OptionalTag() {
  return <span className="ml-1.5 font-normal text-[#e1e3de]/40">(optional)</span>;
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
            {/* Styled from the selected state itself, so hover never fights it */}
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#121312] ${
                value === option
                  ? 'border-[#7fbf8e] bg-[#7fbf8e]/[0.14] text-[#e1e3de]'
                  : error
                    ? 'border-rose-400/50 text-[#e1e3de]/80 hover:text-[#e1e3de]'
                    : 'border-[#e1e3de]/15 text-[#e1e3de]/80 hover:border-[#e1e3de]/40 hover:text-[#e1e3de]'
              }`}
            >
              {value === option && (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 -ml-1 text-[#7fbf8e]" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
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
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const stepMoved = useRef(false);

  const [values, setValues] = useState<FormValues>(initialValues);
  const verify = useEmailVerification(values.email);
  const form = useFormSubmit('impact');
  const submitted = form.done;
  const [errors, setErrors] = useState<FormErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const isLastStep = step === steps.length - 1;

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

  // After a step change, move focus to the new step's heading (not on first render).
  useEffect(() => {
    if (!stepMoved.current) return;
    stepHeadingRef.current?.focus({ preventScroll: true });
    const top = stepHeadingRef.current?.closest('form')?.getBoundingClientRect().top ?? 0;
    if (top < 80) window.scrollBy({ top: top - 140, behavior: 'smooth' });
  }, [step]);

  const setField = (name: FieldName, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // After a failed attempt, re-validate the current step live so errors clear as they are fixed.
    if (attempted) setErrors(pickErrors(validate(next), steps[step].fields));
  };

  const goToStep = (i: number) => {
    stepMoved.current = true;
    setAttempted(false);
    setErrors({});
    setStep(i);
    setMaxStep((m) => Math.max(m, i));
  };

  const showErrors = (nextErrors: FormErrors) => {
    setErrors(nextErrors);
    setAttempted(true);
    const firstInvalid = fieldOrder.find((name) => nextErrors[name]);
    if (firstInvalid) document.getElementById(focusTarget[firstInvalid])?.focus();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const all = validate(values);
    // The email must be verified (inline, with the emailed code) before leaving the first step
    if (!all.email && !verify.verified) {
      all.email = 'Please verify your email: enter the code we emailed you.';
      if (verify.status === 'idle') verify.sendCode();
    }
    const stepErrors = pickErrors(all, steps[step].fields);
    if (Object.keys(stepErrors).length) return showErrors(stepErrors);

    if (!isLastStep) return goToStep(step + 1);

    // Last step: anything still missing from an earlier step sends the founder back to it.
    const earlier = steps.findIndex((st) => Object.keys(pickErrors(all, st.fields)).length);
    if (earlier !== -1) {
      goToStep(earlier);
      requestAnimationFrame(() => showErrors(pickErrors(all, steps[earlier].fields)));
      return;
    }

    if (form.busy) return;
    form.submit(
      {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        linkedin: values.linkedin.trim() ? normaliseUrl(values.linkedin) : '',
        ventureType: values.ventureType,
        pathway: values.pathway,
        problem: values.problem,
        impact: values.impact,
        background: values.background,
      },
      verify.proof,
      website,
    );
  };

  // A "please verify" error stops counting the moment the email is verified
  const verifyCleared = verify.verified && !!errors.email?.startsWith('Please verify');
  const errorCount = Object.keys(errors).length - (verifyCleared ? 1 : 0);

  // Helpers for text inputs/textareas
  const describedBy = (name: FieldName, hintId?: string) =>
    [hintId, errors[name] ? `si-${name}-error` : undefined].filter(Boolean).join(' ') || undefined;
  const fieldClass = (name: FieldName) => `${inputBase} ${errors[name] && !(name === 'email' && verifyCleared) ? inputBad : inputOk}`;

  return (
    <main
      ref={containerRef}
      className="relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-x-clip pt-32 md:pt-40 pb-4 flex flex-col items-center"
    >
      <style>{`
        @keyframes si-step-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .si-step { animation: si-step-in 420ms cubic-bezier(.2,.7,.2,1); }
        @media (prefers-reduced-motion: reduce) { .si-step { animation: none; } }
      `}</style>

      {/* Background Ambient Glows */}
      <div className="absolute top-0 right-0 w-[80vw] h-[80vw] -translate-y-1/2 translate-x-1/3 rounded-full bg-[#fdf5cc]/[0.02] blur-[100px] pointer-events-none" />
      <div className="absolute top-[30%] left-0 w-[50vw] h-[50vw] -translate-x-1/2 rounded-full bg-emerald-400/[0.025] blur-[120px] pointer-events-none" />

      {/* ───────── A. Hero & Manifesto ───────── */}
      <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] pb-20 md:pb-28 relative z-10">
        <div ref={heroRef} className="flex flex-col max-w-5xl">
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
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-3xl md:text-4xl tracking-tight text-[#e1e3de]">{p.title}</h3>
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
            <h2
              id="si-ventures-heading"
              className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#e1e3de] tracking-tight"
            >
              <span className="italic font-light opacity-90">Impact ventures</span> in the field.
            </h2>
          </div>

          <div ref={venturesGridRef} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
            {impactVentures.map((v) => (
              <a
                key={v.id}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col rounded-3xl border border-stone-800 bg-[#121312] hover:bg-[#161816] hover:border-stone-700 transition-colors duration-500 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
              >
                {/* The live site's homepage, captured at 1440x900, in a browser frame */}
                <div className="relative m-3 mb-0 rounded-2xl overflow-hidden border border-[#e1e3de]/[0.08] bg-[#0c0d0c]">
                  <div className="flex items-center gap-3 px-3.5 py-2.5 border-b border-[#e1e3de]/[0.06] bg-[#161816]" aria-hidden="true">
                    <span className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#e1e3de]/15" />
                      <span className="w-2 h-2 rounded-full bg-[#e1e3de]/15" />
                      <span className="w-2 h-2 rounded-full bg-[#e1e3de]/15" />
                    </span>
                    <span className="flex-1 truncate rounded-md bg-[#0c0d0c]/70 px-3 py-1 text-center text-[11px] text-[#e1e3de]/45">
                      {v.domain}
                    </span>
                    <span className="w-[38px]" />
                  </div>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={v.shot}
                      alt={`The ${v.title} homepage at ${v.domain}`}
                      fill
                      sizes="(min-width: 1280px) 23vw, (min-width: 768px) 46vw, 92vw"
                      className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div className="relative z-10 flex flex-col flex-1 p-8 md:p-10 xl:p-8 gap-4">
                  <span className="self-start rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200/90">
                    {v.tag}
                  </span>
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
          className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-[4vw] py-24 md:py-32 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16"
        >
          {/* Intro, with the steps listed on large screens */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="lg:sticky lg:top-32 flex flex-col">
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

              {!submitted && (
                <ol className="hidden lg:flex flex-col mt-12 max-w-sm border-l border-[#e1e3de]/10">
                  {steps.map((st, i) => {
                    const state = i === step ? 'current' : i <= maxStep ? 'done' : 'todo';
                    return (
                      <li key={st.id}>
                        <button
                          type="button"
                          onClick={() => goToStep(i)}
                          disabled={i > maxStep}
                          aria-current={state === 'current' ? 'step' : undefined}
                          className={`group -ml-px flex w-full items-center gap-4 border-l py-3.5 pl-5 text-left outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-r-md ${
                            state === 'current'
                              ? 'border-[#7fbf8e] text-[#e1e3de]'
                              : state === 'done'
                                ? 'border-transparent text-[#e1e3de]/60 hover:text-[#e1e3de]'
                                : 'border-transparent text-[#e1e3de]/30 cursor-default'
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums transition-colors duration-300 ${
                              state === 'current'
                                ? 'border-[#7fbf8e] bg-[#7fbf8e] text-[#0c0d0c]'
                                : state === 'done'
                                  ? 'border-[#7fbf8e]/50 text-[#7fbf8e]'
                                  : 'border-[#e1e3de]/15'
                            }`}
                          >
                            {state === 'done' && i !== step ? (
                              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ) : (
                              i + 1
                            )}
                          </span>
                          <span className="flex flex-col">
                            <span className="text-base">{st.title}</span>
                            <span className="text-sm text-[#e1e3de]/40">{st.hint}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>

          {/* Form card */}
          <div className="lg:col-span-7">
            <div className="relative w-full rounded-3xl border border-stone-800 bg-[#121312] p-6 sm:p-8 md:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#e1e3de]/20 to-transparent pointer-events-none" />

              {submitted ? (
                <div role="status" aria-live="polite" className="flex flex-col gap-6 py-4">
                  <span className="self-start rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200/90">
                    Application received
                  </span>
                  <h3
                    ref={confirmationRef}
                    tabIndex={-1}
                    className="font-serif text-3xl md:text-4xl tracking-tight leading-tight outline-none"
                  >
                    <span className="italic font-light opacity-90">Thank you,</span> {values.fullName.trim().split(/\s+/)[0]}.
                  </h3>
                  <p className="text-base md:text-lg text-[#e1e3de]/70 leading-relaxed">
                    Your email is confirmed and your application is with the OGV team. We&apos;ll reply to{' '}
                    <span className="text-[#e1e3de] break-all">{values.email.trim()}</span>; a receipt is already in your inbox.
                  </p>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} aria-busy={form.busy} className="flex flex-col gap-10">
                  {/* Honeypot: hidden from people, filled in by bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="si-website">Website</label>
                    <input id="si-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </div>
                  {/* Step header: segmented progress, with the step's name */}
                  <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-3 gap-2" aria-hidden="true">
                      {steps.map((st, i) => (
                        <div key={st.id} className="h-[3px] rounded-full bg-[#e1e3de]/10 overflow-hidden">
                          <div
                            className="h-full w-full origin-left rounded-full bg-[#7fbf8e] transition-transform duration-500 ease-out"
                            style={{ transform: `scaleX(${i <= step ? 1 : 0})` }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        className="font-serif text-2xl md:text-3xl tracking-tight text-[#e1e3de] outline-none"
                      >
                        {steps[step].title}
                      </h3>
                      <span className="shrink-0 text-sm text-[#e1e3de]/40 tabular-nums">
                        Step {step + 1} of {steps.length}
                      </span>
                    </div>
                  </div>

                  <div key={step} className="si-step flex flex-col gap-8">
                    {step === 0 && (
                      <>
                        <div>
                          <label htmlFor="si-fullName" className={labelClass}>
                            Full name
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
                            <div className="relative">
                            <input
                              id="si-email"
                              name="email"
                              type="email"
                              inputMode="email"
                              autoComplete="email"
                              required
                              value={values.email}
                              onChange={(e) => setField('email', e.target.value)}
                              onBlur={verify.onEmailBlur}
                              aria-invalid={errors.email ? true : undefined}
                              aria-describedby={describedBy('email')}
                              className={`${fieldClass('email')} pr-28`}
                            />
                              <EmailVerifyBadge v={verify} right="right-3" />
                            </div>
                            <FieldError id="si-email-error" message={verifyCleared ? undefined : errors.email} />
                            <EmailVerifyCode v={verify} email={values.email} id="si-email" />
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
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <PillGroup
                          name="ventureType"
                          legend={
                            <>
                              Type of venture
                              <RequiredTag />
                            </>
                          }
                          options={ventureTypes}
                          value={values.ventureType}
                          error={errors.ventureType}
                          onChange={(v) => setField('ventureType', v)}
                        />
                        <PillGroup
                          name="pathway"
                          legend={
                            <>
                              Support pathway requested
                              <RequiredTag />
                            </>
                          }
                          options={supportPathways}
                          value={values.pathway}
                          error={errors.pathway}
                          onChange={(v) => setField('pathway', v)}
                        />
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <div>
                          <label htmlFor="si-problem" className={labelClass}>
                            What problem are you addressing?
                            <RequiredTag />
                          </label>
                          <textarea
                            id="si-problem"
                            name="problem"
                            rows={4}
                            required
                            value={values.problem}
                            onChange={(e) => setField('problem', e.target.value)}
                            aria-invalid={errors.problem ? true : undefined}
                            aria-describedby={describedBy('problem')}
                            className={`${fieldClass('problem')} resize-y min-h-[6.5rem]`}
                          />
                          <FieldError id="si-problem-error" message={errors.problem} />
                        </div>

                        <div>
                          <label htmlFor="si-impact" className={labelClass}>
                            Societal impact
                            <RequiredTag />
                          </label>
                          <p id="si-impact-hint" className="-mt-1 mb-2.5 text-sm text-[#e1e3de]/50">
                            Who benefits from this venture, and what impact will it create?
                          </p>
                          <textarea
                            id="si-impact"
                            name="impact"
                            rows={4}
                            required
                            value={values.impact}
                            onChange={(e) => setField('impact', e.target.value)}
                            aria-invalid={errors.impact ? true : undefined}
                            aria-describedby={describedBy('impact', 'si-impact-hint')}
                            className={`${fieldClass('impact')} resize-y min-h-[6.5rem]`}
                          />
                          <FieldError id="si-impact-error" message={errors.impact} />
                        </div>

                        <div>
                          <label htmlFor="si-background" className={labelClass}>
                            Brief work &amp; background history
                            <OptionalTag />
                          </label>
                          <textarea
                            id="si-background"
                            name="background"
                            rows={3}
                            value={values.background}
                            onChange={(e) => setField('background', e.target.value)}
                            aria-describedby={describedBy('background')}
                            className={`${fieldClass('background')} resize-y min-h-[5rem]`}
                          />
                          <FieldError id="si-background-error" message={errors.background} />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-4">
                    {attempted && errorCount > 0 && (
                      <p role="alert" className="text-sm text-rose-300">
                        Please review the {errorCount === 1 ? 'highlighted field' : `${errorCount} highlighted fields`}{' '}
                        above.
                      </p>
                    )}
                    {form.error && (
                      <p role="alert" className="text-sm text-rose-300">
                        {form.error}
                      </p>
                    )}
                    <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3">
                      {step > 0 && (
                        <button type="button" onClick={() => goToStep(step - 1)} className={btnGhost}>
                          <span aria-hidden="true">←</span> Back
                        </button>
                      )}
                      <button type="submit" disabled={form.busy} className={`${btnPrimary} sm:ml-auto group disabled:opacity-60`}>
                        {isLastStep ? (form.busy ? 'Sending…' : 'Submit impact application') : 'Continue'}
                        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                          →
                        </span>
                      </button>
                    </div>
                    {isLastStep && (
                      <p className="text-xs text-[#e1e3de]/40 sm:text-right">
                        Your application goes straight to the OGV team.
                      </p>
                    )}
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
