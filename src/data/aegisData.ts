export const REPO_BASE = 'https://github.com/dhanraj-12/Aegis';
export const REPO_BLOB = `${REPO_BASE}/blob/main`;
export const REPO_TREE = `${REPO_BASE}/tree/main`;

export const LINKS = {
  repo: REPO_BASE,
  readme: `${REPO_BLOB}/README.md`,
  geminiGuide: `${REPO_BLOB}/GEMINI.md`,
  configYaml: `${REPO_BLOB}/config.yaml`,
  dockerfile: `${REPO_BLOB}/Dockerfile`,
  dockerCompose: `${REPO_BLOB}/docker-compose.yaml`,
  dockerPush: `${REPO_BLOB}/docker_push.sh`,
  makefile: `${REPO_BLOB}/Makefile`,
  goMod: `${REPO_BLOB}/go.mod`,
  proto: `${REPO_BLOB}/api/proto/state.proto`,
  cmdProxy: `${REPO_BLOB}/cmd/proxy/main.go`,
  pkgConfig: `${REPO_TREE}/pkg/config`,
  pkgConfigFile: `${REPO_BLOB}/pkg/config/config.go`,
  pkgCrdt: `${REPO_TREE}/pkg/crdt`,
  pkgCrdtGcounter: `${REPO_BLOB}/pkg/crdt/gcounter.go`,
  pkgCrdtLimiter: `${REPO_BLOB}/pkg/crdt/limiter.go`,
  pkgGossip: `${REPO_TREE}/pkg/gossip`,
  pkgGossipFile: `${REPO_BLOB}/pkg/gossip/gossip.go`,
  pkgShield: `${REPO_TREE}/pkg/shield`,
  pkgShieldInterface: `${REPO_BLOB}/pkg/shield/shield.go`,
  pkgShieldRatelimit: `${REPO_BLOB}/pkg/shield/ratelimit.go`,
  pkgShieldConcurrency: `${REPO_BLOB}/pkg/shield/concurrency.go`,
  pkgShieldComposite: `${REPO_BLOB}/pkg/shield/composite.go`,
  pkgShieldMiddleware: `${REPO_BLOB}/pkg/shield/middleware.go`,
  docsDir: `${REPO_TREE}/docs`,
  docCapTheorem: `${REPO_BLOB}/docs/tradeoffs_and_cap_theorem.md`,
  docConcurrencyModes: `${REPO_BLOB}/docs/distributed_concurrency_and_protection_modes.md`,
  docTcpVegas: `${REPO_BLOB}/docs/tcp_vegas_implementation_plan.md`,
  docBareMetal: `${REPO_BLOB}/docs/bare_metal_audit_and_suggestions.md`,
  testBenchmark: `${REPO_TREE}/test/benchmark`,
  testLan: `${REPO_TREE}/test/lan`,
  issues: `${REPO_BASE}/issues`,
};

export interface HeroMetric {
  label: string;
  value: string;
  sublabel: string;
  detail: string;
  accent: 'cyan' | 'emerald' | 'sky' | 'amber';
}

export const HERO_METRICS: HeroMetric[] = [
  {
    label: 'Throughput Speedup',
    value: '7.5x',
    sublabel: '7,263.8 RPS vs 972.0 RPS Redis',
    detail: 'Measured across 3,000 requests with 30 concurrent workers',
    accent: 'cyan',
  },
  {
    label: 'p99 Tail Latency Drop',
    value: '95.7%',
    sublabel: '9.44 ms vs 218.93 ms Redis',
    detail: 'Eliminates synchronous TCP round-trips to centralized stores',
    accent: 'emerald',
  },
  {
    label: 'Critical-Path Network I/O',
    value: '0 Hops',
    sublabel: '< 50 us local RAM evaluation',
    detail: 'In-memory CRDT check & atomic Vegas guard on proxy path',
    accent: 'sky',
  },
  {
    label: 'Delivery Reliability',
    value: '100%',
    sublabel: '3,000 / 3,000 vs 0 / 3,000 Redis',
    detail: 'Zero DB stall failures under high concurrency bursts',
    accent: 'amber',
  },
];

