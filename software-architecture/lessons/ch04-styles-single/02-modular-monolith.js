window.LESSONS.push({
  id: 'modular-monolith',
  title: 'Modular Monolith',
  summary: 'One deployable unit split inside into domain modules with enforced boundaries: how it works, how to keep the walls up, and when it beats microservices.',
  sections: [
    {
      heading: 'One deployable, many modules',
      html: `
        <p>A <b>modular monolith</b> is deployed as a single unit, like any monolith, but its code is split by <b>business domain</b> into modules with clear boundaries: Catalogue, Cart, Checkout, Shipping. Each module has:</p>
        <ul>
          <li>a small <b>public API</b> that other modules may call;</li>
          <li><b>private insides</b> (classes, rules, helpers) that nobody else may touch;</li>
          <li>its <b>own data</b>: its own tables or its own database schema, which other modules never query directly.</li>
        </ul>
        <p>Inside a module you can still use layers. The difference from a plain layered app is the first cut: by domain, not by technical layer.</p>`
    },
    {
      heading: 'Same shop, two shapes',
      html: `
        <p>Take the shop from Lesson 3.3. In a layered build, "add gift wrapping" touches the presentation, business and persistence layers. In a modular monolith it touches only the Checkout module, from its screens down to its tables. The Checkout team can make the change without coordinating with anyone, and the other modules do not even need to be retested beyond their use of Checkout's public API.</p>
        <p>The explorer below lets you try calls between modules. Some go through a public API and are allowed; others reach into another module's internals or tables and are blocked by the boundary rules.</p>`
    },
    {
      heading: 'Keeping the walls up',
      html: `
        <p>The weak point of a modular monolith is that all the code is in one place, so it is <b>easy to cheat</b>: one import of another module's private class, one SQL join across two modules' tables, and the boundary starts to crumble. Ways to keep it strong:</p>
        <ul>
          <li><b>Language-level visibility</b>: packages and access modifiers, or a module system, so private code cannot be imported at all.</li>
          <li><b>Architecture tests</b> (fitness functions) in the build: "code in billing may only import orders/api". Tools such as ArchUnit (Java), dependency-cruiser (JavaScript) and import-linter (Python) do this.</li>
          <li><b>Separate schemas</b> per module, with database permissions so a module cannot read another's tables.</li>
          <li><b>Communication through the API or in-process events</b>, never shared global state.</li>
        </ul>`
    },
    {
      heading: 'When it beats microservices',
      html: `
        <p>A modular monolith gives you most of the <b>maintainability</b> benefits of microservices (clear ownership, local changes, domain boundaries) without their <b>operational</b> costs: no network calls between modules, no distributed transactions, one thing to deploy and monitor.</p>
        <p>It is a strong choice when:</p>
        <ul>
          <li>the team is small or medium (one to a handful of teams);</li>
          <li>the domain is still being learned, so boundaries may move (moving code between modules is cheap; moving it between services is not);</li>
          <li>you do not need parts to scale or fail independently.</li>
        </ul>
        <p>It is also the best <b>stepping stone</b> toward services: if one module later needs independent scaling, it already has a clear API and its own data, so extracting it is mostly mechanical. Shopify famously runs one of the world's largest Ruby on Rails monoliths as a modular monolith with enforced component boundaries.</p>`,
      tip: 'If you cannot keep module boundaries clean inside one codebase, splitting into services will not save you. You will get a distributed big ball of mud.'
    }
  ],
  mistakes: [
    'Splitting the code into modules but letting every module query every table.',
    'Making boundaries a convention only, with no automated checks.',
    'Creating a "shared" module that every other module depends on and that slowly absorbs business logic.',
    'Jumping to microservices for team size reasons when two or three teams could share a modular monolith.'
  ],
  recap: [
    'A modular monolith is one deployable unit split inside by business domain.',
    'Each module has a public API, private insides and its own data.',
    'Boundaries must be enforced: visibility rules, architecture tests and separate schemas.',
    'It gives most of the maintainability of microservices without the operational cost.',
    'It is the natural stepping stone toward extracting services later.'
  ],
  exercises: [
    {
      id: 'mm-rules',
      title: 'Write a module boundary check',
      instructions: `<p>Each source file belongs to a module: the first part of its path (<code>orders/api/index.js</code> is in <code>orders</code>). A module may import anything inside itself, but from <b>another</b> module it may only import files under that module's <code>api/</code> folder.</p>
        <p>Write <code>boundaryViolations(imports)</code>. Each import is <code>{ from: 'path', to: 'path' }</code>. Return an array of <code>"from -> to"</code> strings for every import that breaks the rule, in the given order.</p>`,
      starter: `function boundaryViolations(imports) {
  // your code here
  return [];
}

console.log(boundaryViolations([
  { from: 'billing/invoice.js', to: 'orders/api/index.js' },
  { from: 'billing/invoice.js', to: 'orders/internal/repo.js' },
  { from: 'orders/service.js', to: 'orders/internal/repo.js' }
]));`,
      solution: `function boundaryViolations(imports) {
  const out = [];
  for (const imp of imports) {
    const fromMod = imp.from.split('/')[0];
    const parts = imp.to.split('/');
    if (parts[0] !== fromMod && parts[1] !== 'api') out.push(imp.from + ' -> ' + imp.to);
  }
  return out;
}

console.log(boundaryViolations([
  { from: 'billing/invoice.js', to: 'orders/api/index.js' },
  { from: 'billing/invoice.js', to: 'orders/internal/repo.js' },
  { from: 'orders/service.js', to: 'orders/internal/repo.js' }
]));`,
      tests: `
        test('flags a reach into another module\\'s internals', () => assertEqual(boundaryViolations([
          { from: 'billing/invoice.js', to: 'orders/api/index.js' },
          { from: 'billing/invoice.js', to: 'orders/internal/repo.js' },
          { from: 'orders/service.js', to: 'orders/internal/repo.js' }
        ]), ['billing/invoice.js -> orders/internal/repo.js']));
        test('imports inside a module are always fine', () => assertEqual(boundaryViolations([
          { from: 'cart/a.js', to: 'cart/deep/b.js' }, { from: 'cart/deep/b.js', to: 'cart/c.js' }
        ]), []));
        test('a file named api.js is not the api folder', () => assertEqual(boundaryViolations([
          { from: 'cart/a.js', to: 'shipping/api.js' }
        ]), ['cart/a.js -> shipping/api.js']));
        test('keeps the order', () => assertEqual(boundaryViolations([
          { from: 'a/x.js', to: 'b/y.js' }, { from: 'b/y.js', to: 'a/api/z.js' }, { from: 'c/q.js', to: 'a/z.js' }
        ]), ['a/x.js -> b/y.js', 'c/q.js -> a/z.js']));
      `,
      hint: 'Split each path on "/". Compare the first parts; if they differ, the second part of the target must be "api".'
    },
    {
      id: 'mm-sql',
      kind: 'scenario',
      type: 'choice',
      title: 'The cross-module join',
      instructions: '<p>In a modular monolith, the Reports module needs each customer\'s total spend. The quickest way is one SQL query joining the <code>orders</code> tables (owned by Orders) with the <code>customers</code> tables (owned by Accounts). What is the best approach?</p>',
      options: [
        { text: 'Write the join; it is all one database anyway.', why: 'Now Reports depends on two other modules\' private table shapes, and either module can break Reports by changing its tables.' },
        { text: 'Ask Orders and Accounts through their public APIs, or keep a read model in Reports fed by their events.', why: 'Yes. Reports depends only on published contracts. A read model (a copy shaped for reporting) is common when the API calls would be too slow.' },
        { text: 'Move all tables into Reports.', why: 'Reports would then own data it does not manage.' },
        { text: 'Merge the three modules into one.', why: 'That throws away the boundaries for one report.' }
      ],
      answer: 1,
      hint: 'Which option keeps each module\'s tables private?'
    },
    {
      id: 'mm-when',
      kind: 'scenario',
      type: 'sort',
      title: 'Modular monolith or microservices?',
      instructions: '<p>For each situation, which fits better?</p>',
      buckets: ['Modular monolith', 'Microservices'],
      items: [
        { text: 'A team of 8 building a new product whose domain is still unclear', bucket: 'Modular monolith', why: 'Boundaries will move; moving code inside one codebase is cheap.' },
        { text: 'Three teams, a steady domain, one shared release is fine', bucket: 'Modular monolith', why: 'No strong need for independent deployment or scaling.' },
        { text: 'One feature needs 100× more capacity on match days than the rest', bucket: 'Microservices', why: 'Independent scaling is a real disintegrator.' },
        { text: '20 teams must release many times a day without waiting for each other', bucket: 'Microservices', why: 'Independent deployability at large scale.' },
        { text: 'A small budget for operations and no on-call rota', bucket: 'Modular monolith', why: 'One thing to run and monitor.' },
        { text: 'A payment part must be isolated under strict card-industry rules', bucket: 'Microservices', why: 'Security isolation argues for a separate deployable (at least for that part).' }
      ],
      hint: 'Do you need independent deployment, scaling or isolation, or mostly clean code ownership?'
    }
  ],
  quiz: [
    { q: 'What is a modular monolith?', options: ['Many services with one database', 'One deployable unit split inside by business domain into modules with enforced boundaries', 'A monolith with many layers', 'A monolith without a database'], answer: 1, explain: 'Domain modules inside one deployable.' },
    { q: 'What should a module expose to the others?', options: ['All its classes', 'Its tables', 'A small public API', 'Nothing at all'], answer: 2, explain: 'Everything else stays private.' },
    { q: 'What is the main risk in a modular monolith?', options: ['Network latency between modules', 'Boundaries erode because cheating is easy in one codebase', 'Too many deployments', 'Distributed transactions'], answer: 1, explain: 'Enforce boundaries automatically.' },
    { q: 'Which tool type enforces module boundaries in the build?', options: ['A load balancer', 'Architecture tests such as ArchUnit or dependency-cruiser', 'A CDN', 'A message queue'], answer: 1, explain: 'They fail the build on forbidden imports.' },
    { q: 'Why is a modular monolith a good stepping stone to services?', options: ['Modules already have APIs and their own data, so extraction is mostly mechanical', 'It uses the same database as services', 'It is faster than services', 'It has no code'], answer: 0, explain: 'The hard work of finding and keeping boundaries is already done.' },
    { q: 'What does a modular monolith avoid compared with microservices?', options: ['Domain boundaries', 'Network calls and distributed transactions between modules', 'Automated tests', 'Code ownership'], answer: 1, explain: 'Modules talk in-process and can share one transaction when needed.' }
  ],
  project: {
    id: 'mm-project',
    kind: 'decision',
    title: 'Turn a layered shop into modules',
    instructions: `<p>A layered online shop has <code>controllers/</code>, <code>services/</code> and <code>repositories/</code> folders, each with files for products, carts, orders, payments and shipping. All repositories share one database. Two teams work on it and keep stepping on each other.</p>
      <p>Plan the move to a modular monolith: the modules, what each exposes, how data is split, how boundaries are enforced, and the order of the migration.</p>`,
    prompts: [
      { label: 'Modules and their public APIs', rows: 4 },
      { label: 'How the data is split', rows: 2 },
      { label: 'How boundaries are enforced', rows: 2 },
      { label: 'Migration steps, in order', rows: 4 }
    ],
    checklist: [
      'Modules follow business domains (Catalogue, Cart, Ordering, Payments, Shipping or similar).',
      'Each module has a small public API; the rest is private.',
      'Each module owns its tables (separate schema or naming), with no cross-module joins.',
      'Boundaries are enforced automatically in the build.',
      'The migration is incremental (one module at a time), not a big-bang rewrite.'
    ],
    model: `<p><b>Modules:</b> Catalogue (find and show products, prices), Cart (add and remove items), Ordering (place order, order history), Payments (charge, refund), Shipping (quote, dispatch, track). Each exposes an <code>api/</code> folder, for example <code>Ordering.placeOrder(cartId)</code> and <code>Payments.charge(orderId, amount)</code>.</p>
      <p><b>Data:</b> one schema per module in the same database. Each module's tables are reachable only through its repository; database users per module can enforce it. Reports that need data from several modules use APIs or event-fed read models.</p>
      <p><b>Enforcement:</b> dependency-cruiser (or similar) rules in the build: no imports into another module except its <code>api/</code>; no cycles between modules.</p>
      <p><b>Migration:</b> (1) Create the module folders and move files, keeping behaviour. (2) Add the boundary rules in "report only" mode to see violations. (3) Fix violations module by module, starting with the most independent (Catalogue, Shipping). (4) Split tables into schemas one module at a time. (5) Turn the rules to "fail the build". (6) Give each team ownership of specific modules.</p>`,
    hint: 'Move code first, then add checks in report-only mode, then tighten.'
  }
});
