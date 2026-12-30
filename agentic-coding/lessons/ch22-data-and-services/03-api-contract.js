window.LESSONS.push({
  id: 'api-contract',
  title: 'An API contract first',
  summary: 'An agreement that both sides build against.',
  sections: [
    {
      heading: 'What the page asks and what the server answers',
      html: `
<p>A web page and a server talk to each other through an <i>API</i>: addresses, questions, answers. If you have both built without an agreement, you know what happens (Lesson 17.2). So the <b>contract</b> is written first, and both sides are tested against it.</p>
`,
      examples: [
        { caption: 'A contract, in the usual form (OpenAPI, shortened)', noRun: true, lang: 'yaml', code: `/orders:
  post:
    body:
      phone: string, 6 to 15 digits
      lines: list of { product: id, qty: whole number from 1 }
    answers:
      201: { id, total }          # total in cents
      400: { error, field }       # which field is wrong?
      409: { error: "closed" }    # after Friday 18:00` }
      ]
    },
    {
      heading: 'What a contract needs',
      html: `
<ul><li><b>The good answer and all the bad ones.</b> Agents build the good one by themselves. Ask: "Which errors can there be, and what does the page do with each one?"</li><li><b>Units in the name or beside it.</b> <code>total</code> in cents or dollars?</li><li><b>Examples.</b> A real one says more than the type</li><li><b>Checked, not only written.</b> A test sends the examples to the server and compares. From then on, no agent can depart from it without being noticed</li><li><b>Changes are announced.</b> Adding a field is harmless. Renaming one or making one compulsory breaks everybody who doesn't know about it</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'api-contract-1',
      title: 'The contract checker',
      instructions: `<p>Write <code>check(contract, answer)</code>: it compares a server's answer with the contract and returns a list of deviations. An agent is supposed to be able to repair something with each line.</p>`,
      kind: 'code',
      files: {
      'contract.js': `// what POST /orders answers with 201
const created = { id: 'number', total: 'number', status: ['open', 'paid'], note: 'string?' };

// returns a list of deviations; empty means: all is well
function check(contract, answer) {
  return [];
}

console.log(check(created, { id: 7, total: '840', status: 'new' }));`
    },
      goals: [
      { t: 'A correct answer has no deviations, the note may be missing (<code>?</code>)', js: `return check(created, { id: 7, total: 840, status: 'open' }).length === 0 && check(created, { id: 7, total: 840, status: 'paid', note: 'ring twice' }).length === 0 && check(created, {}).length > 0;` },
      { t: 'A missing field and a wrong type are named, with the field', js: `const d = check(created, { id: '7', status: 'open' }); return d.length === 2 && d.some(x => /total/.test(x)) && d.some(x => /\\bid\\b/.test(x) && /number/.test(x));` },
      { t: 'A value that isn\'t on the list is named, together with what\'s allowed', js: `const d = check(created, { id: 7, total: 840, status: 'new' }); return d.length === 1 && /status/.test(d[0]) && /open/.test(d[0]) && /paid/.test(d[0]);` },
      { t: 'A field that isn\'t in the contract is noticed', js: `const d = check(created, { id: 7, total: 840, status: 'open', secret: 'x' }); return d.length === 1 && /secret/.test(d[0]);` }
    ],
      done: 'Now "status: new" comes to light in the test and not on Saturday.',
      hint: 'Go through <code>Object.entries(contract)</code>: a type ending in <code>?</code> may be missing, <code>Array.isArray(type)</code> is a list of allowed values. Then once through the keys of the answer.',
      solution: `=== contract.js
// what POST /orders answers with 201
const created = { id: 'number', total: 'number', status: ['open', 'paid'], note: 'string?' };

// returns a list of deviations; empty means: all is well
function check(contract, answer) {
  const found = [];
  for (const [field, rule] of Object.entries(contract)) {
    const list = Array.isArray(rule);
    const optional = !list && rule.endsWith('?');
    const type = list ? null : rule.replace('?', '');
    if (!(field in answer)) {
      if (!optional) found.push(\`\${field} is missing\`);
    } else if (list && !rule.includes(answer[field])) {
      found.push(\`\${field} is "\${answer[field]}", allowed: \${rule.join(', ')}\`);
    } else if (!list && typeof answer[field] !== type) {
      found.push(\`\${field} should be a \${type}, it is a \${typeof answer[field]}\`);
    }
  }
  for (const field of Object.keys(answer)) {
    if (!(field in contract)) found.push(\`\${field} isn't in the contract\`);
  }
  return found;
}

console.log(check(created, { id: 7, total: '840', status: 'new' }));`
    }
  ],
  quiz: [
    { q: 'What does an agent often forget in a contract?', options: ['The good answer, because it seems too obvious to write down', 'The bad answers, and what\'s to happen with them', 'The address'], answer: 1, explain: 'So ask for them expressly.' },
    { q: 'Which change breaks nobody?', options: ['An additional field in the answer that may be missing', 'A renamed field', 'An optional field becomes compulsory'], answer: 0, explain: 'Whoever doesn\'t know it simply ignores it.' },
    { q: 'What makes a contract reliable?', options: ['That it\'s long', 'That everybody has read it', 'That a test compares the real answers with it'], answer: 2, explain: 'Otherwise, it\'s soon only a wish.' }
  ],
  project:
  {
    id: 'api-contract-p',
    title: 'One contract',
    instructions: `<p>Write the contract for one connection in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Address and question', placeholder: '...', rows: 4 }, { label: '2. The good answer, with an example', placeholder: '...', rows: 4 }, { label: '3. All the bad ones, and what the page does with each', placeholder: '...', rows: 4 }, { label: '4. Units', placeholder: '...', rows: 4 }, { label: '5. How is it checked?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a test that notices a deviation', 'Each error has a consequence on the page'],
    model: `<p><b>Address:</b> GET /api/concerts?year=2027</p>
<p><b>Good:</b> <code>[{ id, title, start: "2027-03-12T19:30", hall }]</code></p>
<p><b>Bad:</b> 400 for a wrong year (page: shows this year), 503 (page: "Try again").</p>
<p><b>Units:</b> time in local time, without a zone, because all concerts are here.</p>
<p><b>Checked:</b> a test fetches 2026 and compares each entry.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
