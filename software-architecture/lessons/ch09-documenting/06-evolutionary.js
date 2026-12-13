(function () {
  window.LESSONS.push({
    id: 'evolutionary',
    title: 'Evolutionary Architecture',
    summary: 'Architectures that must last years have to change safely. Fitness functions guard the qualities you care about, small reversible steps reduce risk, and technical debt is treated as a deliberate, managed choice.',
    sections: [
      {
        heading: 'Plan for change, not for a final state',
        html: `
          <p>No architecture survives contact with three years of new features, new teams and new technology unchanged. <b>Evolutionary architecture</b> (Ford, Parsons and Kua) accepts this and designs for <b>guided, incremental change</b>: the system keeps its important qualities while it changes shape underneath.</p>
          <p>Three ideas carry it: protect the qualities you care about automatically, change in small steps, and keep decisions reversible where you can.</p>`
      },
      {
        heading: 'Fitness functions as guard rails',
        html: `
          <p>In chapter 2 you met <b>fitness functions</b>: automated checks that measure an architectural quality, like a dependency rule, a latency budget or a security scan. In an evolving system they act as guard rails. Anyone can change anything, and the pipeline tells them at once when a change breaks a quality the architecture promised.</p>
          <ul>
            <li><b>Atomic</b> checks test one thing (no module depends on the UI layer).</li>
            <li><b>Holistic</b> checks test qualities together (p99 latency under load while a node is killed).</li>
            <li><b>Triggered</b> checks run in the pipeline; <b>continuous</b> ones watch production.</li>
          </ul>`
      },
      {
        heading: 'Debt with and without guard rails',
        html: '<p>Run two years of a product team. Change how much time goes into paying down debt and whether fitness functions guard the architecture, and watch how fast features ship.</p>'
      },
      {
        heading: 'Technical debt as a design choice',
        html: `
          <p>Ward Cunningham\'s metaphor: taking a shortcut is like borrowing money. You ship sooner, then pay <b>interest</b> (every later change is slower) until you pay back the <b>principal</b> (clean it up). Martin Fowler\'s debt quadrant separates:</p>
          <ul>
            <li><b>Deliberate and prudent:</b> "We must ship for the trade show; we will hard-code one tax rate and fix it next month." Fine, if recorded (an ADR) and repaid.</li>
            <li><b>Deliberate and reckless:</b> "We do not have time for design." Usually the most expensive kind.</li>
            <li><b>Inadvertent:</b> "Now we know how we should have done it." Unavoidable; learning turns into refactoring.</li>
          </ul>
          <p>Keep a visible debt register, estimate the interest each item charges, and pay down the items that charge the most, not the ones that annoy you most.</p>`,
        tip: 'Spend a steady share of each sprint (many teams use 15 to 20%) on debt and guard rails, instead of waiting for a "big rewrite" that never gets approved.'
      },
      {
        heading: 'Reversibility and small steps',
        html: `
          <p>Jeff Bezos split decisions into <b>one-way doors</b> (hard or impossible to undo: deleting customer data, a public API contract, a ten-year vendor deal) and <b>two-way doors</b> (easy to undo: a feature behind a flag, an internal library). Decide two-way doors quickly; slow down and document one-way doors.</p>
          <p>Architectures can turn one-way doors into two-way ones: put a vendor behind your own interface, run old and new side by side (the strangler fig from chapter 6), use feature flags and expand-and-contract database changes. Small steps, each deployable and reversible, keep risk low.</p>`
      }
    ],
    mistakes: [
      'Designing a perfect final architecture and freezing it.',
      'Debt taken on silently, with no record and no plan to repay.',
      'A "big rewrite" instead of steady, small improvements.',
      'Treating every decision as a one-way door and moving too slowly.',
      'Fitness functions written once and never run in the pipeline.'
    ],
    recap: [
      'Evolutionary architecture supports guided, incremental change.',
      'Fitness functions are guard rails that catch quality regressions automatically.',
      'Technical debt is borrowing: shortcuts now, interest later; record and repay deliberately.',
      'Decide two-way doors fast; slow down for one-way doors, and design to make doors two-way.'
    ],
    exercises: [
      {
        id: 'evo-doors',
        kind: 'scenario',
        type: 'sort',
        title: 'One-way or two-way door?',
        instructions: '<p>How hard is each decision to undo?</p>',
        buckets: ['One-way door', 'Two-way door'],
        items: [
          { text: 'Publishing a public API that 300 partner apps will integrate with', bucket: 'One-way door', why: 'Partners depend on it for years.' },
          { text: 'Trying a new checkout button colour behind a feature flag', bucket: 'Two-way door', why: 'Flip the flag back.' },
          { text: 'Signing a five-year exclusive contract with a cloud provider', bucket: 'One-way door', why: 'Contractual lock-in.' },
          { text: 'Choosing an internal logging library wrapped behind your own interface', bucket: 'Two-way door', why: 'The wrapper makes it swappable.' },
          { text: 'Permanently deleting old order history to save storage', bucket: 'One-way door', why: 'Data cannot come back.' },
          { text: 'Splitting a module inside the monolith', bucket: 'Two-way door', why: 'Internal and reversible.' }
        ],
        hint: 'What would it cost to go back?'
      },
      {
        id: 'evo-interest',
        kind: 'estimate',
        title: 'What does the debt cost?',
        instructions: '<p>A team of 8 developers loses about 20% of their time working around a tangled pricing module. Cleaning it up would take 2 developers 6 weeks. After how many <b>weeks</b> does the clean-up pay for itself? (Assume the 20% loss disappears completely afterwards.)</p>',
        answer: 7.5,
        range: [6.5, 8.5],
        unit: 'weeks',
        steps: 'Interest: 20% of 8 developers = 1.6 developer-weeks lost every week. Principal: 2 developers × 6 weeks = 12 developer-weeks. Break-even: 12 ÷ 1.6 = <b>7.5 weeks</b> after the clean-up. Every week after that is pure gain, which is why high-interest debt should be paid first.',
        hint: 'Developer-weeks lost per week versus developer-weeks to fix.'
      }
    ],
    quiz: [
      { q: 'Evolutionary architecture aims for…', options: ['A perfect final design', 'Guided, incremental change that keeps important qualities', 'No architecture', 'Rewrites every year'], answer: 1, explain: 'Change safely, step by step.' },
      { q: 'In the debt metaphor, "interest" is…', options: ['Money paid to a bank', 'The extra effort every later change costs because of the shortcut', 'A team bonus', 'Server cost'], answer: 1, explain: 'Paid until the principal is repaid.' },
      { q: 'Which debt is "deliberate and prudent"?', options: ['"We have no time for design"', '"We will hard-code this for the launch and fix it next month," recorded with a plan', '"We did not know better"', 'Copy-pasting by accident'], answer: 1, explain: 'A conscious, recorded trade.' },
      { q: 'A two-way door decision should be…', options: ['Debated for months', 'Made quickly, because it is easy to undo', 'Avoided', 'Escalated to the board'], answer: 1, explain: 'Save the care for one-way doors.' },
      { q: 'How can architecture turn a one-way door into a two-way door?', options: ['By hiding it', 'Interfaces around vendors, feature flags, running old and new side by side', 'Bigger servers', 'More meetings'], answer: 1, explain: 'Make change reversible.' }
    ],
    project: {
      id: 'evo-project',
      kind: 'decision',
      title: 'Make a debt plan',
      instructions: '<p>Lunchbox has these debts: (a) prices are calculated in three places that disagree sometimes; (b) the admin panel uses an old UI framework nobody likes; (c) no automated check stops services reading each other\'s database tables, and two already do; (d) test data setup takes 20 minutes per run. You have 20% of one team for a quarter. Decide.</p>',
      prompts: [
        { label: 'Order of repayment, with the "interest" each charges', rows: 4 },
        { label: 'Which fitness function(s) you add, and where they run', rows: 3 },
        { label: 'What you leave alone, and why', rows: 2 }
      ],
      checklist: [
        'Prioritised by interest (cost to every change and risk), not by annoyance.',
        'Pricing in three places ranks high (wrong prices are a business risk and slow every pricing change).',
        'A fitness function blocks new cross-service table access in the pipeline, before the existing two are fixed.',
        'Slow test setup ranks high because it taxes every developer every day.',
        'The disliked admin UI is left alone if it rarely changes.'
      ],
      model: `<p><b>Order:</b> (1) add the guard rail for (c) first: a pipeline check that fails when a service queries another service\'s schema, with the two known cases on an allow-list to be removed. Cheap, stops the debt growing. (2) (a) pricing: move to one pricing component; wrong prices cost money and every promotion touches it. (3) (d) test setup: 20 minutes × every run × every developer is high interest; switch to seeded snapshots.</p>
        <p><b>Fitness functions:</b> the schema-access check and a contract test that all price calculations go through the pricing component, both in the pipeline.</p>
        <p><b>Leave alone:</b> (b) the admin UI. Unloved, but it changes twice a year, so its interest is tiny.</p>`,
      hint: 'Which debt charges interest on every change?'
    }
  });
})();
