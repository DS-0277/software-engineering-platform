/*
 * The sections (bookshelves) of the 3D Code Library and the courses on each.
 *
 * Every section gets its own bookshelf in the room (18 shelves, in this order,
 * clockwise from the back-left corner). Clicking a shelf lists its courses.
 *
 * To add a course to a section:
 *   1. Put the course in its own folder, for example ../python/index.html
 *   2. Add it to that section's `courses` list, with `ready: true` and `href`
 *      pointing at its index.html (relative to this library folder).
 * A course with `ready: false` shows as "coming soon".
 * A section with `wrap: true` shows its full title over two lines in the side list.
 */
window.LIBRARY_SECTIONS = [
  {
    id: 'languages',
    title: 'Programming Languages & Other Languages',
    short: 'Programming Languages',
    blurb: 'Learn to write code, one language at a time.',
    courses: [
      {
        id: 'javascript', title: 'JavaScript', badge: 'JS', color: 0xf7df1e,
        blurb: 'Basics to advanced: functions, objects, async code, the engine, the browser, testing and six projects. 73 lessons.',
        href: '../javascript/index.html', ready: true
      },
      {
        id: 'python', title: 'Python', badge: 'Py', color: 0x4b8bbe,
        blurb: 'Real Python in your browser: basics to OOP, generators, async, data work, testing and six capstones. 69 lessons.',
        href: '../python/index.html', ready: true
      },
      {
        id: 'typescript', title: 'TypeScript', badge: 'TS', color: 0x3178c6,
        blurb: 'The real TypeScript compiler in your browser: types, generics, type-level programming, real-world type design, the compiler itself and five capstones. 61 lessons.',
        href: '../typescript/index.html', ready: true
      },
      {
        id: 'sql', title: 'SQL', badge: 'SQL', color: 0x0e7490,
        blurb: 'Real SQLite and PostgreSQL in your browser: queries, joins, windows, design, transactions, security and three capstones. 57 lessons.',
        href: '../sql/index.html', ready: true
      },
      {
        id: 'kotlin', title: 'Kotlin', badge: 'Kt', color: 0x7a4b78,
        blurb: 'The real Kotlin compiler in your browser: null safety, sealed types, collections, coroutines, Flow, testing, six capstones and interview prep. 96 lessons.',
        href: '../kotlin/index.html', ready: true
      },
      {
        id: 'dart', title: 'Dart', badge: 'Dt', color: 0x9c4a2f,
        blurb: 'The real Dart compiler in your browser: null safety, patterns, collections, async, streams, isolates, testing, six capstones and interview prep. 100 lessons.',
        href: '../dart/index.html', ready: true
      },
      {
        id: 'swift', title: 'Swift', badge: 'Sw', color: 0xb04a2c,
        blurb: 'The real Swift 6 compiler in your browser: optionals, structs, enums, protocols, generics, ARC, actors, ownership, testing, six capstones and interview prep. 110 lessons.',
        href: '../swift/index.html', ready: true
      }
    ]
  },
  {
    id: 'ai', title: 'AI Engineering', blurb: 'Build products with large language models: prompts, tools, retrieval and evaluation.',
    courses: [
      {
        id: 'ai-engineering', title: 'AI Engineering', badge: 'AI', color: 0xc8611f,
        blurb: 'Build real products on large language models: how they work, prompting, retrieval, tools, agents, evaluation and shipping, with 3D scenes, live widgets and a built-in toy model (no API key needed). Code in Python, with a switch to JavaScript. All 15 chapters, with three capstones and a final exam.',
        href: '../ai-engineering/index.html', ready: true
      },
      {
        id: 'agentic-coding', title: 'Agentic Coding', badge: 'AC', color: 0x8a4a78,
        blurb: 'Build software with AI agents, and stay the one in charge: good tasks, context, project instructions, plans, checks, reviews, safety, connections, skills, hooks, subagents, long runs, old code, teams and cost. Examples in Claude Code, with a switch for Codex and Grok Build. Practise in the page with a simulated agent, real tests, a Git yard and a review desk (no account or API key needed), and build a pre-order app for a farmers\' market from idea to launch. All 28 chapters ready, with 174 lessons, five capstones, an interview room and a 100-question final exam.',
        href: '../agentic-coding/index.html', ready: true
      },
      {
        id: 'building-ai-agents', title: 'Building AI Agents', badge: 'BA', color: 0x17807a,
        blurb: 'Build agents that people can rely on, in Python: the loop from scratch, tools, MCP servers, instructions, context, memory, search, long jobs, people in the loop, guardrails, sandboxes, attacks, tests, teams of agents, browsers, voice, frameworks, costs and daily running. Practise in the page with a practice model (a script, openly not a real AI, so no account or API key is needed), an attack desk and a team board, and build Pip, the front desk agent of a bicycle workshop. All 30 chapters ready, with 190 lessons, five capstones, interview practice and a 100-question final exam.',
        href: '../building-ai-agents/index.html', ready: true
      }
    ]
  },
  { id: 'ml', title: 'Machine Learning Engineering', short: 'Machine Learning', blurb: 'Train, ship and monitor machine learning models.', courses: [] },
  { id: 'data-science', title: 'Data Analytics & Data Science', short: 'Data Analytics & Science', blurb: 'Ask questions of data, find patterns and tell the story.', courses: [
      {
        id: 'data-analytics', title: 'Data Analytics', badge: 'DA', color: 0xc0702f,
        blurb: 'From a vague question to a decision: spreadsheets, cleaning data, Power Query, SQL for analysis, statistics in plain words, charts, metrics, forecasts, Power BI style and Tableau style in depth, reports, privacy and working with AI. Practise in the page with a working spreadsheet, query editor, SQL desk and two BI desks, on the data of a small plant company, and walk through its 3D greenhouse. All 29 chapters ready, with 13 fix-it sets, five capstones, an interview room and a 100-question final exam.',
        href: '../data-analytics/index.html', ready: true
      },
      {
        id: 'data-science', title: 'Data Science', badge: 'DS', color: 0x2f7a6b,
        blurb: 'From a hunch to a decision you can defend: Python with pandas, probability, estimates and tests, experiments, regression, causes without an experiment, prediction models, clusters, forecasts, text, and a first look at R. Practise in the page with working Python and R notebooks on the data of a plant company and its trial garden, with 3D scenes and labs. All 30 chapters ready, with five capstones, an interview room and a 100-question final exam.',
        href: '../data-science/index.html', ready: true
      }
    ] },
  { id: 'data-eng', title: 'Data Engineering', blurb: 'Pipelines, warehouses and the plumbing that moves data.', courses: [
    {
      id: 'data-engineering', title: 'Data Engineering', badge: 'DE', color: 0x2f6f8f,
      blurb: 'From pipelines, streaming and lakehouses to modelling, SQL and every kind of database: storage engines, transactions, performance, recovery, distributed data and governance. 22 chapters, 92 lessons with interactive 3D dioramas and SQL workshops, four capstones, interview prep and a final exam.',
      href: '../data-engineering/index.html', ready: true
    }
  ] },
  { id: 'cloud', title: 'Cloud Computing', blurb: 'Build, run and design systems on cloud platforms.', courses: [
    {
      id: 'cloud-computing', title: 'Cloud Computing', badge: 'CC', color: 0x087f8c,
      blurb: 'From your first virtual machine to global delivery, security, cost and regional recovery, with AWS, Azure and Google Cloud side by side. 14 chapters, 49 lessons with 3D labs, three capstones, interview prep and a final exam. No cloud account needed.',
      href: '../cloud-computing/index.html', ready: true
    }
  ] },
  { id: 'devops', title: 'DevOps Engineering', blurb: 'Build, test, deploy and operate software automatically.', courses: [
      {
        id: 'devops', title: 'DevOps', badge: 'DO', color: 0x1f6f78,
        blurb: 'From the first commit to a system that repairs itself: Linux, CI/CD pipelines, Docker, Kubernetes, Helm, GitOps, OpenTofu, Ansible, monitoring, security and incidents. Practise everything in the page: a real small Linux, real Helm and PromQL, and consoles for Docker, Kubernetes, GitHub Actions and the cloud, with 49 scenes in a 3D harbour. All 27 chapters ready, with nine break-fix sets, five capstones, an interview room and a 100-question final exam.',
        href: '../devops/index.html', ready: true
      }
    ] },
  { id: 'networking', title: 'Networking Engineering', short: 'Networking', blurb: 'How computers talk: IP, DNS, routing, HTTP and more.', courses: [
      {
        id: 'computer-networking', title: 'Computer Networking', badge: 'CN', color: 0x3f7fb3,
        blurb: 'From two computers and a cable to the whole internet: switches, Wi-Fi, IP, routing with OSPF and BGP, TCP and QUIC, DNS, TLS, HTTP, security, VPNs, data centres, cloud and automation. Practise in a simulated network that runs in the page, with switch and router consoles, Linux, a packet list and real faults, and follow the packets in a 3D model railway. All 27 chapters ready, with 13 break-fix sets, five capstones, an interview room and a 100-question final exam.',
        href: '../computer-networking/index.html', ready: true
      }
    ] },
  { id: 'math', title: 'Mathematics & Science', blurb: 'The maths and science behind computing.', courses: [] },
  { id: 'sdlc', title: 'Software Development Life Cycle (SDLC)', short: 'SDLC', blurb: 'How software goes from idea to release and beyond.', courses: [
      {
        id: 'sdlc', title: 'Software Development Life Cycle', badge: 'SL', color: 0x146b66,
        blurb: 'From a problem to software that lasts, and how to choose the technology for each phase: analysis, design, implementation, testing, deployment and maintenance. With MVP and scope, proposals, fees, NDAs and every other agreement, stacks for web, iOS, Android, desktop and backend, every kind of testing, security, AI, and life cycles from banks to games. Practise in the page with a stack chooser, "three years later", a trace map, a code editor and a pipeline, and follow a small studio that builds a plant clinic. All 31 chapters ready, with 221 lessons, eight fix-it sets, five capstones, an interview room and a 100-question final exam.',
        href: '../sdlc/index.html', ready: true
      }
    ] },
  { id: 'quantum', title: 'Quantum Computing', blurb: 'Qubits, gates and quantum algorithms.', courses: [] },
  { id: 'security', title: 'Cybersecurity', blurb: 'Protect systems, data and people.', courses: [] },
  { id: 'pm', title: 'Project Management', blurb: 'Plan work, lead teams and deliver on time.', courses: [
      {
        id: 'project-management', title: 'Project Management', badge: 'PM', color: 0x8a4f7d,
        blurb: 'From an idea to a result that people use: goals, stakeholders, scope, estimates, schedules, budgets, risks, quality and suppliers, then Scrum, Kanban and forecasting in depth, leading people, software projects, tools, ethics and portfolios. Practise in the page with a planner that finds the critical path, a sprint board, a spreadsheet, document desks and project simulations, and walk through the 3D building site of a garden café. All 28 chapters ready, with seven fix-it sets, five capstones, an interview room and a 100-question final exam.',
        href: '../project-management/index.html', ready: true
      }
    ] },
  { id: 'design', title: 'UX/UI Design', blurb: 'Design products that are useful, usable and beautiful.', courses: [
      {
        id: 'ux-ui-design', title: 'UX/UI Design', badge: 'UX', color: 0xb04a1c,
        blurb: 'From a person with a problem to a screen that works for everyone: research, personas, user journey maps, user stories, user flows, wireframes, mockups, prototypes and usability tests, then type, colour, layout, forms, accessibility, Figma, design systems, HTML and CSS, AI, handover and measuring. Practise in the page on a design board, a live screen bench, a note wall and a user flow desk (no account needed), and repair a ferry company from its website to its ticket machine. All 35 chapters ready, with 237 lessons, five capstones, an interview room and a 100-question final exam.',
        href: '../ux-ui-design/index.html', ready: true
      }
    ] },
  {
    id: 'architecture', title: 'System Design and Software Architecture', short: 'System Design', blurb: 'Structure large systems that scale and last.',
    courses: [
      {
        id: 'software-architecture', title: 'Software Architecture', badge: 'SA', color: 0x4338ca,
        blurb: 'Course 1 of 2. Quality attributes, structure, styles and decisions, with 3D traffic labs, design canvases and simulations. All 12 chapters ready.',
        href: '../software-architecture/index.html', ready: true
      },
      {
        id: 'system-design', title: 'System Design', badge: 'SD', color: 0x0e7490,
        blurb: 'Course 2 of 2. Scaling, caching, data at scale, queues, reliability and worked case studies, with 3D scenes and live simulations. Take Software Architecture first. All 12 chapters ready.',
        href: '../system-design/index.html', ready: true
      }
    ]
  },
  { id: 'business', title: 'Business Concepts', blurb: 'How companies work: strategy, finance, marketing and the products they sell.', courses: [] },
  { id: 'robotics', title: 'Robotics, Drones, IoT & Autonomous Systems', wrap: true, blurb: 'Software that moves, senses and decides: robots, drones, connected devices and self-driving systems.', courses: [] },
  {
    id: 'misc', title: 'Miscellaneous', blurb: 'Everything else worth learning.',
    courses: [
      {
        id: 'computer-fundamentals', title: 'Computer Fundamentals', badge: 'CF', color: 0x5d7a34,
        blurb: 'How computers really work: bits and binary, the CPU, memory, storage, operating systems, compilers, virtual machines and browsers, with 3D scenes, live widgets and a toy computer you can program. All 18 chapters ready, with capstones and a final exam.',
        href: '../computer-fundamentals/index.html', ready: true
      },
      {
        id: 'frameworks-libraries-tools', title: 'Frameworks, Libraries & Tools', badge: 'FT', color: 0xb5562a,
        blurb: 'How real software is built: terminals, Git, package managers, bundlers, linters and test tools, then web, backend and mobile frameworks, with 3D labs, simulated terminals and workflows. All 31 chapters ready: the everyday toolbox, web frontend, backend, mobile with full chapters on SwiftUI and Xcode, on Jetpack Compose and Android Studio, on Flutter, and on React Native and Expo, then developer tools, capstones, interview prep and a 195-question final exam.',
        href: '../frameworks-libraries-tools/index.html', ready: true
      },
      {
        id: 'data-structures-algorithms', title: 'Data Structures & Algorithms', badge: 'DS', color: 0x2c7a78,
        blurb: 'From your first loop count to dynamic programming: arrays, hash tables, trees, graphs, sorting, searching, minimax and more. Play every algorithm forward and back on your own input, walk through Parcel Town in 3D, and solve graded problems in real Python (with JavaScript versions of the core lessons). All 23 chapters ready, with six capstones, an interview room and a final exam.',
        href: '../data-structures-algorithms/index.html', ready: true
      }
    ]
  }
];
