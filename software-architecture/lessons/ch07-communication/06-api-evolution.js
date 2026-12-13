(function () {
  window.LESSONS.push({
    id: 'api-evolution',
    title: 'API Evolution and Contracts',
    summary: 'An API is a promise to code you do not control. Evolving it without breaking clients takes additive changes, a clear rule for what counts as breaking, versioning when you must, and tests that check the promises automatically.',
    sections: [
      {
        heading: 'You cannot update every client',
        html: `
          <p>Inside one codebase you can rename a field and fix every caller in the same commit. Across an API you cannot: phone apps stay installed for years, partners deploy on their own schedule, other teams have other priorities. So the rule is: <b>old clients must keep working</b>.</p>`
      },
      {
        heading: 'Breaking or not?',
        html: `
          <p><b>Usually safe (additive):</b> adding an optional request field, adding a response field, adding a new endpoint, adding a new optional query parameter.</p>
          <p><b>Breaking:</b> removing or renaming a field, changing a field\'s type or meaning, making an optional field required, changing a status code or error format, adding a value to an enum that clients switch on without a default case.</p>
          <p>Clients help by being <b>tolerant readers</b>: ignore fields they do not know, and do not fail on new enum values.</p>`
      },
      {
        heading: 'Roll out a change',
        html: '<p>Pick a change to the order API and see which of its clients break. Then try the safe way: add, migrate, then remove.</p>'
      },
      {
        heading: 'Versioning and deprecation',
        html: `
          <p>When a breaking change is truly needed, publish a <b>new version</b> next to the old one: in the URL (<code>/v2/orders</code>), a header, or a new gRPC package. Then:</p>
          <ol>
            <li>Announce the old version\'s <b>deprecation</b> with a date, and mark responses (for example a <code>Deprecation</code> header).</li>
            <li>Measure who still calls it; contact them.</li>
            <li>Remove it only when usage is (close to) zero, or the date has passed.</li>
          </ol>
          <p>The safest path avoids versions entirely: <b>expand, migrate, contract</b>. Add the new field, move clients to it, and remove the old one later.</p>`
      },
      {
        heading: 'Consumer-driven contract tests',
        html: `
          <p>A <b>contract test</b> turns "what each client relies on" into an automated check. Each consumer writes down the requests it sends and the fields it reads; the provider\'s pipeline runs all those contracts and <b>fails the build</b> if a change would break one. You learn about a breaking change before deploying it, not from an outage.</p>`,
        tip: 'Track which clients call which endpoints and fields. You cannot safely remove what you cannot see being used.'
      }
    ],
    mistakes: [
      'Renaming a field "because the new name is nicer".',
      'Making an optional field required in a minor release.',
      'Clients that crash on unknown fields or enum values.',
      'Removing an old version without measuring who still uses it.',
      'A new version for every small change.'
    ],
    recap: [
      'Old clients must keep working.',
      'Additive changes are safe; removing, renaming and retyping break.',
      'Expand, migrate, contract before reaching for a new version.',
      'Deprecate with a date, measure usage, then remove.',
      'Consumer-driven contract tests catch breaks in the pipeline.'
    ],
    exercises: [
      {
        id: 'ev-break',
        kind: 'scenario',
        type: 'sort',
        title: 'Is this change breaking?',
        instructions: '<p>For an order API used by phone apps and partners, sort each change.</p>',
        buckets: ['Safe', 'Breaking'],
        items: [
          { text: 'Add a new optional field "giftMessage" to the order response', bucket: 'Safe', why: 'Tolerant readers ignore it.' },
          { text: 'Rename "total" to "totalAmount"', bucket: 'Breaking', why: 'Old clients read "total".' },
          { text: 'Change "price" from a number to a string', bucket: 'Breaking', why: 'Type change.' },
          { text: 'Add a new endpoint GET /orders/{id}/receipt', bucket: 'Safe', why: 'Nobody depends on it yet.' },
          { text: 'Make the optional "phone" field required when creating an order', bucket: 'Breaking', why: 'Old clients do not send it.' },
          { text: 'Return 422 instead of 400 for validation errors', bucket: 'Breaking', why: 'Clients may check the code.' }
        ],
        hint: 'Would a client written last year still work unchanged?'
      },
      {
        id: 'ev-order',
        kind: 'scenario',
        type: 'order',
        title: 'Rename a field safely',
        instructions: '<p>You want to replace <code>total</code> with <code>totalAmount</code>. Put the steps in order.</p>',
        items: ['Add totalAmount to responses, keeping total', 'Update your own clients and tell partners to read totalAmount', 'Mark total as deprecated with a removal date', 'Measure until almost nobody reads total', 'Remove total'],
        hint: 'Expand, migrate, contract.'
      },
      {
        id: 'ev-check',
        title: 'Find breaking changes',
        instructions: `<p>Write <code>breaking(oldFields, newFields)</code>. Each is an object from field name to type (for example <code>{ id: 'string', total: 'number' }</code>). Return a sorted array of messages: <code>'removed: NAME'</code> for every field that disappeared and <code>'changed: NAME'</code> for every field whose type changed. Added fields are fine.</p>`,
        starter: `function breaking(oldFields, newFields) {
  // your code here
}

console.log(breaking({ id: 'string', total: 'number', note: 'string' }, { id: 'string', total: 'string', extra: 'boolean' }));`,
        solution: `function breaking(oldFields, newFields) {
  const out = [];
  for (const name of Object.keys(oldFields)) {
    if (!(name in newFields)) out.push('removed: ' + name);
    else if (newFields[name] !== oldFields[name]) out.push('changed: ' + name);
  }
  return out.sort();
}

console.log(breaking({ id: 'string', total: 'number', note: 'string' }, { id: 'string', total: 'string', extra: 'boolean' }));`,
        tests: `
          test('no changes', () => assertEqual(breaking({ a: 'string' }, { a: 'string' }), []));
          test('additions are fine', () => assertEqual(breaking({ a: 'string' }, { a: 'string', b: 'number' }), []));
          test('removed and changed', () => assertEqual(breaking({ id: 'string', total: 'number', note: 'string' }, { id: 'string', total: 'string', extra: 'boolean' }), ['changed: total', 'removed: note']));
        `,
        hint: 'Loop over the old fields only.'
      }
    ],
    quiz: [
      { q: 'Which change is usually safe?', options: ['Removing a field', 'Adding an optional response field', 'Changing a type', 'Renaming an endpoint'], answer: 1, explain: 'Additive.' },
      { q: 'What is a tolerant reader?', options: ['A forgiving code reviewer', 'A client that ignores unknown fields and values', 'A logging tool', 'A cache'], answer: 1, explain: 'It makes additive changes safe.' },
      { q: '"Expand, migrate, contract" means…', options: ['Scale up, then down', 'Add the new form, move clients, then remove the old', 'Compress payloads', 'Shard data'], answer: 1, explain: 'Avoids a new version.' },
      { q: 'What does a consumer-driven contract test do?', options: ['Load-tests the API', 'Fails the provider\'s build if a change breaks what a consumer relies on', 'Signs a legal contract', 'Generates docs'], answer: 1, explain: 'Breaks found before deployment.' },
      { q: 'Before removing an old API version you should…', options: ['Just remove it', 'Announce a date and measure that usage has dropped', 'Rename it', 'Double its rate limit'], answer: 1, explain: 'Deprecate and measure.' }
    ],
    project: {
      id: 'ev-project',
      kind: 'decision',
      title: 'Change the meaning of "price"',
      instructions: `<p>A product API returns <code>price</code> as a number in dollars, without tax. The business is going international: prices must include a currency and may include tax. Phone apps from two years ago and 30 partners use the API.</p>`,
      prompts: [
        { label: 'The new shape of the response', rows: 3 },
        { label: 'The rollout plan, step by step', rows: 4 },
        { label: 'How you will know it is safe to remove the old field', rows: 2 }
      ],
      checklist: [
        'Keeps the old price field unchanged; adds a new structured field (amount, currency, taxIncluded).',
        'Expand, migrate, contract, with a deprecation date and header.',
        'Measures which clients still read the old field (logs, contract tests, partner outreach).',
        'Mentions that old phone apps may never update, so the old field may live a long time.'
      ],
      model: `<p><b>Shape:</b> keep <code>price</code> (USD, no tax) as it is; add <code>priceInfo: { amount: "19.99", currency: "EUR", taxIncluded: true }</code>, with the amount as a string to avoid rounding errors.</p>
        <p><b>Rollout:</b> add <code>priceInfo</code>; update own apps; publish docs and a deprecation date for <code>price</code> with a Deprecation header; add contract tests with partners; track usage per client.</p>
        <p><b>Removal:</b> when partner usage reaches zero and fewer than (say) 0.5% of app requests come from old versions. Old app versions may need a forced-update screen first.</p>`,
      hint: 'Do not change what "price" means; add something new.'
    }
  });
})();
