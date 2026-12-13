window.LESSONS.push({
  id: 'compare-single',
  title: 'Comparing Single-Deployment Styles',
  summary: 'Layered, modular monolith, hexagonal, pipeline and microkernel side by side: what each is good at, what it costs, which team sizes it suits, and how to choose and record the choice.',
  sections: [
    {
      heading: 'What they share',
      html: `
        <p>All five styles in this chapter are usually deployed as <b>one unit</b>, so they share some qualities:</p>
        <ul>
          <li><b>Low cost and simplicity</b> of operation: one thing to build, deploy, monitor and debug.</li>
          <li><b>Fast in-process calls</b>: no network between parts, and one database transaction can cover a whole operation.</li>
          <li><b>Limited scalability and fault tolerance</b>: the whole application scales as one, and a memory leak in one part can take down all of it.</li>
          <li><b>Limited deployability</b>: every change redeploys everything, so many teams end up coordinating releases.</li>
        </ul>
        <p>Where they differ is mostly <b>inside</b>: how the code is organised, and so how easy it is to change, test and extend.</p>`
    },
    {
      heading: 'Side by side',
      html: `
        <p>The table gives rough ratings from 1 (weak) to 5 (strong). They are starting points for discussion, based on common industry ratings, not measurements: a well-built layered app beats a badly built hexagonal one.</p>
        <table class="tbl">
          <tr><th>Style</th><th>Simplicity</th><th>Cost</th><th>Maintainability</th><th>Testability</th><th>Extensibility</th><th>Best team size</th></tr>
          <tr><td>Layered</td><td>5</td><td>5</td><td>1</td><td>2</td><td>1</td><td>Small</td></tr>
          <tr><td>Modular monolith</td><td>4</td><td>5</td><td>4</td><td>3</td><td>3</td><td>Small to medium (1-5 teams)</td></tr>
          <tr><td>Hexagonal / clean</td><td>3</td><td>4</td><td>4</td><td>5</td><td>3</td><td>Any; pays off with rich rules</td></tr>
          <tr><td>Pipeline</td><td>5</td><td>5</td><td>3</td><td>4</td><td>3</td><td>Small</td></tr>
          <tr><td>Microkernel</td><td>4</td><td>5</td><td>3</td><td>3</td><td>5</td><td>Small core team plus plug-in authors</td></tr>
        </table>
        <p>Styles also <b>combine</b>: a modular monolith whose modules are hexagonal inside, with a plug-in mechanism for regional rules, is a perfectly normal design. Move the priority sliders in the widget below to see how the ranking changes with what you care about.</p>`
    },
    {
      heading: 'Choosing in practice',
      html: `
        <p>A simple process:</p>
        <ol>
          <li>Find the <b>top three quality attributes</b> for this system (Lesson 2.4).</li>
          <li>Check whether you need <b>independent scaling, deployment or fault isolation</b> for some parts. If yes, look at the distributed styles in Chapter 5, at least for those parts.</li>
          <li>Otherwise, pick the single-deployment style whose strengths match your top three, and whose weaknesses you can live with.</li>
          <li>Ask what would make you <b>change your mind</b> later (a trigger), and how expensive that change would be.</li>
          <li><b>Record the decision</b> as an Architecture Decision Record (ADR): the context, the decision, the alternatives, and the consequences. Chapter 9 covers ADRs in depth; this lesson's project gives you a first one to write.</li>
        </ol>`,
      tip: 'Choose the least complex style that meets the top characteristics. Complexity you do not need is pure cost.'
    }
  ],
  mistakes: [
    'Choosing a style because it is fashionable rather than because it fits the top characteristics.',
    'Treating the ratings table as fact instead of a conversation starter.',
    'Forgetting that styles combine.',
    'Making the choice without writing down why, so nobody can revisit it sensibly later.'
  ],
  recap: [
    'Single-deployment styles share low cost, simplicity and fast in-process calls, and share limits on scaling, fault isolation and deployment.',
    'They differ in how the code is organised: by layer, by domain, around a core, as a flow, or as a core with plug-ins.',
    'Ratings are rough guides; the fit to your top quality attributes is what matters.',
    'Styles can be combined.',
    'Record the choice in an ADR, with the triggers that would make you revisit it.'
  ],
  exercises: [
    {
      id: 'cs-match',
      kind: 'scenario',
      type: 'sort',
      title: 'Match the brief to a style',
      instructions: '<p>For each brief, which single-deployment style fits best?</p>',
      buckets: ['Layered', 'Modular monolith', 'Hexagonal', 'Pipeline', 'Microkernel'],
      items: [
        { text: 'A two-week prototype of an internal form app, to be thrown away', bucket: 'Layered', why: 'Simplest and cheapest; long-term maintainability does not matter.' },
        { text: 'A new marketplace built by three teams, domain still being discovered', bucket: 'Modular monolith', why: 'Domain boundaries, one deployable, cheap to move boundaries.' },
        { text: 'A loan-approval engine with hundreds of complex rules that must be tested thoroughly', bucket: 'Hexagonal', why: 'Testability of a rich core with swappable technology.' },
        { text: 'Nightly import of bank files: validate, convert, de-duplicate, load', bucket: 'Pipeline', why: 'A one-way flow of data through steps.' },
        { text: 'A point-of-sale product customised for each retail chain', bucket: 'Microkernel', why: 'Stable core with per-customer plug-ins.' }
      ],
      hint: 'Look for the one quality each brief cares about most.'
    },
    {
      id: 'cs-adr',
      kind: 'scenario',
      type: 'order',
      title: 'The parts of an ADR',
      instructions: '<p>Put the sections of a simple Architecture Decision Record in their usual order.</p>',
      items: ['Title (a short decision name and number)', 'Status (proposed, accepted, superseded)', 'Context (the forces and constraints)', 'Decision (what we will do)', 'Consequences (what becomes easier and harder)'],
      hint: 'Name it, say where it stands, explain why, say what, then what follows.'
    },
    {
      id: 'cs-distributed',
      kind: 'scenario',
      type: 'choice',
      title: 'When none of them fit',
      instructions: '<p>A ticketing site sells concert tickets. On sale days traffic to the seat-selection feature rises 200×, while the rest of the site sees normal traffic. Releases must not stop sales. What does this tell you?</p>',
      options: [
        { text: 'Use a layered monolith and buy a much bigger server.', why: 'The whole app would scale (and fail) as one, and every release would still touch the seat-selection part.' },
        { text: 'Pick microkernel, because seat selection could be a plug-in.', why: 'A plug-in still runs inside the same deployable.' },
        { text: 'The need for independent scaling and deployment of one part points to a distributed style, at least for seat selection.', why: 'Yes. When one part needs to scale, fail and release independently, single-deployment styles reach their limit. Chapter 5 covers the options.' },
        { text: 'Use a pipeline, since tickets flow from sale to email.', why: 'The hard part is interactive seat selection under extreme load, not a one-way flow.' }
      ],
      answer: 2,
      hint: 'Which shared weakness of single-deployment styles is hit here?'
    }
  ],
  quiz: [
    { q: 'What do all single-deployment styles have in common?', options: ['Independent scaling of each part', 'One deployable unit, with simple operation and in-process calls', 'Network calls between parts', 'Separate databases per part'], answer: 1, explain: 'They differ mostly in how the code inside is organised.' },
    { q: 'Which style rates highest for extensibility?', options: ['Layered', 'Pipeline', 'Microkernel', 'Modular monolith'], answer: 2, explain: 'Plug-ins add features without changing the core.' },
    { q: 'Which style rates highest for testability of rich business rules?', options: ['Hexagonal / clean', 'Layered', 'Microkernel', 'Pipeline'], answer: 0, explain: 'The core can be tested with fake adapters.' },
    { q: 'How should the ratings table be used?', options: ['As exact measurements', 'As a rough starting point for discussion', 'To pick the style with the highest total', 'It should be ignored'], answer: 1, explain: 'Fit to your top characteristics is what matters.' },
    { q: 'Can styles be combined?', options: ['No, pick exactly one', 'Yes, for example a modular monolith with hexagonal modules', 'Only layered and pipeline', 'Only in distributed systems'], answer: 1, explain: 'Real systems often mix styles.' },
    { q: 'What goes in the "Consequences" section of an ADR?', options: ['The team\'s names', 'What becomes easier and what becomes harder because of the decision', 'The code', 'The meeting minutes'], answer: 1, explain: 'Good and bad consequences both belong there.' }
  ],
  project: {
    id: 'cs-project',
    kind: 'decision',
    minWords: 8,
    title: 'Choose a style for three briefs, and write an ADR',
    instructions: `<p>Choose a single-deployment style (or a combination) for each brief, with a one-line reason:</p>
      <ol>
        <li><b>A</b>: A charity's volunteer-rota app. Two part-time developers, small budget, few rules, must be cheap to host.</li>
        <li><b>B</b>: A pharmacy system that checks prescriptions against drug interactions, doses and patient allergies. Mistakes are dangerous; rules change when new drugs appear.</li>
        <li><b>C</b>: A document-signing product sold to banks, each needing its own identity checks and archive integrations.</li>
      </ol>
      <p>Then write a short ADR for brief B.</p>`,
    prompts: [
      { label: 'Brief A: style and reason', rows: 2 },
      { label: 'Brief B: style and reason', rows: 2 },
      { label: 'Brief C: style and reason', rows: 2 },
      { label: 'ADR for B: title, status, context', rows: 4 },
      { label: 'ADR for B: decision and consequences', rows: 4 }
    ],
    checklist: [
      'A: layered (or a very simple modular monolith), because of cost and simplicity.',
      'B: hexagonal/clean (possibly inside a modular monolith), because testability of rules is critical.',
      'C: microkernel (plug-ins per bank), because of per-customer extensibility.',
      'The ADR has title, status, context, decision and consequences.',
      'The consequences include at least one cost (for example more interfaces and mapping code).'
    ],
    model: `<p><b>A:</b> Layered. Simplest and cheapest to build and host; few rules, so little to protect.</p>
      <p><b>B:</b> Hexagonal (clean) core inside a modular monolith. The interaction and dose rules must be tested exhaustively and fast, without databases.</p>
      <p><b>C:</b> Microkernel. A signing core with a plug-in per bank for identity checks and archive connectors.</p>
      <p><b>ADR 001: Use a hexagonal core for prescription checking.</b> Status: accepted.</p>
      <p><i>Context.</i> Prescription checks are safety-critical. Rules change whenever new drugs are approved. We must test thousands of combinations on every change. The drug database vendor may change within two years.</p>
      <p><i>Decision.</i> The checking rules live in a core with no dependencies on frameworks or storage. The core defines ports for drug data, patient records and audit logging; adapters implement them. The core is one module of a modular monolith alongside Ordering and Stock.</p>
      <p><i>Consequences.</i> Easier: running all rule tests in seconds with fake data; swapping the drug data vendor. Harder: more interfaces and mapping code; developers must learn the dependency rule; a fitness function is needed to stop framework imports into the core.</p>`,
    hint: 'For each brief, ask which quality attribute matters most.'
  }
});
