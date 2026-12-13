(function () {
  window.LESSONS.push({
    id: 'plugin-platform',
    title: 'Case Study: A Plug-in Platform',
    summary: 'A design tool wants outside developers to build extensions for it. We apply the microkernel style: a small stable core, a versioned plug-in contract, sandboxing so one bad plug-in cannot hurt users, and a marketplace around it.',
    sections: [
      {
        heading: 'Context and drivers',
        html: `
          <p><b>Sketchbook</b> is a browser-based design tool with 2 million users. Customers keep asking for features the team will never build: exports to niche formats, icon libraries, translation, accessibility checkers. The company wants <b>outside developers</b> to build these as plug-ins, and to run a marketplace that takes a share of paid plug-ins.</p>
          <p>Drivers: <b>extensibility</b> by people you do not control, <b>safety</b> (a plug-in must never steal a user\'s files or crash the editor), <b>stability</b> (plug-ins built today must work for years), and performance (the editor must stay smooth).</p>`
      },
      {
        heading: 'Microkernel: core plus plug-ins',
        html: `
          <p>From chapter 4: a <b>microkernel</b> architecture has a minimal <b>core</b> and many <b>plug-ins</b> that extend it through a defined <b>contract</b>. The core owns the document model, rendering, undo, saving and permissions. Plug-ins only touch the document through the plug-in API, which the core can check and limit.</p>`
      },
      {
        heading: 'Add and remove plug-ins',
        html: '<p>Install plug-ins into the editor and watch what each one is allowed to do, how much it costs at start-up, and what happens when one misbehaves.</p>'
      },
      {
        heading: 'The contract is the product',
        html: `
          <ul>
            <li><b>Narrow and versioned:</b> plug-ins declare <code>apiVersion: 2</code>. The core supports at least the current and previous major versions, with deprecation warnings a year ahead.</li>
            <li><b>Manifest and permissions:</b> each plug-in declares what it needs ("read selection", "network access to api.translate.example"). Users see and approve this list on install.</li>
            <li><b>Events and commands:</b> plug-ins react to events (selection changed) and register commands (menu items), so the core decides when they run.</li>
            <li><b>No private access:</b> plug-ins never reach core internals. If they could, every internal change would break someone.</li>
          </ul>`,
        tip: 'Use your own plug-in API to build some of your own features. If the API is too weak for you, it is too weak for others.'
      },
      {
        heading: 'Sandboxing, review and the marketplace',
        html: `
          <ul>
            <li><b>Sandbox:</b> each plug-in runs in an isolated environment (for example a separate iframe or worker) with no direct access to the page, cookies or other plug-ins; every call crosses a message boundary the core checks.</li>
            <li><b>Budgets:</b> time and memory limits per plug-in; a plug-in that hangs is stopped, not the editor.</li>
            <li><b>Review and signing:</b> automated scans and human review before publishing; signed packages so updates cannot be swapped.</li>
            <li><b>Marketplace services:</b> search, ratings, payments and payouts, kill-switch for a malicious plug-in. These are ordinary services around the core, not part of it.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Letting plug-ins call core internals, so the core can never change.',
      'Running plug-in code with the same rights as the core.',
      'Breaking the plug-in API without versioning or a deprecation period.',
      'No way to disable a malicious plug-in for all users at once.',
      'A core that keeps growing until it is no longer "micro".'
    ],
    recap: [
      'Microkernel: a small stable core, extended by plug-ins through a contract.',
      'The contract must be narrow, versioned and permission-based.',
      'Sandbox plug-ins with budgets so one cannot harm users or the editor.',
      'Review, sign and be able to kill plug-ins; run the marketplace as normal services.'
    ],
    exercises: [
      {
        id: 'plg-where',
        kind: 'scenario',
        type: 'sort',
        title: 'Core or plug-in?',
        instructions: '<p>Where should each feature live?</p>',
        buckets: ['Core', 'Plug-in'],
        items: [
          { text: 'Undo and redo', bucket: 'Core', why: 'Every change must go through it, including plug-ins\' changes.' },
          { text: 'Export to an old printing format used by 200 customers', bucket: 'Plug-in', why: 'Niche and optional.' },
          { text: 'Permission checks for what plug-ins may do', bucket: 'Core', why: 'Security must not be optional.' },
          { text: 'An icon library from a design studio', bucket: 'Plug-in', why: 'Third-party content.' },
          { text: 'Saving and loading documents', bucket: 'Core', why: 'The heart of the product.' },
          { text: 'Machine translation of text layers', bucket: 'Plug-in', why: 'Optional, external service.' }
        ],
        hint: 'Would the product be broken or unsafe without it?'
      },
      {
        id: 'plg-version',
        title: 'Which plug-ins can load?',
        instructions: `<p>The core supports plug-in API major versions listed in <code>supported</code> (for example <code>[2, 3]</code>). Each plug-in has <code>{ name, apiVersion, permissions }</code>. Write <code>loadable(plugins, supported, allowed)</code> returning the names of plug-ins whose <code>apiVersion</code> is supported <b>and</b> whose every permission is in <code>allowed</code> (the permissions the user approved).</p>`,
        starter: `function loadable(plugins, supported, allowed) {
  // your code here
}

console.log(loadable(
  [{ name: 'Icons', apiVersion: 3, permissions: ['insert'] }, { name: 'OldExport', apiVersion: 1, permissions: ['read'] }],
  [2, 3], ['read', 'insert']
));`,
        solution: `function loadable(plugins, supported, allowed) {
  return plugins
    .filter(p => supported.includes(p.apiVersion))
    .filter(p => p.permissions.every(x => allowed.includes(x)))
    .map(p => p.name);
}

console.log(loadable(
  [{ name: 'Icons', apiVersion: 3, permissions: ['insert'] }, { name: 'OldExport', apiVersion: 1, permissions: ['read'] }],
  [2, 3], ['read', 'insert']
));`,
        tests: `
          test('unsupported version is skipped', () => assertEqual(loadable([{ name: 'A', apiVersion: 1, permissions: [] }], [2, 3], []), []));
          test('missing permission is skipped', () => assertEqual(loadable([{ name: 'B', apiVersion: 3, permissions: ['network'] }], [3], ['read']), []));
          test('good plug-ins load in order', () => assertEqual(loadable([{ name: 'C', apiVersion: 2, permissions: ['read'] }, { name: 'D', apiVersion: 3, permissions: [] }], [2, 3], ['read']), ['C', 'D']));
        `,
        hint: 'Two filters, then map to names.'
      }
    ],
    quiz: [
      { q: 'In a microkernel architecture, plug-ins should…', options: ['Call core internals directly', 'Use only the defined plug-in contract', 'Share the core database', 'Replace the core'], answer: 1, explain: 'The contract protects both sides.' },
      { q: 'Why version the plug-in API?', options: ['Marketing', 'So old plug-ins keep working while the API evolves', 'It is faster', 'Browsers require it'], answer: 1, explain: 'Stability for third parties.' },
      { q: 'A plug-in manifest lists permissions so that…', options: ['It loads faster', 'Users can see and approve what it may do, and the core can enforce it', 'It looks professional', 'It can skip review'], answer: 1, explain: 'Least privilege.' },
      { q: 'What should happen when a plug-in hangs?', options: ['The editor freezes', 'Its time budget runs out and the core stops it', 'The user restarts the computer', 'Nothing'], answer: 1, explain: 'Sandbox plus budgets.' },
      { q: 'A kill-switch in the marketplace is for…', options: ['Ending subscriptions', 'Disabling a malicious plug-in for every user quickly', 'Deleting reviews', 'Testing'], answer: 1, explain: 'Response to abuse.' }
    ],
    project: {
      id: 'plg-project',
      kind: 'decision',
      title: 'Design the plug-in contract',
      instructions: '<p>Write the key decisions for Sketchbook\'s plug-in platform as a short ADR.</p>',
      prompts: [
        { label: 'What the core owns, and what plug-ins may do', rows: 3 },
        { label: 'Contract: versioning, manifest and permissions', rows: 3 },
        { label: 'Isolation and safety', rows: 3 },
        { label: 'Consequences', rows: 3 }
      ],
      checklist: [
        'The core owns the document model, rendering, undo, saving and permissions.',
        'Versioned API with a support window and deprecation notice.',
        'Manifest with declared permissions approved by the user.',
        'Sandboxed execution with time and memory budgets, signing, review and a kill-switch.',
        'Consequences include the cost of supporting old API versions and slower feature access for plug-ins.'
      ],
      model: `<p><b>Core:</b> document model, rendering, undo, saving, permissions. Plug-ins read and change the document only through the API, register commands and listen to events.</p>
        <p><b>Contract:</b> semantic versioning; two major versions supported at once; deprecations announced 12 months ahead. A manifest declares permissions (read, insert, network to named hosts) shown on install.</p>
        <p><b>Safety:</b> each plug-in in its own sandboxed iframe, talking to the core by messages; 50 ms per call and 200 MB memory budgets; signed packages; automated scans plus review; a remote kill-switch.</p>
        <p><b>Consequences:</b> we can change the core freely behind the API; supporting two API versions costs effort; some powerful plug-ins are impossible by design, which we accept for safety.</p>`,
      hint: 'Think as both a plug-in author and a security reviewer.'
    }
  });
})();
