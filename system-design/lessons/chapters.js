/*
 * The System Design course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'sd-foundations',
    title: 'Foundations of System Design',
    summary: 'What system design is, the design process, requirements and scale, back-of-the-envelope estimates, latency and throughput, scalability, availability, and the design canvas used in every later chapter.',
    lessons: ['what-is-system-design', 'design-process', 'requirements-scale', 'estimation', 'latency-throughput', 'scalability', 'availability', 'sd-canvas']
  },
  {
    id: 'request-path',
    title: 'The Request Path',
    summary: 'What happens between a tap and an answer: DNS, connections and handshakes, CDNs, proxies, and why geography sets a floor on latency.',
    lessons: ['request-life', 'dns', 'cdn', 'proxies', 'geography']
  },
  {
    id: 'scaling',
    title: 'Scaling the Service Tier',
    summary: 'Bigger boxes or more boxes, stateless services and sessions, load-balancing algorithms, health checks and failover, autoscaling, and rate limiting.',
    lessons: ['vertical-horizontal', 'stateless-sessions', 'load-balancing', 'health-checks', 'autoscaling', 'rate-limiting']
  },
  {
    id: 'caching',
    title: 'Caching',
    summary: 'Cache layers from browser to database, caching patterns, hit rates and eviction, invalidation and stale data, distributed caches and consistent hashing, and how caches fail.',
    lessons: ['cache-layers', 'cache-patterns', 'hit-rate', 'invalidation', 'distributed-cache', 'cache-failures']
  },
  {
    id: 'data-scale',
    title: 'Data at Scale',
    summary: 'Storage as infrastructure: choosing stores, index trade-offs, replication, quorums, sharding, rebalancing, CAP and consistency models, and transactions across services with sagas.',
    lessons: ['choosing-storage', 'indexes-tradeoffs', 'replication', 'quorums', 'sharding', 'rebalancing', 'cap-consistency', 'sagas']
  },
  {
    id: 'async',
    title: 'Asynchronous Processing and Event Streaming',
    summary: 'Message queues, publish/subscribe, event streaming logs, delivery guarantees and idempotency, back-pressure and dead-letter queues, event sourcing and CQRS, and batch versus stream processing.',
    lessons: ['message-queues', 'pub-sub', 'event-logs', 'idempotency', 'backpressure-dlq', 'event-sourcing', 'batch-stream']
  },
  {
    id: 'reliability',
    title: 'Reliability and Resilience',
    summary: 'How systems fail and cascade, redundancy and single points of failure, timeouts and retries, circuit breakers and bulkheads, load shedding, consensus and leader election, disaster recovery, and chaos engineering.',
    lessons: ['how-systems-fail', 'redundancy', 'timeouts-retries', 'circuit-breakers', 'load-shedding', 'consensus', 'disaster-recovery', 'chaos-engineering']
  },
  {
    id: 'operations',
    title: 'Observability and Operations',
    summary: 'Logs, metrics and traces, distributed tracing, SLOs and alerting, deployment strategies, capacity planning, and cost-aware architecture.',
    lessons: ['logs-metrics-traces', 'tracing', 'slos-alerts', 'deployment', 'capacity-planning', 'cost-aware']
  },
  {
    id: 'cases-1',
    title: 'Case Studies I: Classic Systems',
    summary: 'Seven classic designs worked end to end: a URL shortener, a rate limiter service, a news feed, chat, notifications, typeahead and a web crawler.',
    lessons: ['url-shortener', 'rate-limiter-service', 'news-feed', 'chat', 'notifications', 'typeahead', 'web-crawler']
  },
  {
    id: 'cases-2',
    title: 'Case Studies II: Large-Scale Systems',
    summary: 'Eight larger designs: video streaming, ride sharing, payments, ticket booking for a hot event, a collaborative editor, a metrics platform, a distributed key-value store and an LLM chat assistant.',
    lessons: ['video-streaming', 'ride-sharing', 'payment-system', 'ticket-booking', 'collab-editor', 'metrics-platform', 'kv-store', 'llm-assistant']
  },
  {
    id: 'sd-interview',
    title: 'System Design Interview Prep',
    summary: 'The 45-minute framework, clarifying and fast estimation, a building-block cheat sheet, talking about trade-offs and failures, and six timed mock interviews.',
    lessons: ['interview-framework', 'clarify-estimate', 'building-blocks', 'tradeoffs-talk', 'sd-mocks']
  },
  {
    id: 'sd-capstones',
    title: 'Capstone Projects',
    summary: 'Four end-to-end designs, each with requirements, estimates, a scored design, a simulation against targets, a failure drill, decision records and an "evolve it" step: a global photo app, a multiplayer game backend, an IoT telemetry platform and a digital banking core.',
    lessons: ['capstone-photos', 'capstone-game', 'capstone-iot', 'capstone-bank']
  }
];
