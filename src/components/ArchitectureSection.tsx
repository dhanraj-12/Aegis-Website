import { useState } from 'react';
import { ExternalLink, GitBranch, Network, Radio, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';
import { LINKS } from '../data/aegisData';

type ArchTab = 'hld' | 'callgraph' | 'gossip';

const CALL_STEPS = [
  {
    step: '01',
    from: 'HTTP Client',
    to: 'ProtectionMiddleware',
    action: 'Inbound HTTP Request (Headers, Body)',
    detail: 'Intercepted by shield.ProtectionMiddleware wrapping httputil.ReverseProxy.',
    outcome: 'entry',
  },
  {
    step: '02',
    from: 'ProtectionMiddleware',
    to: 'ExtractIdentifier',
    action: 'ExtractIdentifier(r, cfg) -> (identifier, limit)',
    detail: 'Checks X-API-Key, Authorization Bearer, CF-Connecting-IP/X-Forwarded-For, or net.SplitHostPort(RemoteAddr).',
    outcome: 'info',
  },
  {
    step: '03',
    from: 'ChainGuard',
    to: 'RateLimitGuard',
    action: 'Acquire(ctx, identifier, limit) -> crdt.Limiter.Allow()',
    detail: 'Evaluates (PreviousCounts x Overlap) + CurrentCounts purely in local RAM (< 50 us).',
    outcome: 'rate',
  },
  {
    step: '04',
    from: 'RateLimitGuard',
    to: 'HTTP Client',
    action: 'If Velocity >= Limit -> HTTP 429 Too Many Requests',
    detail: 'Immediate rejection without touching upstream backend or downstream concurrency guard.',
    outcome: 'reject429',
  },
  {
    step: '05',
    from: 'ChainGuard',
    to: 'AdaptiveConcurrencyGuard',
    action: 'Acquire(ctx, identifier, limit) -> inFlight.Add(1)',
    detail: 'Atomically reserves an in-flight slot and checks float64(current) > currentLimit.',
    outcome: 'vegas',
  },
  {
    step: '06',
    from: 'AdaptiveConcurrencyGuard',
    to: 'HTTP Client',
    action: 'If inFlight > currentLimit -> HTTP 503 Service Unavailable',
    detail: 'Rolls back inFlight atomic counter (and ChainGuard rollback if needed) and sheds excess load.',
    outcome: 'reject503',
  },
  {
    step: '07',
    from: 'ProtectionMiddleware',
    to: 'ReverseProxy / Upstream',
    action: 'ReverseProxy.ServeHTTP(recorder, r)',
    detail: 'Forwards allowed traffic over pooled connections (MaxIdleConns: 2000, MaxIdleConnsPerHost: 1000).',
    outcome: 'allow',
  },
  {
    step: '08',
    from: 'ProtectionMiddleware',
    to: 'AdaptiveConcurrencyGuard',
    action: 'defer DoneFunc(statusCode, elapsedRTT)',
    detail: 'Decrements inFlight and runs updateVegas(latency) unless upstream returned >= 500.',
    outcome: 'vegas',
  },
];

const PROTO_SCHEMA = `syntax = "proto3";

package pb;

option go_package = "github.com/dhanraj-12/aegis/api/proto;pb";

// The vector_clock maps each Node Id to its request count.
message GCounter {
    map<string, uint64> vector_clock = 1;
}

message GossipPayload {
    string sender_id = 1;
    int64 timestamp = 2;
    map<string, GCounter> states = 3;
}`;

export function ArchitectureSection() {
  const [tab, setTab] = useState<ArchTab>('hld');
  const [selectedStep, setSelectedStep] = useState<string>('03');

  return (
    <section id="architecture" className="border-b border-slate-800/80 bg-[#080b12] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
              System Design &amp; Data Flow
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Decoupling evaluation from cross-node sync
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Aegis splits traffic protection into a sub-millisecond local RAM critical path and an asynchronous
              background Protobuf UDP gossip path.
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-950 p-1">
            {[
              { id: 'hld' as const, label: 'Traditional vs Aegis HLD', icon: Network },
              { id: 'callgraph' as const, label: 'Inbound Request Call Graph', icon: GitBranch },
              { id: 'gossip' as const, label: 'UDP Gossip & Protobuf', icon: Radio },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                    tab === item.id
                      ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: HLD Comparison */}
        {tab === 'hld' && (
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Traditional Column */}
            <div className="min-w-0 space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-[#0b101b] p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-amber-300">APPROACH 1: NON-DISTRIBUTED</span>
                  <span className="rounded bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                    N x Limit Bypass
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Local per-node counters offer near-zero latency, but behind a round-robin load balancer an attacker can
                  consume <code className="font-mono text-slate-200">N x Limit</code> across N gateway nodes.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                  {['Node 1 (Local)', 'Node 2 (Local)', 'Node 3 (Local)'].map((n) => (
                    <div key={n} className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-2.5 text-slate-300">
                      {n}
                      <div className="mt-1 text-[10px] text-amber-400">Isolated RAM</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-rose-500/30 bg-[#0b101b] p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-rose-300">APPROACH 2: CENTRALIZED REDIS</span>
                  <span className="rounded bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] text-rose-300">
                    SPOF · 1.5-5ms+ RTT
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Every inbound HTTP request pays a synchronous TCP network round-trip to a single Redis cluster. If
                  Redis stalls or partitions, all gateways fail simultaneously.
                </p>
                <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
                  <div className="grid w-full grid-cols-3 gap-2 text-center text-[11px] text-slate-300">
                    <div className="rounded border border-slate-800 bg-slate-900 py-2">Gateway 1</div>
                    <div className="rounded border border-slate-800 bg-slate-900 py-2">Gateway 2</div>
                    <div className="rounded border border-slate-800 bg-slate-900 py-2">Gateway 3</div>
                  </div>
                  <div className="text-[11px] text-rose-400">↕ Sync Blocking TCP RTT (1.5ms - 5ms+) ↕</div>
                  <div className="w-full rounded-lg border border-rose-500/40 bg-rose-950/30 py-2.5 text-center font-semibold text-rose-200">
                    Central Redis Cluster (Single Point of Failure)
                  </div>
                </div>
              </div>
            </div>

            {/* Aegis Decentralized Architecture SVG */}
            <div className="min-w-0 rounded-2xl border border-cyan-500/30 bg-[#0b101b] p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-emerald-300">
                    AEGIS ARCHITECTURE: DECENTRALIZED P2P MESH
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-white">
                    Zero Critical-Path DB Lookups (&lt; 50 us RAM Check)
                  </h3>
                </div>
                <a
                  href={LINKS.readme}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                >
                  README HLD <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="mt-5 overflow-x-auto">
                <svg viewBox="0 0 680 390" className="w-full min-w-[520px]" role="img" aria-label="Aegis High-Level Architecture Diagram">
                  <defs>
                    <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                    </marker>
                    <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                    </marker>
                    <marker id="arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                    </marker>
                  </defs>

                  {/* Clients -> LB */}
                  <rect x="20" y="18" width="210" height="44" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                  <text x="125" y="44" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace">
                    Clients (Web / Mobile / API)
                  </text>

                  <line x1="230" y1="40" x2="295" y2="40" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrow-cyan)" />

                  <rect x="300" y="18" width="210" height="44" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                  <text x="405" y="44" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontFamily="monospace">
                    Load Balancer / Ingress
                  </text>

                  {/* LB to 3 Nodes */}
                  <path d="M 355 62 L 115 110" stroke="#38bdf8" strokeWidth="1.6" markerEnd="url(#arrow-cyan)" />
                  <path d="M 405 62 L 340 110" stroke="#38bdf8" strokeWidth="1.6" markerEnd="url(#arrow-cyan)" />
                  <path d="M 455 62 L 565 110" stroke="#38bdf8" strokeWidth="1.6" markerEnd="url(#arrow-cyan)" />

                  {/* Cluster Container */}
                  <rect x="14" y="96" width="652" height="196" rx="14" fill="#070c14" stroke="#1e293b" strokeDasharray="5 5" strokeWidth="1.5" />
                  <text x="30" y="114" fill="#38bdf8" fontSize="10" fontFamily="monospace">
                    AEGIS DISTRIBUTED CLUSTER (P2P CRDT MESH)
                  </text>

                  {/* Node 1, 2, 3 */}
                  {[
                    { x: 30, title: 'Aegis Node 1 (:5031)' },
                    { x: 245, title: 'Aegis Node 2 (:5032)' },
                    { x: 460, title: 'Aegis Node 3 (:5033)' },
                  ].map((node) => (
                    <g key={node.title}>
                      <rect x={node.x} y="124" width="190" height="130" rx="10" fill="#0d1422" stroke="#0284c7" strokeWidth="1.4" />
                      <text x={node.x + 95} y="145" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="bold" fontFamily="monospace">
                        {node.title}
                      </text>
                      <rect x={node.x + 14} y="156" width="162" height="36" rx="6" fill="#131c2e" stroke="#334155" />
                      <text x={node.x + 95} y="178" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontFamily="monospace">
                        Reverse Proxy (pkg/shield)
                      </text>
                      <rect x={node.x + 14} y="202" width="162" height="36" rx="6" fill="#0c1d18" stroke="#10b981" strokeOpacity="0.6" />
                      <text x={node.x + 95} y="224" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontFamily="monospace">
                        In-Memory CRDT Store
                      </text>
                    </g>
                  ))}

                  {/* Async Gossip Mesh Arrows */}
                  <line x1="220" y1="220" x2="245" y2="220" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <line x1="435" y1="220" x2="460" y2="220" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <path d="M 555 254 Q 340 286 125 254" fill="none" stroke="#10b981" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrow-emerald)" />
                  <text x="340" y="282" textAnchor="middle" fill="#34d399" fontSize="10.5" fontFamily="monospace">
                    Async UDP Gossip (Protobuf · Every 500ms · Off Critical Path)
                  </text>

                  {/* Allowed traffic to Upstream */}
                  <line x1="125" y1="292" x2="240" y2="332" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#arrow-emerald)" />
                  <line x1="340" y1="292" x2="340" y2="332" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#arrow-emerald)" />
                  <line x1="555" y1="292" x2="440" y2="332" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#arrow-emerald)" />

                  <rect x="190" y="336" width="300" height="42" rx="10" fill="#06281e" stroke="#10b981" strokeWidth="1.5" />
                  <text x="340" y="361" textAnchor="middle" fill="#ecfdf5" fontSize="12" fontWeight="bold" fontFamily="monospace">
                    Upstream Backend Service (&lt;1ms overhead)
                  </text>

                  {/* 429 / 503 rejection callout */}
                  <rect x="520" y="18" width="146" height="44" rx="10" fill="#230b13" stroke="#f43f5e" strokeWidth="1.2" />
                  <text x="593" y="37" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">
                    429 Rate Limit
                  </text>
                  <text x="593" y="52" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">
                    503 Vegas Shed
                  </text>
                  <path d="M 593 124 L 593 66" stroke="#f43f5e" strokeWidth="1.4" strokeDasharray="3 3" markerEnd="url(#arrow-rose)" />
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Inbound Request Call Graph */}
        {tab === 'callgraph' && (
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-7">
              {CALL_STEPS.map((item) => {
                const isSelected = selectedStep === item.step;
                const badgeColors: Record<string, string> = {
                  entry: 'border-slate-700 bg-slate-900 text-slate-300',
                  info: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
                  rate: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
                  reject429: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
                  vegas: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
                  reject503: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
                  allow: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
                };
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setSelectedStep(item.step)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-cyan-500/60 bg-[#0e1726] shadow-lg shadow-cyan-500/5'
                        : 'border-slate-800/90 bg-[#0b101b] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-cyan-400">#{item.step}</span>
                        <span className="font-mono text-xs text-slate-400">{item.from}</span>
                        <ArrowRight className="h-3 w-3 text-slate-600" />
                        <span className="font-mono text-xs font-semibold text-white">{item.to}</span>
                      </div>
                      <span className={`rounded border px-2 py-0.5 font-mono text-[10px] ${badgeColors[item.outcome]}`}>
                        {item.outcome === 'reject429'
                          ? 'HTTP 429'
                          : item.outcome === 'reject503'
                            ? 'HTTP 503'
                            : item.outcome.toUpperCase()}
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono text-xs text-cyan-200">{item.action}</div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-slate-800 bg-[#0b101b] p-6">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Selected Execution Step
                </span>
                {CALL_STEPS.filter((s) => s.step === selectedStep).map((s) => (
                  <div key={s.step} className="mt-4">
                    <div className="flex items-center gap-2 font-mono text-sm text-white">
                      <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-cyan-300">Step {s.step}</span>
                      <span>{s.to}</span>
                    </div>
                    <p className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-cyan-200">
                      {s.action}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-slate-300">{s.detail}</p>
                  </div>
                ))}

                <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-5 text-xs text-slate-400">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>ChainGuard automatically rolls back RateLimitGuard if Vegas rejects</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-300">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>Upstream 5xx responses bypass updateVegas() to prevent limit collapse</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-800 pt-4">
                  <a
                    href={LINKS.pkgShieldComposite}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                  >
                    composite.go <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={LINKS.pkgShieldMiddleware}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                  >
                    middleware.go <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={LINKS.pkgShieldConcurrency}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                  >
                    concurrency.go <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: UDP Gossip & Protobuf */}
        {tab === 'gossip' && (
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-5 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-white">
                  Background UDP Broadcaster &amp; Receiver
                </h3>
                <a
                  href={LINKS.pkgGossipFile}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                >
                  gossip.go <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-cyan-500/30 bg-slate-950/70 p-4">
                  <div className="font-mono text-xs font-semibold text-cyan-300">OUTBOUND BROADCASTER</div>
                  <ol className="mt-3 space-y-2.5 font-mono text-xs text-slate-300">
                    <li>1. ticker.C fires every 500ms</li>
                    <li>2. Limiter.SnapShot() collects active buckets</li>
                    <li>3. Protobuf Marshal(GossipPayload)</li>
                    <li>4. conn.WriteToUDP(data, peerAddr) for all Peers</li>
                  </ol>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-slate-950/70 p-4">
                  <div className="font-mono text-xs font-semibold text-emerald-300">INBOUND RECEIVER (:GossipPort)</div>
                  <ol className="mt-3 space-y-2.5 font-mono text-xs text-slate-300">
                    <li>1. conn.ReadFromUDP(1400-byte MTU buffer)</li>
                    <li>2. Protobuf Unmarshal(GossipPayload)</li>
                    <li>3. Drop if SenderId == localnode</li>
                    <li>4. Limiter.MergeState() -&gt; max(local, remote)</li>
                  </ol>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs leading-relaxed text-slate-300">
                <strong className="text-white">Why 1400-byte MTU?</strong> Keeping UDP datagrams below standard Ethernet
                MTU (1500 bytes) avoids IP-level packet fragmentation, ensuring low-jitter state delivery even across
                multi-hop LANs and cloud VPCs.
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-white">Wire Schema (state.proto)</h3>
                <a
                  href={LINKS.proto}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
                >
                  api/proto/state.proto <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-cyan-200">
                <code>{PROTO_SCHEMA}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
