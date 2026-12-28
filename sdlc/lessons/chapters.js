/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'start-here',
    title: 'What the life cycle is',
    summary: 'The whole life of a piece of software, the six phases it goes through, who does what, and the product that you will build in this course.',
    lessons: ['idea-to-retirement', 'six-phases', 'who-does-what', 'late-mistakes', 'meet-plant-clinic']
  },
  {
    id: 'life-cycle-models',
    title: 'Life cycle models',
    summary: 'Eight ways of going through the same six phases, from "just start" to a steady stream of small changes, and how to choose one that fits.',
    lessons: ['code-and-fix', 'waterfall', 'v-model', 'prototypes', 'in-rounds', 'agile-from-the-code', 'continuous-delivery', 'choosing-a-model']
  },
  {
    id: 'choosing-technology',
    title: 'How to choose technology',
    summary: 'A calm way to a decision: needs first, then the team, the age, the full cost and the way out, and at the end one page that explains why.',
    lessons: ['what-a-stack-is', 'needs-before-names', 'the-team-counts', 'proven-or-new', 'build-buy-open', 'the-full-cost', 'lock-in', 'honest-scoring', 'try-then-write']
  },
  {
    id: 'discovery',
    title: 'Discovery and feasibility',
    summary: 'Phase 1 begins: find the need behind the idea, learn from real people, check whether it can and should be done, and test it cheaply before you build it.',
    lessons: ['problem-worth-solving', 'learning-from-users', 'can-we-should-we', 'testing-cheaply', 'product-brief', 'discovery-tools']
  },
  {
    id: 'requirements',
    title: 'Requirements',
    summary: 'Turning what people need into sentences that a designer can draw, a developer can build and a tester can check. And deciding what the first version leaves out.',
    lessons: ['kinds-of-requirements', 'testable-requirements', 'quality-requirements', 'rules-and-exceptions', 'mvp-and-scope', 'checking-and-agreeing', 'changes-and-tracing', 'where-requirements-live', 'fix-requirements']
  },
  {
    id: 'modelling',
    title: 'Modelling the solution',
    summary: 'Five kinds of drawings that show what words hide: ways through the product, processes, things and their links, states, and messages over time.',
    lessons: ['use-cases-and-flows', 'process-diagrams', 'things-and-links', 'states', 'messages-over-time', 'diagram-tools']
  },
  {
    id: 'client-agreements',
    title: 'Proposals and agreements with clients',
    summary: 'The papers between a studio and its client, from the first call to the handover: what each one is for, what has to be in it, and where it gets expensive if something is missing.',
    lessons: ['which-paper-when', 'the-nda', 'the-proposal', 'the-fee-proposal', 'master-and-sow', 'who-owns-the-work', 'personal-data', 'service-levels', 'change-accept-end', 'fix-client-papers']
  },
  {
    id: 'team-agreements',
    title: 'Agreements inside the team',
    summary: 'The papers and promises that a studio makes with itself: asking for money, saying who decides, working together, and what people sign when they begin.',
    lessons: ['internal-proposal', 'project-charter', 'who-decides', 'working-agreement', 'between-teams', 'technical-proposals', 'papers-people-sign']
  },
  {
    id: 'interface-design',
    title: 'Interface design, for developers',
    summary: 'Enough design to work well with a designer, and to do without one when you have to: drawing at the right moment, the screens that everybody forgets, designing for everybody, and testing with five people.',
    lessons: ['sketch-wireframe-prototype', 'screens-and-structure', 'for-everyone', 'five-people', 'handover-and-tools']
  },
  {
    id: 'architecture-design',
    title: 'Architecture and detailed design',
    summary: 'The big decisions about the shape of a system: which needs shape it, one application or many, contracts between the parts, data, walls between modules, and finding trouble while it\'s still a drawing.',
    lessons: ['requirements-to-structure', 'one-or-many', 'grow-change-safe', 'api-first', 'designing-data', 'detailed-design', 'design-review', 'design-api-tools']
  },
  {
    id: 'front-end-stack',
    title: 'Choosing the user-facing stack',
    summary: 'What people see and touch: whether you need a web page, a phone app, a desktop program or several, and with what you build them.',
    lessons: ['web-phone-desktop', 'who-builds-the-page', 'web-frameworks', 'ios-android-shared', 'windows-mac-linux', 'styling-state-build', 'clinic-front-ends']
  },
  {
    id: 'back-end-stack',
    title: 'Choosing the backend',
    summary: 'What happens behind the counter: the work that a backend does, languages and frameworks compared fairly, how the parts talk to each other, and what speed really means.',
    lessons: ['what-backends-do', 'languages-compared', 'back-end-frameworks', 'how-parts-talk', 'fast-enough', 'clinic-back-end']
  },
  {
    id: 'data-stack',
    title: 'Choosing data storage',
    summary: 'Where the truth lives: the questions to ask first, relational databases, the other kinds and what they\'re good at, and which helpers you really need.',
    lessons: ['questions-first', 'relational-by-default', 'other-kinds', 'cache-search-files', 'clinic-data', 'fix-storage']
  },
  {
    id: 'hosting-services',
    title: 'Choosing hosting and outside services',
    summary: 'Where the system lives, which work others do for you, and how you connect all of it without being at anybody\'s mercy.',
    lessons: ['where-it-runs', 'cloud-providers', 'sign-in', 'payments-messages-maps', 'planning-integrations', 'adding-ai', 'clinic-hosting']
  },
  {
    id: 'whole-stacks',
    title: 'Whole stacks side by side',
    summary: 'All layers together: well-known combinations, fast ways with limits, five teams with five answers, and how to live with a stack, defend it and change it.',
    lessons: ['known-combinations', 'low-code', 'five-teams', 'living-with-it', 'defending-your-choice', 'when-to-change']
  },
  {
    id: 'project-setup',
    title: 'Setting up the project',
    summary: 'The first thin path through all layers, one repository, the same setup for everybody, small branches, and rules for ready and done.',
    lessons: ['first-slice', 'repository', 'same-setup', 'branches', 'ready-and-done', 'team-home']
  },
  {
    id: 'writing-code',
    title: 'Writing the code as a team',
    summary: 'From ticket to change: readable code, errors, outside services, three platforms, tests, refactoring and asking for help.',
    lessons: ['ticket-to-change', 'readable-code', 'errors', 'outside-services-code', 'three-platforms', 'tests-while-coding', 'refactoring', 'working-together', 'coding-tools']
  },
  {
    id: 'reviews-quality',
    title: 'Reviews and code quality',
    summary: 'What a review is for, how to ask for one and give one, what machines can check, and five changes that shouldn\'t be merged.',
    lessons: ['why-review', 'asking-review', 'giving-review', 'automatic-checks', 'quality-tools', 'fix-reviews']
  },
  {
    id: 'planning-tests',
    title: 'Planning and designing tests',
    summary: 'What testing can prove, all kinds of testing on one map, good test values, tests without running anything, and one page for the plan.',
    lessons: ['what-testing-proves', 'map-of-testing', 'black-white-box', 'good-values', 'rules-states-pairs', 'static-testing', 'behaviour-tests', 'exploring', 'test-plan', 'test-tools']
  },
  {
    id: 'functional-testing',
    title: 'Functional testing',
    summary: 'Does it do what it should? From the smallest function to the client\'s signature, and what to do with the bugs you find.',
    lessons: ['unit-testing', 'integration-testing', 'end-to-end', 'smoke-sanity', 'regression-testing', 'test-data', 'defect-management', 'acceptance-testing', 'healthy-mix', 'fix-tests']
  },
  {
    id: 'non-functional-testing',
    title: 'Non-functional testing',
    summary: 'How well does it do it? Speed, load, long runs, security, use, accessibility, devices and reliability.',
    lessons: ['performance-testing', 'load-stress-spike', 'endurance-scalability', 'security-testing', 'penetration-fuzz', 'usability-testing', 'accessibility-testing', 'compatibility-testing', 'reliability-testing', 'beyond-features-tools', 'fix-plans']
  },
  {
    id: 'special-testing',
    title: 'Specialised and AI-assisted testing',
    summary: 'Plugs and sockets, pictures, mutants, monkeys and pulled cables. And what AI can really do for your tests.',
    lessons: ['contract-testing', 'visual-regression-testing', 'mutation-testing', 'monkey-testing', 'chaos-engineering', 'ai-assisted-testing', 'choose-special-tests', 'go-or-no-go']
  },
  {
    id: 'releasing',
    title: 'Releasing',
    summary: 'From the merge to the customer: pipelines, app stores, installers, release notes, and a way back.',
    lessons: ['change-to-customer', 'the-pipeline', 'ways-to-release', 'versions-release-notes', 'app-stores', 'desktop-releases', 'release-tools', 'fix-releases']
  },
  {
    id: 'running-supporting',
    title: 'Running and supporting',
    summary: 'It\'s live. Now the longest phase begins: watching, helping, learning.',
    lessons: ['is-it-working', 'when-it-breaks', 'support-as-truth', 'learning-from-use', 'operations-tools']
  },
  {
    id: 'maintaining-changing',
    title: 'Maintaining and changing',
    summary: 'The longest phase: understanding old code, changing it safely, keeping it young, and one day saying goodbye.',
    lessons: ['longest-phase', 'reading-old-code', 'changing-safely', 'technical-debt', 'keeping-current', 'moving-stacks', 'retiring', 'fix-migrations']
  },
  {
    id: 'security-privacy',
    title: 'Security and privacy in every phase',
    summary: 'Not a check at the end, but a small habit in every room of the workshop.',
    lessons: ['not-a-final-step', 'think-like-an-attacker', 'privacy-by-design', 'safe-code', 'security-rules', 'security-tools']
  },
  {
    id: 'improving-workflow',
    title: 'Measuring and improving the workflow',
    summary: 'Where work waits, which numbers help, which ones harm, and how a team gets a little better every month.',
    lessons: ['where-work-waits', 'fast-and-stable', 'measures-that-backfire', 'finding-causes', 'fit-the-process', 'standards-maturity']
  },
  {
    id: 'ai-in-phases',
    title: 'AI in every phase',
    summary: 'A quick, hard-working helper that never says "I don\'t know". Where it saves hours, where it costs days, and who\'s responsible in the end.',
    lessons: ['helps-and-hurts', 'analysis-with-ai', 'spec-first', 'coding-agents', 'checking-ai-work', 'ai-team-rules', 'ai-tools']
  },
  {
    id: 'other-life-cycles',
    title: 'Different products, different life cycles',
    summary: 'Pacemakers, banks, plant pots, games, models and a project after work: the same six phases, very different weights.',
    lessons: ['safety-critical', 'banks-and-state', 'devices-embedded', 'games', 'data-ml-products', 'open-source-solo']
  },
  {
    id: 'capstones',
    title: 'Capstone projects',
    summary: 'Five larger projects. The first with a story you know, the last with your own.',
    lessons: ['capstone-plant-clinic', 'capstone-three-clients', 'capstone-inherited-system', 'capstone-slow-team', 'capstone-your-product']
  },
  {
    id: 'interview-and-exam',
    title: 'Interview prep and final exam',
    summary: 'Explaining what you know: in an interview, on a page, and in 100 questions.',
    lessons: ['concept-questions', 'stack-interview', 'how-my-team-works', 'portfolio', 'review-and-final-exam']
  }
];