export interface CoreFeature {
  id: string;
  title: string;
  pkgName: string;
  pkgHref: string;
  summary: string;
  highlights: string[];
  badge: string;
}

export const CORE_FEATURES: CoreFeature[] = [
  {
    id: 'crdt-rate-limit',
    title: 'Decentralized CRDT Rate Limiting',
    pkgName: 'pkg/crdt',
    pkgHref: LINKS.pkgCrdt,
    badge: 'HTTP 429',
    summary:
      'Time-bucketed Grow-Only Counters (G-Counters) compute sliding window velocity locally in RAM without distributed locks.',
    highlights: [
      'EstimatedCount = (PreviousCounts x Overlap) + CurrentCounts',
      'Idempotent, commutative join-semilattice merge: max(local[i], remote[i])',
      'Background janitor EvictStale() clears buckets older than 2 x windowSize',
    ],
  },
  {
    id: 'udp-gossip',
    title: 'Asynchronous UDP Protobuf Gossip',
    pkgName: 'pkg/gossip',
    pkgHref: LINKS.pkgGossip,
    badge: '500ms Tick',
    summary:
      'Nodes continuously broadcast active vector-clock snapshots in compact Protobuf datagrams completely off the HTTP critical path.',
    highlights: [
      'Safe 1400-byte MTU UDP receive buffer prevents IP fragmentation',
      'Self-broadcast filtering discards packets where SenderId == localNodeID',
      'Full state snapshots auto-repair dropped UDP packets on the next tick',
    ],
  },
  {
    id: 'tcp-vegas',
    title: 'TCP Vegas Adaptive Concurrency',
    pkgName: 'pkg/shield',
    pkgHref: LINKS.pkgShieldConcurrency,
    badge: 'HTTP 503',
    summary:
      'Monitors upstream round-trip latency gradient to shed load automatically before backend worker pools collapse.',
    highlights: [
      'QueueSize = CurrentLimit x (1 - RTT_min / RTT_curr) tuned by Alpha & Beta',
      'Ignores upstream 5xx errors so backend failures do not collapse limits',
      'Periodic RTT_min baseline reset prevents stale latency poisoning',
    ],
  },
  {
    id: 'guard-modes',
    title: 'Pluggable Guard Hierarchy & Modes',
    pkgName: 'pkg/shield',
    pkgHref: LINKS.pkgShieldComposite,
    badge: '3 Modes',
    summary:
      'Unified Guard interface composes rate limiting and concurrency control sequentially with automatic rollback.',
    highlights: [
      'RateLimitOnly: enforces cluster-wide velocity limits (HTTP 429)',
      'ConcurrencyOnly: skips CRDT/gossip overhead, runs Vegas only (HTTP 503)',
      'Strict: ChainGuard chains both guards and rolls back on downstream reject',
    ],
  },
  {
    id: 'key-extraction',
    title: 'NAT-Aware Identifier Extraction',
    pkgName: 'pkg/shield',
    pkgHref: LINKS.pkgShieldMiddleware,
    badge: '4-Tier Precedence',
    summary:
      'Resolves caller identity in strict priority order so authenticated tenants are never penalized by shared corporate NAT IPs.',
    highlights: [
      '1. X-API-Key header -> AuthRateLimit',
      '2. Authorization: Bearer token -> AuthRateLimit',
      '3. CF-Connecting-IP / first X-Forwarded-For -> IPRateLimit',
      '4. Fallback r.RemoteAddr parsed via net.SplitHostPort (IPv4 & IPv6)',
    ],
  },
  {
    id: 'reverse-proxy',
    title: 'High-Concurrency Go Reverse Proxy',
    pkgName: 'cmd/proxy',
    pkgHref: LINKS.cmdProxy,
    badge: 'Distroless',
    summary:
      'Production-tuned HTTP reverse proxy packaged in an unprivileged Debian 12 distroless image with graceful drain.',
    highlights: [
      'Connection pool tuned to MaxIdleConns: 2000 & MaxIdleConnsPerHost: 1000',
      'Traps SIGINT / SIGTERM with a 10s graceful HTTP server drain timeout',
      'Minimal dependencies: stdlib + go.yaml.in/yaml/v4 + google.golang.org/protobuf',
    ],
  },
];

