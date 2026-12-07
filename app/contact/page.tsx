'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap } from 'gsap';
import Footer from '../components/Footer';
import EmailVerifyCode, { EmailVerifyBadge, useEmailVerification, useFormSubmit } from '../components/forms/EmailVerify';
import { siteConfig } from '../lib/site-config';

const labelClass = 'block font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/45 mb-2.5';
const fieldClass =
  'block w-full bg-transparent border-0 border-b border-[#e1e3de]/15 pb-3 pt-1 text-base md:text-lg text-[#e1e3de] placeholder:text-[#e1e3de]/25 outline-none transition-colors duration-300 hover:border-[#e1e3de]/30 focus:border-[#7fbf8e]';

function WhatsAppIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.250-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.260.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.430 9.430 0 0 1-1.45-5.03c0-5.21 4.25-9.46 9.48-9.46 2.53 0 4.9.99 6.7 2.78a9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.33 11.33 0 0 0 12.04.63C5.76.63.65 5.73.65 12c0 2 .52 3.96 1.52 5.69L.55 23.6l6.04-1.58a11.4 11.4 0 0 0 5.44 1.38h.01c6.28 0 11.39-5.1 11.39-11.37 0-3.04-1.18-5.9-3.33-8.05z" />
    </svg>
  );
}

