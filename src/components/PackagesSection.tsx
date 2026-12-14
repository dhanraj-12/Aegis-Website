import { useState } from 'react';
import { Code2, ExternalLink, FolderGit2 } from 'lucide-react';
import { LINKS, PACKAGES } from '../data/aegisData';

export function PackagesSection() {
  const [activePkgId, setActivePkgId] = useState<string>(PACKAGES[0].id);
  const activePkg = PACKAGES.find((p) => p.id === activePkgId) ?? PACKAGES[0];

  return (
    <section id="packages" className="border-b border-slate-800/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Low-Level Design (LLD)
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Package &amp; Symbol Reference
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Every package, struct, and method in Aegis links directly to its implementation on GitHub.
            </p>
          </div>
          <a
            href={LINKS.geminiGuide}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <FolderGit2 className="h-4 w-4 text-cyan-400" />
            Read GEMINI.md Dev Guide
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Package selector list */}
          <div className="min-w-0 space-y-2.5 lg:col-span-4">
            {PACKAGES.map((pkg) => {
              const selected = pkg.id === activePkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setActivePkgId(pkg.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-cyan-500/60 bg-[#0e1726]'
                      : 'border-slate-800/90 bg-[#0b101b] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <code className="font-mono text-sm font-semibold text-cyan-300">{pkg.path}</code>
                    <span className="font-mono text-[11px] text-slate-500">{pkg.symbols.length} symbols</span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-white">{pkg.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active package symbols */}
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <code className="font-mono text-xs text-cyan-400">{activePkg.path}</code>
                <h3 className="mt-1 font-display text-xl font-bold text-white">{activePkg.title}</h3>
                <p className="mt-1.5 text-sm text-slate-300">{activePkg.summary}</p>
              </div>
              <a
                href={activePkg.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 font-mono text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
              >
                <Code2 className="h-3.5 w-3.5" />
                Open Package
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="mt-5 space-y-4">
              {activePkg.symbols.map((sym) => (
                <div key={sym.name} className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-white">{sym.name}</span>
                    <a
                      href={sym.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="mt-2 overflow-x-auto rounded-lg border border-slate-800 bg-[#070a11] px-3 py-2 font-mono text-xs text-emerald-300">
                    {sym.signature}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{sym.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