export interface BenchmarkMetricRow {
  metric: string;
  redis: string;
  aegis: string;
  advantage: string;
  aegisPercent: number;
  redisPercent: number;
}

export interface BenchmarkSuite {
  id: 'cluster' | 'lan';
  title: string;
  subtitle: string;
  sampleInfo: string;
  timestamp: string;
  sourceHref: string;
  highlights: {
    throughputSpeedup: string;
    aegisRps: string;
    redisRps: string;
    p99Drop: string;
    aegisP99: string;
    redisP99: string;
    p50Drop: string;
    aegisP50: string;
    redisP50: string;
    deliveriesAegis: string;
    deliveriesRedis: string;
  };
  rows: BenchmarkMetricRow[];
}

export const BENCHMARK_SUITES: Record<'cluster' | 'lan', BenchmarkSuite> = {
  cluster: {
    id: 'cluster',
    title: 'Docker Cluster Benchmark',
    subtitle: '3-node Aegis CRDT cluster vs centralized Redis traditional proxy on local Docker bridge network.',
    sampleInfo: '3,000 requests across 30 concurrent workers',
    timestamp: '2026-11-20 10:43:41 IST',
    sourceHref: LINKS.testBenchmark,
    highlights: {
      throughputSpeedup: '7.5x',
      aegisRps: '7,263.8 req/s',
      redisRps: '972.0 req/s',
      p99Drop: '95.7%',
      aegisP99: '9.44 ms',
      redisP99: '218.93 ms',
      p50Drop: '66.2%',
      aegisP50: '3.72 ms',
      redisP50: '11.03 ms',
      deliveriesAegis: '3,000 / 3,000',
      deliveriesRedis: '0 / 3,000',
    },
    rows: [
      {
        metric: 'Throughput (RPS)',
        redis: '972.0 req/s',
        aegis: '7,263.8 req/s',
        advantage: '7.5x Higher',
        aegisPercent: 100,
        redisPercent: 13.4,
      },
      {
        metric: 'Minimum Latency',
        redis: '5.67 ms',
        aegis: '0.17 ms',
        advantage: '5.50 ms faster',
        aegisPercent: 3,
        redisPercent: 100,
      },
      {
        metric: 'p50 (Median Latency)',
        redis: '11.03 ms',
        aegis: '3.72 ms',
        advantage: '66.2% Faster',
        aegisPercent: 33.7,
        redisPercent: 100,
      },
      {
        metric: 'p90 Latency',
        redis: '120.42 ms',
        aegis: '6.57 ms',
        advantage: '94.5% Lower',
        aegisPercent: 5.5,
        redisPercent: 100,
      },
      {
        metric: 'p99 Latency (Tail)',
        redis: '218.93 ms',
        aegis: '9.44 ms',
        advantage: '95.7% Lower',
        aegisPercent: 4.3,
        redisPercent: 100,
      },
      {
        metric: 'p99.9 Latency',
        redis: '233.20 ms',
        aegis: '11.15 ms',
        advantage: '95.2% Lower',
        aegisPercent: 4.8,
        redisPercent: 100,
      },
      {
        metric: 'Max Observed Latency',
        redis: '233.32 ms',
        aegis: '13.21 ms',
        advantage: 'Immune to DB stall',
        aegisPercent: 5.7,
        redisPercent: 100,
      },
      {
        metric: 'Successful Deliveries',
        redis: '0 / 3,000',
        aegis: '3,000 / 3,000',
        advantage: '100% Reliability',
        aegisPercent: 100,
        redisPercent: 0,
      },
    ],
  },
  lan: {
    id: 'lan',
    title: 'Multi-Machine LAN Benchmark',
    subtitle: 'Real physical multi-laptop deployment communicating over LAN UDP gossip vs remote Redis.',
    sampleInfo: '1,000 requests across 20 concurrent workers',
    timestamp: '2026-11-20 11:30:23 IST',
    sourceHref: LINKS.testLan,
    highlights: {
      throughputSpeedup: '3.9x',
      aegisRps: '1,224.4 req/s',
      redisRps: '317.5 req/s',
      p99Drop: '77.4%',
      aegisP99: '48.02 ms',
      redisP99: '212.60 ms',
      p50Drop: '57.6%',
      aegisP50: '12.41 ms',
      redisP50: '29.25 ms',
      deliveriesAegis: '155 / 1,000',
      deliveriesRedis: '30 / 1,000',
    },
    rows: [
      {
        metric: 'Throughput (RPS)',
        redis: '317.5 req/s',
        aegis: '1,224.4 req/s',
        advantage: '3.9x Higher',
        aegisPercent: 100,
        redisPercent: 25.9,
      },
      {
        metric: 'Minimum Latency',
        redis: '16.69 ms',
        aegis: '6.03 ms',
        advantage: '10.66 ms faster',
        aegisPercent: 36.1,
        redisPercent: 100,
      },
      {
        metric: 'p50 (Median Latency)',
        redis: '29.25 ms',
        aegis: '12.41 ms',
        advantage: '57.6% Faster',
        aegisPercent: 42.4,
        redisPercent: 100,
      },
      {
        metric: 'p90 Latency',
        redis: '144.63 ms',
        aegis: '26.62 ms',
        advantage: '81.6% Lower',
        aegisPercent: 18.4,
        redisPercent: 100,
      },
      {
        metric: 'p99 Latency (Tail)',
        redis: '212.60 ms',
        aegis: '48.02 ms',
        advantage: '77.4% Lower',
        aegisPercent: 22.6,
        redisPercent: 100,
      },
      {
        metric: 'p99.9 Latency',
        redis: '229.42 ms',
        aegis: '48.14 ms',
        advantage: '79.0% Lower',
        aegisPercent: 21.0,
        redisPercent: 100,
      },
      {
        metric: 'Max Observed Latency',
        redis: '229.42 ms',
        aegis: '48.14 ms',
        advantage: 'Immune to DB stall',
        aegisPercent: 21.0,
        redisPercent: 100,
      },
      {
        metric: 'Successful Deliveries',
        redis: '30 / 1,000',
        aegis: '155 / 1,000',
        advantage: '5.2x more served',
        aegisPercent: 100,
        redisPercent: 19.4,
      },
    ],
  },
};

