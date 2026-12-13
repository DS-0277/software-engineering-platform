# Software Architecture and System Design: two-course outline (draft for review)

Status: **plan only, nothing built yet.** Built with [system-design-prompt.md](system-design-prompt.md).

Two separate courses, both on library shelf 15 "System Design and Software Architecture". Take them in this order:

| Order | Course | Folder | Saved-progress key | Size |
|---|---|---|---|---|
| 1 | **Software Architecture** | `software-architecture/` | `softwarearchitecture.progress.v1` | 12 chapters, 68 lessons, 3 capstones, 40-question final |
| 2 | **System Design** | `system-design/` | `systemdesign.progress.v1` | 12 chapters, 78 lessons, 4 capstones, 40-question final |

- Software Architecture is about **structure and decisions**: quality attributes, modularity, styles, DDD, integration, security architecture, documentation, case studies and architecture interviews.
- System Design is about **scale and failure**: estimation, the request path, scaling, caching, data at scale, async processing, reliability, operations, 15 worked case studies and system design interviews.
- Both use one **shared kit** in a root folder `design-kit/`: the simulation core, its 3D and 2D renderers, the design canvas and the new exercise kinds. Saved designs use the same format in both courses.
- About **180 interactive visuals** across the two courses, roughly a third of them 3D. Legend below.
- Practice mostly uses five new exercise kinds: **design** (canvas scored against a reference rubric), **sim** (tune a live simulation to hit targets), **estimate** (back-of-the-envelope), **scenario** ("what breaks if...?", ordering, matching), **decision** (write an ADR, self-scored against a checklist, then see a model answer).

Code where it helps: most lessons need no code, but a lesson can also use the **code** exercises from the language courses (JavaScript, Run button, checks, solutions) whenever writing or running code teaches the idea better. Likely candidates: a token-bucket limiter's behaviour, cache-aside with TTL, an idempotent consumer, outbox and saga steps, retries with backoff and jitter, a circuit breaker (all in System Design), ports-and-adapters swaps and fitness functions as checks (in Software Architecture), and small service handlers that the simulator calls in capstones. The builder adds more where it helps.

Visual legend: **[3D]** Three.js scene on the shared simulator · **[SIM]** 2D live simulation · **[ANIM]** step-through workflow animation (play, pause, step, speed) · **[CLICK]** clickable diagram · **[SLIDER]** live trade-off slider · **[DnD]** drag-and-drop sorting or building.

Scope guard: no language teaching, no DSA (algorithms only for what they do for the system), no SQL or database theory (storage only as infrastructure). Topics are not repeated across the two courses: System Design links back to Software Architecture where they meet (for example API design, sagas, security).

---

# Course 1: Software Architecture

### Chapter 1. Foundations of Software Architecture (5 lessons)

What architecture is, what architects do, and the notation and design canvas used across both courses.

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | What Is Software Architecture? | Architecture vs design, "the decisions that are hard to change", the two laws (everything is a trade-off; why matters more than how) | [3D] "Zoom levels": fly from a city (system landscape) down to a building (container) and a room (component) | scenario: architecture or design decision? (DnD sort) |
| 2 | The Architect's Role and Thinking | What architects do, architecture vs design decisions, breadth vs depth, staying hands-on | [CLICK] a week in the life of an architect: click each meeting or task to see the decision behind it | scenario: whose decision is this? |
| 3 | Requirements: Functional and Quality | Functional requirements vs quality attributes, constraints, assumptions | [DnD] sort 20 requirement cards | scenario: spot the hidden quality requirement |
| 4 | Reading and Drawing Architecture Diagrams | The course's notation, boxes and arrows, sync vs async lines, trust boundaries | [CLICK] the legend; first use of the **design canvas** | design: draw a simple web app (client, server, database) |
| 5 | Architecture and System Design | How this course and the System Design course fit together; one app drawn at three sizes (100, 100k, 100M users) | [CLICK] the same app at three scales, with the decisions each scale forces | scenario: architecture question or system design question? |

