'use client';

import { useState } from 'react';

/*
  "MCP, in plain English": one pay run, shown both ways. Without MCP, people carry the data between
  five tools by hand. With MCP, one request goes to an AI agent, which reaches the same tools through a
  governed MCP server, and every call lands in a log.
*/

const MANUAL = [
  { who: 'Ops', step: 'Export this week’s roster', tool: 'Rostering' },
  { who: 'Ops', step: 'Open the payroll file', tool: 'Payroll' },
  { who: 'Ops', step: 'Copy hours across, line by line', tool: 'Spreadsheet' },
  { who: 'Manager', step: 'Approve over email', tool: 'Email' },
  { who: 'Finance', step: 'Re-key the totals', tool: 'Accounts' },
];

const TOOLS = ['Rostering', 'Payroll', 'Accounts', 'Email'];

const LOG = [
  { call: 'roster.read', result: '412 shifts this week' },
  { call: 'payroll.compare', result: '3 shifts don’t match the roster' },
  { call: 'approval.request', result: 'sent to the manager with the 3 flagged' },
  { call: 'accounts.post', result: 'held until approval' },
];

type Mode = 'without' | 'with';

export default function McpExplainer() {
  const [mode, setMode] = useState<Mode>('without');

  return (
    <section aria-labelledby="ex-mcp" className="relative w-full border-t border-[#e1e3de]/10 px-4 sm:px-6 md:px-[4vw] py-24 md:py-32">
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2 id="ex-mcp" className="font-serif text-4xl md:text-6xl tracking-tighter leading-[0.95]">
            MCP,
            <br />
            <span className="italic font-light text-[#e1e3de]/70">in plain English.</span>
          </h2>
          <p className="max-w-md text-base md:text-lg text-[#e1e3de]/55 font-light leading-relaxed">
            The Model Context Protocol lets an AI model use your real tools through one governed doorway, instead of people carrying data between them. Here is one pay run, both ways.
          </p>
        </div>

        <div role="group" aria-label="Show the pay run" className="mt-12 md:mt-16 inline-flex rounded-full border border-[#e1e3de]/12 p-1">
          {(['without', 'with'] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-5 py-2.5 text-sm transition-[background-color,color] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 ${
                mode === m ? 'bg-[#e1e3de] text-[#0c0d0c]' : 'text-[#e1e3de]/60 hover:text-[#e1e3de]'
              }`}
            >
              {m === 'without' ? 'Without MCP' : 'With MCP'}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[28px] border border-[#e1e3de]/[0.09] bg-[#141514] p-5 md:p-10 shadow-[inset_0_1px_0_rgb(225_227_222/0.06)]">
          {mode === 'without' ? <Manual key="without" /> : <Connected key="with" />}
        </div>
      </div>
    </section>
  );
}

function Manual() {
  return (
    <div className="ex-swap">
      <ol className="grid gap-3 md:grid-cols-5 md:gap-0">
        {MANUAL.map((s, i) => (
          <li key={s.step} className="relative flex md:flex-col items-start gap-4 md:gap-0 md:pr-6">
            <div className="flex md:w-full items-center">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e1e3de]/15 text-sm tabular-nums text-[#e1e3de]/70">{i + 1}</span>
              {i < MANUAL.length - 1 && <span aria-hidden="true" className="hidden md:block mx-3 h-px flex-1 border-t border-dashed border-[#e1e3de]/20" />}
            </div>
            <div className="md:mt-5">
              <span className="text-xs text-[#e1e3de]/45">
                {s.who} · {s.tool}
              </span>
              <p className="mt-1 text-base md:text-lg leading-snug text-[#e1e3de]/85">{s.step}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 grid gap-3 border-t border-[#e1e3de]/10 pt-6 sm:grid-cols-3">
        <Fact value="5" label="hand-offs between people" tone="warn" />
        <Fact value="0" label="record of who changed what" tone="warn" />
        <Fact value="After" label="the pay run is when errors surface" tone="warn" />
      </div>
    </div>
  );
}

function Connected() {
  return (
    <div className="ex-swap">
      <div className="grid items-center gap-4 lg:grid-cols-[1.1fr_48px_0.7fr_48px_0.8fr_48px_0.9fr] lg:gap-0">
        <div className="rounded-2xl border border-[#e1e3de]/10 bg-[#0c0d0c] p-4">
          <span className="text-xs text-[#e1e3de]/45">Ops asks once</span>
          <p className="mt-1.5 text-[15px] leading-snug">“Check this week’s pay run against the roster.”</p>
        </div>
        <Pipe />
        <Node label="AI agent" sub="Plans the steps" />
        <Pipe delay={0.5} />
        <Node label="MCP server" sub="Governed access" accent />
        <Pipe delay={1} />
        <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
          {TOOLS.map((t, i) => (
            <li key={t} className="ex-tool flex items-center gap-2.5 rounded-xl border border-[#e1e3de]/10 px-3.5 py-2.5 text-sm" style={{ animationDelay: `${1.2 + i * 0.35}s` }}>
              <span className="h-1.5 w-1.5 rounded-full bg-[#7fbf8e]" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 rounded-2xl border border-[#e1e3de]/10 bg-[#0c0d0c] p-4 md:p-5">
        <span className="text-xs text-[#e1e3de]/45">Every call, logged</span>
        <ol className="mt-3 grid gap-2 font-mono text-[13px]">
          {LOG.map((l, i) => (
            <li key={l.call} className="ex-line grid grid-cols-[1rem_1fr] gap-x-3 sm:flex sm:flex-wrap" style={{ animationDelay: `${0.6 + i * 0.55}s` }}>
              <span className="text-[#7fbf8e]">✓</span>
              <span className="text-[#e1e3de]/85">{l.call}</span>
              <span className="col-start-2 text-[#e1e3de]/45">{l.result}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-3 border-t border-[#e1e3de]/10 pt-6 sm:grid-cols-3">
        <Fact value="1" label="request from a person" />
        <Fact value="Every" label="tool call recorded for audit" />
        <Fact value="Before" label="approval is when mismatches surface" />
      </div>
    </div>
  );
}

function Node({ label, sub, accent }: { label: string; sub: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 text-center ${accent ? 'border-[#7fbf8e]/40 bg-[#7fbf8e]/[0.08]' : 'border-[#e1e3de]/15 bg-[#0c0d0c]'}`}>
      <p className="font-serif text-xl tracking-tight">{label}</p>
      <p className="mt-0.5 text-xs text-[#e1e3de]/50">{sub}</p>
    </div>
  );
}

// A short pipe with light travelling along it: across on large screens, down when stacked
function Pipe({ delay = 0 }: { delay?: number }) {
  return (
    <div aria-hidden="true" className="relative mx-auto h-8 w-px lg:h-px lg:w-full bg-[#e1e3de]/15">
      <span className="ex-pulse absolute rounded-full bg-[#7fbf8e] shadow-[0_0_8px_rgb(127_191_142/0.8)]" style={{ animationDelay: `${delay}s` }} />
    </div>
  );
}

function Fact({ value, label, tone }: { value: string; label: string; tone?: 'warn' }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className={`font-serif text-3xl tracking-tight ${tone === 'warn' ? 'text-[#d8a46a]' : 'text-[#7fbf8e]'}`}>{value}</span>
      <span className="text-sm text-[#e1e3de]/60">{label}</span>
    </div>
  );
}
