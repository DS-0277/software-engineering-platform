window.LESSONS.push({
  id: 'penetration-fuzz',
  title: 'Penetration and fuzz testing',
  summary: 'Attacking with permission, and feeding in broken data.',
  sections: [
    {
      heading: 'Somebody tries to get in',
      html: `
<p>In a <b>penetration test</b>, a specialist tries to break into your system, as a real attacker would, but <b>with written permission</b>. At the end there's a report: how did I get in, how bad is it, what helps?</p>
<p>Before it begins, there's a paper (the "rules of engagement"):</p>
<ul><li><b>What</b> may be attacked, and what may not?</li><li><b>When,</b> and who's on call?</li><li><b>Which methods</b> are out? (no tricks with employees, no overloading)</li><li><b>What happens to data</b> that they see?</li><li><b>What if they find something really bad?</b> Then they call at once, not in the report.</li></ul>
<p>Without this paper it isn't a test, but a crime. That goes for you too: only attack what belongs to you or what you've been given permission for.</p>
`
    },
    {
      heading: 'Fuzzing: a million bits of nonsense',
      html: `
<p>A <b>fuzzer</b> throws random and half-broken data at a program and waits for it to fall over: cut-off photos, texts with strange characters, numbers with 400 digits. Good fuzzers learn along the way which input opens up new ways through the code.</p>
<p>Fuzzing is worth it wherever something is <b>read</b> that comes from outside: photos, files, addresses, barcodes. At Little Oak: the reader for photo information, and the bookkeeper's file.</p>
`,
      tip: 'Put up a page or a small file (<code>security.txt</code>) that says how to report a hole. Friendly finders exist. Make it easy for them, and thank them.'
    }
  ],
  exercises: [
    {
      id: 'penetration-fuzz-1',
      title: 'A small fuzzer',
      instructions: `<p><code>readLabel</code> reads the text of a barcode: <code>PC-visit-plant</code>, such as <code>PC-77-Fern</code>. It falls over with odd input. In <code>fuzz.js</code> there's a fuzzer: it runs 3,000 broken texts through it and prints the first one that crashes. Repair <code>readLabel</code>: whatever comes, it answers <code>{ ok: true, visit, plant }</code> or <code>{ ok: false }</code>, and never crashes.</p>`,
      kind: 'code',
      files: {
      'label.js': `function readLabel(text) {
  const parts = text.split('-');
  const visit = parseInt(parts[1], 10);
  return { ok: true, visit: visit, plant: parts[2].trim() };
}`,
      'fuzz.js': `// makes broken texts out of a good one: cut off, doubled, characters exchanged. Always the same ones (seed 7).
function fuzz(read, runs) {
  let seed = 7;
  const next = n => (seed = (seed * 48271) % 2147483647) % n;
  const odd = ['', '-', '--', ' ', '€', '0', 'PC', '\\n', '-7', 'NaN', '9'.repeat(40)];
  for (let i = 0; i < runs; i++) {
    let text = 'PC-' + next(99) + '-Fern';
    if (next(2)) text = text.slice(0, next(text.length + 1));
    if (next(2)) { const at = next(text.length + 1); text = text.slice(0, at) + odd[next(odd.length)] + text.slice(at); }
    if (next(40) === 0) text = [null, {}, 77][next(3)];
    let answer;
    try { answer = read(text); } catch (e) { return { input: text, problem: 'crash: ' + e.message }; }
    if (!answer || typeof answer.ok !== 'boolean') return { input: text, problem: 'no proper answer' };
    if (answer.ok && !(Number.isSafeInteger(answer.visit) && answer.visit > 0 && answer.plant)) return { input: text, problem: 'says ok, but: ' + JSON.stringify(answer) };
  }
  return null;
}

test('a good label', () => expect(readLabel('PC-77-Fern')).toEqual({ ok: true, visit: 77, plant: 'Fern' }));
test('3,000 broken labels', () => { const found = fuzz(readLabel, 3000); if (found) throw Error(JSON.stringify(found.input) + ' ' + found.problem); });`
    },
      lock: ['fuzz.js'],
      goals: [
      { t: 'Good labels are read, also when the plant has a dash in its name: <code>PC-5-Hoya-plant</code>', js: `return same(readLabel('PC-77-Fern'), { ok: true, visit: 77, plant: 'Fern' }) && readLabel('PC-5-Hoya-plant').plant === 'Hoya-plant';` },
      { t: 'The fuzzer finds nothing more in 3,000 attempts', js: `return T.length === 2 && T.every(t => t.ok);` }
    ],
      hint: 'A strict pattern does it all at once: <code>/^PC-(\\d{1,9})-(.+)$/</code>. First check that it\'s a text at all. After that: number greater than 0, and the name isn\'t empty after <code>trim()</code>.',
      solution: `=== label.js
function readLabel(text) {
  if (typeof text !== 'string') return { ok: false };
  const match = /^PC-(\\d{1,9})-(.+)$/.exec(text);
  if (!match) return { ok: false };
  const visit = Number(match[1]), plant = match[2].trim();
  return visit > 0 && plant ? { ok: true, visit, plant } : { ok: false };
}`
    },
    {
      id: 'penetration-fuzz-2',
      title: 'Allowed or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Allowed', 'Not'],
      items: [
      { text: 'Trying to get into your own test system', bucket: 'Allowed', why: 'It\'s yours.' },
      { text: 'Changing the number in the address of your bank, out of curiosity', bucket: 'Not', why: 'Already the first step is too much.' },
      { text: 'A bug bounty programme, exactly within its rules', bucket: 'Allowed', why: 'That\'s a written permission.' },
      { text: 'Trying out the page of a friend\'s shop as a surprise', bucket: 'Not', why: 'Ask first, in writing.' },
      { text: 'Fuzzing your own function on your laptop', bucket: 'Allowed', why: 'Of course.' },
      { text: '"I found a hole and downloaded 1,000 records as proof"', bucket: 'Not', why: 'One picture would have been enough.' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes a penetration test a test and not a crime?', options: ['Written permission with clear rules', 'A good intention', 'That nothing gets broken'], answer: 0, explain: 'What, when, how, and what happens afterwards.' },
    { q: 'What does a fuzzer do?', options: ['It dusts the server', 'It feeds in masses of broken data and waits for something to fall over', 'It guesses passwords'], answer: 1, explain: 'Worth it where something from outside is read.' },
    { q: 'The tester finds that all photos are open. When do you want to know?', options: ['In the report, in two weeks', 'Never', 'At once, by telephone'], answer: 2, explain: 'That\'s why there\'s a number in the paper.' }
  ],
  project:
  {
    id: 'penetration-fuzz-p',
    title: 'Rules for an attack',
    instructions: `<p>Write the paper for a penetration test of your own product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What may be attacked, what not?', placeholder: '...', rows: 4 }, { label: '2. When, and who can be reached?', placeholder: '...', rows: 4 }, { label: '3. What\'s forbidden?', placeholder: '...', rows: 4 }, { label: '4. What happens with data and serious finds?', placeholder: '...', rows: 4 }, { label: '5. Where in your product would fuzzing be worth it?', placeholder: '...', rows: 4 }],
    checklist: ['The owner has agreed in writing', 'Live system and outside services are dealt with', 'There\'s a number for emergencies'],
    model: `<p><b>May:</b> the test page of the tool library. <b>Not:</b> the live page, the emails of the host.</p>
<p><b>When:</b> 3 to 5 March, Tom's phone.</p>
<p><b>Forbidden:</b> overloading, guessing members' passwords, calling Ana and pretending.</p>
<p><b>Data:</b> only invented ones there. Serious finds: call at once.</p>
<p><b>Fuzzing:</b> the import of the member list from a table.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