### Chapter 2. Quality Attributes (Architecture Characteristics) (6 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | The Quality Attribute Map | ISO/IEC 25010:2023 tour (9 characteristics), explicit vs implicit, "pick the top 3" | [CLICK] radial map, click a characteristic to see its sub-characteristics and examples | DnD: match characteristic to scenario |
| 2 | Operational Characteristics | Performance, scalability, elasticity, availability and reliability as architecture drivers (the numbers are taught in depth in System Design) | [SLIDER] load vs throughput curve that bends when a shared resource saturates; [CLICK] nines calculator | scenario: which characteristic does this requirement drive? |
| 3 | Maintainability, Testability, Deployability | Change cost over time, modifiability, release frequency, operability | [SIM] two teams' change cost over 3 years with different architecture choices | scenario |
| 4 | Identifying Characteristics | Reading them out of requirements, domain concerns and implicit needs; limiting to the few that matter | [DnD] highlight phrases in a product brief and turn them into characteristics | project: characteristics worksheet for a product brief |
| 5 | Measuring and Governing Characteristics | Operational, structural and process metrics, fitness functions | [ANIM] a fitness function failing a build when a dependency rule is broken | decision: write 3 fitness functions for a store |
| 6 | Trade-offs Between Attributes | Conflicts (security vs usability, consistency vs latency, cost vs availability), the architecture "star" chart | [SLIDER] trade-off board: raise one attribute and watch others move | project: rank attributes for 3 product briefs and justify |

### Chapter 3. Modularity and Components (5 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Cohesion and Coupling | Kinds of coupling, connascence (static vs dynamic) at the design level | [3D] modules as islands joined by bridges; drag a module and see which bridges strain | scenario: which change ripples furthest? |
| 2 | Boundaries and Dependency Direction | Stable vs volatile parts, depend toward stability, dependency inversion as an architecture rule | [CLICK] dependency graph that highlights cycles and wrong-way arrows | design: fix a cyclic component graph |
| 3 | Finding Components | Technical vs domain partitioning, actor/action and workflow approaches, granularity | [DnD] split a shop's features into components two ways and compare | design: partition a clinic booking system |
| 4 | Conway's Law and Team Topologies | Org shape mirrors system shape, inverse Conway manoeuvre, stream-aligned and platform teams | [ANIM] reorganise teams and watch the architecture redraw itself | scenario |
| 5 | Architecture Quantum and Granularity | Deployable units, static and dynamic coupling, integrators vs disintegrators | [SLIDER] split vs merge a service: watch deployment, latency and consistency gauges | decision: should these two services merge? |

### Chapter 4. Architecture Styles I: Single-Deployment Styles (6 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Layered Architecture | Presentation/business/persistence, closed vs open layers, sinkhole anti-pattern | [3D] layer cake; send a request and watch it pass through each layer | scenario: what breaks if a layer is skipped? |
| 2 | Modular Monolith | Domain modules in one deployable, enforced boundaries, when it beats microservices | [CLICK] same shop as layered vs modular; click a feature change to see what is touched | design: turn a layered shop into modules |
| 3 | Hexagonal and Clean Architecture | Ports and adapters, the dependency rule, swapping adapters | [ANIM] swap a database adapter and a UI adapter without the core changing | DnD: put parts in the right ring |
| 4 | Pipeline (Pipes and Filters) | Producers, filters, consumers; when data flows one way | [ANIM] an image or log pipeline with filters you can reorder | design: build a document-processing pipeline |
| 5 | Microkernel (Plug-in) | Core plus plug-ins, registries, contracts (editors, browsers, insurance rules) | [CLICK] add and remove plug-ins live | scenario |
| 6 | Comparing Single-Deployment Styles | Star ratings per characteristic, cost, team size fit | [SLIDER] interactive comparison matrix that re-ranks by your priorities | project: choose a style for 3 briefs, write an ADR |

### Chapter 5. Architecture Styles II: Distributed Styles (8 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | The Fallacies of Distributed Computing | The eight fallacies and what each costs you | [3D] packets crossing a network that drops, delays and reorders them on demand | scenario: which fallacy caused this outage? |
| 2 | Service-Based Architecture | Coarse services, shared database, the pragmatic middle ground | [CLICK] diagram with shared vs split database toggle | design |
| 3 | Service-Oriented Architecture and the ESB | Orchestration-driven SOA, enterprise service bus, why it fell out of favour | [ANIM] message through an ESB vs direct calls | scenario |
| 4 | Microservices | Bounded contexts, own your data, independent deploys, sidecars, choreography vs orchestration | [3D] a city of services; deploy one building while the rest keep running | design: break a shop into services |
| 5 | Event-Driven Architecture | Broker vs mediator topology, events vs commands, eventual consistency | [3D] events flying from producers through a broker to many consumers | scenario: what happens if a consumer is down for an hour? |
| 6 | Space-Based Architecture | Processing units, in-memory data grids, replicated caches for extreme spikes (ticket sales) | [SIM] ticket-sale spike with and without space-based units | sim: survive a 50x spike |
| 7 | Serverless and Cloud-Native | Functions, managed services, cold starts, cost model, vendor lock-in | [SLIDER] cost of serverless vs always-on servers as traffic changes | estimate: monthly cost comparison |
| 8 | Choosing an Architecture Style | Decision criteria, the "distributed big ball of mud", migration paths | [CLICK] decision tree you walk through | project: style decision with ADR for a fintech startup |

