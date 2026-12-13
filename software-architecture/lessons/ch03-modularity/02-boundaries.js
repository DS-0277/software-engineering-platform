(function () {
  function M(id, label, x, y) { return { id: id, type: 'module', x: x, y: y, label: label }; }
  function W(id, label, x, y) { return { id: id, type: 'webapp', x: x, y: y, label: label }; }
  var tangled = {
    nodes: [W('ui', 'Web UI', 330, 20), M('orders', 'Orders', 120, 150), M('billing', 'Billing', 120, 290), M('catalogue', 'Catalogue', 560, 150), M('reviews', 'Reviews', 560, 290)],
    edges: [
      { from: 'ui', to: 'orders' }, { from: 'ui', to: 'catalogue' },
      { from: 'orders', to: 'billing' }, { from: 'billing', to: 'orders' },
      { from: 'catalogue', to: 'reviews' }, { from: 'reviews', to: 'catalogue' }
    ]
  };
  var untangled = {
    nodes: tangled.nodes.map(function (n) { return Object.assign({}, n); }),
    edges: [
      { from: 'ui', to: 'orders' }, { from: 'ui', to: 'catalogue' }, { from: 'ui', to: 'reviews' },
      { from: 'orders', to: 'billing' }, { from: 'reviews', to: 'catalogue' }
    ]
  };
  function find(G, label) { return G.nodes.filter(function (n) { return String(n.label || '').trim().toLowerCase() === label.toLowerCase(); })[0]; }
  function edgeL(a, b) {
    return function (d, G) { var x = find(G, a), y = find(G, b); return !!(x && y) && G.edges.some(function (e) { return e.from === x.id && e.to === y.id; }); };
  }
  function reachesAll(from, list) {
    return function (d, G) { var s = find(G, from); if (!s) return false; var r = G.reachable(s.id); return list.every(function (l) { var n = find(G, l); return n && r[n.id]; }); };
  }

  window.LESSONS.push({
    id: 'boundaries',
    title: 'Boundaries and Dependency Direction',
    summary: 'Which way the arrows between modules should point: toward the parts that change least, with no cycles, and with dependency inversion when the natural direction is wrong.',
    sections: [
      {
        heading: 'Every arrow is a promise',
        html: `
          <p>When module A depends on module B, A promises to keep working with B as B changes. If B changes often, A suffers often. So the <b>direction</b> of each dependency arrow matters as much as the number of arrows.</p>
          <p>Draw your modules and the arrows between them (A → B means "A uses B"). Three questions reveal most problems:</p>
          <ol>
            <li>Are there <b>cycles</b>?</li>
            <li>Do arrows point toward parts that are <b>more stable</b> than the part they start from?</li>
            <li>Do the important business rules depend on <b>details</b> such as databases, web frameworks or vendors?</li>
          </ol>`
      },
      {
        heading: 'No cycles',
        html: `
          <p>A <b>dependency cycle</b> is a loop: Orders uses Billing, and Billing uses Orders. Cycles are harmful because the modules in a loop act as one big module:</p>
          <ul>
            <li>You cannot understand, test or release one without the others.</li>
            <li>A change anywhere in the loop can break everything in it.</li>
            <li>You cannot later split the loop into separate services without first breaking it.</li>
          </ul>
          <p>This is the <b>Acyclic Dependencies Principle</b>: the module graph should have no loops. Common ways to break a cycle:</p>
          <ul>
            <li><b>Pass the data in</b>: if Billing calls Orders only to read the total, let Orders pass the total when it calls Billing.</li>
            <li><b>Move the shared part out</b> into a new module that both use.</li>
            <li><b>Let a higher module compose them</b>: the UI asks both modules and combines the answers.</li>
            <li><b>Invert one dependency</b> with an interface or an event (below).</li>
          </ul>`
      },
      {
        heading: 'Depend toward stability',
        html: `
          <p>Some modules change all the time (screens, report formats, marketing rules). Others rarely change (the core idea of an order, money, tax law within a year). The <b>Stable Dependencies Principle</b> says: depend in the direction of stability. Volatile modules may depend on stable ones, never the other way round.</p>
          <p>Robert C. Martin gave a simple number for how unstable a module is, from its arrows:</p>
          <ul>
            <li><b>Fan-out</b> (efferent coupling, C<sub>e</sub>): how many modules it uses.</li>
            <li><b>Fan-in</b> (afferent coupling, C<sub>a</sub>): how many modules use it.</li>
            <li><b>Instability</b> I = C<sub>e</sub> / (C<sub>a</sub> + C<sub>e</sub>), from 0 (very stable: many depend on it, it depends on nothing) to 1 (very unstable: it depends on others, nobody depends on it).</li>
          </ul>
          <p>An arrow from a module with low I to one with higher I is a warning sign: a stable part now rests on a volatile one. In the graph below, click arrows to remove or reverse them, and watch cycles and wrong-way arrows light up.</p>`
      },
      {
        heading: 'Dependency inversion',
        html: `
          <p>Sometimes the natural direction is wrong. Order rules need to <i>save</i> orders, so they seem to depend on the database code. But the rules are the most valuable and stable part, and the database is a detail you may want to replace.</p>
          <p>The <b>Dependency Inversion Principle</b> fixes this: the stable module <b>owns an interface</b> that says what it needs ("something that can save and load orders"), and the detail <b>implements</b> it. Now the arrow at the module level points from the database code to the order rules, even though at run time the rules still call the database.</p>
          <p>Events invert dependencies too. Instead of Billing calling Orders to say "payment done", Billing publishes a <code>PaymentCompleted</code> event, and Orders listens. Billing no longer needs to know Orders exists.</p>
          <p>Chapter 4's hexagonal and clean architectures turn this one idea into a whole style.</p>`,
        tip: 'Ask "who owns the interface?" The owner is the one that does not depend on the other.'
      },
      {
        heading: 'Making boundaries real',
        html: `
          <p>A boundary that exists only in a diagram does not last. Ways to make it real, from light to heavy:</p>
          <ul>
            <li><b>Conventions</b>: each module exposes one public entry file; everything else is private.</li>
            <li><b>Language features</b>: packages, access modifiers, module systems that hide internals.</li>
            <li><b>Fitness functions</b> (Chapter 2): an automated test that fails the build if a forbidden dependency or a cycle appears.</li>
            <li><b>Separate deployables</b>: put the module in its own service. The strongest wall, and the most expensive one (Chapter 5).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Letting two modules call each other "just this once". Cycles rarely stay small.',
      'Making the core business rules depend on a framework, a database library or a vendor\'s SDK.',
      'Drawing boundaries on a whiteboard and never enforcing them.',
      'Jumping to separate services to fix a cycle. Fix the cycle first; splitting a tangle gives you a distributed tangle.'
    ],
    recap: [
      'Arrow direction matters: a module suffers whenever the modules it depends on change.',
      'Keep the module graph free of cycles (Acyclic Dependencies Principle).',
      'Depend toward stability; instability I = fan-out / (fan-in + fan-out).',
      'Dependency inversion lets stable business rules own an interface that volatile details implement.',
      'Enforce boundaries with conventions, language features and fitness functions.'
    ],
    exercises: [
      {
        id: 'bd-design',
        kind: 'design',
        title: 'Break the cycles',
        instructions: `<p>This shop's modules have two dependency cycles. Remove them without losing any feature:</p>
          <ul>
            <li>Billing calls Orders only to read the order total. Orders can pass the total in when it asks Billing to charge.</li>
            <li>Catalogue calls Reviews only to show the average rating on product pages. Reviews needs product names from Catalogue.</li>
            <li>The <b>Web UI</b> must still reach Orders, Catalogue and Reviews.</li>
          </ul>
          <p>Select an arrow to delete or reverse it; select a box and use "Connect to…" to add a new arrow.</p>`,
        palette: ['module', 'webapp'],
        starter: tangled,
        rubric: [
          { text: 'There are no dependency cycles', noCycles: true, why: 'Look for pairs of arrows that point at each other.' },
          { text: 'Orders still asks Billing to charge', test: edgeL('Orders', 'Billing'), why: 'Keep the arrow from Orders to Billing; remove the one coming back.' },
          { text: 'Reviews still uses Catalogue for product names', test: edgeL('Reviews', 'Catalogue'), why: 'Keep Reviews → Catalogue.' },
          { text: 'The Web UI reaches Orders, Catalogue and Reviews', test: reachesAll('Web UI', ['Orders', 'Catalogue', 'Reviews']), why: 'If Catalogue no longer calls Reviews, let the Web UI ask Reviews for the rating itself.' }
        ],
        reference: untangled,
        referenceNote: '<p>The Billing → Orders arrow goes away because Orders passes the total in. The Catalogue → Reviews arrow is replaced by Web UI → Reviews: the page asks both modules and combines the answers. Every arrow now points one way, down from the UI.</p>',
        hint: 'Delete Billing → Orders and Catalogue → Reviews, then connect the Web UI to Reviews.'
      },
      {
        id: 'bd-sdp',
        title: 'Find arrows that point the wrong way',
        instructions: `<p>Write <code>sdpViolations(modules)</code>. Each module has a <code>name</code> and a list of module names it <code>uses</code>.</p>
          <p>For each module, fan-out is how many modules it uses, and fan-in is how many modules use it. Instability is <code>fanOut / (fanIn + fanOut)</code>, or 0 when both are 0.</p>
          <p>Return an array with <code>"A -> B"</code> for every use where B is <b>more unstable</b> than A (a stable module resting on a volatile one). Keep the order in which modules and uses appear.</p>`,
        starter: `function sdpViolations(modules) {
  // your code here
  return [];
}

console.log(sdpViolations([
  { name: 'ui', uses: ['orders'] },
  { name: 'orders', uses: ['money', 'report'] },
  { name: 'report', uses: ['money', 'pdf', 'charts'] },
  { name: 'money', uses: [] },
  { name: 'pdf', uses: [] },
  { name: 'charts', uses: [] }
]));`,
        solution: `function sdpViolations(modules) {
  const fanIn = {}, fanOut = {};
  for (const m of modules) { fanIn[m.name] = 0; fanOut[m.name] = m.uses.length; }
  for (const m of modules) for (const u of m.uses) fanIn[u] = (fanIn[u] || 0) + 1;
  function inst(n) {
    const o = fanOut[n] || 0, i = fanIn[n] || 0;
    return o + i === 0 ? 0 : o / (o + i);
  }
  const out = [];
  for (const m of modules) {
    for (const u of m.uses) {
      if (inst(u) > inst(m.name)) out.push(m.name + ' -> ' + u);
    }
  }
  return out;
}

console.log(sdpViolations([
  { name: 'ui', uses: ['orders'] },
  { name: 'orders', uses: ['money', 'report'] },
  { name: 'report', uses: ['money', 'pdf', 'charts'] },
  { name: 'money', uses: [] },
  { name: 'pdf', uses: [] },
  { name: 'charts', uses: [] }
]));`,
        tests: `
          test('finds orders -> report', () => assertEqual(sdpViolations([
            { name: 'ui', uses: ['orders'] },
            { name: 'orders', uses: ['money', 'report'] },
            { name: 'report', uses: ['money', 'pdf', 'charts'] },
            { name: 'money', uses: [] }, { name: 'pdf', uses: [] }, { name: 'charts', uses: [] }
          ]), ['orders -> report']));
          test('a clean chain has no violations', () => assertEqual(sdpViolations([
            { name: 'a', uses: ['b'] }, { name: 'b', uses: ['c'] }, { name: 'c', uses: [] }
          ]), []));
          test('a stable core using a volatile plug-in is flagged', () => assertEqual(sdpViolations([
            { name: 'x', uses: ['core'] }, { name: 'y', uses: ['core'] }, { name: 'z', uses: ['core'] },
            { name: 'core', uses: ['plugin'] }, { name: 'plugin', uses: ['lib1', 'lib2'] },
            { name: 'lib1', uses: [] }, { name: 'lib2', uses: [] }
          ]), ['core -> plugin']));
          test('modules with no links count as stable', () => assertEqual(sdpViolations([{ name: 'solo', uses: [] }]), []));
        `,
        hint: 'First count fan-in and fan-out for every module, then compare instability for each use.'
      },
      {
        id: 'bd-invert',
        kind: 'scenario',
        type: 'choice',
        title: 'Invert the dependency',
        instructions: '<p>The <b>Pricing rules</b> module calls the <b>CurrencyRatesVendorSDK</b> directly to convert prices. The vendor changes its SDK twice a year, and each time the pricing rules must change and be retested. What applies the Dependency Inversion Principle?</p>',
        options: [
          { text: 'Pricing rules define a small ExchangeRates interface they own; an adapter module implements it using the vendor SDK.', why: 'Yes. The arrow now points from the adapter to the pricing rules\' interface. A vendor change touches only the adapter.' },
          { text: 'Copy the vendor SDK code into the pricing module.', why: 'Now you own a copy that drifts from the vendor; the coupling is still there.' },
          { text: 'Let the vendor SDK call the pricing rules.', why: 'The vendor knows nothing about your rules, and you cannot change its code.' },
          { text: 'Move the pricing rules into the vendor SDK module.', why: 'That ties your most valuable rules even more tightly to the vendor.' }
        ],
        answer: 0,
        hint: 'Who should own the interface?'
      }
    ],
    quiz: [
      { q: 'Why are dependency cycles harmful?', options: ['They use more memory', 'The modules in the loop behave like one module: they cannot be understood, tested or released on their own', 'They make code shorter', 'They are only a style issue'], answer: 1, explain: 'A loop glues its members together.' },
      { q: 'What does the Stable Dependencies Principle say?', options: ['Never depend on anything', 'Depend in the direction of stability', 'Stable modules should depend on volatile ones', 'All modules should have the same instability'], answer: 1, explain: 'Volatile parts may rest on stable parts, not the other way round.' },
      { q: 'A module is used by 6 modules and uses 2. What is its instability?', options: ['0.25', '0.75', '0.33', '3'], answer: 0, explain: 'I = fan-out / (fan-in + fan-out) = 2 / (6 + 2) = 0.25: fairly stable.' },
      { q: 'In dependency inversion, who owns the interface?', options: ['The detail (database code, vendor adapter)', 'The stable high-level module that needs the service', 'A third team', 'Nobody'], answer: 1, explain: 'The high-level module says what it needs; details implement it.' },
      { q: 'Billing calls Orders to say "payment done", and Orders calls Billing to charge. Which change removes the cycle?', options: ['Billing publishes a PaymentCompleted event that Orders listens to', 'Billing calls Orders twice', 'Merge the names', 'Add a third module that both call'], answer: 0, explain: 'With an event, Billing no longer depends on Orders.' },
      { q: 'Which makes a module boundary most reliably enforced in a single codebase?', options: ['A diagram on the wiki', 'A fitness function that fails the build on forbidden dependencies', 'A team agreement in a meeting', 'Comments in the code'], answer: 1, explain: 'Automated checks keep boundaries from eroding.' }
    ],
    project: {
      id: 'bd-project',
      kind: 'decision',
      title: 'Plan the dependency rules for a booking app',
      instructions: `<p>A fitness-class booking app has these modules: <b>Mobile API</b>, <b>Bookings</b> (rules for booking and cancelling), <b>Memberships</b>, <b>Payments</b> (uses a card vendor SDK), <b>Notifications</b> (push and email), <b>Storage</b> (database code).</p>
        <p>Today Bookings calls Notifications directly, Notifications reads from Bookings to build messages, and Bookings imports Storage and the card vendor SDK. Write the dependency rules you would enforce.</p>`,
      prompts: [
        { label: 'Which way should arrows point? List the allowed dependencies.', rows: 4 },
        { label: 'How do you remove the Bookings ↔ Notifications cycle?', rows: 2 },
        { label: 'How do you keep Bookings independent of Storage and the card vendor?', rows: 3 },
        { label: 'How will you enforce the rules?', rows: 2 }
      ],
      checklist: [
        'Arrows point from the Mobile API toward the business modules, and from details toward the rules.',
        'The Bookings ↔ Notifications cycle is broken (events, or passing the data in).',
        'Bookings owns interfaces for saving data and taking payments; Storage and a payment adapter implement them.',
        'Rules are enforced automatically (a fitness function or build check), not just written down.'
      ],
      model: `<p><b>Allowed:</b> Mobile API → Bookings, Memberships, Payments. Bookings → Memberships (to check a membership is active). Storage → (implements) Bookings' repository interface. Payment adapter → (implements) Bookings' payment interface, and uses the vendor SDK. Notifications → listens to events from Bookings.</p>
        <p><b>The cycle:</b> Bookings publishes events such as <code>ClassBooked</code> and <code>BookingCancelled</code> carrying the details a message needs. Notifications subscribes. Bookings no longer knows Notifications exists, and Notifications no longer reads Bookings.</p>
        <p><b>Independence:</b> Bookings defines <code>BookingRepository</code> and <code>PaymentGateway</code> interfaces. Storage implements the first, a CardVendorAdapter implements the second. Bookings can be tested with in-memory fakes.</p>
        <p><b>Enforcement:</b> a fitness function in the build that fails on any cycle and on any import from Bookings into Storage, Notifications or the vendor SDK.</p>`,
      hint: 'Start with the most valuable rules (Bookings) and make everything else point at them.'
    }
  });
})();
