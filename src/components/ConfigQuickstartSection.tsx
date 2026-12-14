import { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, Settings2, Terminal } from 'lucide-react';
import { LINKS } from '../data/aegisData';

export function ConfigQuickstartSection() {
  const [proxyPort, setProxyPort] = useState(8080);
  const [gossipPort, setGossipPort] = useState(8081);
  const [backendURL, setBackendURL] = useState('https://httpbin.org');
  const [mode, setMode] = useState<'Strict' | 'RateLimitOnly' | 'ConcurrencyOnly'>('Strict');
  const [windowDur, setWindowDur] = useState('1m');
  const [authLimit, setAuthLimit] = useState(100);
  const [ipLimit, setIpLimit] = useState(10);
  const [minInFlight, setMinInFlight] = useState(10);
  const [initialLimit, setInitialLimit] = useState(50);
  const [maxInFlight, setMaxInFlight] = useState(200);
  const [alpha, setAlpha] = useState(3.0);
  const [beta, setBeta] = useState(6.0);
  const [copiedYaml, setCopiedYaml] = useState(false);

  const validationError = useMemo(() => {
    if (minInFlight > initialLimit || initialLimit > maxInFlight) {
      return 'Invalid Vegas bounds: must satisfy MinInFlight <= InitialLimit <= MaxInFlight.';
    }
    if (alpha >= beta) {
      return 'Invalid Vegas thresholds: must satisfy Alpha < Beta.';
    }
    if (!backendURL.startsWith('http://') && !backendURL.startsWith('https://')) {
      return 'BackendURL must start with http:// or https://.';
    }
    return null;
  }, [minInFlight, initialLimit, maxInFlight, alpha, beta, backendURL]);

  const yamlOutput = useMemo(
    () => `ProxyPort: ${proxyPort}
GossipPort: ${gossipPort}
Peers:
  - "127.0.0.1:9000"
  - "127.0.0.1:9001"
BackendURL: "${backendURL}"

Protection:
  Mode: "${mode}"

  RateLimit:
    Window: "${windowDur}"
    AuthRateLimit: ${authLimit}
    IPRateLimit: ${ipLimit}

  Concurrency:
    MaxInFlight: ${maxInFlight}
    MinInFlight: ${minInFlight}
    InitialLimit: ${initialLimit}
    Alpha: ${alpha.toFixed(1)}
    Beta: ${beta.toFixed(1)}
    WindowSize: "10s"`,
    [proxyPort, gossipPort, backendURL, mode, windowDur, authLimit, ipLimit, maxInFlight, minInFlight, initialLimit, alpha, beta],
  );

  const copyYaml = async () => {
    try {
      await navigator.clipboard.writeText(yamlOutput);
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="config" className="border-b border-slate-800/80 bg-[#080b12] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Configuration &amp; Quickstart
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Interactive <code className="font-mono text-cyan-300">config.yaml</code> Builder
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Customize Aegis ports, protection mode, sliding-window quotas, and TCP Vegas bounds with live{' '}
            <code className="font-mono text-cyan-300">(*Config).Validate()</code> invariants.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls */}
          <div className="min-w-0 space-y-5 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Settings2 className="h-4 w-4 text-cyan-400" />
                Runtime Parameters
              </div>
              <a
                href={LINKS.configYaml}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
              >
                Default config.yaml <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs">
                <span className="font-mono text-slate-400">ProxyPort</span>
                <input
                  type="number"
                  value={proxyPort}
                  onChange={(e) => setProxyPort(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">GossipPort (UDP)</span>
                <input
                  type="number"
                  value={gossipPort}
                  onChange={(e) => setGossipPort(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">Protection.Mode</span>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'Strict' | 'RateLimitOnly' | 'ConcurrencyOnly')}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Strict">Strict</option>
                  <option value="RateLimitOnly">RateLimitOnly</option>
                  <option value="ConcurrencyOnly">ConcurrencyOnly</option>
                </select>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-mono text-slate-400">BackendURL</span>
                <input
                  type="text"
                  value={backendURL}
                  onChange={(e) => setBackendURL(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">RateLimit.Window</span>
                <input
                  type="text"
                  value={windowDur}
                  onChange={(e) => setWindowDur(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-mono text-slate-400">AuthRateLimit (API Key / JWT)</span>
                <input
                  type="number"
                  value={authLimit}
                  onChange={(e) => setAuthLimit(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">IPRateLimit (Anonymous IP)</span>
                <input
                  type="number"
                  value={ipLimit}
                  onChange={(e) => setIpLimit(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-5">
              <label className="block text-xs">
                <span className="font-mono text-slate-400">MinInFlight</span>
                <input
                  type="number"
                  value={minInFlight}
                  onChange={(e) => setMinInFlight(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">InitialLimit</span>
                <input
                  type="number"
                  value={initialLimit}
                  onChange={(e) => setInitialLimit(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">MaxInFlight</span>
                <input
                  type="number"
                  value={maxInFlight}
                  onChange={(e) => setMaxInFlight(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">Alpha</span>
                <input
                  type="number"
                  step="0.5"
                  value={alpha}
                  onChange={(e) => setAlpha(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-mono text-slate-400">Beta</span>
                <input
                  type="number"
                  step="0.5"
                  value={beta}
                  onChange={(e) => setBeta(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
            </div>

            {validationError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {/* Generated YAML */}
          <div className="min-w-0 flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="font-mono text-xs font-semibold text-cyan-300">Generated config.yaml</span>
                <button
                  type="button"
                  onClick={copyYaml}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-xs text-slate-200 hover:border-cyan-500/50"
                >
                  {copiedYaml ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedYaml ? 'Copied!' : 'Copy YAML'}
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-200">
                <code>{yamlOutput}</code>
              </pre>
            </div>

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-white">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                Run with custom config
              </div>
              <code className="mt-2 block font-mono text-xs text-cyan-300">./bin/aegis -config config.yaml</code>
            </div>
          </div>
        </div>

        {/* Cross-Compile & Docker Quickstart Strip */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="font-mono text-xs font-semibold text-cyan-300">01. LOCAL BUILD &amp; RACE TESTS</div>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-300">
              {`make proto\nmake test   # go test -v -race ./pkg/...\nmake build`}
            </pre>
            <a
              href={LINKS.makefile}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
            >
              View Makefile <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="font-mono text-xs font-semibold text-emerald-300">02. DOCKER 3-NODE CLUSTER</div>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-300">
              {`docker compose up --build\n# Launches 3 Aegis nodes + Redis + Backend`}
            </pre>
            <a
              href={LINKS.dockerCompose}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
            >
              View docker-compose.yaml <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="font-mono text-xs font-semibold text-sky-300">03. BARE-METAL CROSS-COMPILE</div>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-300">
              {`GOOS=linux GOARCH=amd64 go build \\\n  -o bin/aegis-linux-amd64 cmd/proxy/main.go`}
            </pre>
            <a
              href={LINKS.docBareMetal}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
            >
              Bare-Metal Audit Doc <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
