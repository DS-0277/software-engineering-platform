(function () {
  function find(G, label) { return G.nodes.filter(function (n) { return (n.label || '').toLowerCase() === label.toLowerCase(); })[0]; }
  var big = {
    nodes: [
      { id: 'staff', type: 'client', x: 20, y: 160, label: 'Hospital staff' },
      { id: 'his', type: 'service', x: 230, y: 160, label: 'Hospital system' },
      { id: 'db', type: 'db', x: 470, y: 160, label: 'Hospital DB' },
      { id: 'lab', type: 'external', x: 470, y: 300, label: 'Lab system' }
    ],
    edges: [{ from: 'staff', to: 'his' }, { from: 'his', to: 'db' }, { from: 'his', to: 'lab' }]
  };
  var mapped = {
    nodes: [
      { id: 'staff', type: 'client', x: 10, y: 200, label: 'Hospital staff' },
      { id: 'adm', type: 'service', x: 220, y: 20, label: 'Admissions' },
      { id: 'admdb', type: 'db', x: 440, y: 20, label: 'Admissions DB' },
      { id: 'care', type: 'service', x: 220, y: 140, label: 'Clinical care' },
      { id: 'caredb', type: 'db', x: 440, y: 140, label: 'Care DB' },
      { id: 'bill', type: 'service', x: 220, y: 260, label: 'Billing' },
      { id: 'billdb', type: 'db', x: 440, y: 260, label: 'Billing DB' },
      { id: 'acl', type: 'module', x: 220, y: 380, label: 'Lab ACL' },
      { id: 'lab', type: 'external', x: 440, y: 380, label: 'Lab system' },
      { id: 'ev', type: 'stream', x: 660, y: 200, label: 'Patient events' }
    ],
    edges: [
      { from: 'staff', to: 'adm' }, { from: 'staff', to: 'care' }, { from: 'staff', to: 'bill' },
      { from: 'adm', to: 'admdb' }, { from: 'care', to: 'caredb' }, { from: 'bill', to: 'billdb' },
      { from: 'care', to: 'acl' }, { from: 'acl', to: 'lab' },
      { from: 'adm', to: 'ev', mode: 'async' }, { from: 'ev', to: 'bill', mode: 'async' }, { from: 'ev', to: 'care', mode: 'async' }
    ]
  };
  function ownDb(d, G) {
    var svcs = G.ofType('service'); if (svcs.length < 3) return false;
    return svcs.every(function (s) { return G.out[s.id].some(function (e) { return G.byId[e.to] && G.byId[e.to].type === 'db'; }); }) &&
      G.ofType('db').every(function (db) { return G.inn[db.id].filter(function (e) { return G.byId[e.from] && G.byId[e.from].type === 'service'; }).length <= 1; });
  }
  function labViaAcl(d, G) {
    var ext = G.ofType('external'); if (!ext.length) return false;
    return ext.every(function (x) {
      var ins = G.inn[x.id]; if (!ins.length) return false;
      return ins.every(function (e) { var f = G.byId[e.from]; return f && /acl|anti|translat|adapter/i.test(f.label || ''); });
    });
  }

  window.LESSONS.push({
    id: 'bounded-contexts',
    title: 'Bounded Contexts and Context Maps',
    summary: 'A bounded context is a border inside which one model and one language hold. A context map shows how contexts relate: who depends on whom, and how their models are translated at the border.',
    sections: [
      {
        heading: 'One model per context',
        html: `
          <p>Large businesses cannot share one model of everything. A "Patient" at the hospital front desk (name, address, insurance) is not the "Patient" a doctor works with (symptoms, allergies, medication) or the one billing sees (account, invoices). Forcing them into one giant <code>Patient</code> class makes every team step on every other team.</p>
          <p>A <b>bounded context</b> is an explicit border around one model. Inside it, every word has exactly one meaning. Across borders, the same word can mean different things, and that is fine, as long as the translation at the border is deliberate.</p>
          <p>In architecture terms, a bounded context is usually a <b>module</b> (in a modular monolith) or a <b>service</b> (or a few) owned by <b>one team</b>, with its <b>own data</b>.</p>`
      },
      {
        heading: 'The same word in three contexts',
        html: `<p>Step through the scene: the same patient seen by three contexts, the events that keep them in step, and a translator at the border with an old lab system.</p>`
      },
      {
        heading: 'Context map patterns',
        html: `
          <p>A <b>context map</b> draws the contexts and labels each relationship. The common patterns:</p>
          <table class="tbl">
            <tr><th>Pattern</th><th>What it means</th></tr>
            <tr><td><b>Customer / supplier</b></td><td>The upstream team supplies what the downstream team needs; the downstream team\'s needs count in the upstream\'s planning.</td></tr>
            <tr><td><b>Conformist</b></td><td>The downstream team simply uses the upstream model as it is, because it has no influence (a big vendor, another company).</td></tr>
            <tr><td><b>Anti-corruption layer (ACL)</b></td><td>The downstream team builds a translator so the upstream model never leaks into its own. Essential next to legacy systems.</td></tr>
            <tr><td><b>Open host service / published language</b></td><td>The upstream offers a stable, documented API or event format for many consumers.</td></tr>
            <tr><td><b>Shared kernel</b></td><td>Two teams share a small piece of model and code, and must agree on every change. Keep it tiny.</td></tr>
            <tr><td><b>Separate ways</b></td><td>No integration at all; duplicating a little is cheaper than connecting.</td></tr>
          </table>
          <p>Click the relationships on the map below to see how each one is usually built.</p>`
      },
      {
        heading: 'From map to architecture',
        html: `
          <ul>
            <li>Each context gets its own module or service and its own data (Chapter 5).</li>
            <li>Open host services become <b>public APIs or event streams</b> with versioning.</li>
            <li>ACLs become <b>adapter</b> modules (hexagonal style, Lesson 4.3).</li>
            <li>A shared kernel is a small, versioned <b>library</b>, ideally with one owner.</li>
            <li>The map mirrors the <b>team structure</b>: each context should have one owning team (Conway\'s law, Lesson 3.4).</li>
          </ul>`,
        tip: 'Draw the context map as it really is, including the messy parts. A map that shows where you are conformist to a vendor is more useful than an ideal one.'
      }
    ],
    mistakes: [
      'One enterprise-wide model that every team must use.',
      'Bounded contexts drawn around database tables or technical layers.',
      'Integrating with legacy systems without an anti-corruption layer, so their model leaks everywhere.',
      'A "shared kernel" that keeps growing until it is a shared monolith.',
      'Contexts with no clear owning team.'
    ],
    recap: [
      'A bounded context is a border inside which one model and language hold.',
      'The same word may mean different things in different contexts.',
      'Context maps label relationships: customer/supplier, conformist, ACL, open host, shared kernel, separate ways.',
      'Contexts map to modules or services with their own data and one owning team.',
      'Anti-corruption layers protect your model from legacy or vendor models.'
    ],
    exercises: [
      {
        id: 'bc-design',
        kind: 'design',
        title: 'A context map for a hospital',
        instructions: `<p>A hospital runs everything in one "Hospital system". Split it into bounded contexts:</p>
          <ul>
            <li>At least <b>three contexts</b> as services (for example Admissions, Clinical care, Billing), each with <b>its own database</b>.</li>
            <li>The old <b>Lab system</b> must only be reached through a translator: add a module named with "ACL" (or "Adapter") and route every call to the lab through it.</li>
            <li>Bonus: let Admissions publish patient events that the others subscribe to.</li>
          </ul>`,
        palette: ['service', 'db', 'module', 'stream', 'external', 'client'],
        starter: big,
        rubric: [
          { text: 'At least three contexts, each with its own database', test: ownDb, why: 'Add services with their own databases; no database shared by two services.' },
          { text: 'The lab system is only reached through an ACL', test: labViaAcl, why: 'Add a module called "Lab ACL" and make it the only thing that connects to the Lab system.' },
          { text: 'Staff can reach the contexts', path: ['client', 'service'], why: 'Connect Hospital staff to the contexts.' }
        ],
        reference: mapped,
        referenceNote: '<p>Three contexts own their data. Clinical care talks to the lab only through the Lab ACL, which turns the lab\'s codes and formats into Care\'s own model. Admissions publishes "PatientAdmitted" and "PatientDischarged" events (an open host service) that Care and Billing consume.</p>',
        hint: 'Delete the Hospital system, add three services with databases, then add a module named "Lab ACL" between Care and the Lab system.'
      },
      {
        id: 'bc-pattern',
        kind: 'scenario',
        type: 'sort',
        title: 'Name the relationship',
        instructions: '<p>Which context-map pattern describes each situation?</p>',
        buckets: ['Conformist', 'Anti-corruption layer', 'Open host service', 'Shared kernel'],
        items: [
          { text: 'You use a big payment provider\'s API exactly as it is; they will not change it for you', bucket: 'Conformist', why: 'No influence upstream.' },
          { text: 'A 25-year-old mainframe uses cryptic codes; you translate them before they enter your model', bucket: 'Anti-corruption layer', why: 'Protect your model.' },
          { text: 'The Catalogue team publishes a versioned product API used by eight other teams', bucket: 'Open host service', why: 'A stable, published interface for many.' },
          { text: 'Two teams share one small Money library and agree on every change', bucket: 'Shared kernel', why: 'Shared, small, jointly owned.' }
        ],
        hint: 'Who has influence, and who translates?'
      }
    ],
    quiz: [
      { q: 'What is a bounded context?', options: ['A database schema', 'A border inside which one model and language hold', 'A microservice by definition', 'A UI page'], answer: 1, explain: 'One model per context.' },
      { q: 'What is an anti-corruption layer for?', options: ['Security scanning', 'Translating another model so it does not leak into yours', 'Caching', 'Logging'], answer: 1, explain: 'Essential next to legacy systems.' },
      { q: 'In a conformist relationship, the downstream team…', options: ['Changes the upstream model', 'Uses the upstream model as it is', 'Builds a translator', 'Shares code'], answer: 1, explain: 'It has no influence.' },
      { q: 'What is the main risk of a shared kernel?', options: ['It is too small', 'It grows until both teams are tightly coupled', 'It is too fast', 'Nothing'], answer: 1, explain: 'Keep it tiny.' },
      { q: 'How many teams should own a bounded context?', options: ['None', 'One', 'All teams', 'Two at least'], answer: 1, explain: 'Clear ownership.' }
    ],
    project: {
      id: 'bc-project',
      kind: 'decision',
      title: 'Draw a context map for an online marketplace',
      instructions: `<p>An online marketplace has: Listings (sellers create items), Search, Orders, Payments (using an external payment provider), Seller payouts, Customer support, and a 15-year-old warehouse system run by a partner.</p>
        <p>Describe the bounded contexts and the relationship between each connected pair.</p>`,
      prompts: [
        { label: 'Bounded contexts and the owning team for each', rows: 3 },
        { label: 'Relationships (pattern for each pair)', rows: 5 },
        { label: 'Where you need anti-corruption layers, and why', rows: 3 }
      ],
      checklist: [
        'Contexts such as Listings, Search, Ordering, Payments, Payouts, Support, Fulfilment.',
        'Listings is an open host (events) for Search; Ordering is customer/supplier with Payments.',
        'Payments is conformist to the external provider, or wraps it with an ACL.',
        'An ACL in front of the partner warehouse system.',
        'One owning team per context.'
      ],
      model: `<p><b>Contexts:</b> Listings (Seller team), Search (Discovery team), Ordering (Checkout team), Payments and Payouts (Money team), Support (Support tools team), Fulfilment (Logistics team).</p>
        <p><b>Relationships:</b> Listings publishes ListingCreated/Updated events as an open host service; Search consumes them. Ordering is the downstream customer of Payments (customer/supplier). Payments is conformist to the payment provider\'s API but hides it behind its own interface. Payouts consumes Ordering events. Support reads from Ordering and Payments through their published APIs. Fulfilment talks to the partner warehouse system.</p>
        <p><b>ACLs:</b> Fulfilment wraps the 15-year-old warehouse system with an anti-corruption layer that maps its stock codes and statuses into Fulfilment\'s own model; this keeps the old model from spreading into Ordering and Support.</p>`,
      hint: 'Start with the teams and the words they use.'
    }
  });
})();
