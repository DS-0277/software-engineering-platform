window.LESSONS.push({
  id: 'governing',
  title: 'Measuring and Governing Characteristics',
  summary: 'Turn characteristics into numbers, then protect them automatically with fitness functions that run with every change. Includes small JavaScript tasks where you write real checks.',
  sections: [
    {
      heading: 'If you cannot measure it, it will drift',
      html: `
        <p>A team agrees: "the web layer never talks to the database directly" and "search must answer in under 300 ms". Six months and two hundred changes later, nobody remembers, a deadline was tight, and both rules are broken. Nobody chose to break them; the architecture simply <b>drifted</b>.</p>
        <p>The cure is to <b>measure</b> characteristics and <b>check</b> them automatically, the same way tests check features. Measures fall into three groups:</p>
        <ul>
          <li><b>Operational measures</b>, from the running system: p95 latency, error rate, availability, memory use.</li>
          <li><b>Structural measures</b>, from the code: dependency rules between modules, cycles, size and complexity of modules.</li>
          <li><b>Process measures</b>, from how the team works: test coverage, deployment frequency, lead time, how long the build takes.</li>
        </ul>`
    },
    {
      heading: 'Fitness functions',
      html: `
        <p>The idea comes from the book <i>Building Evolutionary Architectures</i>: an <b>architectural fitness function</b> is any objective check of how well the system meets an architecture characteristic. A unit test protects a feature; a fitness function protects a quality.</p>
        <p>Examples:</p>
        <ul>
          <li>A test that fails if any module in the <code>web</code> folder imports anything from <code>database</code>. (structure)</li>
          <li>A check that fails the build if there is a dependency <b>cycle</b> between modules. (modularity)</li>
          <li>A load test in the pipeline that fails if p95 latency of search goes above 300 ms. (performance)</li>
          <li>A scan that fails if any dependency has a known critical security hole. (security)</li>
          <li>Regularly switching off a random server in a test environment and checking that nothing breaks. (resilience, "chaos engineering")</li>
        </ul>
        <p>Fitness functions can be <b>atomic</b> (check one thing) or <b>holistic</b> (check several together, like "under peak load, with one server down, p99 stays under 1 second"). They can run on <b>every change</b> (in the build pipeline) or <b>continuously</b> (monitoring in production).</p>`
    },
    {
      heading: 'Fitness functions in the pipeline',
      html: `
        <p>The widget below shows a build pipeline. Each commit runs through compile, unit tests, fitness functions and deploy. Step through it: one developer's shortcut quietly breaks a layering rule, and the fitness function stops it before it reaches production, with a message that explains which rule and why.</p>
        <p>Good fitness function messages <b>teach</b>: "web/checkout.js imports database/orders.js. The web layer must go through the service layer so that rules about orders live in one place." A message like "rule 17 failed" just annoys people and leads to the rule being switched off.</p>`
    },
    {
      heading: 'Writing a structural check',
      html: `
        <p>Structural fitness functions are usually small programs. There are tools that do this for you (for example ArchUnit for Java, or dependency-cruiser for JavaScript), but the idea is simple enough to write yourself. Here is the core of a layering check. Each module says which layer it is in and which modules it uses. A module may use modules in its own layer or lower layers, never higher ones:</p>`,
      examples: [
        {
          code: `const layers = ['presentation', 'business', 'persistence'];   // top to bottom

const modules = [
  { name: 'checkoutPage', layer: 'presentation', uses: ['orderService'] },
  { name: 'orderService', layer: 'business',     uses: ['orderRepo'] },
  { name: 'orderRepo',    layer: 'persistence',  uses: ['checkoutPage'] }   // wrong way!
];

const layerOf = {};
for (const m of modules) layerOf[m.name] = layers.indexOf(m.layer);

for (const m of modules) {
  for (const used of m.uses) {
    if (layerOf[used] < layerOf[m.name]) {
      console.log('Rule broken: ' + m.name + ' (' + m.layer + ') uses ' + used + ', which is in a higher layer');
    }
  }
}`
        }
      ]
    },
    {
      heading: 'Governance that helps',
      html: `
        <p><b>Architecture governance</b> means making sure decisions are actually followed. Done badly, it is a committee that reviews every change and slows everyone down. Done well, it is mostly automated:</p>
        <ul>
          <li>Rules that matter become fitness functions that run on every change.</li>
          <li>Each rule links to the decision record that explains <b>why</b> it exists.</li>
          <li>Teams can propose changing a rule; a rule nobody can explain gets removed.</li>
          <li>Dashboards show trends (is p95 slowly creeping up? are modules getting bigger?) so problems are spotted early.</li>
        </ul>`,
      tip: 'Start with two or three fitness functions for your top characteristics. A few checks that everyone understands beat fifty that everyone ignores.'
    }
  ],
  mistakes: [
    'Agreeing on architecture rules but never checking them, so they quietly drift.',
    'Fitness function messages that say what failed but not why the rule exists.',
    'Turning governance into a review committee instead of automated checks.',
    'Adding so many checks that the build becomes slow and people start ignoring failures.'
  ],
  recap: [
    'Architecture drifts unless characteristics are measured and checked.',
    'Measures are operational (running system), structural (code) or process (team).',
    'A fitness function is an objective, preferably automated check of an architecture characteristic.',
    'They can be atomic or holistic, and run on every change or continuously.',
    'Good governance is automated, explained and open to change.'
  ],
  exercises: [
    {
      id: 'gv-measures',
      kind: 'scenario',
      type: 'sort',
      title: 'What kind of measure?',
      instructions: '<p>Sort each measure.</p>',
      buckets: ['Operational', 'Structural', 'Process'],
      items: [
        { text: 'p95 latency of the search API', bucket: 'Operational', why: 'Measured on the running system.' },
        { text: 'Share of failed requests in the last hour', bucket: 'Operational', why: 'Running system.' },
        { text: 'Number of dependency cycles between modules', bucket: 'Structural', why: 'Measured on the code.' },
        { text: 'No module in "web" imports from "database"', bucket: 'Structural', why: 'A rule about the code structure.' },
        { text: 'How many times a week we deploy', bucket: 'Process', why: 'About how the team works.' },
        { text: 'Time from commit to production', bucket: 'Process', why: 'Lead time is a process measure.' }
      ],
      hint: 'Running system, code, or team habits?'
    },
    {
      id: 'gv-layers',
      title: 'Write a layering fitness function',
      instructions: `<p>Write a function <code>layerViolations(layers, modules)</code>. <code>layers</code> lists layer names from top to bottom. Each module has a <code>name</code>, a <code>layer</code> and a list of modules it <code>uses</code>.</p>
        <p>Return an array with one string <code>"A -> B"</code> for every use where module A uses module B that sits in a <b>higher</b> layer than A. Keep the order in which modules and uses appear. Using the same or a lower layer is fine.</p>`,
      starter: `function layerViolations(layers, modules) {
  // your code here
  return [];
}

console.log(layerViolations(
  ['presentation', 'business', 'persistence'],
  [
    { name: 'page', layer: 'presentation', uses: ['service'] },
    { name: 'service', layer: 'business', uses: ['repo'] },
    { name: 'repo', layer: 'persistence', uses: ['page'] }
  ]
));`,
      solution: `function layerViolations(layers, modules) {
  const level = {};
  for (const m of modules) level[m.name] = layers.indexOf(m.layer);
  const out = [];
  for (const m of modules) {
    for (const used of m.uses) {
      if (level[used] < level[m.name]) out.push(m.name + ' -> ' + used);
    }
  }
  return out;
}

console.log(layerViolations(
  ['presentation', 'business', 'persistence'],
  [
    { name: 'page', layer: 'presentation', uses: ['service'] },
    { name: 'service', layer: 'business', uses: ['repo'] },
    { name: 'repo', layer: 'persistence', uses: ['page'] }
  ]
));`,
      tests: `
        const L = ['presentation', 'business', 'persistence'];
        test('finds an upward use', () => assertEqual(layerViolations(L, [
          { name: 'page', layer: 'presentation', uses: ['service'] },
          { name: 'service', layer: 'business', uses: ['repo'] },
          { name: 'repo', layer: 'persistence', uses: ['page'] }
        ]), ['repo -> page']));
        test('a clean design has no violations', () => assertEqual(layerViolations(L, [
          { name: 'page', layer: 'presentation', uses: ['service', 'repo'] },
          { name: 'service', layer: 'business', uses: ['repo', 'rules'] },
          { name: 'rules', layer: 'business', uses: [] },
          { name: 'repo', layer: 'persistence', uses: [] }
        ]), []));
        test('reports every violation in order', () => assertEqual(layerViolations(L, [
          { name: 'service', layer: 'business', uses: ['page', 'repo'] },
          { name: 'repo', layer: 'persistence', uses: ['service', 'page'] },
          { name: 'page', layer: 'presentation', uses: [] }
        ]), ['service -> page', 'repo -> service', 'repo -> page']));
        test('works with other layer names', () => assertEqual(layerViolations(['api', 'core'], [
          { name: 'core1', layer: 'core', uses: ['api1'] },
          { name: 'api1', layer: 'api', uses: ['core1'] }
        ]), ['core1 -> api1']));
      `,
      hint: 'First make a lookup from module name to its layer position (layers.indexOf). A smaller position means a higher layer.'
    },
    {
      id: 'gv-p95',
      title: 'Write a latency fitness function',
      instructions: `<p>Write <code>p95(samples)</code> that returns the 95th percentile of an array of latencies in milliseconds, using the <b>nearest-rank</b> method: sort a copy from smallest to largest, then take the value at position <code>Math.ceil(0.95 × n)</code>, counting from 1.</p>
        <p>Then write <code>latencyCheck(samples, limitMs)</code> that returns <code>{ pass, p95 }</code>, where <code>pass</code> is true when the p95 is at most the limit. Do not change the original array.</p>`,
      starter: `function p95(samples) {
  // your code here
}

function latencyCheck(samples, limitMs) {
  // your code here
}

console.log(latencyCheck([120, 80, 95, 300, 110, 90, 105, 2000, 85, 100], 400));`,
      solution: `function p95(samples) {
  const sorted = samples.slice().sort((a, b) => a - b);
  return sorted[Math.ceil(0.95 * sorted.length) - 1];
}

function latencyCheck(samples, limitMs) {
  const value = p95(samples);
  return { pass: value <= limitMs, p95: value };
}

console.log(latencyCheck([120, 80, 95, 300, 110, 90, 105, 2000, 85, 100], 400));`,
      tests: `
        const twenty = [];
        for (let i = 1; i <= 20; i++) twenty.push(i * 10);
        test('p95 of 10..200 is 190', () => assertEqual(p95(twenty.slice().reverse()), 190));
        test('p95 of ten samples is the largest', () => assertEqual(p95([120, 80, 95, 300, 110, 90, 105, 2000, 85, 100]), 2000));
        test('p95 does not change the input', () => { const a = [3, 1, 2]; p95(a); assertEqual(a, [3, 1, 2]); });
        test('a slow tail fails the check', () => assertEqual(latencyCheck([120, 80, 95, 300, 110, 90, 105, 2000, 85, 100], 400), { pass: false, p95: 2000 }));
        test('a fast system passes', () => assertEqual(latencyCheck(twenty, 200), { pass: true, p95: 190 }));
      `,
      hint: 'samples.slice() makes a copy; sort numbers with (a, b) => a - b; positions in arrays start at 0, so subtract 1.'
    }
  ],
  quiz: [
    { q: 'What is an architectural fitness function?', options: ['A gym schedule for architects', 'An objective, preferably automated check of an architecture characteristic', 'A unit test for one feature', 'A meeting to review designs'], answer: 1, explain: 'It protects a quality the way a unit test protects a feature.' },
    { q: 'Which is a structural measure?', options: ['p99 latency', 'Number of dependency cycles between modules', 'Deployments per week', 'Uptime last month'], answer: 1, explain: 'It is measured on the code.' },
    { q: 'Why does architecture "drift"?', options: ['Servers move', 'Many small changes under time pressure quietly break unwritten or unchecked rules', 'Code rots by itself', 'Compilers change it'], answer: 1, explain: 'Without checks, rules erode one shortcut at a time.' },
    { q: 'Which fitness function is holistic?', options: ['No imports from web to database', 'Under peak load with one server down, p99 stays under 1 second', 'No dependency has a critical security hole', 'Each module is under 2,000 lines'], answer: 1, explain: 'It checks several characteristics together.' },
    { q: 'What makes a fitness function message helpful?', options: ['A rule number only', 'It says what broke AND why the rule exists', 'It is very short', 'It blames the developer'], answer: 1, explain: 'Messages that teach keep rules alive.' },
    { q: 'What is the nearest-rank p95 of 20 sorted values?', options: ['The 19th value', 'The 20th value', 'The 10th value', 'The average'], answer: 0, explain: 'ceil(0.95 × 20) = 19, so the 19th value.' }
  ],
  project: {
    id: 'gv-project',
    title: 'A small architecture rule engine',
    instructions: `<p>Write <code>checkRules(modules, rules)</code>. Each module has a <code>name</code> and a list of modules it <code>uses</code>. There are two kinds of rule:</p>
      <ul>
        <li><code>{ type: 'forbid', from: 'web', to: 'database', why: '…' }</code>: module <code>from</code> must not use module <code>to</code>.</li>
        <li><code>{ type: 'onlyFrom', target: 'paymentsDb', allowed: ['payments'], why: '…' }</code>: only the listed modules may use <code>target</code>.</li>
      </ul>
      <p>Return an array of messages, one per broken rule per offending use, in this exact form:<br><code>"web uses database: Web must go through services"</code> (the user, " uses ", the used module, ": ", and the rule\'s <code>why</code>).</p>
      <p>Check rules in the order given; for each rule, look at modules in their order and their uses in order.</p>`,
    starter: `function checkRules(modules, rules) {
  const messages = [];
  // your code here
  return messages;
}

const modules = [
  { name: 'web', uses: ['orders', 'database'] },
  { name: 'orders', uses: ['database', 'paymentsDb'] },
  { name: 'payments', uses: ['paymentsDb'] }
];
const rules = [
  { type: 'forbid', from: 'web', to: 'database', why: 'Web must go through services' },
  { type: 'onlyFrom', target: 'paymentsDb', allowed: ['payments'], why: 'Card data stays in payments' }
];
console.log(checkRules(modules, rules));`,
    solution: `function checkRules(modules, rules) {
  const messages = [];
  for (const rule of rules) {
    for (const m of modules) {
      for (const used of m.uses) {
        const broken =
          (rule.type === 'forbid' && m.name === rule.from && used === rule.to) ||
          (rule.type === 'onlyFrom' && used === rule.target && !rule.allowed.includes(m.name));
        if (broken) messages.push(m.name + ' uses ' + used + ': ' + rule.why);
      }
    }
  }
  return messages;
}

const modules = [
  { name: 'web', uses: ['orders', 'database'] },
  { name: 'orders', uses: ['database', 'paymentsDb'] },
  { name: 'payments', uses: ['paymentsDb'] }
];
const rules = [
  { type: 'forbid', from: 'web', to: 'database', why: 'Web must go through services' },
  { type: 'onlyFrom', target: 'paymentsDb', allowed: ['payments'], why: 'Card data stays in payments' }
];
console.log(checkRules(modules, rules));`,
    tests: `
      const modules = [
        { name: 'web', uses: ['orders', 'database'] },
        { name: 'orders', uses: ['database', 'paymentsDb'] },
        { name: 'payments', uses: ['paymentsDb'] }
      ];
      const rules = [
        { type: 'forbid', from: 'web', to: 'database', why: 'Web must go through services' },
        { type: 'onlyFrom', target: 'paymentsDb', allowed: ['payments'], why: 'Card data stays in payments' }
      ];
      test('finds both broken rules', () => assertEqual(checkRules(modules, rules), [
        'web uses database: Web must go through services',
        'orders uses paymentsDb: Card data stays in payments'
      ]));
      test('a clean system has no messages', () => assertEqual(checkRules([
        { name: 'web', uses: ['orders'] }, { name: 'payments', uses: ['paymentsDb'] }
      ], rules), []));
      test('onlyFrom allows several modules', () => assertEqual(checkRules([
        { name: 'a', uses: ['secret'] }, { name: 'b', uses: ['secret'] }, { name: 'c', uses: ['secret'] }
      ], [{ type: 'onlyFrom', target: 'secret', allowed: ['a', 'b'], why: 'Only a and b' }]), ['c uses secret: Only a and b']));
      test('rules are checked in order', () => assertEqual(checkRules([
        { name: 'x', uses: ['y', 'z'] }
      ], [
        { type: 'forbid', from: 'x', to: 'z', why: 'no z' },
        { type: 'forbid', from: 'x', to: 'y', why: 'no y' }
      ]), ['x uses z: no z', 'x uses y: no y']));
      test('no rules, no messages', () => assertEqual(checkRules(modules, []), []));
    `,
    hint: 'Three loops: rules, then modules, then each module\'s uses. Work out "broken" differently for each rule type.',
    stretch: [
      'Add a third rule type, <code>noCycles</code>, that reports any two modules that use each other.',
      'Return objects instead of strings, so a pipeline could link each failure to its decision record.'
    ]
  }
});