export interface PackageSymbol {
  name: string;
  signature: string;
  description: string;
  href: string;
}

export interface PackageDoc {
  id: string;
  path: string;
  title: string;
  summary: string;
  href: string;
  symbols: PackageSymbol[];
}

export const PACKAGES: PackageDoc[] = [
  {
    id: 'crdt',
    path: 'pkg/crdt',
    title: 'CRDT Sliding Window & G-Counter Engine',
    summary:
      'Thread-safe Grow-Only Counters and time-bucketed sliding window rate limiting with background memory eviction.',
    href: LINKS.pkgCrdt,
    symbols: [
      {
        name: 'GCounter',
        signature: 'Increment(nodeID) | Value() | Merge(remoteCounts) | State()',
        description:
          'Thread-safe Grow-Only Counter protected by sync.RWMutex using join-semilattice merge max(local[i], remote[i]).',
        href: LINKS.pkgCrdtGcounter,
      },
      {
        name: 'NewLimiter',
        signature: 'NewLimiter(localNode string, windowSize time.Duration) *Limiter',
        description: 'Initializes the bucket state map and spawns the background eviction janitor goroutine.',
        href: LINKS.pkgCrdtLimiter,
      },
      {
        name: 'Allow',
        signature: '(*Limiter).Allow(identifier string, limit uint64) bool',
        description:
          'Evaluates (PreviousCounts * Overlap) + CurrentCounts against limit; increments local counter if allowed.',
        href: LINKS.pkgCrdtLimiter,
      },
      {
        name: 'SnapShot & MergeState',
        signature: 'SnapShot() | MergeState(remoteState) | EvictStale() | Close()',
        description:
          'Produces non-stale vector-clock snapshots for UDP gossip, ingests peer deltas, and deletes buckets older than 2x windowSize.',
        href: LINKS.pkgCrdtLimiter,
      },
    ],
  },
  {
    id: 'gossip',
    path: 'pkg/gossip',
    title: 'Asynchronous UDP Protobuf Gossip Engine',
    summary:
      'Decoupled background broadcaster and receiver synchronizing G-Counter vector clocks across cluster peers every 500ms.',
    href: LINKS.pkgGossip,
    symbols: [
      {
        name: 'Engine',
        signature: 'NewEngine(limiter *crdt.Limiter, localnode string, cfg *config.Config) *Engine',
        description: 'Constructs the peer-to-peer UDP gossip engine bound to GossipPort and Peers.',
        href: LINKS.pkgGossipFile,
      },
      {
        name: 'Start',
        signature: '(*Engine).Start()',
        description: 'Launches listenUDP() and broadcastUDP() background goroutines.',
        href: LINKS.pkgGossipFile,
      },
      {
        name: 'listenUDP',
        signature: '(*Engine).listenUDP()',
        description:
          'Reads up to 1400-byte MTU datagrams, unmarshals GossipPayload, filters self-broadcasts, and calls MergeState.',
        href: LINKS.pkgGossipFile,
      },
      {
        name: 'broadcastUDP',
        signature: '(*Engine).broadcastUDP()',
        description:
          'Fires every 500ms, calls limiter.SnapShot(), serializes Protobuf GossipPayload, and sends UDP datagrams to peers.',
        href: LINKS.pkgGossipFile,
      },
    ],
  },
  {
    id: 'shield',
    path: 'pkg/shield',
    title: 'Universal Guard, TCP Vegas & HTTP Middleware',
    summary:
      'Pluggable protection pipeline enforcing HTTP 429 rate limits, HTTP 503 Vegas load shedding, and NAT-safe identity extraction.',
    href: LINKS.pkgShield,
    symbols: [
      {
        name: 'Guard & Decision',
        signature: 'Acquire(ctx context.Context, identifier string, limit uint64) (Decision, DoneFunc)',
        description:
          'Universal protection contract returning Decision{Allowed, StatusCode, Reason} and completion callback DoneFunc(statusCode, latency).',
        href: LINKS.pkgShieldInterface,
      },
      {
        name: 'RateLimitGuard',
        signature: 'Wraps crdt.Limiter -> HTTP 429 Too Many Requests',
        description: 'Evaluates sliding-window CRDT velocity limits in local memory.',
        href: LINKS.pkgShieldRatelimit,
      },
      {
        name: 'AdaptiveConcurrencyGuard',
        signature: 'NewAdaptiveConcurrencyGuard(initial, minLimit, maxLimit, alpha, beta, rttWindow)',
        description:
          'Tracks atomic inFlight count and adjusts concurrency limit via TCP Vegas queue-size estimation while ignoring upstream 5xx.',
        href: LINKS.pkgShieldConcurrency,
      },
      {
        name: 'ChainGuard & BuildGuard',
        signature: 'BuildGuard(cfg *config.Config, rateLimiter *crdt.Limiter) Guard',
        description:
          'Assembles RateLimitOnly, ConcurrencyOnly, or Strict ChainGuard with automatic rollback when a downstream guard rejects.',
        href: LINKS.pkgShieldComposite,
      },
      {
        name: 'ExtractIdentifier & ProtectionMiddleware',
        signature: 'ExtractIdentifier(r *http.Request, cfg *config.Config) (string, uint64)',
        description:
          'Extracts X-API-Key, Bearer token, CF-Connecting-IP/X-Forwarded-For, or net.SplitHostPort(RemoteAddr) and proxies allowed requests.',
        href: LINKS.pkgShieldMiddleware,
      },
    ],
  },
  {
    id: 'config',
    path: 'pkg/config',
    title: 'YAML Configuration & Validation',
    summary: 'Strongly typed YAML configuration loader validating ports, upstream URLs, durations, and Vegas invariants.',
    href: LINKS.pkgConfig,
    symbols: [
      {
        name: 'Config',
        signature: 'ProxyPort, GossipPort, Peers, BackendURL, Protection',
        description: 'Root configuration schema loaded from config.yaml via go.yaml.in/yaml/v4.',
        href: LINKS.pkgConfigFile,
      },
      {
        name: 'ProtectionConfig',
        signature: 'Mode ("RateLimitOnly" | "ConcurrencyOnly" | "Strict"), RateLimit, Concurrency',
        description: 'Selects active protection mode and embeds RateLimitConfig & ConcurrencyConfig.',
        href: LINKS.pkgConfigFile,
      },
      {
        name: 'LoadConfig & Validate',
        signature: 'LoadConfig(path string) (*Config, error) | (*Config).Validate() error',
        description:
          'Reads YAML from disk and validates ports, URL formatting, MinInFlight <= InitialLimit <= MaxInFlight, and Alpha < Beta.',
        href: LINKS.pkgConfigFile,
      },
    ],
  },
  {
    id: 'proxy',
    path: 'cmd/proxy & api/proto',
    title: 'Proxy Entrypoint & Protobuf Schema',
    summary: 'Binary lifecycle manager, high-concurrency HTTP transport pool, signal trapping, and wire schema.',
    href: LINKS.cmdProxy,
    symbols: [
      {
        name: 'main()',
        signature: '-config config.yaml -> Boot CRDT, Gossip, Guard, ReverseProxy & Signal Drain',
        description:
          'Initializes node-{GossipPort}, configures MaxIdleConns: 2000 / MaxIdleConnsPerHost: 1000, and drains gracefully on SIGINT/SIGTERM.',
        href: LINKS.cmdProxy,
      },
      {
        name: 'GossipPayload (proto3)',
        signature: 'string sender_id = 1; int64 timestamp = 2; map<string, GCounter> states = 3;',
        description: 'Compact Protocol Buffers wire schema mapping node IDs to uint64 request counts.',
        href: LINKS.proto,
      },
    ],
  },
];

