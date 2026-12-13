window.LESSONS.push({
  id: 'microkernel',
  title: 'Microkernel (Plug-in) Architecture',
  summary: 'A small core system plus plug-ins that add features through a contract. How the core, the registry and the contracts work, with examples from editors, browsers and insurance rules.',
  sections: [
    {
      heading: 'A core and its plug-ins',
      html: `
        <p>The <b>microkernel</b> style, also called the <b>plug-in</b> style, has two kinds of part:</p>
        <ul>
          <li>A <b>core system</b> with the minimum needed to run: the main workflow and the services plug-ins need.</li>
          <li><b>Plug-ins</b>: independent parts that add or change features. Each is written against a <b>contract</b> the core defines.</li>
        </ul>
        <p>You use this style every day. A code editor such as VS Code is a small core (open files, edit text, show panels) plus thousands of extensions for languages, themes and tools. Web browsers have extensions. Eclipse, WordPress, Jenkins and Photoshop are all plug-in systems.</p>
        <p>Turn plug-ins on and off in the editor below. The core keeps working whatever you choose, even when a plug-in crashes.</p>`
    },
    {
      heading: 'The registry and the contract',
      html: `
        <p>Two mechanisms make the style work.</p>
        <p>The <b>registry</b> is how the core knows which plug-ins exist and how to reach them. It lists each plug-in's name, what it provides (its extension points) and where it lives. It can be a configuration file, a folder the core scans at start-up, or a marketplace.</p>
        <p>The <b>contract</b> is the interface between core and plug-in: what data goes in, what comes back, and which core services a plug-in may use. A good contract is:</p>
        <ul>
          <li><b>Small and stable</b>: every change to it can break every plug-in.</li>
          <li><b>Versioned</b>: plug-ins declare which version they support.</li>
          <li><b>Defensive</b>: the core does not trust plug-ins blindly; a crashing or slow plug-in must not bring the core down.</li>
        </ul>`
    },
    {
      heading: 'Not just for desktop tools',
      html: `
        <p>The style also fits business systems where the core process is stable but the rules vary a lot. Classic examples:</p>
        <ul>
          <li><b>Insurance claims</b>: the core handles "receive claim, assess, pay". Each country or state has its own rules, written as a plug-in per region. A new state means a new plug-in, not a change to the core.</li>
          <li><b>Tax software</b>: one core form engine, a plug-in per year's rules.</li>
          <li><b>Payment platforms</b>: one checkout core, a plug-in per payment method.</li>
        </ul>
        <p>Plug-ins can be loaded at compile time, at start-up, or at run time. They can even run as separate services called over the network, though then you pay the costs of distribution too.</p>`
    },
    {
      heading: 'Strengths and weaknesses',
      html: `
        <table class="tbl">
          <tr><th>Good at</th><th>Weak at</th></tr>
          <tr><td>Extensibility: add features without touching the core</td><td>Changing the core contract: it can break every plug-in</td></tr>
          <tr><td>Customisation per customer, region or product</td><td>Scaling: usually one deployable, so it scales as one</td></tr>
          <tr><td>Isolation of variations: each rule set in its own plug-in</td><td>Plug-ins that need to talk to each other, which creates hidden coupling</td></tr>
          <tr><td>Testing each plug-in alone</td><td>Designing the right contract up front takes experience</td></tr>
        </table>`,
      tip: 'Plug-ins should talk to the core, not to each other. If plug-in A needs plug-in B, that need belongs in the core\'s contract.'
    }
  ],
  mistakes: [
    'Putting business variations into the core with if/else chains instead of plug-ins.',
    'Changing the plug-in contract often, breaking plug-ins written by others.',
    'Letting plug-ins call each other directly.',
    'Trusting plug-ins completely, so one buggy plug-in crashes the whole application.'
  ],
  recap: [
    'Microkernel = a minimal core system plus plug-ins written against a contract.',
    'A registry tells the core which plug-ins exist; the contract defines how they talk.',
    'Contracts should be small, stable, versioned and defensive.',
    'It fits editors and browsers, and business systems with stable processes and varying rules.',
    'Strong on extensibility and customisation; weaker on scaling and on changing the contract.'
  ],
  exercises: [
    {
      id: 'mk-core',
      kind: 'scenario',
      type: 'sort',
      title: 'Core or plug-in?',
      instructions: '<p>An insurance claims system is built as a microkernel. Where does each part belong?</p>',
      buckets: ['Core system', 'Plug-in'],
      items: [
        { text: 'Receive a claim and give it a reference number', bucket: 'Core system', why: 'The stable main workflow.' },
        { text: 'Move a claim through received → assessed → paid', bucket: 'Core system', why: 'The main process.' },
        { text: 'The registry of regional rule sets', bucket: 'Core system', why: 'The core needs to know its plug-ins.' },
        { text: 'California\'s rules for water-damage claims', bucket: 'Plug-in', why: 'A regional variation.' },
        { text: 'New York\'s fraud checks', bucket: 'Plug-in', why: 'A regional variation.' },
        { text: 'A new payout method for one partner bank', bucket: 'Plug-in', why: 'An extension that varies.' }
      ],
      hint: 'Stable for everyone, or different per region or partner?'
    },
    {
      id: 'mk-contract',
      kind: 'scenario',
      type: 'choice',
      title: 'A plug-in breaks the core',
      instructions: '<p>In a reporting tool, a third-party chart plug-in sometimes loops forever, and the whole tool freezes. What is the best architectural fix?</p>',
      options: [
        { text: 'Ban third-party plug-ins.', why: 'That throws away the main benefit of the style.' },
        { text: 'Make the core defensive: run plug-ins with a time limit (or in a separate worker), and disable a plug-in that keeps failing.', why: 'Yes. The contract should protect the core from misbehaving plug-ins.' },
        { text: 'Copy the plug-in\'s code into the core so it can be fixed.', why: 'Now the core owns third-party code, and the next plug-in will do the same.' },
        { text: 'Ask users to restart when it freezes.', why: 'That accepts the problem instead of fixing it.' }
      ],
      answer: 1,
      hint: 'Who should be in charge when a plug-in misbehaves?'
    },
    {
      id: 'mk-fit',
      kind: 'scenario',
      type: 'choice',
      title: 'Is microkernel a good fit?',
      instructions: '<p>Which of these systems benefits most from a microkernel style?</p>',
      options: [
        { text: 'A video streaming service that must handle 10 million viewers at once.', why: 'Its main need is scale, which a single-deployment plug-in system does not give.' },
        { text: 'A payroll product sold in 30 countries, with the same pay-run process but different tax and holiday rules in each country.', why: 'Yes. A stable core process with many varying rule sets is the classic fit: one plug-in per country.' },
        { text: 'A simple blog with one author.', why: 'Little variation to plug in; a plain app is simpler.' },
        { text: 'A chat app where every feature talks to every other feature.', why: 'Plug-ins that all depend on each other defeat the style.' }
      ],
      answer: 1,
      hint: 'Look for a stable core and many variations.'
    }
  ],
  quiz: [
    { q: 'What are the two parts of a microkernel architecture?', options: ['Client and server', 'A core system and plug-ins', 'Layers and tiers', 'Pipes and filters'], answer: 1, explain: 'The core runs the main workflow; plug-ins add features.' },
    { q: 'What does the registry do?', options: ['Stores user data', 'Tells the core which plug-ins exist, what they provide and how to reach them', 'Encrypts traffic', 'Runs tests'], answer: 1, explain: 'It can be a config file, a scanned folder or a marketplace.' },
    { q: 'Why should the plug-in contract be small and stable?', options: ['To save disk space', 'Every change can break every plug-in', 'Plug-ins cannot read big contracts', 'It does not matter'], answer: 1, explain: 'Many plug-ins, often by other people, depend on it.' },
    { q: 'Which product is a well-known microkernel example?', options: ['A spreadsheet formula', 'A code editor with extensions, such as VS Code', 'A database table', 'A load balancer'], answer: 1, explain: 'A small core plus thousands of extensions.' },
    { q: 'What should plug-ins avoid?', options: ['Using the core\'s services', 'Calling each other directly', 'Following the contract', 'Being tested alone'], answer: 1, explain: 'Direct plug-in-to-plug-in calls create hidden coupling.' },
    { q: 'What is a typical weakness of the style?', options: ['Extensibility', 'Customisation', 'Scaling parts independently, since it is usually one deployable', 'Testing plug-ins'], answer: 2, explain: 'It usually scales as one unit.' }
  ],
  project: {
    id: 'mk-project',
    kind: 'decision',
    title: 'Design a plug-in system for a shipping calculator',
    instructions: `<p>An e-commerce platform calculates shipping costs. Today one big function has branches for 14 carriers, each with its own rates, size limits and APIs. Adding a carrier takes three weeks and has broken the others twice. Merchants want to add their own local couriers.</p>
      <p>Design a microkernel: what stays in the core, the plug-in contract, the registry, and how the core protects itself.</p>`,
    prompts: [
      { label: 'What the core does', rows: 3 },
      { label: 'The plug-in contract (inputs, outputs, rules)', rows: 4 },
      { label: 'The registry and how plug-ins are loaded', rows: 2 },
      { label: 'How the core protects itself from bad plug-ins', rows: 2 }
    ],
    checklist: [
      'The core collects parcels and addresses, asks every enabled carrier for a quote, and picks or shows the options.',
      'The contract has a clear input (parcels, from, to) and output (price, delivery time, or "cannot ship").',
      'The contract is versioned.',
      'The registry lists carriers per merchant and supports merchant-added couriers.',
      'The core uses time limits and failure handling, so one carrier cannot break checkout.'
    ],
    model: `<p><b>Core.</b> Receives the cart's parcels and the delivery address, finds the carriers enabled for this merchant, asks each one for a quote in parallel, then sorts and returns the options. It also caches quotes for a few minutes.</p>
      <p><b>Contract (v1).</b> <code>quote({ parcels: [{ weightKg, sizeCm }], from, to, currency })</code> returns <code>{ price, currency, days, serviceName }</code> or <code>{ unavailable: reason }</code>. Plug-ins may use only the core's HTTP client and config store. Plug-ins declare <code>contractVersion: 1</code>.</p>
      <p><b>Registry.</b> A table of carrier plug-ins (id, version, enabled merchants, config). Platform carriers are built in; merchant couriers are added through a form that creates a configurable plug-in (rate table by zone and weight), or as an uploaded plug-in after review.</p>
      <p><b>Protection.</b> Each quote call has a 2-second limit; a carrier that times out or errors is skipped for that request and disabled for 5 minutes after repeated failures. Checkout always shows the quotes that did arrive.</p>`,
    hint: 'Write the contract first: what exactly does the core give a carrier plug-in, and what does it get back?'
  }
});