export default function ContactPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState({ name: '', company: '', email: '', message: '' });
  const [website, setWebsite] = useState(''); // honeypot
  const verify = useEmailVerification(values.email);
  const form = useFormSubmit('contact');
  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.busy) return;
    if (!verify.verified) {
      if (verify.looksValid && verify.status === 'idle') verify.sendCode();
      form.setError(verify.looksValid ? 'Please verify your email: enter the code we emailed you.' : 'Please enter a valid email address.');
      document.getElementById('email')?.focus();
      return;
    }
    form.submit(values, verify.proof, website);
  };

  useEffect(() => {
    // Basic entrance animation for the page
    const ctx = gsap.context(() => {
      
      // Animate Left Column (Typography & Telemetry)
      if (leftColRef.current) {
        gsap.fromTo(leftColRef.current.children, 
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.2 }
        );
      }

      // Animate Right Column (The Form)
      if (rightColRef.current) {
         gsap.fromTo(rightColRef.current.children, 
          { opacity: 0, x: 20 },
          { opacity: 1, x: 0, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.4 }
        );
      }

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={containerRef} className="relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-hidden pt-32 pb-4 flex flex-col items-center">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-0 right-0 w-[80vw] h-[80vw] -translate-y-1/2 translate-x-1/3 rounded-full bg-[#fdf5cc]/[0.02] blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] translate-y-1/2 -translate-x-1/2 rounded-full bg-[#e1e3de]/[0.02] blur-[100px] pointer-events-none" />

      {/* Main Content Grid */}
<section className="flex-grow w-full max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-24 relative z-10 flex flex-col justify-center">        
<div className="grid w-full grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">          {/* Left Column - Monumental Text & Context */}
          <div ref={leftColRef} className="flex flex-col justify-center max-w-lg relative w-full pt-8 lg:pt-0">
            
            {/* Abstract Cross Decorator */}
             <div className="w-10 h-10 relative flex items-center justify-center opacity-40 mb-16 animate-[spin_20s_linear_infinite]">
                 <div className="absolute w-full h-[1px] bg-[#e1e3de] rounded-full" />
                 <div className="absolute h-full w-[1px] bg-[#e1e3de] rounded-full" />
             </div>

            <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[1.25] mb-12">
              Get in <br/> <span className="italic font-light opacity-90">Touch.</span>
            </h1>
            
            <p className="text-lg text-[#e1e3de]/60 font-light leading-relaxed mb-16">
              Start a conversation about venture plumbing, proprietary AI infrastructure, or non-dilutive capital pathways. 
            </p>

            {/* Telemetry Data Blocks */}
            <div className="flex flex-col gap-6 border-l border-[#e1e3de]/10 pl-6">
               <div id="whatsapp">
                 <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/40 mb-2">WhatsApp</p>
                 {siteConfig.whatsappNumber ? (
                   <div className="flex flex-col items-start gap-3">
                     <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-lg tracking-wide tabular-nums hover:text-white transition-colors duration-300">
                       {siteConfig.whatsappDisplay}
                     </a>
                     <a
                       href={siteConfig.whatsappUrl}
                       target="_blank"
                       rel="noopener noreferrer"
                       className="inline-flex items-center gap-2.5 rounded-full border border-[#e1e3de]/15 px-4 py-2 text-sm tracking-wide transition-colors duration-300 hover:border-[#7fbf8e]/60 hover:text-white"
                     >
                       <WhatsAppIcon className="h-4 w-4 text-[#7fbf8e]" />
                       Message us on WhatsApp
                     </a>
                   </div>
                 ) : (
                   <p className="inline-flex items-center gap-2.5 text-sm tracking-wide text-[#e1e3de]/55">
                     <WhatsAppIcon className="h-4 w-4 text-[#7fbf8e]/70" />
                     Business number coming soon
                   </p>
                 )}
               </div>
               <div>
                 <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e1e3de]/40 mb-1">Global Headquarters</p>
                 <p className="text-lg tracking-wide">Sydney, Australia</p>
               </div>
            </div>
          </div>

          {/* Right Column - The Glassmorphic Form */}
          <div ref={rightColRef} className="flex flex-col justify-center">
            
            {/* Form Container */}
            <div className="relative w-full max-w-lg mx-auto rounded-3xl border border-[#e1e3de]/10 bg-[#e1e3de]/[0.02] backdrop-blur-2xl p-8 md:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
              
              {/* Subtle inner top highlight */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#e1e3de]/20 to-transparent pointer-events-none" />

              {form.done ? (
                <div role="status" aria-live="polite" className="flex flex-col gap-6 py-2">
                  <span className="self-start rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200/90">Message sent</span>
                  <h3 className="font-serif text-3xl md:text-4xl tracking-tight leading-tight">
                    <span className="italic font-light opacity-90">Thanks,</span> {values.name.trim().split(/\s+/)[0]}.
                  </h3>
                  <p className="text-base text-[#e1e3de]/65 leading-relaxed">
                    Your email is confirmed and your message is with us. We&apos;ll reply to{' '}
                    <span className="text-[#e1e3de] break-all">{values.email.trim()}</span> soon; a receipt is in your inbox.
                  </p>
                </div>
              ) : (
              <form className="flex flex-col gap-9" onSubmit={onSubmit} aria-busy={form.busy}>

                 {/* Honeypot: hidden from people, filled in by bots */}
                 <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                   <label htmlFor="website">Website</label>
                   <input id="website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                 </div>

                 <div className="grid gap-9 sm:grid-cols-2 sm:gap-6">
                   <div>
                     <label htmlFor="identity" className={labelClass}>Full name</label>
                     <input type="text" id="identity" name="name" autoComplete="name" required maxLength={120} placeholder="Jane Citizen" value={values.name} onChange={set('name')} className={fieldClass} />
                   </div>
                   <div>
                     <label htmlFor="affiliation" className={labelClass}>Company</label>
                     <input type="text" id="affiliation" name="company" autoComplete="organization" required maxLength={160} placeholder="Where you work" value={values.company} onChange={set('company')} className={fieldClass} />
                   </div>
                 </div>

                 <div>
                   <label htmlFor="email" className={labelClass}>Email</label>
                   <div className="relative">
                     <input type="email" id="email" name="email" autoComplete="email" required maxLength={200} placeholder="you@company.com" value={values.email} onChange={set('email')} onBlur={verify.onEmailBlur} className={`${fieldClass} pr-28 ${verify.verified ? '!border-[#7fbf8e]/60' : ''}`} />
                     <EmailVerifyBadge v={verify} />
                   </div>
                   <EmailVerifyCode v={verify} email={values.email} id="email" />
                 </div>

                 <div>
                   <label htmlFor="message" className={labelClass}>Message</label>
                   <textarea
                     id="message"
                     rows={4}
                     required
                     maxLength={5000}
                     placeholder="What are you building, and where could OGV help?"
                     value={values.message}
                     onChange={set('message')}
                     className={`${fieldClass} resize-none leading-relaxed`}
                   />
                 </div>

                 <div className="flex flex-col gap-4 pt-2">
                   {form.error && !(verify.verified && form.error.startsWith('Please verify')) && (
                     <p role="alert" className="text-sm text-rose-300">{form.error}</p>
                   )}
                   <button
                     type="submit"
                     disabled={form.busy}
                     className="group flex w-full items-center justify-between rounded-full bg-[#e1e3de] px-7 py-4 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform,opacity] duration-300 hover:bg-white active:scale-[0.99] disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
                   >
                     {form.busy ? 'Sending…' : 'Send message'}
                     <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                   </button>
                   <p className="text-center text-xs text-[#e1e3de]/35">
                     Your details are only used to reply to you.
                   </p>
                 </div>

              </form>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* Reusing Global Footer layout */}
      <div className="relative z-20 w-full mt-auto">
         <Footer />
      </div>

    </main>
  );
}
