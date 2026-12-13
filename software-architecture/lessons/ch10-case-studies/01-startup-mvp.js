(function () {
  var mvp = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Tutors + parents' },
      { id: 'web', type: 'webapp', x: 200, y: 150, label: 'Web app' },
      { id: 'app', type: 'service', x: 400, y: 150, label: 'Tutorly monolith' },
      { id: 'db', type: 'db', x: 620, y: 40, label: 'PostgreSQL' },
      { id: 'q', type: 'queue', x: 620, y: 260, label: 'Jobs' },
      { id: 'pay', type: 'external', x: 400, y: 320, label: 'Stripe-like payments' }
    ],
    edges: [{ from: 'u', to: 'web' }, { from: 'web', to: 'app' }, { from: 'app', to: 'db' }, { from: 'app', to: 'q', mode: 'async' }, { from: 'app', to: 'pay' }]
  };

  window.LESSONS.push({
    id: 'startup-mvp',
    title: 'Case Study: Choosing an Architecture for a Startup MVP',
    summary: 'A five-person start-up must ship a first product in three months and may change direction twice. We walk the whole method: drivers, characteristics, candidate styles, the decision and its ADR, C4 diagrams, risks and how it should evolve.',
    sections: [
      {
        heading: 'Context and drivers',
        html: `
          <p><b>Tutorly</b> connects parents with private tutors: search, booking, video lessons through a partner, payments and reviews. The team: five developers, one designer, two founders. Money for 14 months. Investors want 1,000 paying families within six months.</p>
          <p>The real drivers are not technical: <b>speed of learning</b> (ship, measure, change), <b>a tiny team</b> and <b>an unknown future</b>. The founders already expect to change the pricing model and maybe the whole market (schools instead of parents).</p>`
      },
      {
        heading: 'Characteristics that matter',
        html: `
          <ul>
            <li><b>Top three:</b> evolvability (change fast and safely), time to market, low operational cost.</li>
            <li><b>Good enough:</b> availability (99.5% is fine; nobody dies if booking is down for an hour), performance (hundreds of users, not millions), security of payments (handled by a payment provider).</li>
            <li><b>Not now:</b> elastic scale, multi-region, independent deployment by many teams.</li>
          </ul>
          <p>Writing "not now" down is as important as the top three: it stops the team building for problems they do not have.</p>`
      },
      {
        heading: 'Which style fits?',
        html: '<p>Move the sliders for team size and how often the product changes direction, and watch which style fits best. Then try the Tutorly settings: 5 developers, direction changes every few months.</p>'
      },
      {
        heading: 'Candidates and the decision',
        html: `
          <ul>
            <li><b>Microservices:</b> independent deployment and scaling, but 5 developers would spend their time on pipelines, networking and distributed data. Boundaries drawn now will be wrong after the first pivot, and moving logic between services is slow.</li>
            <li><b>Serverless functions:</b> almost no operations and cheap at low traffic, but logic spreads across many small functions and local testing is harder.</li>
            <li><b>Modular monolith:</b> one deployable, one database, with modules (Search, Booking, Payments, Reviews, Accounts) and enforced boundaries. Cheap to run, easy to change, and a module can be extracted later if it earns it.</li>
          </ul>
          <p><b>Decision:</b> a modular monolith on a managed platform (one app service, managed PostgreSQL, a managed queue for emails and reminders). Payments and video through partners, never built in-house.</p>`,
        tip: 'For a new product the biggest risk is building the wrong thing, not failing to scale. Pick the architecture that makes learning cheap.'
      },
      {
        heading: 'Risks and how it evolves',
        html: `
          <ul>
            <li><b>Risk: modules melt into a big ball of mud.</b> Mitigation: a fitness function in the pipeline blocks imports between module internals; each module owns its tables.</li>
            <li><b>Risk: one heavy feature slows everything.</b> Mitigation: background jobs on the queue; measure p95 per endpoint.</li>
            <li><b>Evolution:</b> if search traffic grows 50×, extract Search first (it is read-only and stateless). If a schools product appears with its own team, that is a good moment for a second deployable. Decide from evidence, not fashion.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Copying the architecture of a company with 500 engineers.',
      'Drawing service boundaries before the domain is understood.',
      'Building in-house what a partner sells (payments, video, email).',
      'A monolith without module boundaries, which becomes very hard to split later.',
      'No record of why the choice was made, so the next CTO "fixes" it.'
    ],
    recap: [
      'Start from drivers: here speed of learning, a tiny team and an uncertain future.',
      'List top characteristics and also what does not matter yet.',
      'A modular monolith fits small teams and changing products.',
      'Guard module boundaries with fitness functions so extraction stays possible.',
      'Extract services later, from evidence.'
    ],
    exercises: [
      {
        id: 'mvp-design',
        kind: 'design',
        title: 'Draw Tutorly\'s containers',
        instructions: '<p>Draw the MVP: users use a <b>web app</b>, which calls <b>one</b> backend <b>service</b> (the modular monolith). It stores data in <b>one database</b>, sends reminders through a <b>queue</b> without waiting, and calls an <b>external</b> payment provider.</p>',
        palette: ['client', 'webapp', 'service', 'db', 'queue', 'worker', 'external', 'gateway'],
        rubric: [
          { text: 'Users → web app → service → database', path: ['client', 'webapp', 'service', 'db'], why: 'Connect them in that order.' },
          { text: 'Exactly one backend service', has: 'service', min: 1, max: 1, why: 'The MVP is one deployable: a modular monolith.' },
          { text: 'One database', has: 'db', min: 1, max: 1, why: 'One managed database; modules own their tables inside it.' },
          { text: 'Reminders go through a queue asynchronously', asyncEdge: ['service', 'queue'], why: 'Add a Queue and make the arrow asynchronous.' },
          { text: 'Payments go to an external provider', edge: ['service', 'external'], why: 'Do not build payments yourself.' }
        ],
        reference: mvp,
        referenceNote: '<p>Small and boring on purpose. The interesting structure is inside the monolith, as modules, where it is cheap to change.</p>',
        hint: 'One of each, plus a queue and the provider.'
      },
      {
        id: 'mvp-when',
        kind: 'scenario',
        type: 'choice',
        title: 'Time to extract?',
        instructions: '<p>A year later Tutorly has 12 developers. Search now gets 40× more traffic than anything else and needs a special index; every deploy of the monolith restarts search and causes slow pages. What do you do?</p>',
        options: [
          { text: 'Split everything into microservices this quarter.', why: 'Only one module has a reason to leave.' },
          { text: 'Extract Search into its own service with its own index, keep the rest as a modular monolith, and write an ADR.', why: 'Yes. Evidence-driven extraction of the module with different scaling and deployment needs.' },
          { text: 'Buy a bigger server.', why: 'Does not fix the coupling of deploys.' },
          { text: 'Rewrite the product in a faster language.', why: 'The problem is structure and load, not language.' }
        ],
        answer: 1,
        hint: 'Which module has a different reason to change and scale?'
      }
    ],
    quiz: [
      { q: 'The strongest driver for an early start-up architecture is usually…', options: ['Massive scale', 'Speed of learning and change with a tiny team', 'Multi-region', 'Many independent teams'], answer: 1, explain: 'Build the right thing first.' },
      { q: 'Why not microservices for a 5-person MVP?', options: ['They are illegal', 'Operational cost is high and boundaries will likely be wrong after a pivot', 'They are slow', 'They need Java'], answer: 1, explain: 'Distributed systems tax small teams.' },
      { q: 'What keeps a modular monolith from becoming a big ball of mud?', options: ['Hope', 'Enforced module boundaries, for example with a fitness function', 'More developers', 'A bigger database'], answer: 1, explain: 'Guard rails.' },
      { q: 'Which module is usually a good first extraction candidate?', options: ['The one everyone touches', 'One with very different scaling or deployment needs, such as read-heavy search', 'The smallest', 'A random one'], answer: 1, explain: 'Extract with a reason.' },
      { q: 'Why list characteristics that do NOT matter yet?', options: ['To fill space', 'To stop the team building for problems they do not have', 'Investors require it', 'No reason'], answer: 1, explain: 'Saves time and money.' }
    ],
    project: {
      id: 'mvp-project',
      kind: 'decision',
      title: 'Write Tutorly\'s first ADR',
      instructions: '<p>Write ADR-001 for Tutorly\'s overall architecture style.</p>',
      prompts: [
        { label: 'Context (drivers and constraints)', rows: 3 },
        { label: 'Options considered', rows: 4 },
        { label: 'Decision', rows: 2 },
        { label: 'Consequences and when we will revisit', rows: 4 }
      ],
      checklist: [
        'Context names the team size, deadline, runway and likely pivots.',
        'At least three options, including microservices and a modular monolith.',
        'The decision includes managed hosting and buying payments and video.',
        'Consequences include costs (one deployable, shared database discipline) and a guard rail.',
        'A trigger to revisit, such as a module with very different load or a second team.'
      ],
      model: `<p><b>Context:</b> 5 developers, 3 months to launch, 14 months of money; the product and market will likely change. Low traffic for the first year.</p>
        <p><b>Options:</b> microservices (independent scaling, high operational cost, early boundaries likely wrong); serverless functions (low ops, logic scattered, harder testing); modular monolith (one deployable, cheap, easy to change).</p>
        <p><b>Decision:</b> a modular monolith with modules Search, Booking, Payments, Reviews and Accounts, on a managed app platform with managed PostgreSQL and a managed queue. Payments and video through partners.</p>
        <p><b>Consequences:</b> fast to build and change; one deploy affects everything; modules must not reach into each other\'s tables (a pipeline check enforces it). Revisit when one module needs very different scaling or a second team forms.</p>`,
      hint: 'Make the revisit trigger concrete.'
    }
  });
})();
