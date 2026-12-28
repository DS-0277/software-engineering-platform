window.LESSONS.push({
  id: 'moving-stacks',
  title: 'Moving to a new stack',
  summary: 'Replace it wall by wall, or build it all anew?',
  sections: [
    {
      heading: '"Let\'s just rewrite it"',
      html: `
<p>Every developer knows this feeling. The old program is ugly, the new one would be so beautiful. And it's nearly always underestimated. The old one contains ten years of small decisions: the box of 12, the holiday in August, the customer with two addresses. Nobody wrote them down. During the rewrite, the old one also has to carry on and be changed. You're chasing a train.</p>
<p>The other way has a lovely name: the <b>strangler fig</b> pattern (Martin Fowler), after a plant that slowly grows around a tree. You put a <b>door</b> in front of the old system. Behind it, one part after the other moves to the new system. Those outside notice nothing. In the end, the old one is empty and is switched off.</p>
`
    },
    {
      heading: 'When a rewrite is right after all',
      html: `
<ul><li>It's small enough to be finished in a few weeks</li><li>The old technology can't be run any more at all</li><li>It should do something quite different, not the same thing more prettily</li><li>Nobody needs the old one in the meantime</li></ul>
<p>And even then: build the hardest thing first, not the prettiest.</p>
`
    },
    {
      heading: 'Moving data',
      html: `
<p>Data are heavier than code. A move goes like this:</p>
<ol><li><b>Look at them.</b> There's always something odd: orders from the year 1900, three "Mill Lane"</li><li><b>Write a program</b> for the move, not by hand. It'll run twenty times</li><li><b>Rehearse</b> with a copy, measure the time</li><li><b>Count and compare:</b> number, sums, spot checks by people who know the data</li><li><b>For a while, both:</b> new writes, old can still be read</li><li><b>Keep the old one</b>, readable, for as long as the law and the bookkeeper want it</li></ol>
`,
      tip: 'Begin with a part that\'s important enough for somebody to be happy about it, and small enough to be finished in three weeks. Not the most important part, and not the most harmless one.'
    }
  ],
  exercises: [
    {
      id: 'moving-stacks-1',
      title: 'Year two of the great rewrite',
      instructions: `<p>"90% are finished." They've been saying that for five months. The old one has 14 new features in the meantime.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Forbid changes to the old one', why: 'Omar needs the new tax rate on 1 January.' },
      { text: 'Rewrite the rewrite', why: 'With an even newer framework.' },
      { text: 'Carry on, we\'re nearly there', why: 'The last 10% are the ones that nobody had written down.' },
      { text: 'Stop and ask: which part could go live next month, behind a door, beside the old one?', why: 'From a big day that never comes to small days that do.' }
    ],
      answer: 3
    },
    {
      id: 'moving-stacks-2',
      title: 'The door',
      instructions: `<p>Build the door for Omar's program. Orders that the new system can already do go to <code>newSystem</code>, all the others to <code>oldSystem</code>. If the new one fails, the old one helps out, and it's written down.</p>`,
      kind: 'code',
      files: {
      'systems.js': `const log = [];
function oldSystem(req) { return 'old:' + req.kind + ':' + req.id; }
function newSystem(req) {
  if (req.id === 13) throw new Error('new system stumbled');
  return 'new:' + req.kind + ':' + req.id;
}`,
      'door.js': `const MOVED = ['order'];   // what has already moved
function door(req) {
  return oldSystem(req);
}`,
      'door.test.js': `test('bills are still in the old system', () => {
  expect(door({ kind: 'bill', id: 1 })).toBe('old:bill:1');
});`
    },
      lock: ['systems.js'],
      goals: [
      { t: 'Orders go to the new system, bills to the old one', js: `return door({ kind: 'order', id: 7 }) === 'new:order:7' && door({ kind: 'bill', id: 7 }) === 'old:bill:7';` },
      { t: 'If the new one stumbles, the old one helps out, and there\'s a line in <code>log</code>', js: `log.length = 0; const r = door({ kind: 'order', id: 13 }); return r === 'old:order:13' && log.length === 1;` },
      { t: 'To move the bills, one word in <code>MOVED</code> is enough', js: `MOVED.push('bill'); const r = door({ kind: 'bill', id: 8 }); MOVED.pop(); return r === 'new:bill:8';` }
    ],
      hint: '<code>if (MOVED.includes(req.kind))</code>, then <code>try { return newSystem(req); } catch (e) { log.push(e.message); }</code>. At the very end, the old one.',
      solution: `=== door.js
const MOVED = ['order'];   // what has already moved
function door(req) {
  if (MOVED.includes(req.kind)) {
    try { return newSystem(req); } catch (e) { log.push(e.message); }
  }
  return oldSystem(req);
}`
    }
  ],
  quiz: [
    { q: 'What\'s the idea of the strangler fig pattern?', options: ['The new system takes over part by part behind a door, until the old one is empty', 'The old system is switched off as quickly as possible', 'Two teams compete'], answer: 0, explain: 'After each part, you could stop, and everything would run.' },
    { q: 'Why are great rewrites nearly always underestimated?', options: ['Because developers are slow', 'Because new languages are difficult', 'Because the old system contains many small decisions that nobody wrote down'], answer: 2, explain: 'And it keeps changing in the meantime.' },
    { q: 'How do you check that data have moved correctly?', options: ['By looking at the first line', 'By comparing numbers and sums, and letting people who know the data check samples', 'By asking the program whether it worked'], answer: 1, explain: 'Number, sums, samples.' }
  ],
  project:
  {
    id: 'moving-stacks-p',
    title: 'Wall by wall',
    instructions: `<p>Plan how something old could be replaced in slices.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s to be replaced, and why now?', placeholder: '...', rows: 4 }, { label: '2. Where would the door be?', placeholder: '...', rows: 4 }, { label: '3. Four slices, in order. Why\'s the first one first?', placeholder: '...', rows: 4 }, { label: '4. How do the data move, and how do you compare?', placeholder: '...', rows: 4 }, { label: '5. When\'s the old one switched off, and who decides?', placeholder: '...', rows: 4 }],
    checklist: ['After every slice, people have something from it', 'After every slice, you could stop', 'The old data can still be read'],
    model: `<p><b>What:</b> the old spreadsheet with the members. Three people have a copy, all different.</p>
<p><b>Door:</b> the page for searching. It looks in the new list first, then in the old one.</p>
<p><b>Slices:</b> names and telephone, because Ana needs that daily. Then fees. Then loans. Then the old notes.</p>
<p><b>Data:</b> a small program. Compare: number of members, sum of the fees, ten people by hand.</p>
<p><b>Off:</b> when nobody has opened the old one for four weeks. Ana decides. A printout goes into the folder.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
