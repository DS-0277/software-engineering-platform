(function () {
  var target = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Customers + agents' },
      { id: 'gw', type: 'gateway', x: 200, y: 150, label: 'Routing facade' },
      { id: 'quote', type: 'service', x: 420, y: 40, label: 'New Quotes service' },
      { id: 'acl', type: 'module', x: 420, y: 260, label: 'Anti-corruption layer' },
      { id: 'old', type: 'external', x: 660, y: 260, label: 'Legacy policy system' },
      { id: 'qdb', type: 'db', x: 660, y: 40, label: 'Quotes DB' }
    ],
    edges: [{ from: 'u', to: 'gw' }, { from: 'gw', to: 'quote' }, { from: 'gw', to: 'old' }, { from: 'quote', to: 'qdb' }, { from: 'quote', to: 'acl' }, { from: 'acl', to: 'old' }]
  };

  window.LESSONS.push({
    id: 'legacy-modernisation',
    title: 'Case Study: Modernising a Legacy Insurance System',
    summary: 'A 25-year-old policy system runs an insurer\'s business and nobody fully understands it. We replace it piece by piece with the strangler fig pattern, protect the new code with an anti-corruption layer, and move the data without stopping the business.',
    sections: [
      {
        heading: 'Context and drivers',
        html: `
          <p><b>Harbour Mutual</b> sells home and car insurance. Everything runs on one mainframe-era policy system: quotes, policies, claims, billing. Changing a price rule takes three months, two of the five people who understand it retire next year, and competitors quote online in seconds.</p>
          <p>Drivers: <b>faster change</b> of products and prices, <b>lower key-person risk</b>, and above all <b>no interruption</b>: policies must be valid and claims paid every single day of the migration.</p>`
      },
      {
        heading: 'Why not a big-bang rewrite?',
        html: `
          <p>The tempting plan is "rebuild everything, switch over one weekend". It fails often, for known reasons: the old system holds thousands of undocumented rules, the business keeps changing while you rebuild, nothing reaches users for years, and the switch-over weekend has no way back.</p>
          <p>The alternative is <b>incremental replacement</b>: deliver one slice at a time, each slice live and earning trust, with the old system running until the last slice moves.</p>`
      },
      {
        heading: 'Watch the routes move',
        html: '<p>Step through four years of the migration. A routing facade decides, per feature, whether the old or the new system answers. Watch traffic shift slice by slice until the old system can be switched off.</p>'
      },
      {
        heading: 'The anti-corruption layer',
        html: `
          <p>New services still need data and decisions from the old system for years. If they call it directly, its odd model ("POLHDR record type 7, status code 'Z'") leaks into the new code. An <b>anti-corruption layer (ACL)</b> from chapter 6 translates between the two: the new side sees clean concepts like <code>Policy</code> and <code>CoverPeriod</code>; only the ACL knows the legacy formats. When a slice moves off the old system, only the ACL changes.</p>`
      },
      {
        heading: 'Moving the data safely',
        html: `
          <ul>
            <li><b>Choose the order by value and risk:</b> start with something valuable but low-risk (online quotes create no legal obligations), leave the most entangled part (billing) for last.</li>
            <li><b>Sync during the overlap:</b> change data capture from the old database, or events from the ACL, keep both sides current while both are live.</li>
            <li><b>Run in parallel and compare:</b> for pricing, send each request to both systems and compare answers before trusting the new one ("shadow mode").</li>
            <li><b>Keep a way back:</b> each switch is a routing change that can be reversed in minutes.</li>
            <li><b>Finish:</b> plan the decommissioning, or you will run both systems forever.</li>
          </ul>`,
        tip: 'Budget for the last 20%. Many modernisations stall with the old system still running the hardest parts, and the company paying for both.'
      }
    ],
    mistakes: [
      'A big-bang rewrite with a single switch-over date.',
      'Letting the legacy data model leak into new services.',
      'Starting with the riskiest, most entangled part.',
      'No parallel run or comparison before trusting new calculations.',
      'Never decommissioning the old system.'
    ],
    recap: [
      'Replace legacy systems incrementally with a strangler fig and a routing facade.',
      'An anti-corruption layer keeps the old model out of the new code.',
      'Order slices by value and risk; start valuable and low-risk.',
      'Sync data during overlap, compare in shadow mode, keep every switch reversible.',
      'Plan and fund the final decommissioning.'
    ],
    exercises: [
      {
        id: 'leg-design',
        kind: 'design',
        title: 'The first slice',
        instructions: '<p>Draw the first slice: users go through a <b>routing facade</b> (API gateway). It sends quote requests to a <b>new Quotes service</b> with its own <b>database</b>, and everything else straight to the <b>legacy system</b> (external). The new service reads policy data from the legacy system only through an <b>anti-corruption layer</b> (module).</p>',
        palette: ['client', 'gateway', 'service', 'db', 'module', 'external'],
        rubric: [
          { text: 'Users → facade → new service → its database', path: ['client', 'gateway', 'service', 'db'], why: 'Connect them in order.' },
          { text: 'The facade still routes the rest to the legacy system', edge: ['gateway', 'external'], why: 'Everything not yet moved still goes to the old system.' },
          { text: 'The new service reaches legacy only through the ACL', path: ['service', 'module', 'external'], why: 'Service → anti-corruption layer → legacy.' },
          { text: 'No direct call from the new service to legacy', noEdge: ['service', 'external'], why: 'That would leak the old model into the new code.' }
        ],
        reference: target,
        referenceNote: '<p>The facade makes every move reversible: one routing rule per feature. The ACL is the only code that speaks the legacy language.</p>',
        hint: 'Two paths from the facade.'
      },
      {
        id: 'leg-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the slices',
        instructions: '<p>Put Harbour Mutual\'s migration slices in a sensible order: valuable and low-risk first, most entangled last.</p>',
        items: ['Online quotes (no legal obligation yet)', 'Customer self-service: view policy documents', 'New policy sales', 'Claims handling', 'Billing and payments, then decommission'],
        hint: 'Read-only and low-commitment first; money movements last.'
      }
    ],
    quiz: [
      { q: 'Why do big-bang rewrites of legacy systems often fail?', options: ['Old code is fast', 'Hidden rules, a moving target, years without value and no way back', 'New languages are slow', 'They are too cheap'], answer: 1, explain: 'Incremental beats big-bang.' },
      { q: 'What does the routing facade in a strangler fig do?', options: ['Stores data', 'Sends each feature\'s traffic to the old or new system, reversibly', 'Encrypts traffic', 'Runs tests'], answer: 1, explain: 'One switch per slice.' },
      { q: 'An anti-corruption layer…', options: ['Blocks hackers', 'Translates between the legacy model and the new model', 'Is a database', 'Removes old code'], answer: 1, explain: 'Keeps the new design clean.' },
      { q: 'Shadow mode means…', options: ['Running at night', 'Sending requests to both systems and comparing answers before trusting the new one', 'Hiding the UI', 'Deleting logs'], answer: 1, explain: 'Proof before switch.' },
      { q: 'A common way modernisations fail at the end is…', options: ['Too much testing', 'Never decommissioning, so both systems run forever', 'Finishing early', 'Too few users'], answer: 1, explain: 'Fund the last 20%.' }
    ],
    project: {
      id: 'leg-project',
      kind: 'decision',
      title: 'Write the modernisation ADR',
      instructions: '<p>The board asks: rewrite Harbour Mutual\'s policy system from scratch in 18 months, or replace it incrementally over about four years? Write the ADR.</p>',
      prompts: [
        { label: 'Context', rows: 3 },
        { label: 'Options', rows: 3 },
        { label: 'Decision and first slice', rows: 3 },
        { label: 'Consequences and risks', rows: 4 }
      ],
      checklist: [
        'Context covers business continuity, key-person risk and undocumented rules.',
        'Options include big-bang rewrite, incremental strangler, and buying a packaged insurance platform.',
        'Decision names a facade, an ACL, and quotes as the first slice.',
        'Consequences include running two systems for years, sync complexity, and a decommission plan with a budget.'
      ],
      model: `<p><b>Context:</b> the policy system runs the whole business, changes take months, and key people retire next year. Insurance cannot stop for a day.</p>
        <p><b>Options:</b> (1) big-bang rewrite: clean, but years without value and a risky cut-over; (2) buy a packaged insurance platform: fast for standard products, heavy customisation for ours; (3) incremental strangler fig.</p>
        <p><b>Decision:</b> strangler fig behind a routing facade, new services behind an anti-corruption layer. First slice: online quotes, in shadow mode for 6 weeks, then switched.</p>
        <p><b>Consequences:</b> value every quarter and a way back at each step. We pay for two systems and data sync for about four years; billing is the hardest slice. Decommissioning is a funded milestone, not an afterthought.</p>`,
      hint: 'Include the "buy" option.'
    }
  });
})();