### Chapter 6. Domain-Driven Design for Architects (5 lessons)

Strategic DDD only, no code-level patterns.

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Ubiquitous Language and Subdomains | Core, supporting and generic subdomains, where to invest | [DnD] sort a delivery company's capabilities | scenario |
| 2 | Bounded Contexts and Context Maps | One model per context, relationships (customer/supplier, conformist, anti-corruption layer, shared kernel) | [CLICK] context map; click a relationship to see its integration style | design: context map for a hospital |
| 3 | Aggregates as Consistency Boundaries | What must change together, size of transactions, IDs across contexts | [ANIM] two orders racing for the last item, with big vs small aggregates | scenario |
| 4 | Event Storming | Domain events, commands, policies, finding boundaries on a timeline | [DnD] sticky-note event storming board | project: event-storm a food delivery flow |
| 5 | Breaking Up a Monolith | Strangler fig, branch by abstraction, anti-corruption layer, data migration | [ANIM] strangler fig: routes move one by one from monolith to services | design: migration plan in 4 steps |

### Chapter 7. Communication and Integration Between Components (7 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Sync vs Async Communication | Request/response vs messaging, temporal coupling, latency chains | [SIM] a 5-service synchronous chain vs an async version as one service slows down | scenario |
| 2 | Designing REST APIs | Resources, methods, status codes, pagination, filtering, idempotency keys | [CLICK] API explorer: send requests to a fake API and see responses | design: API for a booking system (scored on a checklist) |
| 3 | gRPC and GraphQL | Contracts, streaming, over/under-fetching, when each fits | [ANIM] the same screen loaded via REST, GraphQL and gRPC, counting round trips and bytes | scenario: pick the protocol |
| 4 | Real-Time: Polling, SSE and WebSockets | Short/long polling, server-sent events, WebSockets, connection cost at scale | [3D] clients holding open connections to a gateway; watch memory as clients grow | estimate: connections per server |
| 5 | API Gateways and Backends for Frontends | Routing, auth, aggregation, rate limiting at the edge | [CLICK] gateway with toggles for each responsibility | design |
| 6 | API Evolution and Contracts | Versioning, backwards compatibility, deprecation, consumer-driven contracts | [ANIM] a breaking change rolling out and which clients break | scenario: is this change breaking? |
| 7 | Service Discovery and Service Mesh | Registries, client vs server-side discovery, sidecars, mTLS, retries in the mesh | [3D] sidecars next to each service, traffic routed through them | scenario |

### Chapter 8. Security Architecture (6 lessons)

Architecture-level security; the Cybersecurity shelf goes deeper.

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Threat Modelling | Assets, trust boundaries, STRIDE, attack surface | [CLICK] diagram where you mark trust boundaries and threats | scenario: STRIDE a login flow |
| 2 | Authentication and Authorization | Sessions vs tokens, OAuth 2.0 and OpenID Connect flows, RBAC/ABAC, service-to-service auth | [ANIM] OAuth authorization-code flow with PKCE, step by step | DnD: order the flow |
| 3 | Zero Trust and Network Segmentation | Perimeter vs zero trust, private networks, mTLS, least privilege | [3D] network zones with walls; an attacker who gets in can only reach what policy allows | design: segment a system |
| 4 | Protecting Data | Encryption in transit and at rest, key management, secrets, tokenisation, PII and data residency | [CLICK] data flow diagram highlighting where data is plain or encrypted | scenario |
| 5 | Multi-Tenancy | Silo, pool and bridge models, noisy neighbours, tenant isolation | [SLIDER] isolation vs cost across models | decision: tenancy model ADR |
| 6 | Abuse and Attack Resistance | DDoS layers, WAF, bot protection, quotas | [SIM] DDoS against a design with and without edge protection | design |

### Chapter 9. Documenting and Deciding (7 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | The C4 Model | Context, container, component, code; audience for each | [3D] zoomable C4 model of one system, level by level | design: C4 context and container diagrams |
| 2 | Views and Viewpoints | 4+1 views, deployment and runtime views, sequence diagrams | [CLICK] one system shown through each view | scenario: which view answers this? |
| 3 | Architecture Decision Records | Context, options, decision, consequences, status; keeping a decision log | [ANIM] an ADR log evolving as decisions are superseded | decision: write an ADR |
| 4 | Design Docs and RFCs | Structure, alternatives considered, review process; arc42 template overview | [CLICK] annotated example design doc | decision: write a design doc summary |
| 5 | Evaluating an Architecture | ATAM, quality attribute scenarios, utility trees, risk storming | [DnD] build a utility tree and rate scenarios | project: risk-storm a reference design |
| 6 | Evolutionary Architecture | Fitness functions, incremental change, reversibility, technical debt as a design choice | [SIM] technical debt "interest" over time with and without fitness functions | decision |
| 7 | The Architect's Soft Skills | Negotiation, explaining trade-offs to business, leading without authority, governance that helps | [ANIM] the same decision explained to an engineer, a manager and a CFO | scenario: respond to a stakeholder push-back |

