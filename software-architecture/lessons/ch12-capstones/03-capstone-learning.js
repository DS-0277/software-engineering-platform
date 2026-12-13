(function () {
  var ref = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 160, label: 'Learners' },
      { id: 'web', type: 'webapp', x: 210, y: 160, label: 'Course app (in browser)' },
      { id: 'cdn', type: 'cdn', x: 420, y: 60, label: 'Static hosting + CDN' },
      { id: 'core', type: 'module', x: 420, y: 260, label: 'Lesson engine + plug-in visuals' },
      { id: 'store', type: 'cache', x: 640, y: 260, label: 'Local progress store' },
      { id: 'sync', type: 'service', x: 640, y: 60, label: 'Optional sync service' },
      { id: 'db', type: 'db', x: 820, y: 60, label: 'Progress DB' }
    ],
    edges: [{ from: 'u', to: 'web' }, { from: 'web', to: 'cdn' }, { from: 'web', to: 'core' }, { from: 'core', to: 'store' }, { from: 'store', to: 'sync', mode: 'async' }, { from: 'sync', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'capstone-learning',
    title: 'Capstone: Architect This Learning Platform',
    summary: 'The final capstone turns the course on itself: design the architecture of a platform like the one you are using, with many courses, saved progress, plug-in visuals and offline use, and write the design doc that explains it.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p>Design a learning platform for software engineering courses. Requirements: dozens of courses, each with lessons, quizzes, exercises that run code in the browser, and interactive 2D and 3D visuals; it must work <b>offline</b> (opened from a folder or installed app) and online (a static website); progress must survive closing the browser; new courses and visuals should be easy to add; and running costs should be close to zero. Later the owner may want accounts and progress sync across devices.</p>`
      },
      {
        heading: 'How a platform like this works',
        html: '<p>Step through one reasonable architecture for this platform: static files, a shared engine, courses as content, plug-in visuals and progress stored on the device, plus an optional sync service later.</p>'
      },
      {
        heading: 'Drivers and characteristics',
        html: `
          <ul>
            <li><b>Top:</b> evolvability (add courses and visuals easily), simplicity and near-zero cost, works offline, fast to load.</li>
            <li><b>Important:</b> testability (every course checked automatically), accessibility, privacy (no accounts needed).</li>
            <li><b>Not now:</b> massive scale (a CDN handles any audience for static files), real-time features, payments.</li>
          </ul>`
      },
      {
        heading: 'Key decisions to make',
        html: `
          <ul>
            <li><b>Static site, no server:</b> everything is HTML, CSS and JavaScript files. A CDN or a folder serves them. No backend means no running costs and nothing to break at night.</li>
            <li><b>Shared engine, courses as content:</b> one lesson engine renders lessons from data (lessons, quizzes, exercises). Courses are folders of content plus their own visuals. This is the microkernel idea from chapter 4.</li>
            <li><b>Plug-in visuals:</b> visuals register by name; lessons place them by heading. A broken visual shows a friendly message instead of breaking the lesson.</li>
            <li><b>Progress on the device:</b> stored in the browser\'s local storage under a versioned key per course; lesson ids never change, so progress survives updates.</li>
            <li><b>Tests as fitness functions:</b> scripts check every lesson\'s structure, ids, widgets and exercise solutions in CI before anything is published.</li>
            <li><b>Later, sync:</b> an optional service that syncs the local progress store when a learner signs in; the app keeps working offline without it.</li>
          </ul>`,
        tip: 'Notice what this design avoids: databases, servers and accounts. The best architecture for a problem is sometimes the one with the fewest moving parts.'
      },
      {
        heading: 'Write the design doc',
        html: `
          <p>Your final deliverable is a short design doc (chapter 9) for this platform: problem and goals, non-goals, the design with C4 context and container views, alternatives (a server-rendered web app with a database; a hosted learning-management system), cross-cutting concerns (offline, accessibility, testing, versioning of lesson ids), risks and how it evolves.</p>`
      }
    ],
    mistakes: [
      'Starting with a backend and database because "real apps have one".',
      'Courses hard-coded into the engine, so every new course changes core code.',
      'Changing lesson ids and losing everyone\'s saved progress.',
      'No automated checks, so a broken course reaches learners.',
      'Making accounts mandatory and losing offline use.'
    ],
    recap: [
      'Drivers here favour a static, offline-first design with no server.',
      'A shared engine with courses as content and plug-in visuals is a microkernel.',
      'Progress lives on the device under stable ids; sync can come later.',
      'Automated checks act as fitness functions for every course.',
      'Write it up as a design doc with alternatives, risks and evolution.'
    ],
    exercises: [
      {
        id: 'lp-design',
        kind: 'design',
        title: 'Containers of the learning platform',
        instructions: '<p>Draw it: learners use the <b>course app</b> (web app) in their browser. It loads files from <b>static hosting / CDN</b>, runs lessons in a <b>lesson engine</b> (module) and saves progress in a <b>local store</b> (cache). The store syncs <b>asynchronously</b> to an optional <b>sync service</b> with its own <b>database</b>. The app must not need the sync service to work.</p>',
        palette: ['client', 'webapp', 'cdn', 'module', 'cache', 'service', 'db', 'gateway'],
        rubric: [
          { text: 'Learners → app → lesson engine → local store', path: ['client', 'webapp', 'module', 'cache'], why: 'The offline path.' },
          { text: 'The app loads files from a CDN', edge: ['webapp', 'cdn'], why: 'Static hosting.' },
          { text: 'Sync is asynchronous', asyncEdge: ['cache', 'service'], why: 'The app never waits for sync.' },
          { text: 'The app does not call the sync service directly', noEdge: ['webapp', 'service'], why: 'Lessons work without the server.' },
          { text: 'The sync service stores progress in a database', edge: ['service', 'db'], why: 'For cross-device progress.' }
        ],
        reference: ref,
        referenceNote: '<p>Everything left of the dashed arrow works offline. The sync service is the only server, and it is optional.</p>',
        hint: 'Offline path first, then the optional sync.'
      },
      {
        id: 'lp-ids',
        kind: 'scenario',
        type: 'choice',
        title: 'Renaming a lesson',
        instructions: '<p>A lesson called "Queues" is renamed "Queues and Streams" and moved to another chapter. Learners\' progress is stored by lesson id. What should happen to its id?</p>',
        options: [
          { text: 'Change the id to "queues-and-streams" to match the new title.', why: 'Everyone\'s progress for that lesson would be lost.' },
          { text: 'Keep the old id; titles and chapter placement can change freely, ids cannot.', why: 'Yes. Stable ids are the contract with saved progress.' },
          { text: 'Delete all saved progress on every release.', why: 'Learners would hate it.' },
          { text: 'Store progress by title instead.', why: 'Titles change more often than ids.' }
        ],
        answer: 1,
        hint: 'What is the contract with saved progress?'
      }
    ],
    quiz: [
      { q: 'Why can this platform run without a server?', options: ['It is small', 'Lessons are static files and progress is stored on the device', 'Servers are illegal', 'It uses a database in the browser for everything'], answer: 1, explain: 'Static plus local storage.' },
      { q: 'Courses as content plus a shared engine is an example of…', options: ['Space-based architecture', 'A microkernel: a stable core extended by plug-ins', 'Microservices', 'A big ball of mud'], answer: 1, explain: 'Chapter 4.' },
      { q: 'Why must lesson ids stay stable?', options: ['For style', 'Saved progress is stored by id', 'Browsers require it', 'For SEO only'], answer: 1, explain: 'A contract with learners\' data.' },
      { q: 'What plays the role of fitness functions here?', options: ['Nothing', 'Automated checks of every course\'s structure, ids, widgets and solutions in CI', 'Manual reading', 'Analytics'], answer: 1, explain: 'Guard rails before publishing.' },
      { q: 'How should cross-device sync be added later?', options: ['Make accounts mandatory', 'An optional service that syncs the local store asynchronously, keeping offline use', 'Move everything to a server', 'Email progress files'], answer: 1, explain: 'Keep the offline promise.' }
    ],
    project: {
      id: 'lp-project',
      kind: 'decision',
      title: 'The design doc',
      instructions: '<p>Write the one-page design doc for this learning platform.</p>',
      prompts: [
        { label: 'Problem and goals', rows: 3 },
        { label: 'Non-goals', rows: 2 },
        { label: 'Design (containers and key decisions)', rows: 5 },
        { label: 'Alternatives considered', rows: 3 },
        { label: 'Risks and evolution', rows: 4 }
      ],
      checklist: [
        'Measurable goals: works offline, first lesson loads fast, new course without engine changes.',
        'Non-goals such as accounts, payments or live classes for now.',
        'Static hosting, shared engine, courses as content, plug-in visuals, local progress, CI checks.',
        'Alternatives: a server-rendered app with a database; a hosted learning-management system.',
        'Risks: browser storage cleared, large 3D libraries, id changes; evolution: optional sync, more courses.'
      ],
      model: `<p><b>Problem and goals:</b> engineers want deep, interactive courses that work anywhere, including offline. Goals: open from a folder or website; first lesson interactive in under 2 seconds; a new course adds only content and visuals; zero running costs.</p>
        <p><b>Non-goals:</b> accounts, payments, live classes, mobile app stores (for now).</p>
        <p><b>Design:</b> static files on a CDN or a folder; one lesson engine renders lessons from data; each course is a folder of lessons and plug-in visuals registered by name; shared design kit for 2D and 3D scenes; progress in local storage per course under stable lesson ids; CI runs structure and solution checks for every course before publishing.</p>
        <p><b>Alternatives:</b> a server-rendered app with a database (accounts and sync from day one, but servers, costs and no offline); a hosted learning-management system (quick, but weak interactivity and lock-in).</p>
        <p><b>Risks and evolution:</b> browsers may clear storage (offer export and import, later sync); 3D libraries are large (load per course); id changes lose progress (a test forbids removing ids). Next: an optional sync service, then more courses on the same engine.</p>`,
      hint: 'Explain why there is no server.'
    }
  });
})();
