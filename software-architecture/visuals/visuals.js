/*
 * Which picture or widget appears where in the Software Architecture course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1: Foundations
  d('what-is-architecture', 'Four parts', 'four-dimensions', 'Four parts of an architecture', 'Structure alone does not describe an architecture: two systems with the same structure can aim for different qualities and follow different rules.');
  w('what-is-architecture', 'Zooming in and out', 'arch-zoom-3d', 'Zoom from the landscape to the code', 'Step in one zoom level at a time. Architecture lives mostly in the first three.');
  d('what-is-architecture', 'Why it matters', 'cost-of-change', 'The cost of changing a decision grows over time', 'Design decisions stay cheap to change. Architecture decisions get more expensive as code, data and people come to depend on them.');
  w('architect-role', 'A week in the life', 'architect-week', 'An architect\'s week', 'Each item hides a decision, and a quality that is at stake.');
  d('architect-role', 'Breadth over depth', 'knowledge-pyramid', 'Three layers of knowledge');
  w('architect-role', 'How much should the architect control', 'control-slider', 'Find the right amount of control', 'Set the team\'s experience and the problem\'s complexity, then choose how tightly the architect controls.');
  w('requirements', 'Making a requirement measurable', 'qa-builder', 'Turn a wish into a testable scenario', 'Pick a vague wish, then choose a specific option for each part. Only fully specific scenarios can be tested.');
  w('diagrams', 'The notation used', 'legend-explorer', 'The legend', 'Click a component to see what it is, how it looks on the canvas, and how the simulator treats it.');
  d('diagrams', 'Arrows', 'sync-async', 'Solid and dashed arrows', 'Top: the web app waits for the database. Bottom: it hands an email job to a queue and carries on; a worker sends it later.');
  w('arch-and-system-design', 'One app at three sizes', 'three-scales-3d', 'One app, three sizes (3D)', 'Switch sizes, move the traffic slider, and click boxes to break them. The numbers come from the shared simulator.');

  // Chapter 2: Quality attributes
  w('quality-map', 'The ISO/IEC 25010 map', 'quality-wheel', 'The ISO/IEC 25010 quality map', 'Click a slice.');
  d('quality-map', 'Operational, structural', 'char-families', 'Three families of characteristics');
  d('operational', 'Performance', 'percentiles', 'Percentiles on a latency histogram', 'Most requests are quick, but there is always a long tail. p99 tells you about the tail; the average hides it.');
  w('operational', 'Performance', 'load-curve', 'Throughput and latency as traffic grows', 'These curves come from the simulator. Change the number of replicas and watch where the knee moves.');
  w('operational', 'Watch it under load', 'operational-lab', 'Traffic lab (3D)', 'Raise the traffic, then click a web server or the database to break it.');
  w('operational', 'Availability and reliability', 'nines-calc', 'Availability calculator');
  w('maintainability', 'How structure decides', 'change-cost', 'Features per month over three years', 'A simple model of two teams. Move the slider to change how much time your team spends on structure and tests.');
  w('identifying', 'Reading clues', 'brief-highlighter', 'Find the clues in a brief');
  w('governing', 'Fitness functions in the pipeline', 'fitness-pipeline', 'A fitness function stops a shortcut', 'Press Next step to run three commits through the pipeline.');
  w('tradeoffs', 'Feel the tension', 'tradeoff-board', 'The trade-off board', 'Each slider is a design choice. The radar shows how the qualities react.');

  // Chapter 3: Modularity and components
  d('cohesion-coupling', 'Coupling: how much', 'coupling-ladder', 'Kinds of coupling, from loose to tight');
  w('cohesion-coupling', 'Seeing the ripple', 'coupling-islands-3d', 'How far does a change ripple?', 'Each block is a module, each line a dependency. Step through the same changes in a tangled design and a loosened one.');
  w('boundaries', 'Depend toward stability', 'dep-graph', 'Untangle the dependency graph', 'Red arrows are in a cycle; orange arrows point from a stable module to a more volatile one. Can you get everything grey?');
  d('boundaries', 'Dependency inversion', 'dep-inversion', 'Dependency inversion', 'After: the pricing rules own the interface they need, and the adapter depends on it. A vendor change stops at the adapter.');
  w('finding-components', 'Two ways to cut', 'partition-compare', 'The same shop, cut two ways', 'Switch between the two partitionings and pick a change request. Red components must change.');
  w('conway', 'The law cuts both ways', 'conway-anim', 'Reorganise the teams', 'Pick a team structure and watch the code regroup around it.');
  d('conway', 'Team Topologies', 'team-types', 'The four team types', 'Stream-aligned teams deliver; the other three types exist to make them faster.');
  d('quantum', 'Static and dynamic coupling', 'quantum-pic', 'Where one quantum ends', 'A shared database binds two services into one quantum. Separate data and asynchronous events give independent quanta.');
  w('quantum', 'Forces that merge', 'quantum-slider', 'Split a service: what changes?', 'Move the slider and flip the switches. Watch independence, latency, availability and operating work.');

  // Chapter 4: Single-deployment styles
  w('layered', 'The layers', 'layer-cake-3d', 'Requests through the layer cake', 'Step through three requests. Green layers did real work; grey ones only passed it on.');
  d('layered', 'Closed and open layers', 'closed-open-layers', 'Closed and open layers');
  w('modular-monolith', 'Same shop, two shapes', 'mono-explorer', 'Calls inside a modular monolith', 'Pick a call. Public APIs are open; internals and other modules\' tables are walled off.');
  w('hexagonal', 'Driving and driven sides', 'hexagon-swap', 'Swap the adapters', 'Change the adapter on either side, then place an order. Watch what changes in the core.');
  d('hexagonal', 'Clean architecture', 'clean-rings', 'The clean architecture rings');
  d('pipeline', 'Pipes and filters', 'pipes-filters', 'A pipeline of filters');
  w('pipeline', 'Order matters', 'pipeline-run', 'Reorder a log pipeline', 'Find an order that is correct, keeps emails private, and costs the least CPU.');
  w('microkernel', 'A core and its plug-ins', 'plugin-editor', 'An editor core with plug-ins', 'Tick plug-ins on and off. Try the buggy one too.');
  d('microkernel', 'Not just for desktop tools', 'microkernel-pic', 'A claims system as a microkernel', 'Regional rules and extra checks plug into a stable core.');
  w('compare-single', 'Side by side', 'style-ranker', 'Rank the styles by your priorities', 'Set how much each quality matters to you; the ranking updates.');

  // Chapter 5: Distributed styles
  w('fallacies', 'The eight fallacies', 'fallacy-story', 'From a function call to a network call', 'Step through what changes when one call starts crossing a network.');
  w('service-based', 'Shared or split database', 'db-split-story', 'Shared database, split schema, separate store', 'Step through what a shared database gives you, what it costs, and the ways to soften it.');
  w('soa', 'Orchestration and the enterprise', 'esb-story', 'Life with an enterprise service bus', 'Step through how a central bus helps reuse, then slows change and becomes a single point of failure.');
  w('microservices', 'A city of services', 'city-story', 'A city of independent services', 'Deploy one service while the rest keep serving, lose one without stopping the city, and scale only the busy district.');
  d('microservices', 'Choreography and orchestration', 'orch-chor', 'Orchestration and choreography', 'Left: one service directs the others in order. Right: services react to an event; no one is in charge.');
  w('event-driven', 'Events through a broker', 'broker-story', 'From calls to events', 'Step through a slow consumer, a consumer that is down for an hour, and a new listener that needs no change to the publisher.');
  d('event-driven', 'Broker and mediator', 'eda-topologies', 'Broker and mediator topologies');
  d('space-based', 'The parts', 'space-parts', 'The parts of a space-based system', 'Requests are served from memory; the database is updated in the background.');
  w('space-based', 'A ticket spike', 'spike-story', 'Surviving a ticket spike', 'Watch the database wall stop a normal design, then processing units with an in-memory grid scale out around it.');
  d('serverless', 'Nothing running', 'faas-flow', 'What happens when an event arrives');
  w('serverless', 'Always-on or pay per use', 'serverless-cost', 'Functions or servers: where the costs cross', 'Prices are illustrative. Switch between steady and spiky traffic and see how the crossover moves.');
  w('choosing-style', 'A decision tree', 'style-tree', 'A decision tree for a starting style', 'Answer the questions for your system. The tree gives a starting point, not a final answer.');

  // Chapter 6: Domain-Driven Design
  w('subdomains', 'Map a delivery company', 'subdomain-story', 'Core, supporting and generic in a delivery company', 'Step through the company\'s capabilities and see where the best people, the budget and the build-or-buy choice go.');
  w('bounded-contexts', 'The same word', 'context-story', 'One Patient, three contexts', 'Step from one giant shared model to three small ones kept in step by events, with a translator in front of the old lab system.');
  w('bounded-contexts', 'Context map patterns', 'context-map', 'A context map for a marketplace', 'Each line is a relationship between two teams\' models. Click its label.');
  w('aggregates', 'Two orders racing', 'aggregate-story', 'Two shoppers, one pair of trainers', 'Compare one big Store aggregate with one small aggregate per product while three people buy at once.');
  w('event-storming', 'From timeline to boundaries', 'storm-story', 'From a messy wall to bounded contexts', 'Watch the notes move from chaos to a timeline, then into contexts.');
  w('event-storming', 'Try the board', 'storm-board', 'Put the events in order', 'Click the notes in the order they happen, then check your timeline.');
  w('breaking-monolith', 'The strangler fig', 'strangler-story', 'Strangling a shop monolith', 'Step through moving routes one at a time from the monolith to new services behind a facade.');

  // Chapter 7: Communication and integration
  w('sync-async', 'Watch a chain slow down', 'chain-story', 'A checkout chain, then a queue', 'Step through one slow service taking down a synchronous chain, then the same flow with the slow parts behind a queue.');
  w('rest-apis', 'Try the booking API', 'api-explorer', 'A pretend hotel-booking API', 'Click requests on the left. Try booking twice with the same idempotency key, then as a retry without one.');
  w('grpc-graphql', 'One screen, three ways', 'fetch-compare', 'Loading an order screen three ways', 'Switch between REST, GraphQL and gRPC. Bars are round trips on a 180 ms mobile network.');
  w('realtime', 'Watch the connections grow', 'connections-story', 'Polling, SSE and WebSockets', 'Step through the ways to push news to 100,000 phones, and what happens when a gateway restarts.');
  w('api-gateways', 'From direct calls to a gateway', 'bff-story', 'From direct calls to gateway and BFFs', 'Step from apps calling every service to a gateway, rate limits and one backend per frontend.');
  w('api-evolution', 'Roll out a change', 'breaking-change', 'Which clients break?', 'Pick a change to the order API and see which clients keep working.');
  w('service-mesh', 'Sidecars in action', 'mesh-story', 'Discovery, sidecars and mTLS', 'Step through hard-coded addresses, a registry, a mesh of sidecars, mutual TLS and an instance being routed around.');

  // Chapter 8: Security architecture
  w('threat-modelling', 'Walk a login flow', 'threat-board', 'STRIDE a login flow', 'Click each part to see its threats and defences, then show where trust changes.');
  w('authn-authz', 'Step through the code flow', 'oauth-story', 'The authorization code flow with PKCE', 'Follow each message between the app, the identity provider and the API. The app never sees the password.');
  w('zero-trust', 'An attacker gets in', 'breach-story', 'The same break-in, twice', 'Step through a breach in a flat, trusting network, then in a segmented zero-trust one.');
  w('protecting-data', 'Follow the card number', 'card-flow', 'Where is the card number readable?', 'Switch protections on and off and watch each hop.');
  w('multi-tenancy', 'Compare the models', 'tenancy-compare', 'Silo, bridge or pool', 'Pick a model and move the slider to change the number of tenants. Numbers are illustrative.');
  w('abuse-resistance', 'A flood hits the shop', 'ddos-story', 'Layers against a flood', 'Step through a botnet flood with no protection, then with an edge network and rate limits.');

  // Chapter 9: Documenting and deciding
  w('c4-model', 'Zoom into Lunchbox', 'c4-story', 'Four zoom levels of one system', 'Step from the system context down to the containers, the components of the API, and the code.');
  w('views', 'One system, five views', 'view-switcher', 'Lunchbox through each view', 'Switch views. Each one says who reads it and which question it answers.');
  w('adrs', 'Watch the log evolve', 'adr-log', 'Four years of decision records', 'Step through the Lunchbox decision log as old records are superseded, never rewritten.');
  w('design-docs', 'Read an annotated design doc', 'design-doc', 'A design doc for group orders', 'Click each part of the document to see why it works and the usual mistake.');
  w('evaluating', 'Build a utility tree', 'utility-tree', 'A utility tree for Lunchbox', 'Place each scenario under its quality attribute, then rate importance (I) and difficulty (D).');
  w('evolutionary', 'Debt with and without guard rails', 'debt-sim', 'Technical debt over two years', 'Change the time spent on debt and switch guard rails on, and watch features per month.');
  w('soft-skills', 'One decision, three audiences', 'pitch-story', 'The same decision, three ways', 'Step through one database decision explained to developers, a product manager and a finance director.');

  // Chapter 10: Architecture case studies
  w('startup-mvp', 'Which style fits?', 'style-fit', 'Team size, change and style', 'Move the sliders or pick a preset. The fit scores are a rough guide.');
  w('legacy-modernisation', 'Watch the routes move', 'migration-story', 'Strangling a legacy insurance system', 'Step through four years of moving features off the old system, one reversible slice at a time.');
  w('plugin-platform', 'Add and remove plug-ins', 'plugin-board', 'Plug-ins in a sandbox', 'Install and remove plug-ins, try an outdated one and a greedy one, and make one hang.');
  w('event-retail', 'Watch an order flow', 'saga-story', 'An order saga with compensations', 'Step from the old synchronous chain to events, an orchestrated saga, a failure and a duplicate event.');
  w('saas-case', 'Cells: limit the blast radius', 'cells-story', 'From one deployment to cells', 'Step through a noisy neighbour, splitting into cells, a dedicated hospital cell and a bad deploy.');

  // Chapter 11: Architecture interviews and career
  w('arch-interview', 'A strong answer, minute by minute', 'interview-story', 'A strong 45-minute answer', 'Step through each phase of a strong answer to "our monolith slows three teams down".');
  w('past-decision', 'Build a strong answer', 'decision-builder', 'Weak or strong?', 'Pick the stronger version of each part of the story and watch the interviewer\'s reaction.');
  w('design-review', 'Role-play a review', 'review-roleplay', 'Defend the tracking design', 'Answer five questions from the review panel and watch its confidence.');
  w('mock-interviews', 'Run a timed mock', 'mock-timer', 'Mock interview timer', 'Pick a mock, start the clock and work through each phase. Score yourself at the end.');
  w('growing-architect', 'Watch the scope widen', 'career-story', 'From senior engineer to architect', 'Step through how the scope of one engineer\'s decisions grows over the years.');
  w('capstone-ecommerce', 'Watch the platform evolve', 'evolution-story', 'Fernbrook over five years', 'Step through the platform\'s evolution, one decision record at a time.');
  w('capstone-hospital', 'From events to contexts', 'hospital-story', 'From a sticky-note wall to a secure design', 'Step from event storming to contexts, a context map, security and fitness functions.');
  w('capstone-learning', 'How a platform like this works', 'platform-story', 'Inside a static learning platform', 'Step through the architecture of a platform like the one you are using.');
})();
