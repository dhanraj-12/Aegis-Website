import { useState } from 'react';
import { BarChart3, ExternalLink } from 'lucide-react';
import { BENCHMARK_SUITES } from '../data/aegisData';

export function BenchmarksSection() {
  const [suiteKey, setSuiteKey] = useState<'cluster' | 'lan'>('cluster');
  const suite = BENCHMARK_SUITES[suiteKey];

  const latencyRows = suite.rows.filter((r) => r.metric.includes('Latency'));

  return (
    <section id="benchmarks" className="border-b border-slate-800/80 bg-[#080b12] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Empirical Evaluation
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Aegis CRDT vs Centralized Redis Benchmarks
            </h2>
            <p className="mt-3 text-base text-slate-300">{suite.subtitle}</p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setSuiteKey('cluster')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                suiteKey === 'cluster'
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Docker Cluster (3,000 reqs)
            </button>
            <button
              type="button"
              onClick={() => setSuiteKey('lan')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                suiteKey === 'lan'
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Multi-Machine LAN (1,000 reqs)
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="text-xs font-medium text-slate-400">Throughput Speedup</div>
            <div className="mt-1.5 font-display text-3xl font-bold text-cyan-300">
              {suite.highlights.throughputSpeedup}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-300">
              Aegis: {suite.highlights.aegisRps} vs Redis: {suite.highlights.redisRps}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="text-xs font-medium text-slate-400">Tail Latency (p99) Reduction</div>
            <div className="mt-1.5 font-display text-3xl font-bold text-emerald-300">
              {suite.highlights.p99Drop}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-300">
              Aegis: {suite.highlights.aegisP99} vs Redis: {suite.highlights.redisP99}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="text-xs font-medium text-slate-400">Median Latency (p50) Reduction</div>
            <div className="mt-1.5 font-display text-3xl font-bold text-sky-300">
              {suite.highlights.p50Drop}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-300">
              Aegis: {suite.highlights.aegisP50} vs Redis: {suite.highlights.redisP50}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-5">
            <div className="text-xs font-medium text-slate-400">Successful Deliveries</div>
            <div className="mt-1.5 font-display text-3xl font-bold text-white">
              {suite.highlights.deliveriesAegis}
            </div>
            <div className="mt-1 font-mono text-xs text-rose-300">
              Redis: {suite.highlights.deliveriesRedis}
            </div>
          </div>
        </div>

        {/* Visual Bar Comparison + Full Table */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101b] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-cyan-400" />
                <h3 className="font-display text-base font-semibold text-white">
                  Latency Distribution (Lower is Better)
                </h3>
              </div>
              <span className="font-mono text-[11px] text-slate-400">ms</span>
            </div>

            <div className="mt-6 space-y-5">
              {latencyRows.map((row) => (
                <div key={row.metric} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-slate-300">{row.metric.replace(' Latency', '')}</span>
                    <span className="text-emerald-300">{row.advantage}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-12 font-mono text-[11px] text-cyan-300">Aegis</span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                          style={{ width: `${Math.max(3, row.aegisPercent)}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-mono text-[11px] text-white">{row.aegis}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="w-12 font-mono text-[11px] text-rose-300">Redis</span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full bg-rose-500/80 transition-all duration-500"
                          style={{ width: `${row.redisPercent}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-mono text-[11px] text-slate-300">{row.redis}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#0b101b] lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-white">Full Empirical Metrics</h3>
                <p className="font-mono text-[11px] text-slate-400">
                  {suite.sampleInfo} · {suite.timestamp}
                </p>
              </div>
              <a
                href={suite.sourceHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400 hover:underline"
              >
                Benchmark suite <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-slate-950/70 font-mono text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Metric</th>
                    <th className="px-4 py-3">Centralized Redis</th>
                    <th className="px-4 py-3 text-cyan-300">Aegis CRDT</th>
                    <th className="px-6 py-3">Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono">
                  {suite.rows.map((row) => (
                    <tr key={row.metric} className="hover:bg-slate-900/40">
                      <td className="px-6 py-3 font-sans font-medium text-slate-200">{row.metric}</td>
                      <td className="px-4 py-3 text-slate-400">{row.redis}</td>
                      <td className="px-4 py-3 font-semibold text-cyan-300">{row.aegis}</td>
                      <td className="px-6 py-3 text-emerald-300">{row.advantage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
