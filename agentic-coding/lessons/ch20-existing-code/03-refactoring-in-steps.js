window.LESSONS.push({
  id: 'refactoring-in-steps',
  title: 'Refactoring in steps',
  summary: 'Small moves, always green, no new features.',
  sections: [
    {
      heading: 'Tidying up without redecorating',
      html: `
<p><i>Refactoring</i> means: <b>the same behaviour, a better form.</b> An agent loves doing that, and it loves doing too much of it. "While I'm at it" is how it ends up with new names, a new rounding and one feature fewer.</p>
<p>The rules are old, and with agents, they apply twice:</p>
<ul><li><b>The photo first</b> (Lesson 20.2)</li><li><b>One move at a time:</b> rename. Take a function out. Move a file. After each one: green, commit</li><li><b>Never together with a new feature.</b> Either the form or the behaviour, never both in one change</li><li><b>The tests don't change.</b> If a test has to be changed when refactoring, it wasn't refactoring (exception: a new name)</li></ul>
`
    },
    {
      heading: 'The brief',
      html: `
<p>> Take the calculation out of <code>pages/order.js</code> into a function <code>total()</code> of its own in <code>src/total.js</code>. No behaviour change. No tests changed. One commit. Then stop.</p>
<p>"Then stop" is the most important word. Then you look, and then comes the next move.</p>
`
    }
  ],
  exercises: [
    {
      id: 'refactoring-in-steps-1',
      title: '"Only tidied up"',
      instructions: `<p>Ordered: <b>"Take the calculation of the fee out into a function of its own. No change in behaviour."</b> The agent says: "Only tidied up, everything's still the same!" Is it?</p>`,
      kind: 'diff',
      files: {
      'src/fee.js': `+// fee for a stall, in cents
+export function fee(meters, regular, day) {
+  const base = 500 + meters * 200;
+  const large = meters >= 6 ? 100 : 0; ##! The edge has moved :: It used to be > 6. Now a stall with exactly 6 metres pays a dollar less.
+  const full = base - large;
+  const price = regular ? Math.round(full * 0.9) : full; ##! Rounded differently :: It used to be rounded down (floor). A cent more now and then, and the sums no longer match the old receipts.
+  const halved = day === 'wed' ? price / 2 : price; ##? The same as before, only written differently.
+  return halved; ##! The minimum fee is missing :: The line if (f < 800) f = 800 was lost. A small stall now pays $3.50 instead of $8.00 on Wednesdays.
+}`,
      'src/pages/stall-page.js': `@@ page for a stall @@
+import { fee } from '../fee.js';
+
 export function stallPage(s) {
-  let f = 500 + s.meters * 200;
-  if (s.meters > 6) f = f - 100;
-  if (s.regular) f = Math.floor(f * 0.9);
-  if (s.day === 'wed') f = f / 2;
-  if (f < 800) f = 800;
-  return h1(s.name) + row('Fee', money(f));
+  return h1(s.name) + row('Fee', money(fee(s.meters, s.regular, s.day))); ##? The page now only shows. That's what was wanted.
 }`
    },
      brief: '<p>Ordered: take the calculation out of <code>stall-page.js</code> into <code>fee.js</code>. <b>The behaviour stays exactly the same.</b></p><p>Compare the old lines (-) with the new ones (+), one condition at a time.</p>',
most: 3,
      done: 'Three small differences, and none of them would have been noticed without a photo. With the tests from the last lesson: three red ones, in one second.',
      hint: 'Go through the five old lines and look for each one in the new code. One has no counterpart.'
    }
  ],
  quiz: [
    { q: 'What distinguishes refactoring from a change?', options: ['The behaviour stays exactly the same', 'It takes longer', 'It\'s done by an agent'], answer: 0, explain: 'Only the form gets better.' },
    { q: 'During refactoring, a test had to be adapted. What does that mean?', options: ['That the test was old and had to be replaced anyway', 'Very probably, the behaviour has changed', 'Nothing'], answer: 1, explain: 'Look closely, unless it was only a name.' },
    { q: 'Why "then stop" after one move?', options: ['To save tokens', 'So that the agent forgets the last move before it begins with the next one', 'So that you can review a small, clear step before the next one comes'], answer: 2, explain: 'Otherwise, you get twelve moves in one lump.' }
  ],
  project:
  {
    id: 'refactoring-in-steps-p',
    title: 'One move',
    instructions: `<p>Tidy up one place in your project, in small moves.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The place, and what it should look like afterwards', placeholder: '...', rows: 4 }, { label: '2. The photo: which tests are there?', placeholder: '...', rows: 4 }, { label: '3. The first three moves, each in one sentence', placeholder: '...', rows: 4 }, { label: '4. What did the agent want to do "while I\'m at it"?', placeholder: '...', rows: 4 }],
    checklist: ['After every move, everything was green, and there was a commit', 'No test had to be changed'],
    model: `<p><b>Place:</b> mail.php, 300 lines in one function. Afterwards: text, recipients, sending as three functions.</p>
<p><b>Photo:</b> four tests with example emails.</p>
<p><b>Moves:</b> take out the text. Take out the recipients. Rename.</p>
<p><b>While I'm at it:</b> "I've also made the greeting more modern." Undone.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
