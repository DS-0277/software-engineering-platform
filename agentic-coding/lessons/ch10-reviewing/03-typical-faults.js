window.LESSONS.push({
  id: 'typical-faults',
  title: 'Typical faults',
  summary: 'Invented functions, swallowed errors, copied code, lost edge cases.',
  sections: [
    {
      heading: 'They make different mistakes from people',
      html: `
<p>A tired person forgets a bracket. An agent never does. Its code is clean, well named and fluent, and that's exactly what's treacherous: it <b>looks</b> like good code. The mistakes sit elsewhere:</p>
<div class="tbl"><table><tr><th>Fault</th><th>How to recognise it</th></tr><tr><td>Invented</td><td>A function or setting that sounds right but doesn't exist</td></tr><tr><td>Swallowed</td><td><code>catch (e) {}</code> or <code>catch { return []; }</code>: the error's gone, the trouble isn't</td></tr><tr><td>Copied</td><td>Something that already exists gets written a second time, slightly differently</td></tr><tr><td>Lost edge</td><td>The normal case works. Empty, zero, twice, at the limit: forgotten</td></tr><tr><td>Too confident</td><td>A comment claims something that the code doesn't do</td></tr><tr><td>Half finished</td><td>A note "do this later", sample data, a fixed value "for now"</td></tr><tr><td>Old habit</td><td>The outdated way, because it was seen more often</td></tr><tr><td>Quiet extra</td><td>Something useful that nobody ordered</td></tr></table></div>
`
    },
    {
      heading: 'Your own list',
      html: `
<p>These eight are a start. Write down which ones turn up with <b>your</b> agent in <b>your</b> project. After a month, you'll look in the right place first. And whatever appears every week becomes a check or a line in the instructions (Lesson 7.6).</p>
`
    }
  ],
  exercises: [
    {
      id: 'typical-faults-1',
      title: 'Find eight faults',
      instructions: `<p>Ordered: <b>"Send every stallholder a list of the orders on Friday at 19:00."</b> It looks professional. There are eight faults in it.</p>`,
      kind: 'diff',
      files: {
      'src/evening-list.js': `+import { allStalls } from './stalls.js';
+import { ordersFor } from './orders.js';
+import { sendMail } from './mail.js';
+
+// formats cents as dollars
+function formatPrice(cents) { ##! Copied :: There's already money() in src/html.js. Now there are two, and only one of them will be corrected later.
+  return '$' + cents / 100; ##! Lost edge :: 450 becomes $4.5. That's the very fault from Chapter 3, back again through the copy.
+}
+
+export async function sendEveningLists() {
+  for (const stall of allStalls()) {
+    const orders = ordersFor(stall.id); ##! Cancelled ones too :: Ordered was: all open orders. Abel would bake for people who have cancelled.
+    const lines = orders.map((o) => \`\${o.qty} x \${o.item}, \${formatPrice(o.cents)}\`);
+    const total = orders.reduce((a, o) => a + o.cents); ##! Without a start value :: With an empty list, reduce throws an error. A stall without orders stops the whole evening list. And the first value would be an object.
+    try {
+      sendMail(stall.email, 'Your orders', lines.join('\\n')); ##! Not waited for :: There's no await. Errors when sending arrive after the try is over, and nobody catches them.
+    } catch (e) {
+      // ignore, will be retried automatically ##! Too confident :: Nothing here tries again. Bea gets no list, and nobody learns of it.
+    }
+  }
+}`,
      'src/schedule.js': ` import { every } from './clock.js';
+import { sendEveningLists } from './evening-list.js';
 
 every('monday', '07:00', cleanUp);
+every('friday', '19:00', sendEveningLists); ##? Exactly as ordered.
+every('friday', '19:05', sendStatistics); ##! Ordered by nobody, and it doesn't exist :: sendStatistics is neither imported nor written. The server would stop when it starts.`,
      'src/config.js': ` export const config = {
   port: 3000,
+  mailFrom: 'market@example.com', // sample, put in the real address ##! Half finished :: Sample data. The emails go out from an address that doesn't exist, and land in the spam folder.
 };`
    },
      brief: '<p>Ordered: on Friday at 19:00, every stallholder gets an email with all <b>open</b> orders for their stall.</p>',
most: 4,
      done: 'Eight in 25 lines. And at first glance it looked like the best code of the week.',
      hint: 'Compare with the brief: "open" orders. Then: what happens with an empty stall? With a mail server that\'s down?'
    }
  ],
  quiz: [
    { q: 'Why are an agent\'s mistakes easy to miss?', options: ['They\'re in the comments and not in the code, where nobody looks', 'The code looks clean and confident, even where it\'s wrong', 'There are none'], answer: 1, explain: 'Smooth isn\'t the same as right.' },
    { q: '<code>catch (e) { return []; }</code> What\'s the trouble?', options: ['An error turns into an empty list, and nobody finds out about it', 'It\'s too short', 'Nothing, the program keeps running'], answer: 0, explain: '"No orders today" instead of "The database is down".' },
    { q: 'There\'s already a function for that, and the agent writes a second one. Why is that bad?', options: ['It takes up disk space, and the project gets slower with each function', 'Two are always better than one', 'One of them will be corrected later, and the other one won\'t'], answer: 2, explain: 'Ask for it in the brief: "Use what\'s there."' }
  ],
  project:
  {
    id: 'typical-faults-p',
    title: 'Your fault list',
    instructions: `<p>Look through three changes by an agent, or your notes from them, and make your own list.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which of the eight kinds did you find? How often?', placeholder: '...', rows: 4 }, { label: '2. One that isn\'t on the list', placeholder: '...', rows: 4 }, { label: '3. The most frequent one: which check could catch it?', placeholder: '...', rows: 4 }, { label: '4. The most dangerous one: where do you look first from now on?', placeholder: '...', rows: 4 }],
    checklist: ['The list comes from real changes, not from memory', 'At least one fault has become a check or a rule'],
    model: `<p><b>Found:</b> copied 4 times, lost edge 3 times, swallowed 2 times.</p>
<p><b>Not on the list:</b> English texts on a German page.</p>
<p><b>Most frequent:</b> copied. A tool that finds duplicates now runs in the check.</p>
<p><b>Most dangerous:</b> swallowed errors in the import. I look for <code>catch</code> first.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
