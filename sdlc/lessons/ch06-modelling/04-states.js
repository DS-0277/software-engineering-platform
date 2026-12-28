window.LESSONS.push({
  id: 'states',
  title: 'States',
  summary: 'What a booking can become, and what it cannot.',
  sections: [
    {
      heading: 'A thing with a life',
      html: `
<p>A booking isn't always the same. It's requested, paid, moved, cancelled, visited. Each of these is a <b>state</b>. What's allowed depends on the state: you can cancel a paid booking, but not one that has already taken place.</p>
<p>A <b>state diagram</b> shows three things: the states, the <b>events</b> that lead from one to the next, and, at least as important, <b>what's missing</b>: no line from "cancelled" to "visited".</p>
`
    },
    {
      heading: 'Why it helps so much',
      html: `
<p>Without a state diagram, a booking often has several switches: <code>paid: true</code>, <code>cancelled: true</code>, <code>visited: true</code>. That makes eight combinations, and five of them are nonsense. What does "cancelled and visited" mean?</p>
<p>With <b>one</b> state instead of three switches, nonsense can't even be stored. That's one of the cheapest ways to avoid faults.</p>
`,
      examples: [
        { caption: 'Two ways of writing down the same booking', noRun: true, lang: 'js', code: `// eight combinations, some of them nonsense
const a = { paid: true, cancelled: true, visited: true };

// one state, always clear
const b = { state: 'cancelled', refunded: true };` }
      ]
    },
    {
      heading: 'How to find the states',
      html: `
<p>Ask Paul: "How do you notice what's going on with a booking? Where does it lie, which colour is the sticker?" Often there are boxes, colours and piles. These <b>are</b> the states.</p>
<p>And ask for every state: how does one get in? How does one get out? What happens if it stays there for ever? A booking that has been "waiting for payment" for three weeks blocks a time that nobody uses.</p>
`,
      tip: 'For every state, ask about time: "And if nothing happens for a day?" Somebody has to tidy up.'
    }
  ],
  exercises: [
    {
      id: 'states-1',
      title: 'Allowed?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Allowed', 'Not allowed'],
      items: [
      { text: 'From "waiting for payment" to "paid"', bucket: 'Allowed', why: 'The money has arrived.' },
      { text: 'From "cancelled" to "visited"', bucket: 'Not allowed', why: 'Then something is wrong at the desk.' },
      { text: 'From "waiting for payment" to "expired"', bucket: 'Allowed', why: 'After 15 minutes the time is free again.' },
      { text: 'From "visited" to "cancelled"', bucket: 'Not allowed', why: 'You can\'t cancel yesterday.' },
      { text: 'From "paid" to "cancelled"', bucket: 'Allowed', why: 'With the rule of 24 hours.' },
      { text: 'From "expired" to "paid", without looking whether the time is still free', bucket: 'Not allowed', why: 'Somebody else may have it by now.' }
    ]
    },
    {
      id: 'states-2',
      title: 'One state instead of three switches',
      instructions: `<p>Write <code>next(state, event)</code>. It gives the new state, or throws an error if the event isn't allowed. The allowed ways are:</p>
<ul><li><code>waiting</code> with <code>pay</code> becomes <code>paid</code>, with <code>timeout</code> becomes <code>expired</code></li><li><code>paid</code> with <code>cancel</code> becomes <code>cancelled</code>, with <code>arrive</code> becomes <code>visited</code></li></ul>
<p>Everything else throws an error.</p>`,
      kind: 'code',
      files: {
      'booking.js': `const WAYS = {
  waiting: { pay: 'paid' }
};

function next(state, event) {
  return WAYS[state][event];
}`,
      'try.js': `console.log(next('waiting', 'pay'));`
    },
      goals: [
      { t: 'The four allowed ways work', js: `return next('waiting','pay')==='paid' && next('waiting','timeout')==='expired' && next('paid','cancel')==='cancelled' && next('paid','arrive')==='visited';` },
      { t: 'Whatever isn\'t allowed throws an error', js: `return !!throws(()=>next('cancelled','arrive')) && !!throws(()=>next('visited','cancel')) && !!throws(()=>next('waiting','arrive')) && !!throws(()=>next('expired','pay'));` },
      { t: 'The error names the state and the event', js: `const e=throws(()=>next('visited','cancel')); return !!e && /visited/.test(e.message) && /cancel/.test(e.message);` }
    ],
      hint: 'Fill in the table first. Then: <code>const to = (WAYS[state] || {})[event];</code> and, if there\'s none, <code>throw new Error(...)</code> with both names in it.',
      solution: `=== booking.js
const WAYS = {
  waiting: { pay: 'paid', timeout: 'expired' },
  paid: { cancel: 'cancelled', arrive: 'visited' }
};

function next(state, event) {
  const to = (WAYS[state] || {})[event];
  if (!to) throw new Error('A booking that is ' + state + ' can\\'t ' + event);
  return to;
}
=== try.js
console.log(next('waiting', 'pay'));`
    }
  ],
  quiz: [
    { q: 'What does a state diagram show better than words?', options: ['The colours of the screens', 'What is not possible from here', 'Who pays'], answer: 1, explain: 'The missing lines are often the most important.' },
    { q: 'Three switches: paid, cancelled, visited. What\'s the problem?', options: ['They allow combinations that make no sense', 'They need too much space', 'None'], answer: 0, explain: 'One state can\'t contradict itself.' },
    { q: 'A booking "waits for payment". Which question must be asked?', options: ['Which colour does it have?', 'Who invented it?', 'What happens if nobody ever pays?'], answer: 2, explain: 'Otherwise it blocks the time for ever.' }
  ],
  project:
  {
    id: 'states-p',
    title: 'States of a thing',
    instructions: `<p>Choose something with a life: a photo waiting for an answer, a loan in a library, a parcel.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The states', placeholder: '...', rows: 4 }, { label: '2. The events, from where to where', placeholder: '...', rows: 4 }, { label: '3. Two ways that must never be possible', placeholder: '...', rows: 4 }, { label: '4. Which state could last for ever, and what happens then?', placeholder: '...', rows: 4 }],
    checklist: ['Every state can be reached', 'Every state can be left, or it\'s an end', 'I thought of time'],
    model: `<p><b>A photo.</b> States: sent, being answered, answered, question to the customer, closed.</p>
<p><b>Events:</b> Lena opens it: being answered. Lena writes: answered. Lena needs more: question. The customer replies: sent, at the top of the list. After 14 days: closed.</p>
<p><b>Never:</b> from "closed" to "being answered", without the customer writing again. Two people "being answered" at once.</p>
<p><b>For ever:</b> "being answered", when Lena opens it and then goes home. After two hours it goes back to "sent".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