### Chapter 10. Architecture Case Studies (5 lessons)

Each case: context and drivers → characteristics → candidate styles → decision with ADR → C4 diagrams → risks → how it evolves. Practice is a design exercise plus a decision (ADR) scored against the reference.

1. **Choosing an Architecture for a Startup MVP** — modular monolith vs microservices for a 5-person team, with the ADR; [SLIDER] team size and change rate vs style fit.
2. **Modernising a Legacy Insurance System** — strangler fig, anti-corruption layer, data migration; [ANIM] routes moving off the old system step by step.
3. **A Plug-in Platform** — an editor or app store with third-party extensions: microkernel, contracts, sandboxing, versioning; [CLICK] add and remove plug-ins.
4. **Event-Driven Order Processing for a Retailer** — choreography vs orchestration, failures and compensations; [3D] events moving between services.
5. **A Multi-Tenant SaaS Product** — tenancy model, tenant isolation, per-tenant customisation, noisy neighbours; [SLIDER] isolation vs cost.

### Chapter 11. Architecture Interviews and Career (5 lessons)

1. **The Architecture Interview** — what is scored, how it differs from a "design X" interview; [ANIM] timeline of a strong answer.
2. **Explaining a Past Decision** — context, options, trade-offs, outcome, what you would change; decision exercises.
3. **ADR and Design Review Walkthroughs** — defend a design under questioning; scenario role-play.
4. **Mock Architecture Interviews** — 4 timed mocks (style choice, decomposition, migration, quality trade-offs) on the design canvas, scored with a rubric.
5. **Growing into the Architect Role** — from senior engineer to architect, influence, building a decision log and portfolio.

### Chapter 12. Capstone Projects (3 lessons)

Each capstone: drivers and characteristics, a scored design on the canvas, C4 diagrams, ADRs for key decisions, a risk-storming review and an "evolve it" step.

1. **Evolving an E-commerce Platform** — monolith to modular monolith to services, with a strangler-fig migration plan, ADRs and C4 at every step.
2. **A Hospital Platform** — event storming, bounded contexts and context map, style choice, security and compliance, fitness functions.
3. **Architect This Learning Platform** — design the architecture of a platform like this one (courses, progress, plug-in visuals, offline), and write the design doc.

### Final exam (Software Architecture)
40 questions mixing multiple choice, scenarios, a style choice and a short ADR.

---

# Course 2: System Design

### Chapter 1. Foundations of System Design (8 lessons)

The design method, the numbers, and the canvas used in every later chapter. Starts with a short recap of the Software Architecture course's notation.

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | What Is System Design? | Designing for scale, failure and change; how it relates to architecture; the roles involved | [CLICK] one app drawn at three sizes (100, 100k, 100M users) | scenario: what changes first as users grow? |
| 2 | The Design Process | Requirements, estimates, API, data, high level, deep dive, bottlenecks, iterate | [ANIM] the process as a loop, with one example system drawn step by step | decision: list questions you would ask before designing a parking app |
| 3 | Requirements and Scale | Functional scope, read/write ratio, users and growth, data size, latency and availability targets | [DnD] sort requirement cards for a photo app into functional, scale and quality | scenario: which question changes the design most? |
| 4 | Back-of-the-Envelope Estimation | Powers of ten, latency numbers, QPS, peak vs average, storage, bandwidth | [3D] latency "distance" scene: one CPU cycle vs RAM vs SSD vs a trip across the ocean, scaled to walking distance; [SLIDER] estimator calculator | estimate ×5 (photo app storage, chat QPS, ...) |
| 5 | Performance: Latency and Throughput | Latency vs throughput, percentiles (p50, p95, p99), tail latency, Little's law | [SIM] request histogram that grows live, with draggable percentile markers; [3D] queue at a server rack filling up as load grows | estimate: Little's law questions |
| 6 | Scalability and Elasticity | Scale up vs out, elastic vs static, scalability limits (Amdahl, shared bottlenecks) | [SLIDER] load vs throughput curve that bends when a shared resource saturates | scenario: where is the bottleneck? |
| 7 | Availability and Reliability | Nines, MTBF/MTTR, serial vs parallel availability, SLI, SLO, SLA, error budgets | [SLIDER] "nines" calculator showing downtime per year; [CLICK] chain-of-components availability calculator | estimate: availability of a 4-service chain |
| 8 | System Diagrams and the Design Canvas | Recap of the shared notation, plus the system-level parts (CDN, queues, replicas, regions) | [CLICK] the legend; first use of the **design canvas** | design: draw a simple web app (client, server, database) |

