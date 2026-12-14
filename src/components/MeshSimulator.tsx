import { useEffect, useState, useCallback } from 'react';
import { Activity, AlertTriangle, RefreshCw, Send, Wifi, WifiOff, Zap } from 'lucide-react';

type SimMode = 'Strict' | 'RateLimitOnly' | 'ConcurrencyOnly';

interface NodeState {
  id: string;
  label: string;
  port: number;
  vectorClock: Record<string, number>;
  inFlight: number;
  vegasLimit: number;
  minRTT: number;
  lastRTT: number;
  partitioned: boolean;
  allowedCount: number;
  rejected429: number;
  rejected503: number;
}

interface LogEntry {
  id: number;
  ts: string;
  node: string;
  status: 200 | 429 | 503;
  detail: string;
}

const INITIAL_NODES = (): NodeState[] => [
  {
    id: 'node-5131',
    label: 'Node 1',
    port: 5031,
    vectorClock: { 'node-5131': 0, 'node-5132': 0, 'node-5133': 0 },
    inFlight: 0,
    vegasLimit: 8,
    minRTT: 12,
    lastRTT: 12,
    partitioned: false,
    allowedCount: 0,
    rejected429: 0,
    rejected503: 0,
  },
  {
    id: 'node-5132',
    label: 'Node 2',
    port: 5032,
    vectorClock: { 'node-5131': 0, 'node-5132': 0, 'node-5133': 0 },
    inFlight: 0,
    vegasLimit: 8,
    minRTT: 12,
    lastRTT: 12,
    partitioned: false,
    allowedCount: 0,
    rejected429: 0,
    rejected503: 0,
  },
  {
    id: 'node-5133',
    label: 'Node 3',
    port: 5033,
    vectorClock: { 'node-5131': 0, 'node-5132': 0, 'node-5133': 0 },
    inFlight: 0,
    vegasLimit: 8,
    minRTT: 12,
    lastRTT: 12,
    partitioned: false,
    allowedCount: 0,
    rejected429: 0,
    rejected503: 0,
  },
];

function clockSum(vc: Record<string, number>) {
  return Object.values(vc).reduce((acc, v) => acc + v, 0);
}

