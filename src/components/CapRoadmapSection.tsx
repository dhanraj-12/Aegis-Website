import { useState } from 'react';
import { CheckCircle2, ChevronDown, Clock, ExternalLink, FileText } from 'lucide-react';
import { ARCHITECTURE_DOCS, CAP_COMPARISON, CAP_QA, LINKS, ROADMAP } from '../data/aegisData';

export function CapRoadmapSection() {
  const [openQa, setOpenQa] = useState<number>(0);

  return (
    <section id="cap-roadmap" className="border-b border-slate-800/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* CAP Theorem Matrix & Q&A */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Distributed Systems Theory
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              CAP Theorem Trade-offs &amp; Project Roadmap
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Aegis deliberately chooses an <strong className="text-emerald-300">AP (Available + Partition-Tolerant)</strong>{' '}
              architecture with Strong Eventual Consistency over synchronous CP consensus.
            </p>
          </div>
          <a
            href={LINKS.docCapTheorem}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            Read CAP Analysis <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Comparison Table */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-800 bg-[#0b101b]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/70 font-mono text-[11px] uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Property</th>
                  <th className="px-4 py-3.5">Centralized Redis</th>
                  <th className="px-4 py-3.5">Raft / etcd Consensus</th>
                  <th className="px-6 py-3.5 text-cyan-300">Aegis Decentralized CRDT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {CAP_COMPARISON.map((row) => (
                  <tr key={row.property} className="hover:bg-slate-900/40">
                    <td className="px-6 py-3.5 font-medium text-white">{row.property}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-400">{row.redis}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-400">{row.raft}</td>
                    <td className="px-6 py-3.5 font-mono font-semibold text-emerald-300">{row.aegis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Academic Q&A + Architecture Docs */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-7">
            <h3 className="font-display text-lg font-semibold text-white">Architectural Defense Q&amp;A</h3>
            {CAP_QA.map((item, idx) => {
              const isOpen = openQa === idx;
              return (
                <div key={item.question} className="rounded-xl border border-slate-800 bg-[#0b101b]">
                  <button
                    type="button"
                    onClick={() => setOpenQa(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-white">{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-cyan-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-5 py-4 text-sm leading-relaxed text-slate-300">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="min-w-0 space-y-3 lg:col-span-5">
            <h3 className="font-display text-lg font-semibold text-white">Engineering Docs (Repository)</h3>
            {ARCHITECTURE_DOCS.map((doc) => (
              <a
                key={doc.file}
                href={doc.href}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-slate-800 bg-[#0b101b] p-4 transition hover:border-cyan-500/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-cyan-400" />
                    <span className="text-sm font-semibold text-white">{doc.title}</span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>
                <div className="mt-1 font-mono text-[11px] text-cyan-300">{doc.file}</div>
                <p className="mt-1.5 text-xs text-slate-400">{doc.description}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Roadmap Grid */}
        <div className="mt-14">
          <h3 className="font-display text-xl font-bold text-white">Development Milestones</h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROADMAP.map((item) => (
              <div
                key={item.phase}
                className={`rounded-xl border p-4 ${
                  item.status === 'completed'
                    ? 'border-emerald-500/30 bg-[#0b1315]'
                    : 'border-amber-500/30 bg-[#12100a]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">{item.phase}</span>
                  {item.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Done
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                      <Clock className="h-3 w-3" /> Active
                    </span>
                  )}
                </div>
                <h4 className="mt-2 font-display text-sm font-semibold text-white">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.description}</p>
                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-cyan-400 hover:underline"
                  >
                    Inspect <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