### Chapter 2. The Request Path (5 lessons)

Only what a designer needs from networking; the Networking shelf goes deeper.

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Life of a Request | DNS, TCP, TLS, HTTP, load balancer, app, data and back | [3D] follow one request around the world, with a timing bar for each hop | estimate: where do the 300 ms go? |
| 2 | DNS for System Designers | Resolution, TTLs, GeoDNS, DNS failover and its limits | [ANIM] DNS resolution chain with caches at each level | scenario: why did failover take 20 minutes? |
| 3 | Content Delivery Networks | Edge locations, push vs pull, cache keys, origin shield | [3D] globe with edge nodes; requests from cities hit the nearest edge or fall back to origin | sim: cut origin load by 90% |
| 4 | Proxies and Reverse Proxies | Forward vs reverse proxy, TLS termination, compression, buffering | [CLICK] proxy chain diagram | scenario |
| 5 | Latency and Geography | Speed of light, regions, edge compute, why "move it closer" works | [SLIDER] pick user and server regions, see round-trip times | estimate |

### Chapter 3. Scaling the Service Tier (6 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Vertical vs Horizontal Scaling | Bigger box vs more boxes, limits and cost curves | [SLIDER] cost and capacity curves for both | estimate: servers needed |
| 2 | Stateless Services and Sessions | Why state blocks scaling out, sticky sessions vs a session store vs tokens | [SIM] kill a server holding sticky sessions, watch users get logged out | design: make a stateful app stateless |
| 3 | Load Balancing | L4 vs L7, round robin, least connections, weighted, consistent hashing as a routing choice | **[3D] Load balancer lab**: packets flow to a row of server racks; switch algorithms, add slow servers, see per-server load bars | sim: choose an algorithm for uneven requests |
| 4 | Health Checks and Failover | Active vs passive checks, draining, failing open vs closed | [3D] same lab: click servers to crash them and watch the balancer route around them | scenario: health check too strict or too loose? |
| 5 | Autoscaling | Metrics-based, scheduled and predictive scaling, warm-up, flapping | [SIM] daily traffic curve with autoscaler settings you tune | sim: meet SLO at lowest cost over a day |
| 6 | Rate Limiting and Throttling | Why limit, token bucket, leaky bucket, fixed and sliding windows (behaviour only), where to enforce | [ANIM] token bucket filling and draining as bursts arrive; [SLIDER] compare algorithms on the same traffic | design: rate limiter for a public API |

### Chapter 4. Caching (6 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Why Cache, and Where | Client, CDN, gateway, application, distributed cache, database cache | [3D] a request path with a cache at every layer that lights up on a hit | scenario: which layer to cache this at? |
| 2 | Cache Patterns | Cache-aside, read-through, write-through, write-behind, refresh-ahead | [ANIM] each pattern step by step for a read and a write | DnD: order the steps of cache-aside |
| 3 | Hit Rate, Size and Eviction | Hit ratio, working set, LRU/LFU/TTL as policies, cost per GB | **[SIM] Cache hit/miss simulator**: choose size, policy and traffic skew, watch hit rate and database load live | sim: reach 95% hit rate under a memory budget |
| 4 | Invalidation and Consistency | TTL vs explicit invalidation, stale reads, versioned keys, cache and database races | [ANIM] the classic race where a stale value overwrites a fresh one, and the fix | scenario: what does the user see? |
| 5 | Distributed Caches | Partitioned cache clusters, replication, consistent hashing for keys, hot keys | [3D] cache ring: add or remove a node and watch which keys move | scenario |
| 6 | Cache Failure Modes | Stampede/thundering herd, cold start, penetration, avalanche; request coalescing, jittered TTLs | [SIM] cache flush at peak: database melts, then retry with coalescing and jitter | sim: survive a cache restart |

### Chapter 5. Data at Scale (as Infrastructure) (8 lessons)

