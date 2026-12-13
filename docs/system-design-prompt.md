# Software Architecture and System Design courses prompt

A prompt for building two courses on the Software Engineering Platform, **Software Architecture** and then **System Design**, both on the "System Design and Software Architecture" shelf.
It is adapted from [new-course-prompt.md](new-course-prompt.md), which is written for programming-language courses. These courses are different: they are mostly concepts, diagrams, trade-offs and design decisions, with very little code. So instead of "write code that passes tests", learners **design systems**, **run simulations** and **make decisions**, and the app scores those against reference designs.

The chapter and lesson plan for both courses lives in [system-design-outline.md](system-design-outline.md). Send the prompt below to Claude together with that outline.

```
Build two courses for the Software Engineering Platform, following docs/system-design-outline.md: first Software Architecture, then System Design. Learners take them in that order.

Plan first
- The outline in docs/system-design-outline.md is the starting plan. Before building, check it again and tell me anything you would add, cut or reorder, with reasons. Wait for my feedback. Only start building after I approve the plan.
- You may research on the internet (books, engineering blogs, standards such as ISO/IEC 25010, the C4 model, arc42, cloud well-architected frameworks) to make sure the courses are accurate, current and complete. Write everything in your own words; never copy text or diagrams.

What the courses cover
- Together they cover BOTH halves of the subject, from absolute beginner to senior level. Each topic lives in one course only; the other links to it.
  - Software Architecture course: architectural thinking, quality attributes (architecture characteristics), modularity, coupling and cohesion, architecture styles (layered, modular monolith, hexagonal, pipeline, microkernel, service-based, event-driven, space-based, microservices, serverless) and how to choose between them, domain-driven design at the strategic level, architecture decisions (ADRs), documentation (C4, views, arc42), evaluation and risk, evolutionary architecture and fitness functions, security architecture, the soft skills of an architect, architecture case studies, architecture interviews and capstones.
  - System Design course: requirements and estimation, the request path (DNS, CDN, proxies), scaling, load balancing, caching, choosing storage, replication, sharding, consistency, CAP and PACELC, queues, pub/sub and event streaming, reliability and resilience patterns, multi-region and disaster recovery, observability, deployment, cost, worked case studies (including an LLM chat assistant, architecture only), system design interview prep and capstones.
- Every lesson teaches trade-offs: what you gain, what you pay, and when the other choice is better. There is rarely one right answer, and the courses say so.

Scope: architecture and system design only (both courses)
- Do not turn this into a programming-language course. Most lessons need no code. Where a snippet makes a design idea concrete (an API shape, a config, a message), keep it short and language-neutral (pseudo-code, JSON, HTTP).
- Runnable code is allowed whenever it teaches the idea better. If a lesson would be clearer with code the learner runs or writes (for example a retry with backoff and jitter, a circuit breaker, an idempotent message handler, a cache-aside wrapper, or a tiny service that a simulation calls), use the existing code exercises from the language courses in JavaScript: the same Run button, starter code, checks and solutions, checked by tests/verify.js. The code serves the design lesson; it never becomes a lesson about the language.
- Do not teach data structures and algorithms. Big-O, trees, graphs, sorting, dynamic programming and interview coding patterns belong to the separate Data Structures & Algorithms course. Mention an algorithm only for what it does for the system (for example: consistent hashing moves few keys when a node joins; a token bucket allows short bursts), never how to implement it.
- Do not teach database theory or SQL. Storage, indexes, replication and sharding appear only as infrastructure: what each kind of store is good at, what it costs, and how it behaves under load and failure. Normalisation, query writing and storage-engine internals belong to the separate database courses.
- Networking, cloud, security and DevOps have their own shelves in the library. Teach only what a system designer needs from them, and say where to go deeper.

Structure
- Each course has its own folder and index.html, reusing the shared app.js, styles.css and visuals/core.js through window.COURSE, like python/, typescript/ and sql/:
  - software-architecture/ with store key softwarearchitecture.progress.v1
  - system-design/ with store key systemdesign.progress.v1
- Shared pieces both courses use (the simulation core, its renderers, the design canvas and the new exercise kinds) live once in a root folder, design-kit/, not copied into each course.
- At least 8 chapters and 40+ lessons per course is a floor, not a cap. The outline has 68 lessons for Software Architecture and 78 for System Design. Each course ends with capstone projects and a 40-question final exam.
- Every lesson has four parts: Learn, Practice, Quiz and Project. In these courses "Practice" and "Project" mostly use the new exercise kinds below, plus code exercises where they help.
- Saved progress, offline use (from file:// and from GitHub Pages) and the existing look and feel all keep working. No build step, no server, no network calls.

New exercise kinds (extend app.js, keep the old kinds working)
- design: a design canvas. The learner drags components (client, DNS, CDN, load balancer, API gateway, service, cache, database primary/replica, shard, queue, stream, worker, object store, search index, and so on) onto a board, connects them, and sets a few properties (replica count, cache TTL, sync or async call, region). "Check my design" scores it against a rubric written for that exercise: required components, required paths (for example client -> CDN -> object store for video), forbidden anti-patterns (single points of failure, a synchronous chain across five services, writes to a replica), and simulated targets (see sim below). The learner sees a score, what passed, what is missing and why, then can open the reference design and compare side by side. Several different designs can pass: rubrics check properties, not one exact drawing.
- sim: a tuning challenge on the shared simulator: "keep p99 latency under 200 ms and error rate under 0.1% at 5,000 requests per second, for under $X per month". The learner changes servers, cache size, replicas, timeouts and so on, runs the simulation and passes when the targets are met.
- estimate: back-of-the-envelope questions (requests per second, storage per year, bandwidth, number of servers) with an accepted range, a step-by-step worked answer and a reminder of the numbers to remember.
- scenario: "what breaks if...?" and "what would you do?" questions about a diagram: pick the failure, order the steps of a failover, match symptoms to causes, classify (drag-and-drop) requirements as functional or quality attributes, and so on. Each option explains why it is right or wrong.
- decision: write a short Architecture Decision Record or design-doc section in a text box, then score it yourself against a checklist (context, options, decision, consequences, trade-offs named). Saved like other drafts. Show a model answer after the learner submits.
- code: the existing code exercise and project kinds from the language courses (JavaScript, run in the browser with checks), used wherever writing or running code teaches the idea better.
- Projects and capstones combine these: requirements, estimates, a design canvas, a simulation run, a failure drill and an ADR or short design doc.

Interactive visuals (very important for these courses)
- Most ideas in these courses are about things moving through a system, so every lesson needs at least one interactive visual, and every chapter needs several. Prefer something the learner can poke over a static picture.
- Build one shared simulation core (pure JavaScript, no DOM, seeded random numbers so runs repeat exactly) that models requests flowing through nodes with capacity, latency, queues, failures, caches and replicas. Draw it two ways:
  - a 3D view (Three.js, already in library/vendor) where requests are glowing packets travelling between server racks, caches, databases and regions; servers can be clicked to kill, slow down or restart them; the camera can orbit and zoom.
  - a lighter 2D SVG view of the same model for small screens and diagrams.
- Use the same core in both courses, for the lesson widgets, the sim exercises and the design-canvas checks, so what the learner sees is what gets scored.
- Also build: clickable architecture diagrams (click a box to see what it does, its trade-offs and what fails if it dies), step-through workflow animations with play / pause / step / speed controls (for example a cache-aside read, a saga with a compensation, a leader election), sliders that show a trade-off live (consistency vs latency, cost vs availability), and comparison tables that react to the learner's choices.
- Every visual works with a mouse, touch and the keyboard, has text that explains what is happening at each step, respects prefers-reduced-motion, and falls back to 2D if WebGL is not available.
- The outline lists the visuals per lesson. Add more where they help; do not cut them.

Content
- Explain each concept in depth: what it is, why it exists (the problem it solves), how it works, a real-world example, its trade-offs, common mistakes and when not to use it.
- Use the same diagram notation in both courses (one shape and colour per kind of component); Software Architecture chapter 1 explains the legend and System Design chapter 1 recaps it.
- Include reference notes: numbers every designer should know (latencies, throughput, storage sizes, availability "nines"), cheat sheets per chapter, and a glossary.
- Case studies are worked step by step with the same method every time: requirements, estimates, API, data model at the infrastructure level, high-level design, deep dives, bottlenecks and failure modes, trade-offs and how it evolves at 10x scale. Use generic product names ("a video streaming platform"), not company branding.
- Interview prep teaches a repeatable framework, timed mock interviews with a scoring rubric, and how to talk about trade-offs out loud. Architecture interviews (explaining a past decision, an ADR walk-through) are included, not only "design X".

Quality
- tests/verify.js checks both courses too: every lesson belongs to a chapter; every widget and diagram a lesson names exists; every quiz, scenario and estimate has a valid answer; every design exercise's reference design passes its own rubric and the empty starter does not; every sim exercise's reference settings meet the targets and the starting settings do not; every code example runs and every code exercise solution passes its checks while its starter does not; the simulator gives the same result for the same seed. All existing courses must keep passing.
- Check the visuals in a real browser (Playwright, already installed in the container): each widget renders without console errors, at desktop and phone sizes, with and without WebGL.
- List both courses on the "System Design and Software Architecture" shelf in the 3D Code Library (library/courses.js), Software Architecture first, each marked ready when it is finished, and update the README. Each course's home page says which course to take first.

Workflow
- Build and test everything locally on my Mac first. Don't push to GitHub until I approve.
- After I approve, push in small pull requests of one or two chapters each, opening the next once the previous one is merged. Software Architecture goes first; its first PR also carries design-kit/ (the simulation core, renderers, design canvas and new exercise kinds) and the course shell.
- After the last merge, sync my Mac's main branch with GitHub and confirm the live GitHub Pages site works.
```