export function MeshSimulator() {
  const [nodes, setNodes] = useState<NodeState[]>(INITIAL_NODES);
  const [mode, setMode] = useState<SimMode>('Strict');
  const [rateLimit, setRateLimit] = useState<number>(18);
  const [backendLatencySpike, setBackendLatencySpike] = useState<boolean>(false);
  const [gossipTickCount, setGossipTickCount] = useState<number>(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [rrIndex, setRrIndex] = useState<number>(0);

  const runGossipTick = useCallback(() => {
    setNodes((prev) => {
      const online = prev.filter((n) => !n.partitioned);
      if (online.length <= 1) return prev;

      // CRDT Join-Semilattice Merge: max(local[i], remote[i])
      const merged: Record<string, number> = { 'node-5131': 0, 'node-5132': 0, 'node-5133': 0 };
      for (const n of online) {
        for (const key of Object.keys(merged)) {
          merged[key] = Math.max(merged[key], n.vectorClock[key] ?? 0);
        }
      }

      return prev.map((n) =>
        n.partitioned
          ? n
          : {
              ...n,
              vectorClock: { ...merged },
            },
      );
    });
    setGossipTickCount((c) => c + 1);
  }, []);

  // Periodic 500ms-inspired simulation gossip (every 1200ms in UI for visual clarity)
  useEffect(() => {
    const timer = setInterval(() => {
      runGossipTick();
    }, 1200);
    return () => clearInterval(timer);
  }, [runGossipTick]);

  const sendRequests = (targetIdx: number | 'rr', burstSize: number) => {
    const baseTime = new Date().toLocaleTimeString('en-US', { hour12: false });
    const newLogs: LogEntry[] = [];
    let currentRR = rrIndex;

    setNodes((prev) => {
      const next = prev.map((n) => ({
        ...n,
        vectorClock: { ...n.vectorClock },
      }));

      for (let i = 0; i < burstSize; i++) {
        const idx = targetIdx === 'rr' ? currentRR % next.length : targetIdx;
        if (targetIdx === 'rr') currentRR += 1;

        const node = next[idx];
        const estimatedTotal = clockSum(node.vectorClock);

        // 1. RateLimitGuard check
        if (mode !== 'ConcurrencyOnly' && estimatedTotal >= rateLimit) {
          node.rejected429 += 1;
          newLogs.unshift({
            id: Date.now() + Math.random(),
            ts: baseTime,
            node: node.id,
            status: 429,
            detail: `CRDT count ${estimatedTotal} >= limit ${rateLimit} (HTTP 429)`,
          });
          continue;
        }

        // 2. AdaptiveConcurrencyGuard (TCP Vegas) check
        const simulatedInFlight = node.inFlight + 1;
        const rttCurr = backendLatencySpike ? 145 : 14;
        const queueSize = node.vegasLimit * (1 - node.minRTT / rttCurr);
        const alpha = 2;
        const beta = 4;

        let nextLimit = node.vegasLimit;
        if (queueSize < alpha) {
          nextLimit = Math.min(12, node.vegasLimit + 1);
        } else if (queueSize > beta) {
          nextLimit = Math.max(2, node.vegasLimit - 2);
        }
        node.lastRTT = rttCurr;

        if (mode !== 'RateLimitOnly' && simulatedInFlight > nextLimit) {
          node.vegasLimit = nextLimit;
          node.rejected503 += 1;
          newLogs.unshift({
            id: Date.now() + Math.random(),
            ts: baseTime,
            node: node.id,
            status: 503,
            detail: `Vegas queue=${queueSize.toFixed(1)} > limit=${nextLimit} (HTTP 503)`,
          });
          continue;
        }

        // Allowed!
        node.vegasLimit = nextLimit;
        node.inFlight = Math.min(nextLimit, simulatedInFlight);
        if (mode !== 'ConcurrencyOnly') {
          node.vectorClock[node.id] = (node.vectorClock[node.id] ?? 0) + 1;
        }
        node.allowedCount += 1;
        newLogs.unshift({
          id: Date.now() + Math.random(),
          ts: baseTime,
          node: node.id,
          status: 200,
          detail: `Proxied to upstream (RTT=${rttCurr}ms, VegasLimit=${nextLimit})`,
        });
      }

      // Decay inFlight slightly after burst completes
      return next.map((n) => ({
        ...n,
        inFlight: Math.max(0, Math.floor(n.inFlight * 0.4)),
      }));
    });

    if (targetIdx === 'rr') setRrIndex(currentRR);
    setLogs((prev) => [...newLogs.slice(0, 12), ...prev].slice(0, 18));
  };

  const togglePartition = (nodeId: string) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, partitioned: !n.partitioned } : n)));
  };

  const resetSim = () => {
    setNodes(INITIAL_NODES());
    setLogs([]);
    setBackendLatencySpike(false);
    setGossipTickCount(0);
  };

  return (
    <section id="simulator" className="border-b border-slate-800/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Interactive Frontend Playground
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Live CRDT Gossip &amp; TCP Vegas Mesh Simulator
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Send request bursts, spike backend RTT to trigger TCP Vegas load shedding, or partition Node 3 to watch
              Aegis maintain AP availability and converge automatically when healed.
            </p>
          </div>
          <button
            type="button"
            onClick={resetSim}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Cluster
          </button>
        </div>

        {/* Control Bar */}
        <div className="mt-8 grid gap-4 rounded-2xl border border-slate-800 bg-[#0b101b] p-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            <label className="block font-mono text-xs font-semibold text-slate-400">PROTECTION MODE</label>
            <div className="flex flex-wrap gap-1.5">
              {(['Strict', 'RateLimitOnly', 'ConcurrencyOnly'] as SimMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                    mode === m
                      ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/50'
                      : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 lg:col-span-3">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="font-semibold text-slate-400">CLUSTER RATE LIMIT</span>
              <span className="text-cyan-300">{rateLimit} req / window</span>
            </div>
            <input
              type="range"
              min={6}
              max={40}
              value={rateLimit}
              onChange={(e) => setRateLimit(Number(e.target.value))}
              className="w-full accent-cyan-400"
              aria-label="Cluster Rate Limit"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => setBackendLatencySpike((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                backendLatencySpike
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {backendLatencySpike ? 'Backend Latency: 145ms (Spiking)' : 'Simulate Backend Spike'}
            </button>
            <button
              type="button"
              onClick={() => sendRequests('rr', 5)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              <Send className="h-3.5 w-3.5" />
              Burst 5 (Round-Robin)
            </button>
            <button
              type="button"
              onClick={() => sendRequests('rr', 12)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Zap className="h-3.5 w-3.5" />
              Burst 12
            </button>
          </div>
        </div>

        {/* 3 Nodes Grid */}
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {nodes.map((node, idx) => {
            const totalView = clockSum(node.vectorClock);
            const pct = Math.min(100, Math.round((totalView / rateLimit) * 100));
            return (
              <div
                key={node.id}
                className={`rounded-2xl border p-5 transition ${
                  node.partitioned
                    ? 'border-amber-500/40 bg-[#14100b]'
                    : 'border-slate-800 bg-[#0b101b]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-bold text-white">{node.label}</span>
                      <code className="font-mono text-xs text-slate-400">:{node.port}</code>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-500">{node.id}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePartition(node.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
                      node.partitioned
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {node.partitioned ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
                    {node.partitioned ? 'Partitioned' : 'Mesh Online'}
                  </button>
                </div>

                {/* CRDT Vector Clock */}
                <div className="mt-4 rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-slate-400">CRDT Vector Clock</span>
                    <span className="font-semibold text-cyan-300">
                      Sum: {totalView} / {rateLimit}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        totalView >= rateLimit ? 'bg-rose-500' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                    {Object.entries(node.vectorClock).map(([k, val]) => (
                      <div key={k} className="rounded bg-slate-900 px-2 py-1 text-center text-slate-300">
                        <span className="text-slate-500">{k.replace('node-', 'N')}: </span>
                        <span className="font-semibold text-white">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vegas Concurrency + Counts */}
                <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs">
                  <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
                    <div className="text-[11px] text-slate-400">Vegas Limit</div>
                    <div className="mt-1 text-base font-bold text-emerald-300">{node.vegasLimit}</div>
                    <div className="text-[10px] text-slate-500">RTT: {node.lastRTT}ms</div>
                  </div>
                  <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
                    <div className="text-[11px] text-slate-400">Decisions</div>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className="text-emerald-300">200:{node.allowedCount}</span>
                      <span className="text-rose-400">429:{node.rejected429}</span>
                      <span className="text-amber-300">503:{node.rejected503}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => sendRequests(idx, 4)}
                  className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 py-2 font-mono text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
                >
                  <Send className="h-3 w-3" />
                  Send 4 Requests to {node.label}
                </button>
              </div>
            );
          })}
        </div>

        {/* Gossip status + Request log */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-[#0b101b] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
              <Activity className="h-4 w-4 text-emerald-400" />
              <span>UDP Gossip Sync Ticks:</span>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                #{gossipTickCount}
              </span>
              <span className="hidden text-slate-500 sm:inline">(G-Counter join-semilattice max merge)</span>
            </div>
            <button
              type="button"
              onClick={runGossipTick}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-500/50"
            >
              Force Gossip Sync Now
            </button>
          </div>

          <div className="mt-3 max-h-44 overflow-y-auto font-mono text-xs">
            {logs.length === 0 ? (
              <div className="py-4 text-center text-slate-500">
                Click &quot;Burst 5&quot;, &quot;Burst 12&quot;, or send traffic to any node to inspect live CRDT &amp;
                Vegas evaluation logs.
              </div>
            ) : (
              <div className="space-y-1.5">
                {logs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/70 px-3 py-1.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-500">{entry.ts}</span>
                      <span className="text-cyan-300">{entry.node}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          entry.status === 200
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : entry.status === 429
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        HTTP {entry.status}
                      </span>
                    </div>
                    <span className="text-slate-300">{entry.detail}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