How storage behaves under load and failure. No SQL, no storage-engine internals.

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Choosing Storage | Relational, key-value, document, wide-column, graph, search, time-series, object storage: strengths and costs | [CLICK] storage picker: answer questions about your data and see the shortlist | scenario: match workloads to stores |
| 2 | Indexes and Read/Write Trade-offs | Indexes speed reads and slow writes; read-heavy vs write-heavy systems (concept only) | [SLIDER] read/write mix vs index count, showing latency for each | scenario |
| 3 | Replication | Leader-follower, multi-leader, leaderless, sync vs async, replication lag | **[3D] Replication explorer**: leader and followers in different regions; write and see it spread; partition the network | scenario: read-your-writes broken, why? |
| 4 | Quorums | N, W, R, sloppy quorums, hinted handoff | [SLIDER] choose N, W, R, see which failures you survive and whether reads are fresh | estimate |
| 5 | Partitioning and Sharding | Range vs hash partitioning, choosing a shard key, secondary indexes across shards | **[3D] Shard explorer**: drop keys onto shards, change the shard key, see hot spots form | design: shard key for a chat app |
| 6 | Rebalancing and Consistent Hashing | Fixed partitions, dynamic splitting, consistent hashing with virtual nodes (what it does, not how to code it) | [ANIM] add a node to a ring and count moved keys vs naive hashing | scenario |
| 7 | CAP, PACELC and Consistency Models | Partitions are inevitable, CP vs AP, latency vs consistency, strong, linearizable, causal, eventual, read-your-writes | **[SLIDER] CAP/PACELC slider**: cut the network, choose C or A, see what users experience on each side | scenario: classify systems |
| 8 | Transactions Across Services | Why distributed transactions are hard, two-phase commit, sagas (orchestrated and choreographed), outbox pattern | [ANIM] saga with a failing step and compensations rolling back | design: order saga for shop checkout |

### Chapter 6. Asynchronous Processing and Event Streaming (7 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Message Queues | Producers, consumers, work queues, decoupling and smoothing spikes | [3D] spiky traffic absorbed by a queue while workers drain it steadily | sim: size workers so the queue drains by morning |
| 2 | Publish/Subscribe | Topics, fan-out, subscriptions, filtering | **[3D] Pub/sub flow**: publish an event and watch copies fly to every subscriber; add subscribers live | design: notifications via pub/sub |
| 3 | Event Streaming Logs | Append-only log, partitions, offsets, consumer groups, retention, replay | [ANIM] partitions with consumers in a group; add a consumer and watch rebalancing | scenario: why is ordering lost? |
| 4 | Delivery Guarantees and Idempotency | At-most, at-least, "exactly-once" in practice, idempotent consumers, deduplication | [ANIM] duplicate delivery charging a card twice, then the idempotency-key fix | scenario |
| 5 | Back-pressure, Retries and Dead-Letter Queues | Poison messages, retry topics, DLQs, consumer lag alarms | [SIM] a poison message blocking a queue, then routed to a DLQ | design |
| 6 | Event Sourcing and CQRS | Events as source of truth, projections, separate read and write models, costs | [ANIM] rebuild an account balance from events; a read model catching up | decision: should this system use event sourcing? |
| 7 | Batch vs Stream Processing | Batch jobs, stream processing, windows, late data, lambda and kappa (overview; Data Engineering shelf goes deeper) | [SLIDER] freshness vs cost vs complexity | scenario |

### Chapter 7. Reliability and Resilience (8 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | How Systems Fail | Hardware, software, human and dependency failures, cascading failure, gray failure | [3D] one slow dependency causing a cascade across a city of services | scenario: find the root cause |
| 2 | Redundancy and Single Points of Failure | N+1, active-passive, active-active, failure domains (rack, zone, region) | [CLICK] find and fix every single point of failure in a diagram | design: remove all SPOFs |
| 3 | Timeouts, Retries and Backoff | Timeout budgets, retry storms, exponential backoff with jitter, retry budgets | [SIM] retry storm vs backoff with jitter under an outage | sim: choose timeouts and retries |
| 4 | Circuit Breakers and Bulkheads | Closed/open/half-open, isolating pools, fail fast | [ANIM] circuit breaker state machine driven by live errors | scenario |
| 5 | Graceful Degradation and Load Shedding | Feature fallbacks, priority shedding, queue limits, admission control | [SIM] overload with and without shedding, goodput chart | sim: keep checkout alive during a spike |
| 6 | Consensus and Leader Election | Why nodes must agree, leases, Raft at a high level, split brain, fencing tokens | [3D] Raft-style cluster: kill the leader and watch an election | scenario: is this split brain? |
| 7 | Multi-Region and Disaster Recovery | RPO, RTO, backup/restore, pilot light, warm standby, active-active | [3D] globe: take a region offline and watch traffic and data fail over | estimate: RPO/RTO for each strategy |
| 8 | Chaos Engineering and Game Days | Hypotheses, blast radius, steady state, running a game day | [SIM] chaos panel: inject failures into a reference system and score its resilience | project: run a game day on your own design |

### Chapter 8. Observability and Operations (6 lessons)