export interface CapComparisonRow {
  property: string;
  redis: string;
  raft: string;
  aegis: string;
}

export const CAP_COMPARISON: CapComparisonRow[] = [
  {
    property: 'CAP Classification',
    redis: 'CP (Centralized Master)',
    raft: 'CP (Quorum Consensus)',
    aegis: 'AP (Strong Eventual Consistency)',
  },
  {
    property: 'Critical-Path Network I/O',
    redis: '1 Sync TCP RTT (1.5 - 3ms)',
    raft: '1-2 Quorum RTTs (3 - 10ms+)',
    aegis: '0 Network Calls (In-Memory RAM)',
  },
  {
    property: 'Evaluation Latency',
    redis: '1.5ms - 5.0ms+',
    raft: '5.0ms - 20.0ms+',
    aegis: '< 0.05ms (< 50 microseconds)',
  },
  {
    property: 'Failure Mode on DB Outage',
    redis: 'Gateway Outage (HTTP 500)',
    raft: 'Gateway Freeze (No Quorum)',
    aegis: 'Autonomous Local Operation',
  },
  {
    property: 'Counter Accuracy',
    redis: 'Strict Linearizability',
    raft: 'Strict Linearizability',
    aegis: 'Eventual Convergence (500ms)',
  },
  {
    property: 'Cross-Node Protocol',
    redis: 'TCP to Central Redis',
    raft: 'TCP Raft Consensus Log',
    aegis: 'Async UDP Protobuf Gossip',
  },
  {
    property: 'Load Shedding',
    redis: 'Manual Static Limits',
    raft: 'Manual Static Limits',
    aegis: 'Dynamic TCP Vegas Gradient',
  },
];

