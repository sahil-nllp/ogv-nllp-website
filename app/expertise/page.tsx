import type { Metadata } from 'next';
import Link from 'next/link';
import LeakFinder from '../components/expertise/LeakFinder';
import Disciplines from '../components/expertise/Disciplines';
import McpExplainer from '../components/expertise/McpExplainer';
import CapitalPathways from '../components/expertise/CapitalPathways';
import Footer from '../components/Footer';
import { siteConfig } from '../lib/site-config';
import { pageMetadata } from '../lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Expertise',
  path: '/expertise',
  description:
    'Venture architecture, proprietary AI and MCP engineering, connected health ecosystems and non-dilutive capital: grants, tenders and R&D tax offsets.',
});

/*
  /expertise goes deeper than the homepage's capability cards and lifecycle (which stay on the home page):
  1. Find the leak: the visitor picks where their venture is stuck and gets the discipline, first steps and proof.
  2. Four disciplines as chapters, with deliverables and the client ventures each shipped in.
  3. MCP in plain English: one pay run, without and with MCP.
  4. Capital pathways with a rough R&D tax offset estimator.
*/

export default function ExpertisePage() {
  return (
    <main className="relative bg-[#0c0d0c] min-h-screen text-[#e1e3de] overflow-x-clip">
      <LeakFinder />
      <Disciplines />
      <McpExplainer />
      <CapitalPathways />

      <section className="relative w-full px-4 sm:px-6 md:px-[4vw] pb-24 md:pb-32">
        <div className="mx-auto max-w-[1600px] flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-[#e1e3de]/10 pt-10 md:pt-12">
          <h2 className="font-serif text-3xl md:text-4xl tracking-tight">
            Found your <span className="italic font-light opacity-90">leak?</span>
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            {siteConfig.whatsappNumber && (
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#e1e3de]/15 px-6 py-3.5 text-sm font-medium transition-[border-color,transform] duration-300 hover:border-[#e1e3de]/40 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                Message us on WhatsApp
              </a>
            )}
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#e1e3de] px-6 py-3.5 text-sm font-medium text-[#0c0d0c] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0c]"
            >
              Start a venture
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="relative z-20 w-full">
        <Footer />
      </div>
    </main>
  );
}