| # | Lesson | Covers | Visuals | Practice / project |
|---|---|---|---|---|
| 1 | Logs, Metrics and Traces | Three signals, structured logs, cardinality, cost | [CLICK] one incident seen through each signal | scenario: which signal answers this question? |
| 2 | Distributed Tracing | Spans, context propagation, sampling | [ANIM] a trace waterfall built live as a request crosses services | scenario: find the slow span |
| 3 | SLOs, Alerts and On-Call | Golden signals, RED and USE, burn-rate alerts, alert fatigue | [SIM] error-budget burn chart with alert rules you tune | design: SLOs and alerts for a checkout |
| 4 | Deployment Strategies | Rolling, blue-green, canary, feature flags, dark launches, rollback | [3D] canary: route 1%, 10%, 50% of traffic to a new version, watch error rates and roll back | scenario |
| 5 | Capacity Planning | Forecasting, headroom, load testing, saturation points | [SLIDER] growth forecast vs capacity, with the date you run out | estimate |
| 6 | Cost-Aware Architecture | Cost as a quality attribute, unit economics, egress, reserved vs on-demand, FinOps | [SLIDER] cost dashboard for a design; change choices and watch the monthly bill | sim: cut cost 30% without breaking the SLO |

### Chapter 9. Case Studies I: Classic Systems (7 lessons)

Every case study uses the same method and the same visual kit: requirements → estimates → API → data (infrastructure level) → high-level design ([CLICK] full diagram) → deep dives ([ANIM] key flows) → bottlenecks and failure drills ([3D]/[SIM] on the shared simulator) → trade-offs → "what changes at 10x". Each lesson's Practice is a **design** exercise scored against that case's reference design, plus estimates and what-breaks-if scenarios.

1. **URL Shortener** — ID generation, read-heavy caching, redirects; [SIM] cache vs no cache at 100k reads/s.
2. **Distributed Rate Limiter Service** — shared counters, accuracy vs latency; [ANIM] limits across many gateways.
3. **News Feed** — fan-out on write vs read, celebrity problem; [3D] post fanning out to followers' feeds.
4. **Chat and Messaging** — WebSocket gateways, presence, delivery and read receipts, ordering; [3D] messages between connected clients across gateways.
5. **Notification System** — channels (push, email, SMS), priorities, retries, user preferences; [ANIM] pub/sub to channel workers.
6. **Typeahead / Search Autocomplete** — precomputed suggestions, caching at the edge, update pipelines; [SIM] keystroke traffic.
7. **Web Crawler** — frontier, politeness, dedup, distributed workers; [ANIM] the crawl loop.

1. **URL Shortener** — ID generation, read-heavy caching, redirects; [SIM] cache vs no cache at 100k reads/s.
2. **Distributed Rate Limiter Service** — shared counters, accuracy vs latency; [ANIM] limits across many gateways.
3. **News Feed** — fan-out on write vs read, celebrity problem; [3D] post fanning out to followers' feeds.
4. **Chat and Messaging** — WebSocket gateways, presence, delivery and read receipts, ordering; [3D] messages between connected clients across gateways.
5. **Notification System** — channels (push, email, SMS), priorities, retries, user preferences; [ANIM] pub/sub to channel workers.
6. **Typeahead / Search Autocomplete** — precomputed suggestions, caching at the edge, update pipelines; [SIM] keystroke traffic.
7. **Web Crawler** — frontier, politeness, dedup, distributed workers; [ANIM] the crawl loop.

### Chapter 10. Case Studies II: Large-Scale Systems (8 lessons)

1. **Video Streaming Platform** — upload, transcoding pipeline, adaptive bitrate, CDN; [3D] globe delivering video segments from edges.
2. **Ride Sharing and Proximity** — location updates at scale, geospatial partitioning (geohash/cells as infrastructure), matching; [3D] city map with drivers and riders.
3. **Payment System** — ledger, idempotency, exactly-once effects, reconciliation, PCI scope; [ANIM] payment saga with failures.
4. **Ticket Booking for a Hot Event** — contention, reservations with expiry, queues, fairness; [SIM] 1M users for 50k seats.
5. **Collaborative Document Editor** — real-time sync, operational transforms vs CRDTs (concept), presence; [ANIM] two cursors editing the same line.
6. **Metrics and Monitoring Platform** — write-heavy ingestion, time-series storage, downsampling, alerting; [SIM] ingestion pipeline.
7. **Distributed Key-Value Store** — putting replication, quorums, partitioning and failure detection together; [3D] ring cluster with failure drills.
8. **An LLM Chat Assistant** — model serving tiers, streaming responses, retrieval as a service, response caching, rate limits and cost per request, guardrails (architecture only; the AI Engineering shelf goes deeper); [SIM] GPU capacity vs queue time.