export const CAP_QA = [
  {
    question: 'Why did Aegis sacrifice strict linearizability instead of using Redis?',
    answer:
      'Synchronous Redis lookups place a 1.2ms-3.0ms+ network RTT floor on every HTTP request inside a VPC (10-80ms cross-AZ) and create a single point of failure. Aegis chooses AP with Strong Eventual Consistency so 100% of requests evaluate in local RAM in under 50 microseconds.',
  },
  {
    question: 'What happens if UDP gossip packets are dropped on the network?',
    answer:
      'Nodes never gossip fragile "+1" delta events. Instead, each node broadcasts its full active G-Counter vector clocks. Because the merge operator max(A, B) is monotonic, commutative, and idempotent, any dropped packet is automatically repaired by the next 500ms broadcast.',
  },
  {
    question: 'Can a burst exceed the quota during the 500ms convergence window?',
    answer:
      'During simultaneous multi-node bursts within a single 500ms gossip tick, local nodes evaluate against local state before merging, allowing a minor transient variance (e.g., 105-110 requests on a 100 req/min quota) before convergence clamps the entire cluster to HTTP 429.',
  },
];

export interface RoadmapItem {
  phase: string;
  title: string;
  description: string;
  status: 'completed' | 'in_progress';
  href?: string;
}

