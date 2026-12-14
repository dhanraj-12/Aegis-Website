import { ExternalLink, Rocket } from 'lucide-react';
import { AegisLogo, GitHubIcon } from './Navbar';
import { LINKS } from '../data/aegisData';

export function Footer() {
  return (
    <footer className="bg-[#05070b] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <AegisLogo className="w-8 h-8" />
              <div>
                <div className="font-display text-lg font-bold text-white">Aegis</div>
                <div className="font-mono text-xs text-slate-400">
                  Decentralized CRDT Rate Limiter &amp; Adaptive Load Shedding Proxy
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-400">
              Pure static frontend documentation &amp; interactive architecture showcase. Ready to deploy in under two
              minutes on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 font-mono text-[11px] text-emerald-300">
              <Rocket className="h-3.5 w-3.5" />
              Zero backend required · Static dist/ bundle
            </div>
          </div>

          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">Repository</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <a href={LINKS.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  GitHub Repo <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.readme} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  README.md <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.geminiGuide} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  GEMINI.md Guide <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.dockerfile} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  Distroless Dockerfile <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.dockerCompose} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  Docker Compose Cluster <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">Core Packages</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <a href={LINKS.pkgCrdt} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  pkg/crdt <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.pkgGossip} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  pkg/gossip <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.pkgShield} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  pkg/shield <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.pkgConfig} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  pkg/config <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href={LINKS.proto} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cyan-300">
                  api/proto/state.proto <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>Aegis Distributed Rate Limiter · Built with Go 1.23, CRDTs, Protobuf &amp; TCP Vegas</span>
          <a
            href={LINKS.repo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-slate-400 hover:text-cyan-300"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            github.com/dhanraj-12/Aegis
          </a>
        </div>
      </div>
    </footer>
  );
}
