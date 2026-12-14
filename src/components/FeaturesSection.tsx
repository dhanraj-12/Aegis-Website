import { ArrowRight, ExternalLink, Layers, Shield, Cpu, Network, KeyRound, Server } from 'lucide-react';
import { CORE_FEATURES, LINKS } from '../data/aegisData';

const FEATURE_ICONS: Record<string, typeof Shield> = {
  'crdt-rate-limit': Layers,
  'udp-gossip': Network,
  'tcp-vegas': Cpu,
  'guard-modes': Shield,
  'key-extraction': KeyRound,
  'reverse-proxy': Server,
};

const EXTRACTION_TIERS = [
  {
    rank: '01',
    header: 'X-API-Key',
    bucket: 'AuthRateLimit',
    note: 'Highest precedence for API service accounts and authenticated clients.',
  },
  {
    rank: '02',
    header: 'Authorization: Bearer',
    bucket: 'AuthRateLimit',
    note: 'Identifies JWT / OAuth sessions cleanly behind shared corporate NATs.',
  },
  {
    rank: '03',
    header: 'CF-Connecting-IP / X-Forwarded-For',
    bucket: 'IPRateLimit',
    note: 'Extracts the first client IP in comma-separated proxy chains.',
  },
  {
    rank: '04',
    header: 'r.RemoteAddr (net.SplitHostPort)',
    bucket: 'IPRateLimit',
    note: 'Safe fallback supporting both IPv4 and IPv6 socket addresses.',
  },
];

const PROTECTION_MODES = [
  {
    mode: 'RateLimitOnly',
    status: 'HTTP 429',
    color: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
    desc: 'Runs RateLimitGuard via CRDT Sliding Window + UDP Gossip. Ideal for pure API quota enforcement.',
  },
  {
    mode: 'ConcurrencyOnly',
    status: 'HTTP 503',
    color: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    desc: 'Skips CRDT & gossip initialization entirely; runs local AdaptiveConcurrencyGuard (TCP Vegas) only.',
  },
  {
    mode: 'Strict',
    status: '429 + 503',
    color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    desc: 'Default dual-shield ChainGuard: evaluates velocity first, then Vegas concurrency with automatic rollback.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="border-b border-slate-800/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Dual Protection Shield
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything built into a single zero-SPOF Go binary
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            Instead of bolting Redis onto an API gateway and hoping your backend survives slow downstream queries, Aegis
            pairs cluster-wide CRDT velocity limits with local TCP Vegas concurrency shedding.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id] ?? Shield;
            return (
              <div
                key={feature.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b101b] p-6 transition hover:border-cyan-500/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                      {feature.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{feature.summary}</p>

                  <ul className="mt-4 space-y-2 border-t border-slate-800/80 pt-4 text-xs text-slate-300">
                    {feature.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                        <span className="font-mono text-[11.5px] leading-relaxed text-slate-300">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/60 pt-3">
                  <span className="font-mono text-xs text-slate-400">{feature.pkgName}</span>
                  <a
                    href={feature.pkgHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                  >
                    Inspect source <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Protection Modes + Identifier Extraction Hierarchy */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">Configurable Protection Modes</h3>
              <a
                href={LINKS.docConcurrencyModes}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
              >
                Design doc <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Configured via <code className="font-mono text-slate-200">Protection.Mode</code> in{' '}
              <code className="font-mono text-slate-200">config.yaml</code> and assembled by{' '}
              <code className="font-mono text-cyan-300">shield.BuildGuard()</code>.
            </p>
            <div className="mt-5 space-y-3">
              {PROTECTION_MODES.map((item) => (
                <div key={item.mode} className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between">
                    <code className="font-mono text-sm font-semibold text-white">{item.mode}</code>
                    <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${item.color}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">
                Dynamic Identifier Extraction Hierarchy
              </h3>
              <a
                href={LINKS.pkgShieldMiddleware}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
              >
                middleware.go <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              <code className="font-mono text-cyan-300">ExtractIdentifier(r, cfg)</code> resolves client keys in strict
              precedence order to avoid penalizing users behind shared NAT gateways.
            </p>

            <div className="mt-5 space-y-3">
              {EXTRACTION_TIERS.map((tier, idx) => (
                <div
                  key={tier.rank}
                  className="flex flex-col gap-2 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 font-mono text-xs font-bold text-cyan-300 ring-1 ring-cyan-500/30">
                      {tier.rank}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono text-sm font-semibold text-white">{tier.header}</code>
                        {idx < EXTRACTION_TIERS.length - 1 && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            else <ArrowRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{tier.note}</p>
                    </div>
                  </div>
                  <span className="self-start rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-emerald-300 sm:self-center">
                    {tier.bucket}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