export const ROADMAP: RoadmapItem[] = [
  {
    phase: 'Phase 1A',
    title: 'Setup & YAML Config',
    description: 'Project scaffolding, YAML config parser, port/Vegas boundary validation, and CLI flags.',
    status: 'completed',
    href: LINKS.pkgConfig,
  },
  {
    phase: 'Phase 1B',
    title: 'Protobuf Wire Schema',
    description: 'Defined state.proto with GCounter vector clocks and GossipPayload messages.',
    status: 'completed',
    href: LINKS.proto,
  },
  {
    phase: 'Phase 1C',
    title: 'CRDT Engine & Eviction',
    description: 'Thread-safe G-Counter, Sliding Window counter, stale bucket eviction, and race tests.',
    status: 'completed',
    href: LINKS.pkgCrdt,
  },
  {
    phase: 'Phase 1D',
    title: 'UDP Gossip Mesh',
    description: '500ms periodic broadcaster and 1400-byte MTU inbound UDP listener with self-loop filtering.',
    status: 'completed',
    href: LINKS.pkgGossip,
  },
  {
    phase: 'Phase 1E',
    title: 'Protection Shield & Vegas',
    description: 'Universal Guard pattern, ChainGuard rollback, TCP Vegas concurrency, and 429/503 middleware.',
    status: 'completed',
    href: LINKS.pkgShield,
  },
  {
    phase: 'Phase 2',
    title: 'Distroless Container & Cluster',
    description: 'Multi-stage distroless Dockerfile (nonroot) and 3-node Docker Compose cluster + Redis comparison.',
    status: 'completed',
    href: LINKS.dockerCompose,
  },
  {
    phase: 'Phase 3',
    title: 'Chaos Testing & Benchmarking',
    description: 'Toxiproxy network partition tests and Vegeta / load_generator latency benchmarks (p50, p99).',
    status: 'in_progress',
    href: LINKS.testBenchmark,
  },
  {
    phase: 'Phase 4',
    title: 'Cloud-Native Delivery',
    description: 'Kubernetes manifests (Sidecar & Gateway deployment modes) and Helm chart packaging.',
    status: 'in_progress',
    href: LINKS.docsDir,
  },
];

export const ARCHITECTURE_DOCS = [
  {
    title: 'CAP Theorem & Architectural Trade-offs',
    file: 'docs/tradeoffs_and_cap_theorem.md',
    description: 'Formal AP vs CP analysis, 500ms convergence window sequence, and comparison matrix.',
    href: LINKS.docCapTheorem,
  },
  {
    title: 'Distributed Concurrency & Protection Modes',
    file: 'docs/distributed_concurrency_and_protection_modes.md',
    description: 'Deep dive into RateLimitOnly, ConcurrencyOnly, Strict ChainGuard, and rollback semantics.',
    href: LINKS.docConcurrencyModes,
  },
  {
    title: 'TCP Vegas Implementation Plan',
    file: 'docs/tcp_vegas_implementation_plan.md',
    description: 'Queue-delay gradient math, Alpha/Beta thresholds, RTT_min reset window, and 5xx immunity.',
    href: LINKS.docTcpVegas,
  },
  {
    title: 'Bare-Metal Audit & Performance Suggestions',
    file: 'docs/bare_metal_audit_and_suggestions.md',
    description: 'Low-level transport tuning, connection pooling, and lock contention audit.',
    href: LINKS.docBareMetal,
  },
];
