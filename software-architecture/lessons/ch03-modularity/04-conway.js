window.LESSONS.push({
  id: 'conway',
  title: 'Conway\'s Law and Team Topologies',
  summary: 'Why the shape of a system tends to copy the shape of the organisation that builds it, and how to design teams and architecture together.',
  sections: [
    {
      heading: 'Conway\'s Law',
      html: `
        <p>In 1968 Melvin Conway observed:</p>
        <blockquote>Any organisation that designs a system will produce a design whose structure is a copy of the organisation's communication structure.</blockquote>
        <p>The reason is practical. People who sit together and talk every day can share code, data and decisions easily. People in different teams, time zones or companies need explicit interfaces to work together. So the <b>boundaries in the software</b> end up where the <b>boundaries between people</b> are.</p>
        <p>Classic examples:</p>
        <ul>
          <li>Three teams asked to build a compiler produce a three-pass compiler.</li>
          <li>A company with separate front-end, back-end and database teams gets a three-layer system, and every feature needs all three teams.</li>
          <li>Two companies merge and keep two of every system for years.</li>
        </ul>`
    },
    {
      heading: 'The law cuts both ways',
      html: `
        <p>Conway's Law is not good or bad; it is a force. Ignore it, and your org chart quietly decides your architecture. Use it, and you can make the two support each other.</p>
        <p>The <b>inverse Conway manoeuvre</b> means: decide the architecture you want, then shape the teams to match it. If you want independent Catalogue, Checkout and Delivery components, create a team for each, with the skills to build all layers of its area. The communication paths you create are the dependencies you will get.</p>
        <p>Change the teams in the animation below and watch the architecture follow.</p>`
    },
    {
      heading: 'Team Topologies',
      html: `
        <p>The book <i>Team Topologies</i> (Matthew Skelton and Manuel Pais, 2019) gives a small vocabulary for designing teams with architecture in mind. It names four team types:</p>
        <table class="tbl">
          <tr><th>Team type</th><th>Job</th><th>Example</th></tr>
          <tr><td><b>Stream-aligned</b></td><td>Owns a flow of work for a business area, end to end, from idea to production</td><td>The Checkout team</td></tr>
          <tr><td><b>Platform</b></td><td>Provides internal services that make stream-aligned teams faster, used as self-service</td><td>Deployment pipelines, logging, a shared database service</td></tr>
          <tr><td><b>Enabling</b></td><td>Experts who help other teams learn a skill, then step back</td><td>A performance or security coaching team</td></tr>
          <tr><td><b>Complicated-subsystem</b></td><td>Owns a part that needs rare specialist knowledge</td><td>A video encoding engine, a pricing optimiser</td></tr>
        </table>
        <p>And three ways teams interact: <b>collaboration</b> (working closely for a while, to discover something), <b>X-as-a-Service</b> (one team uses another's well-defined service with little talking) and <b>facilitating</b> (one team helps another improve).</p>
        <p>Most teams should be stream-aligned. The other types exist to reduce the load on them.</p>`
    },
    {
      heading: 'Cognitive load',
      html: `
        <p>A central idea of Team Topologies is <b>cognitive load</b>: how much a team has to keep in its head. A team that owns too many components, technologies and business areas slows down and makes mistakes. So:</p>
        <ul>
          <li>Size components so that <b>one team</b> can own each one fully.</li>
          <li>Let platforms hide plumbing (servers, pipelines, monitoring) so stream-aligned teams focus on their domain.</li>
          <li>Avoid components that every team must change; they become shared bottlenecks.</li>
        </ul>`,
      tip: 'If a component needs three teams to agree before it can change, either the component or the teams are cut wrong.'
    }
  ],
  mistakes: [
    'Designing an architecture of independent components, then giving it to teams organised by technical skill.',
    'Splitting one component across several teams, so every change needs a meeting.',
    'Giving one team so many components and technologies that it cannot keep up.',
    'Building a platform nobody asked for, instead of one that removes real pain for stream-aligned teams.'
  ],
  recap: [
    'Conway\'s Law: systems copy the communication structure of the organisation that builds them.',
    'The inverse Conway manoeuvre shapes teams to match the architecture you want.',
    'Team Topologies names four team types: stream-aligned, platform, enabling and complicated-subsystem.',
    'Teams interact by collaboration, X-as-a-Service or facilitating.',
    'Keep each team\'s cognitive load manageable by sizing components to teams.'
  ],
  exercises: [
    {
      id: 'cw-predict',
      kind: 'scenario',
      type: 'choice',
      title: 'Predict the architecture',
      instructions: '<p>A bank builds a new mobile app with four teams: an iOS team, an Android team, an API team and a database team. Nobody has planned the architecture. What will Conway\'s Law most likely give them?</p>',
      options: [
        { text: 'Independent features such as payments and savings, each owned end to end.', why: 'No team owns a feature end to end, so features will not become independent parts.' },
        { text: 'Two apps, one API layer and one database layer, with every feature needing changes from several teams.', why: 'Yes. The parts copy the teams, and every feature crosses all the team boundaries.' },
        { text: 'A microservice for each feature.', why: 'Nothing in the team structure produces per-feature services.' },
        { text: 'A single program written by everyone together.', why: 'Four teams with different skills produce four parts.' }
      ],
      answer: 1,
      hint: 'Draw a box for each team.'
    },
    {
      id: 'cw-types',
      kind: 'scenario',
      type: 'sort',
      title: 'Name the team type',
      instructions: '<p>Sort each team into its Team Topologies type.</p>',
      buckets: ['Stream-aligned', 'Platform', 'Enabling', 'Complicated-subsystem'],
      items: [
        { text: 'Owns the "returns and refunds" experience end to end', bucket: 'Stream-aligned', why: 'A flow of business work.' },
        { text: 'Owns the "search and discovery" area of the shop', bucket: 'Stream-aligned', why: 'A business area, end to end.' },
        { text: 'Provides self-service deployment pipelines and monitoring', bucket: 'Platform', why: 'Internal services that speed up other teams.' },
        { text: 'Runs the internal Kubernetes service other teams deploy onto', bucket: 'Platform', why: 'Infrastructure as a product for other teams.' },
        { text: 'Spends a few weeks with each team to introduce automated testing', bucket: 'Enabling', why: 'Helps, then steps back.' },
        { text: 'Owns the fraud-scoring model that needs data scientists', bucket: 'Complicated-subsystem', why: 'Specialist knowledge few people have.' }
      ],
      hint: 'Business flow, internal service, coaching, or specialist part?'
    },
    {
      id: 'cw-inverse',
      kind: 'scenario',
      type: 'order',
      title: 'Plan an inverse Conway manoeuvre',
      instructions: '<p>Put the steps in a sensible order for moving from skill-based teams to teams aligned with domain components.</p>',
      items: [
        'Agree the target components (for example Catalogue, Checkout, Delivery)',
        'Form one cross-skilled team per component',
        'Give each team ownership of its component\'s code and data',
        'Move shared plumbing into a platform team with self-service tools',
        'Watch which changes still need several teams, and adjust the boundaries'
      ],
      hint: 'Architecture first, then teams, then ownership, then support, then learn.'
    }
  ],
  quiz: [
    { q: 'What does Conway\'s Law state?', options: ['Systems copy the communication structure of the organisation that designs them', 'Every system doubles in size each year', 'Teams should be small', 'Architecture never changes'], answer: 0, explain: 'Boundaries between people become boundaries in the software.' },
    { q: 'What is the inverse Conway manoeuvre?', options: ['Ignoring the org chart', 'Shaping teams to match the architecture you want', 'Reversing all dependencies', 'Merging all teams'], answer: 1, explain: 'Use the law on purpose.' },
    { q: 'Which team type should most teams be?', options: ['Platform', 'Enabling', 'Stream-aligned', 'Complicated-subsystem'], answer: 2, explain: 'The others exist to support stream-aligned teams.' },
    { q: 'Which interaction mode means "use their well-defined service with little talking"?', options: ['Collaboration', 'X-as-a-Service', 'Facilitating', 'Escalation'], answer: 1, explain: 'Like using a product with good documentation.' },
    { q: 'Why does cognitive load matter for architecture?', options: ['It does not', 'Components should be sized so one team can fully understand and own each one', 'It decides the database', 'It only affects hiring'], answer: 1, explain: 'Overloaded teams slow down and make mistakes.' },
    { q: 'Three teams must agree before a component can change. What does that suggest?', options: ['Everything is fine', 'The component or the teams are cut wrong', 'Add a fourth team', 'Release less often'], answer: 1, explain: 'Ownership should be clear: one team per component.' }
  ],
  project: {
    id: 'cw-project',
    kind: 'decision',
    title: 'Redesign teams for a travel site',
    instructions: `<p>A travel booking site has 40 engineers in five teams: <b>Web front end</b>, <b>Mobile</b>, <b>Back end</b>, <b>Data</b> and <b>Operations</b>. Leaders want faster delivery in three business areas: <b>Flights</b>, <b>Hotels</b> and <b>Trip planning</b>. Today every feature needs four teams and a release train every three weeks.</p>
      <p>Propose a new team design using Team Topologies, and explain how it changes the architecture.</p>`,
    prompts: [
      { label: 'Your teams (type, scope, rough size)', rows: 5 },
      { label: 'How do the teams interact?', rows: 2 },
      { label: 'Which architecture changes go with the new teams?', rows: 3 },
      { label: 'One risk, and how you would handle it', rows: 2 }
    ],
    checklist: [
      'Stream-aligned teams for Flights, Hotels and Trip planning, each with front-end, mobile and back-end skills.',
      'A platform team takes over shared infrastructure, pipelines and monitoring as self-service.',
      'Interaction modes are named (X-as-a-Service with the platform; collaboration or facilitating where needed).',
      'The architecture moves toward domain components that match the teams, each owning its data.',
      'A risk is named, such as duplicated work, loss of specialist depth, or a migration period.'
    ],
    model: `<p><b>Teams.</b> Three stream-aligned teams (Flights, Hotels, Trip planning), each 7-9 people with web, mobile, back-end and data skills. One platform team (6-8 people) for pipelines, hosting, monitoring and shared data tooling. A small enabling team (2-3) for mobile performance and accessibility, rotating between teams. Possibly a complicated-subsystem team for fare search if it needs specialists.</p>
      <p><b>Interaction.</b> Stream-aligned teams use the platform X-as-a-Service. The enabling team facilitates. Teams collaborate for a few weeks when a cross-area feature (flight + hotel bundles) is being discovered, then settle into clear interfaces.</p>
      <p><b>Architecture.</b> Split the back end into Flights, Hotels and Trip planning components, each owning its data and API; the web and mobile apps call them through a thin gateway. Each team releases its own component on its own schedule, ending the release train.</p>
      <p><b>Risk.</b> Duplication of common code across teams. Handle it by letting the platform team offer shared libraries only when two teams already need the same thing, and by keeping a short list of shared rules (logging, security) enforced by fitness functions.</p>`,
    hint: 'Start from the three business areas, then ask what each team needs to deliver alone.'
  }
});
