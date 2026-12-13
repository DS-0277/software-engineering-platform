/*
 * The Software Architecture course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'foundations',
    title: 'Foundations of Software Architecture',
    summary: 'What architecture is, what architects do, requirements and quality goals, the diagram notation and design canvas used in both courses, and how architecture and system design fit together.',
    lessons: ['what-is-architecture', 'architect-role', 'requirements', 'diagrams', 'arch-and-system-design']
  },
  {
    id: 'quality',
    title: 'Quality Attributes (Architecture Characteristics)',
    summary: 'The "-ilities": the ISO 25010 map, operational and structural characteristics, how to find the ones that matter, how to measure and protect them, and how they trade off.',
    lessons: ['quality-map', 'operational', 'maintainability', 'identifying', 'governing', 'tradeoffs']
  },
  {
    id: 'modularity',
    title: 'Modularity and Components',
    summary: 'Cohesion and coupling, dependency direction and cycles, how to find components, how teams shape architecture (Conway\'s Law), and how big a deployable unit should be.',
    lessons: ['cohesion-coupling', 'boundaries', 'finding-components', 'conway', 'quantum']
  },
  {
    id: 'styles-single',
    title: 'Architecture Styles I: Single-Deployment Styles',
    summary: 'Styles that run as one deployable unit: layered, modular monolith, hexagonal and clean, pipeline, and microkernel, and how to choose between them.',
    lessons: ['layered', 'modular-monolith', 'hexagonal', 'pipeline', 'microkernel', 'compare-single']
  },
  {
    id: 'styles-distributed',
    title: 'Architecture Styles II: Distributed Styles',
    summary: 'Styles whose parts run as separate processes over a network: the fallacies that come with that, service-based, SOA, microservices, event-driven, space-based and serverless, and how to choose.',
    lessons: ['fallacies', 'service-based', 'soa', 'microservices', 'event-driven', 'space-based', 'serverless', 'choosing-style']
  },
  {
    id: 'ddd',
    title: 'Domain-Driven Design for Architects',
    summary: 'Strategic DDD: a shared language, core and generic subdomains, bounded contexts and context maps, aggregates as consistency boundaries, event storming, and breaking up a monolith safely.',
    lessons: ['subdomains', 'bounded-contexts', 'aggregates', 'event-storming', 'breaking-monolith']
  },
  {
    id: 'communication',
    title: 'Communication and Integration Between Components',
    summary: 'How components talk: synchronous calls and messages, REST, gRPC and GraphQL, real-time push, API gateways and BFFs, evolving APIs without breaking clients, and service discovery and meshes.',
    lessons: ['sync-async', 'rest-apis', 'grpc-graphql', 'realtime', 'api-gateways', 'api-evolution', 'service-mesh']
  },
  {
    id: 'security',
    title: 'Security Architecture',
    summary: 'Security as a property of the design: threat modelling, authentication and authorization, zero trust and segmentation, protecting data, multi-tenancy, and resisting floods and bots.',
    lessons: ['threat-modelling', 'authn-authz', 'zero-trust', 'protecting-data', 'multi-tenancy', 'abuse-resistance']
  },
  {
    id: 'documenting',
    title: 'Documenting and Deciding',
    summary: 'Communicating and governing an architecture: the C4 model, views and viewpoints, decision records, design docs and RFCs, evaluating a design, evolving it safely, and the people skills that make it all work.',
    lessons: ['c4-model', 'views', 'adrs', 'design-docs', 'evaluating', 'evolutionary', 'soft-skills']
  },
  {
    id: 'case-studies',
    title: 'Architecture Case Studies',
    summary: 'Five end-to-end cases using the whole method (drivers, characteristics, candidate styles, an ADR, C4 diagrams, risks and evolution): a start-up MVP, a legacy modernisation, a plug-in platform, event-driven order processing and a multi-tenant SaaS product.',
    lessons: ['startup-mvp', 'legacy-modernisation', 'plugin-platform', 'event-retail', 'saas-case']
  },
  {
    id: 'career',
    title: 'Architecture Interviews and Career',
    summary: 'Using everything in the course under pressure: what architecture interviews score, telling the story of a past decision, defending a design in review, four timed mock interviews, and growing into the architect role.',
    lessons: ['arch-interview', 'past-decision', 'design-review', 'mock-interviews', 'growing-architect']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Three capstones that use the whole course: evolve an e-commerce platform over five years, design a hospital platform from event storming to fitness functions, and architect this learning platform and write its design doc.',
    lessons: ['capstone-ecommerce', 'capstone-hospital', 'capstone-learning']
  }
];
