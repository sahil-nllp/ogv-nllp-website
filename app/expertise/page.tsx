import type { Metadata } from 'next';
import OperationalNodes from '../components/OperationalNodes';
import LifecycleNumerals from '../components/lifecycle/LifecycleNumerals';
import Footer from '../components/Footer';
import { siteConfig } from '../lib/site-config';

export const metadata: Metadata = {
  title: 'Expertise — OGV',
  description:
    'Core capabilities, the venture-plumbing lifecycle, proprietary AI and MCP infrastructure, and non-dilutive capital pathways: grants, tenders and R&D tax offsets.',
};

const aiCapabilities = [
  {
    tag: 'AI // 01',
    title: 'Proprietary AI workflows',
    copy: 'Bespoke, AI-native workflows engineered around how the venture actually operates, owned outright as defensible IP rather than rented through another licence.',
  },
  {
    tag: 'MCP // 02',
    title: 'Model Context Protocol servers',
    copy: 'MCP infrastructure that gives models governed, auditable access to the venture’s tools and data, so automation runs on live systems instead of exports and copy-paste.',
  },
  {
    tag: 'DATA // 03',
    title: 'Connected data & analytics',
    copy: 'Centralised, de-identified data pipelines and real-time dashboards that turn operational telemetry into decisions, benchmarked against baselines and peers.',
  },
  {
    tag: 'OPS // 04',
    title: 'Automation & compliance',
    copy: 'Pay, reconciliation and reporting automation with audit trails built in, delivering financial and regulatory compliance that holds up at scale.',
  },
];

const capitalPathways = [
  {
    id: '01',
    title: 'Grants',
    copy: 'We structure technical roadmaps, compliance architecture and commercial submissions so ventures are competitive for federal and state grant programs.',
  },
  {
    id: '02',
    title: 'Tenders',
    copy: 'We work alongside venture leaders beyond engineering, shaping solution design, delivery plans and evidence for government and enterprise tenders.',
  },
  {
    id: '03',
    title: 'R&D Tax Offsets',
    copy: 'We align core AI and proprietary software development with eligible experimental frameworks, helping partners capture R&D tax offsets and reinvest non-dilutive capital into growth.',
  },
];

export default function ExpertisePage() {
  return (
    <main className="relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-hidden">
      {/* Page Hero */}
      <section className="relative w-full px-[4vw] pt-44 md:pt-52 pb-24 md:pb-32">
        <div className="absolute top-0 right-1/4 w-[60vw] h-[60vw] -translate-y-1/2 rounded-full bg-[#fdf5cc]/[0.02] blur-[120px] pointer-events-none" />
        <div className="relative max-w-[1600px] mx-auto flex flex-col xl:flex-row xl:items-end justify-between gap-12">
          <div>
            <span className="font-mono text-xs tracking-[0.3em] uppercase opacity-50 mb-6 block">Expertise // Venture Plumbing</span>
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl tracking-tighter leading-[1.05]">
              <span className="italic font-light opacity-90">Plumbing ventures</span>
              <br />
              from day one to scale.
            </h1>
          </div>
          <p className="max-w-md text-stone-400 text-sm md:text-base leading-relaxed text-balance">
            Venture architecture should never rate-limit ambition. OGV connects the technical systems, proprietary AI, compliance and capital pathways a venture needs, and builds them as one methodical foundation.
          </p>
        </div>
      </section>

      {/* Core Capabilities */}
      <OperationalNodes />

      {/* Venture Plumbing Lifecycle */}
      <LifecycleNumerals />

      {/* AI / MCP Infrastructure */}
      <section className="relative w-full px-[4vw] py-24 md:py-32 border-t border-stone-800">
        <div className="max-w-[1600px] mx-auto flex flex-col gap-16 md:gap-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-tight">
              AI &amp; MCP <span className="italic font-light opacity-90">Infrastructure</span>
            </h2>
            <p className="max-w-md text-stone-400 text-sm md:text-base leading-relaxed text-balance">
              We engineer proprietary AI into the core of the product. Models, tools and data are plumbed together through MCP, so every workflow is connected, governed and owned.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {aiCapabilities.map((item) => (
              <div
                key={item.tag}
                className="group relative rounded-3xl border border-stone-800 bg-[#121312] hover:bg-[#161816] transition-colors duration-500 p-8 md:p-12 min-h-[260px] flex flex-col overflow-hidden"
              >
                <span className="font-mono text-[10px] text-stone-500 tracking-widest uppercase">{item.tag}</span>
                <div className="mt-auto pt-12 flex flex-col gap-3">
                  <h3 className="font-serif text-2xl md:text-3xl leading-tight">{item.title}</h3>
                  <p className="text-stone-400 text-sm leading-relaxed max-w-md">{item.copy}</p>
                </div>
                <div className="absolute -bottom-[50%] -right-[20%] w-[100%] aspect-square bg-stone-800/20 blur-[100px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capital Pathways */}
      <section className="relative w-full px-[4vw] py-24 md:py-32 border-t border-stone-800">
        <div className="max-w-[1600px] mx-auto flex flex-col gap-16 md:gap-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <div>
              <span className="font-mono text-xs tracking-[0.3em] uppercase opacity-50 mb-4 block">Non-Dilutive Capital</span>
              <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-tight">
                Capital <span className="italic font-light opacity-90">Pathways</span>
              </h2>
            </div>
            <p className="max-w-md text-stone-400 text-sm md:text-base leading-relaxed text-balance">
              Building the product is half the job. We plumb ventures for grants, tenders and R&amp;D tax offsets so growth is funded without giving up equity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-stone-800">
            {capitalPathways.map((pathway, i) => (
              <div
                key={pathway.id}
                className={`flex flex-col gap-6 py-10 md:py-12 md:px-10 ${i > 0 ? 'border-t md:border-t-0 md:border-l border-stone-800' : 'md:pl-0'}`}
              >
                <span className="font-mono text-[10px] text-emerald-400 tracking-[0.3em]">{pathway.id}{' //'}</span>
                <h3 className="font-serif text-3xl md:text-4xl">{pathway.title}</h3>
                <p className="text-stone-400 text-sm leading-relaxed">{pathway.copy}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 px-6 py-3 border border-[#e1e3de]/30 rounded-full text-[10px] md:text-xs uppercase tracking-[0.2em] hover:bg-[#e1e3de] hover:text-[#0c0d0c] transition-all duration-500"
            >
              Talk to us about your venture <span className="text-lg leading-none">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Global Footer */}
      <div className="relative z-20 w-full">
        <Footer />
      </div>
    </main>
  );
}
