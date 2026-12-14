import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Play,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { GitHubIcon } from './Navbar';
import { HERO_METRICS, LINKS } from '../data/aegisData';

const SNIPPETS = {
  cluster: {
    label: 'docker-compose',
    code: `# Spin up 3-node Aegis CRDT cluster + Redis comparison
git clone https://github.com/dhanraj-12/Aegis.git
cd Aegis
docker compose up --build

# Aegis nodes: :5031 (UDP :5131), :5032 (:5132), :5033 (:5133)
# Upstream backend: :5000 | Traditional Redis proxy: :5010`,
  },
  config: {
    label: 'config.yaml',
    code: `ProxyPort: 8080
GossipPort: 8081
Peers:
  - "127.0.0.1:9000"
  - "127.0.0.1:9001"
BackendURL: "https://httpbin.org"

Protection:
  Mode: "Strict" # RateLimitOnly | ConcurrencyOnly | Strict
  RateLimit:
    Window: "1m"
    AuthRateLimit: 100
    IPRateLimit: 10
  Concurrency:
    MaxInFlight: 200
    MinInFlight: 10
    InitialLimit: 50
    Alpha: 3.0
    Beta: 6.0
    WindowSize: "10s"`,
  },
  build: {
    label: 'Makefile',
    code: `# Generate Protobuf Go stubs, run race-detector tests & start proxy
make deps
make test    # go test -v -race ./pkg/...
make build   # go build -o bin/aegis cmd/proxy/main.go
make run`,
  },
};

const ACCENT_CLASSES: Record<string, string> = {
  cyan: 'border-cyan-500/30 bg-cyan-500/5 text-cyan-300',
  emerald: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300',
  sky: 'border-sky-500/30 bg-sky-500/5 text-sky-300',
  amber: 'border-amber-500/30 bg-amber-500/5 text-amber-300',
};

export function Hero() {
  const [activeSnippet, setActiveSnippet] = useState<'cluster' | 'config' | 'build'>('cluster');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SNIPPETS[activeSnippet].code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="top" className="relative overflow-hidden border-b border-slate-800/80 bg-grid-pattern">
      <div className="bg-radial-glow pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <div className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-500/30 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-cyan-300 backdrop-blur">
              <Zap className="h-3.5 w-3.5 text-cyan-400" />
              <span>Built in Go 1.23 · Zero Redis Critical Path · AP System</span>
              <a
                href={LINKS.docCapTheorem}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 underline decoration-slate-600 underline-offset-2 hover:text-white"
              >
                CAP Paper <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Decentralized Rate Limiting &amp;{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
                Adaptive Load Shedding
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Aegis eliminates centralized Redis bottlenecks and single points of failure from your API gateway.
              It evaluates sliding-window <strong className="font-semibold text-white">CRDT G-Counters</strong> in local
              RAM in under <strong className="font-semibold text-cyan-300">50 microseconds</strong>, syncs peers
              asynchronously via <strong className="font-semibold text-white">Protobuf UDP gossip</strong>, and sheds
              upstream congestion dynamically using <strong className="font-semibold text-emerald-300">TCP Vegas</strong>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#simulator"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                <Play className="h-4 w-4 fill-current" />
                Try Live Mesh Simulator
              </a>
              <a
                href="#architecture"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-500/50 hover:bg-slate-800"
              >
                Explore Architecture
                <ArrowRight className="h-4 w-4 text-cyan-400" />
              </a>
              <a
                href={LINKS.repo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                <GitHubIcon className="h-4 w-4" />
                dhanraj-12/Aegis
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b0f18]/95 shadow-2xl shadow-black/60 backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <Terminal className="h-4 w-4 shrink-0 text-cyan-400" />
                  <div className="flex flex-wrap gap-1">
                    {(Object.keys(SNIPPETS) as Array<keyof typeof SNIPPETS>).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveSnippet(key)}
                        className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs transition ${
                          activeSnippet === key
                            ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {SNIPPETS[key].label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300 transition hover:border-slate-600 hover:text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                <code>{SNIPPETS[activeSnippet].code}</code>
              </pre>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 px-4 py-2.5 text-[11px] text-slate-400">
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Distroless nonroot runtime</span>
                  <code className="font-mono text-slate-300">static-debian12:nonroot</code>
                </span>
                <a
                  href={LINKS.dockerfile}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-cyan-400 hover:underline"
                >
                  Dockerfile
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Benchmark Metrics Row */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_METRICS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800/90 bg-[#0b101b]/90 p-5 transition hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{item.label}</span>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    ACCENT_CLASSES[item.accent]
                  }`}
                >
                  Verified
                </span>
              </div>
              <div className="mt-2 font-display text-3xl font-bold text-white">{item.value}</div>
              <div className="mt-1 font-mono text-xs font-medium text-cyan-300">{item.sublabel}</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