1. **Video Streaming Platform** — upload, transcoding pipeline, adaptive bitrate, CDN; [3D] globe delivering video segments from edges.
2. **Ride Sharing and Proximity** — location updates at scale, geospatial partitioning (geohash/cells as infrastructure), matching; [3D] city map with drivers and riders.
3. **Payment System** — ledger, idempotency, exactly-once effects, reconciliation, PCI scope; [ANIM] payment saga with failures.
4. **Ticket Booking for a Hot Event** — contention, reservations with expiry, queues, fairness; [SIM] 1M users for 50k seats.
5. **Collaborative Document Editor** — real-time sync, operational transforms vs CRDTs (concept), presence; [ANIM] two cursors editing the same line.
6. **Metrics and Monitoring Platform** — write-heavy ingestion, time-series storage, downsampling, alerting; [SIM] ingestion pipeline.
7. **Distributed Key-Value Store** — putting replication, quorums, partitioning and failure detection together; [3D] ring cluster with failure drills.
8. **An LLM Chat Assistant** — model serving tiers, streaming responses, retrieval as a service, response caching, rate limits and cost per request, guardrails (architecture only; the AI Engineering shelf goes deeper); [SIM] GPU capacity vs queue time.

### Chapter 11. System Design Interview Prep (5 lessons)

1. **The Interview Framework** — the 45-minute plan, what interviewers score; [ANIM] timeline of a strong interview.
2. **Clarifying Requirements and Estimating Fast** — question bank, quick estimation drills (timed estimate exercises).
3. **Building-Block Cheat Sheet** — when to reach for each block, with one-line trade-offs; [CLICK] searchable block library.
4. **Talking About Trade-offs** — phrasing, naming alternatives, handling "what if it fails?"; scenario drills.
5. **Mock Interviews** — 6 timed mocks (design canvas + written answers) scored with a rubric, then the model answer walkthrough.

### Chapter 12. Capstone Projects (4 lessons)

Each capstone: requirements, estimates, a scored design on the canvas, a simulation run against targets, a chaos/failure drill, ADRs for the key decisions, and an "evolve it" step.

1. **A Global Photo-Sharing App for 100M Users** — uploads, feeds, CDN, multi-region.
2. **A Real-Time Multiplayer Game Backend** — matchmaking, low-latency sessions, leaderboards, cheating and abuse.
3. **An IoT Telemetry Platform** — millions of devices, ingestion, streaming, alerts, device commands (links to the Robotics shelf).
4. **A Digital Banking Core** — strong consistency where it matters, ledgers, audit, security and compliance, DR.

### Final exam (System Design)
40 questions mixing multiple choice, scenarios, estimates and two short design tasks.

---

## Shared kit to build first (`design-kit/`, in PR 1)
1. **Simulation core**: pure JS, seeded RNG, nodes with capacity/latency/queue/failure, caches, replicas, regions. Runs in Node too, so `tests/verify.js` can score designs and sim exercises.
2. **3D renderer** for the sim (Three.js): server racks, cache blocks, database cylinders, queues as tubes, regions on a globe; packets as glowing dots; click to kill/slow/restart; orbit camera; 2D SVG fallback.
3. **Design canvas** with the component palette and rubric checker (also reused by widgets).
4. **New exercise kinds** in app.js: design, sim, estimate, scenario, decision. The existing code exercises keep working and can be used in both courses.

## Pull request plan (after approval, one or two chapters each)
Software Architecture first:
PR 1 shared kit + course shell + Ch1-2 · PR 2 Ch3-4 · PR 3 Ch5-6 · PR 4 Ch7-8 · PR 5 Ch9-10 · PR 6 Ch11-12 + final exam + library "ready".

Then System Design:
PR 7 course shell + Ch1-2 · PR 8 Ch3-4 · PR 9 Ch5 · PR 10 Ch6-7 · PR 11 Ch8-9 · PR 12 Ch10 · PR 13 Ch11-12 + final exam + library "ready".

## Decided with Dara (2026-12-13)
- Two courses, Software Architecture first, then System Design, both on the one shelf. No trimming.
- The LLM chat assistant case study stays, architecture only.
- Runnable code exercises are allowed wherever they teach better.

## Research sources (for accuracy; content will be in our own words)
- [System Design Primer (donnemartin)](https://github.com/donnemartin/system-design-primer)
- [Fundamentals of Software Architecture, 2nd ed. — table of contents](https://www.oreilly.com/library/view/-/9781098175504)
- [ISO/IEC 25010:2023 explained (Sonar)](https://www.sonarsource.com/resources/library/iso-iec-25010-explained/)
- [Top system design interview questions in 2026 (Educative)](https://www.educative.io/courses/grokking-the-system-design-interview/top-20-system-design-interview-questions-in-2026)
