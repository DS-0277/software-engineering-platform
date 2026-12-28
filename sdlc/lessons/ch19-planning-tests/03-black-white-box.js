window.LESSONS.push({
  id: 'black-white-box',
  title: 'Black box, white box',
  summary: 'Testing from the outside, from the inside, and the grey area.',
  sections: [
    {
      heading: 'What do you know about the inside?',
      html: `
<ul><li><b>Black box:</b> you only see what goes in and what comes out. Your source is the requirement. That's how customers see it, and so does Elif when she tries out the finished program.</li><li><b>White box:</b> you can see the code. You choose tests so that every way through it is walked at least once. That's how Jonas tests his own function.</li><li><b>Grey box:</b> a bit of both. You use it from outside, but you know that there's a queue behind it, and so you ask: "What if it's full?"</li></ul>
<p>None of them is better. They find <b>different</b> faults.</p>
`
    },
    {
      heading: 'Who finds what?',
      html: `
<div class="tbl"><table><tr><th></th><th>Black box</th><th>White box</th></tr><tr><td>Finds</td><td><b>Missing</b> things: "It says refund, but there isn't one"</td><td><b>Forgotten ways:</b> a line that was never run</td></tr><tr><td>Can't see</td><td>A strange special case for customer number 13</td><td>A requirement that nobody built</td></tr><tr><td>Needs</td><td>Requirements</td><td>The code</td></tr><tr><td>Who</td><td>Tester, client, anybody</td><td>Developer</td></tr></table></div>
<p>A white-box test never finds out that something's missing. There's no line for it. A black-box test hardly finds the line that only happens on 29 February.</p>
`,
      tip: 'First write black-box tests from the requirement, before you know the code. After that, look into the box and add what\'s missing. If you do it the other way round, you test what\'s there, not what should be there.'
    }
  ],
  exercises: [
    {
      id: 'black-white-box-1',
      title: 'The second way',
      instructions: `<p><code>shippingText</code> was tested from outside: small parcel, large parcel, both right. Look into the box. There's a way that nobody has walked, and in it there's a fault. Write a test that walks it, then repair it.</p>`,
      kind: 'code',
      files: {
      'parcel.js': `// text for sending a plant. Fragile plants (with "glass") always go by courier.
function shippingText(parcel) {
  if (parcel.note && parcel.note.includes('glass')) {
    return 'By curier, ' + parcel.cm + ' cm';
  }
  return parcel.cm > 60 ? 'Large parcel, ' + parcel.cm + ' cm' : 'Small parcel, ' + parcel.cm + ' cm';
}`,
      'parcel.test.js': `test('small', () => expect(shippingText({ cm: 20 })).toBe('Small parcel, 20 cm'));
test('large', () => expect(shippingText({ cm: 80 })).toBe('Large parcel, 80 cm'));`
    },
      goals: [
      { t: 'There\'s a third test that walks the way with "glass", and everything\'s green', js: `const r = swap('parcel.js', "parcel.note.includes('glass')", 'false'); return T.length >= 3 && T.every(t => t.ok) && r.some(t => !t.ok);` },
      { t: 'The word is written correctly now: courier', js: `return shippingText({ cm: 30, note: 'in a glass' }) === 'By courier, 30 cm';` }
    ],
      solution: `=== parcel.js
// text for sending a plant. Fragile plants (with "glass") always go by courier.
function shippingText(parcel) {
  if (parcel.note && parcel.note.includes('glass')) {
    return 'By courier, ' + parcel.cm + ' cm';
  }
  return parcel.cm > 60 ? 'Large parcel, ' + parcel.cm + ' cm' : 'Small parcel, ' + parcel.cm + ' cm';
}
=== parcel.test.js
test('small', () => expect(shippingText({ cm: 20 })).toBe('Small parcel, 20 cm'));
test('large', () => expect(shippingText({ cm: 80 })).toBe('Large parcel, 80 cm'));
test('fragile goes by courier', () => expect(shippingText({ cm: 30, note: 'in a glass' })).toBe('By courier, 30 cm'));`
    },
    {
      id: 'black-white-box-2',
      title: 'Black, white or grey?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Black', 'White', 'Grey'],
      items: [
      { text: 'Rosa\'s 20 examples from the requirements, tried out in the app', bucket: 'Black', why: 'Nobody needs the code for that.' },
      { text: '"Line 31 is never run, I need a test for it"', bucket: 'White', why: 'Only with a look into the code.' },
      { text: '"I know that photos go through a queue. I\'ll send 200 at once."', bucket: 'Grey', why: 'From outside, with knowledge.' },
      { text: 'Paul tries out the new version for a morning', bucket: 'Black', why: 'He only sees keys and labels.' },
      { text: 'A test for both sides of each if', bucket: 'White', why: 'Branch coverage.' },
      { text: 'Book in the app, then look in the database', bucket: 'Grey', why: 'Outside in, inside checked.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the source of black-box tests?', options: ['The code', 'The requirements', 'Chance'], answer: 1, explain: 'You compare what comes out with what was agreed.' },
    { q: 'Which faults do white-box tests never find?', options: ['That something is completely missing', 'Forgotten lines', 'Typing errors'], answer: 0, explain: 'There\'s no line that you could walk through for something that\'s missing.' },
    { q: 'What is grey-box testing?', options: ['Testing at dusk', 'Testing without a plan', 'Testing from outside with some knowledge of the inside'], answer: 2, explain: 'For example: "I know there\'s a queue. What if it\'s full?"' }
  ],
  project:
  {
    id: 'black-white-box-p',
    title: 'The same thing, twice',
    instructions: `<p>Take a small device or function: a kettle, a password check, a parking meter.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four black-box tests, only from the instructions', placeholder: '...', rows: 4 }, { label: '2. What do you know (or guess) about the inside?', placeholder: '...', rows: 4 }, { label: '3. Two more tests that only come from this knowledge', placeholder: '...', rows: 4 }, { label: '4. What would nobody find that way?', placeholder: '...', rows: 4 }],
    checklist: ['The first four can be done by somebody who knows nothing', 'The last two would never have occurred to them', 'Every test has an expected result'],
    model: `<p><b>Parking meter, outside:</b> $1 gives 30 minutes. $2 gives an hour. Red key gives the money back. After 8 pm it's free.</p>
<p><b>Inside:</b> it probably has a clock and a box for coins.</p>
<p><b>From that:</b> pay at 23:59. What if the box is full? Night of the change of clocks.</p>
<p><b>Nobody finds:</b> that the town had agreed on 20 minutes for $1.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
