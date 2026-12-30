window.LESSONS.push({
  id: 'order-of-reading',
  title: 'An order for reading',
  summary: 'Purpose, risk, tests, details.',
  sections: [
    {
      heading: 'Not from top to bottom',
      html: `
<p>A diff is sorted alphabetically by file. That's the worst order to understand something in. Better:</p>
<ol><li><b>Purpose (30 seconds).</b> What was ordered? Read the brief again, before you read the code</li><li><b>Files (30 seconds).</b> Which ones are there, and is there one you didn't expect?</li><li><b>Risk (1 minute).</b> Where could the greatest damage occur? Money, access, deletion, data. Begin <b>there</b></li><li><b>Tests.</b> What do they claim? Is the edge in there? Have old ones been changed?</li><li><b>The heart.</b> The function that does the work, line by line</li><li><b>The rest.</b> Skim: texts, imports, layout</li></ol>
<p>If you only have five minutes, you'll have seen the most important things after them.</p>
`
    },
    {
      heading: 'Read against the brief, not against your taste',
      html: `
<p>Ask at each place: "Does it do what was ordered, and nothing bad on top?" Not: "Would I have written it that way?" You can leave twenty different good solutions standing. Otherwise you'll never be finished, and the agent might as well not have written anything.</p>
`,
      tip: 'Have the agent write the first page for you: "Summarise the change: what, why, where\'s the greatest risk, what did you not test?" The last question is the best. But then read for yourself whether it\'s true.'
    }
  ],
  exercises: [
    {
      id: 'order-of-reading-1',
      title: 'A guided review',
      instructions: `<p>Ordered: <b>"Customers can cancel an order until Friday, 18:00. The goods go back into stock."</b> Begin with the riskiest file.</p>`,
      kind: 'diff',
      files: {
      'src/cancel.js': `+import { order, save } from './orders.js';
+import { giveBack } from './stock.js';
+import { closed } from './closing.js';
+
+export function cancel(id, customer, hour) {
+  const o = order(id);
+  if (closed(hour)) throw new Error('Too late to cancel'); ##? Right: until 114 it's allowed, and the rule comes from closing.js.
+  if (!o) return false; ##? Unusual, but fine: an unknown number does nothing.
+  o.status = 'cancelled'; ##! Whose order is it? :: Nobody checks whether the order belongs to this customer. The parameter customer is there but isn't used. Whoever guesses a number can cancel other people's bread.
+  giveBack(o.item, 1); ##! Always one piece :: It gives back 1, no matter how many were ordered. With three loaves, two vanish from the stock.
+  save(o);
+  return true;
+}`,
      'src/pages/orders.js': `@@ my orders @@
   for (const o of mine) {
-    html += row(o);
+    html += row(o) + (o.status === 'open' ? button('Cancel', o.id) : '');
   }`,
      'test/cancel.test.js': `+test('an order can be cancelled', () => {
+  addTestOrder({ id: 1, item: 'rye', qty: 1, customer: 'ada' }); ##! The test uses quantity 1 :: Of all numbers, the one with which the fault in the stock isn't visible. With 3, it would have been red.
+  cancel(1, 'ada', 90);
+  expect(order(1).status).toBe('cancelled');
+  expect(stockOf('rye')).toBe(40);
+});
+
+test('after 18:00 it is too late', () => {
+  expect(() => cancel(1, 'ada', 115)).toThrow('Too late');
+});`
    },
      brief: '<p>Ordered: a customer can cancel <b>their own</b> order until Friday 18:00 (hour 114). The goods go back into stock.</p><p>Go: files, risk, tests, heart.</p>',
      done: 'Three faults, and all the tests were green.',
      hint: 'Read the brief again: "their own" order, "the goods". What becomes of the parameter <code>customer</code>? What of the quantity?'
    }
  ],
  quiz: [
    { q: 'What do you read first?', options: ['The first file in the list', 'What was ordered', 'The longest function'], answer: 1, explain: 'Otherwise you only check whether the code is beautiful, not whether it\'s right.' },
    { q: 'You\'ve only got five minutes. Where do you begin?', options: ['Where the greatest damage could occur: money, access, deletion', 'At the top', 'With the texts, because customers notice mistakes there first of all'], answer: 0, explain: 'After that, you can stop without a bad conscience.' },
    { q: '"I\'d have written it differently." Is that a finding?', options: ['Yes, always', 'Yes, but only with agents, because people have reasons for their own style', 'Not in itself. The question is whether it does what was ordered'], answer: 2, explain: 'Otherwise you might as well write everything yourself.' }
  ],
  project:
  {
    id: 'order-of-reading-p',
    title: 'Your order',
    instructions: `<p>Review a real change in this order, with a clock beside you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Purpose in one sentence', placeholder: '...', rows: 4 }, { label: '2. An unexpected file?', placeholder: '...', rows: 4 }, { label: '3. Where was the greatest risk? What did you find there?', placeholder: '...', rows: 4 }, { label: '4. What do the tests claim, and what don\'t they?', placeholder: '...', rows: 4 }, { label: '5. How long did it take? Where did the time go?', placeholder: '...', rows: 4 }],
    checklist: ['I read the brief before the code', 'I began with the riskiest place, not at the top'],
    model: `<p><b>Purpose:</b> anybody can take back their "yes".</p>
<p><b>Unexpected:</b> no.</p>
<p><b>Risk:</b> can I take back somebody else's yes? Yes! The link only contained a counting number.</p>
<p><b>Tests:</b> claim that it works. Not that others can't do it.</p>
<p><b>Time:</b> 11 minutes, 6 of them at the risk. Good.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
