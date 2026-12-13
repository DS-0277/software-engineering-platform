(function () {
  var mono = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 160 },
      { id: 'ui', type: 'webapp', x: 200, y: 160, label: 'Web app' },
      { id: 'app', type: 'service', x: 420, y: 160, label: 'Claims monolith' },
      { id: 'db', type: 'db', x: 660, y: 160, label: 'Claims DB' }
    ],
    edges: [{ from: 'u', to: 'ui' }, { from: 'ui', to: 'app' }, { from: 'app', to: 'db' }]
  };
  var sb = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 170 },
      { id: 'ui', type: 'webapp', x: 190, y: 170, label: 'Web app' },
      { id: 's1', type: 'service', x: 420, y: 20, label: 'Policy' },
      { id: 's2', type: 'service', x: 420, y: 120, label: 'Claims intake' },
      { id: 's3', type: 'service', x: 420, y: 220, label: 'Assessment' },
      { id: 's4', type: 'service', x: 420, y: 320, label: 'Payout' },
      { id: 'db', type: 'db', x: 680, y: 170, label: 'Claims DB' }
    ],
    edges: [
      { from: 'u', to: 'ui' }, { from: 'ui', to: 's1' }, { from: 'ui', to: 's2' }, { from: 'ui', to: 's3' }, { from: 'ui', to: 's4' },
      { from: 's1', to: 'db' }, { from: 's2', to: 'db' }, { from: 's3', to: 'db' }, { from: 's4', to: 'db' }
    ]
  };
  function allServicesReachDb(d, G) {
    var s = G.ofType('service');
    return s.length > 0 && s.every(function (n) { return G.out[n.id].some(function (e) { return G.byId[e.to] && G.byId[e.to].type === 'db'; }); });
  }
  function uiReachesAll(d, G) {
    var ui = G.ofType('webapp')[0]; if (!ui) return false;
    return G.ofType('service').every(function (n) { return G.out[ui.id].some(function (e) { return e.to === n.id; }); });
  }

  window.LESSONS.push({
    id: 'service-based',
    title: 'Service-Based Architecture',
    summary: 'A pragmatic distributed style: a handful of coarse domain services, a separate user interface, and usually one shared database. Where it sits between a monolith and microservices.',
    sections: [
      {
        heading: 'A few big services',
        html: `
          <p><b>Service-based architecture</b> (a name used by Mark Richards) is the gentlest step into distribution. It has three parts:</p>
          <ul>
            <li>A <b>user interface</b>, deployed on its own.</li>
            <li>A small number of <b>coarse-grained domain services</b>, typically 4 to 12, each deployed separately. Each covers a whole business area ("Claims intake", "Assessment", "Payout"), not a tiny function.</li>
            <li>Usually <b>one shared database</b> that all services use.</li>
          </ul>
          <p>Each service is often a small modular monolith inside, with its own API layer, business layer and data access. Services rarely call each other; the UI (or a thin API layer) calls the service it needs.</p>`
      },
      {
        heading: 'Shared or split database',
        html: `
          <p>The shared database is what makes this style pragmatic. Because all services see the same data, you keep <b>ACID transactions</b> inside each service and you avoid copying data between services. Reports can still query one place.</p>
          <p>The cost is the static coupling from Lesson 3.5: a change to a shared table can force several services to change and redeploy together. Ways to soften it:</p>
          <ul>
            <li>Split the schema into <b>per-domain areas</b> and let each service own its tables, with a small set of shared tables.</li>
            <li>Give each service its <b>own database user</b> with rights only to its tables.</li>
            <li>Where one service needs a truly separate store (for example for scale or security), give it one; the style allows mixing.</li>
          </ul>
          <p>Toggle between the shared and the split database in the diagram below and see what changes.</p>`
      },
      {
        heading: 'Where it fits',
        html: `
          <table class="tbl">
            <tr><th>Good at</th><th>Weak at</th></tr>
            <tr><td>Independent deployment of each business area</td><td>Fine-grained scaling: each coarse service scales as a whole</td></tr>
            <tr><td>Fault isolation between services</td><td>Schema changes in the shared database</td></tr>
            <tr><td>Keeping transactions simple (one database)</td><td>Very large numbers of teams</td></tr>
            <tr><td>Lower cost and complexity than microservices</td><td>Elasticity at extreme scale</td></tr>
          </table>
          <p>It is a very common real-world choice, and a natural step when a monolith needs some independent deployment and fault isolation but the organisation is not ready for, or does not need, dozens of services.</p>`,
        tip: 'If you are migrating from a monolith, service-based is often the right destination, not just a stop on the way to microservices.'
      }
    ],
    mistakes: [
      'Splitting into many tiny services and keeping one shared database: the costs of both styles with the benefits of neither.',
      'Letting services call each other in long synchronous chains.',
      'Letting every service read and write every table.',
      'Assuming service-based is only a stepping stone; for many systems it is the destination.'
    ],
    recap: [
      'Service-based architecture: a separate UI, a few coarse domain services, usually one shared database.',
      'It keeps ACID transactions and simple reporting while adding independent deployment and fault isolation.',
      'The shared database is static coupling; soften it with per-service tables and database users.',
      'It costs much less than microservices and suits many medium-sized systems.'
    ],
    exercises: [
      {
        id: 'sb-design',
        kind: 'design',
        title: 'Split a claims monolith into a few services',
        instructions: `<p>An insurer's claims monolith needs independent deployment for its four business areas: <b>Policy</b>, <b>Claims intake</b>, <b>Assessment</b> and <b>Payout</b>. Keep the single database for now.</p>
          <ul>
            <li>Replace the monolith with <b>3 to 6 coarse services</b> (rename each after its business area).</li>
            <li>The <b>web app</b> calls each service directly.</li>
            <li>Every service uses the <b>one shared database</b>; the web app never touches the database.</li>
          </ul>`,
        palette: ['service', 'db', 'webapp', 'client'],
        starter: mono,
        rubric: [
          { text: 'Three to six services', has: 'service', min: 3, max: 6, why: 'Coarse services: one per business area, not dozens.' },
          { text: 'Still one database', has: 'db', min: 1, max: 1, why: 'Service-based architecture usually keeps one shared database.' },
          { text: 'The web app calls every service', test: uiReachesAll, why: 'Connect the web app to each service.' },
          { text: 'Every service uses the database', test: allServicesReachDb, why: 'Connect each service to the database.' },
          { text: 'The web app never touches the database', noEdge: ['webapp', 'db'], why: 'Only services talk to the database.' }
        ],
        reference: sb,
        referenceNote: '<p>Four coarse services, one per business area, each deployed on its own. They share one database, so a claim can still be saved in one transaction. Later, if Payout needs stricter security, it could get its own database.</p>',
        hint: 'Delete the monolith, add four services, then connect the web app to each and each to the database.'
      },
      {
        id: 'sb-fit',
        kind: 'scenario',
        type: 'choice',
        title: 'Why service-based here?',
        instructions: '<p>A city council has one IT team of 9 people. Its permits system is a monolith; a bug in the parking-permit code took down building permits for a day, and every release needs all areas to be retested. Which style fits best?</p>',
        options: [
          { text: 'Microservices with 30 services and a database each.', why: 'Far too much operational work for 9 people, and nothing needs fine-grained scaling.' },
          { text: 'Service-based: one service per permit area, sharing the existing database.', why: 'Yes. It gives fault isolation and independent releases per area, keeps the database and transactions, and is manageable for a small team.' },
          { text: 'Keep the monolith exactly as it is.', why: 'The fault-isolation and release problems remain.' },
          { text: 'A microkernel with permits as plug-ins.', why: 'Plug-ins share one process, so a crash can still take everything down.' }
        ],
        answer: 1,
        hint: 'They need fault isolation and independent releases, with a small team.'
      }
    ],
    quiz: [
      { q: 'How many services does a service-based architecture usually have?', options: ['One', 'A handful (about 4 to 12) coarse services', 'Hundreds', 'Exactly two'], answer: 1, explain: 'Coarse-grained business areas.' },
      { q: 'What does the shared database make easy?', options: ['Independent schema changes', 'ACID transactions and simple reporting', 'Fine-grained scaling', 'Nothing'], answer: 1, explain: 'One database keeps transactions simple.' },
      { q: 'What is the main cost of the shared database?', options: ['Static coupling: schema changes can force several services to change together', 'It is always slow', 'It cannot be backed up', 'Services cannot read it'], answer: 0, explain: 'See the architecture quantum lesson.' },
      { q: 'How can you soften the shared-database coupling?', options: ['Let every service use every table', 'Per-service tables and database users with limited rights', 'Remove the database', 'Add more services'], answer: 1, explain: 'Each service owns its part of the schema.' },
      { q: 'Compared with microservices, service-based architecture is usually…', options: ['More complex and costly', 'Simpler and cheaper, with coarser scaling', 'Identical', 'Not distributed'], answer: 1, explain: 'It is the pragmatic middle ground.' }
    ],
    project: {
      id: 'sb-project',
      kind: 'decision',
      title: 'Plan the database for a service-based school system',
      instructions: `<p>A school-management product is moving to service-based architecture with five services: <b>Admissions</b>, <b>Timetable</b>, <b>Attendance</b>, <b>Grades</b> and <b>Billing</b>. All share one database today. Billing must meet stricter payment-security rules. Grades and Attendance are read heavily by a reporting dashboard.</p>
        <p>Decide how the database is shared or split, and how reporting works.</p>`,
      prompts: [
        { label: 'Which services share the database, and how is it partitioned?', rows: 3 },
        { label: 'Does any service get its own database? Why?', rows: 2 },
        { label: 'How does reporting get its data?', rows: 2 }
      ],
      checklist: [
        'The shared database is partitioned by service (schemas or table ownership) with limited database users.',
        'Billing gets its own database (security isolation), with a reason.',
        'Shared reference data (students, classes) has one clear owner.',
        'Reporting reads in a way that does not hurt the services (a read replica or reporting copy).'
      ],
      model: `<p><b>Shared.</b> Admissions, Timetable, Attendance and Grades share one database, split into one schema per service. Each service has a database user that can write only its schema. Student and class records belong to Admissions; other services read them through Admissions' API or a read-only view.</p>
        <p><b>Own database.</b> Billing moves to its own database in a more restricted network zone, because payment data has stricter security and audit rules. It keeps only student IDs, not full student records.</p>
        <p><b>Reporting.</b> The dashboard reads from a read replica of the shared database, so heavy reports never slow down attendance taking. Billing sends nightly summary figures to the reporting store.</p>`,
      hint: 'Which data has special rules, and which reads are heavy?'
    }
  });
})();
