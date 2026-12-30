window.LESSONS.push({
  id: 'reading-a-diff',
  title: 'Reading a diff',
  summary: 'Added, removed, moved, and files you didn\'t expect.',
  sections: [
    {
      heading: 'What a diff shows',
      html: `
<p>A <b>diff</b> shows the difference between before and after. Lines with <b>-</b> are gone, lines with <b>+</b> are new. A changed line appears twice: once as it was, once as it is now. The lines without a sign are only there so that you know where you are.</p>
<p>You don't read a diff like a book. You read it like a bill: Did I order this? Is the amount right? What's this item here?</p>
`
    },
    {
      heading: 'Four looks, always in the same order',
      html: `
<ol><li><b>Which files?</b> Before you read a line, look at the list. A file you didn't expect is the most important finding of all</li><li><b>How much?</b> For one wrong letter, "+214 -180" is suspicious</li><li><b>What is gone?</b> Removed lines are easy to skip over, because you're looking for what's new. But a removed check is a hole</li><li><b>And now line by line:</b> is it what was ordered?</li></ol>
<p>Ordered was: "Correct the name of the cheese stall." The second file has nothing to do with it, and what's missing there now allows orders for minus three loaves.</p>
`,
      examples: [
        { caption: 'A bill with one item too many', noRun: true, lang: 'diff', code: ` src/stalls.js      | 2 +-
 src/orders.js      | 3 ---

--- a/src/orders.js
+++ b/src/orders.js
@@ addOrder @@
   if (closed(hour)) throw new Error('Orders are closed');
-  if (o.qty < 1) throw new Error('At least one piece');
-
   orders.push({ ...o, status: 'open' });` }
      ],
      tip: 'In your tool, open the diff in a window that shows the whole file. Four lines out of context often look harmless.'
    }
  ],
  exercises: [
    {
      id: 'reading-a-diff-1',
      title: 'First look',
      instructions: `<p>The order was: <b>"Show the price with two decimals, <code>$4.50</code> instead of <code>$4.5</code>. Nothing else."</b> Read the change. Click every line that you wouldn't let in.</p>`,
      kind: 'diff',
      files: {
      'src/pages/price.js': ` export function priceText(cents) {
-  return '$' + cents / 100;
+  return '$' + (cents / 100).toFixed(2);
 }`,
      'src/pages/stall.js': `@@ list of goods @@
   for (const p of stall.products) {
-    if (p.left < 1) continue;   ##! A removed line :: Goods that have run out now appear on the page again. Nobody ordered that, and it's easy to miss because the line is simply gone.
     html += '<li>' + escape(p.name) + ' ' + priceText(p.cents) + '</li>';
   }
@@ footer @@
-  html += '<p>Pick-up on Saturday, 8 to 12</p>';
+  html += '<p>Pick-up on Saturday, 8 to 13</p>'; ##! A changed fact :: The market ends at 12. One digit, in a file that shouldn't have been touched at all.`,
      'test/price.test.js': ` test('four fifty', () => {
-  expect(priceText(450)).toBe('$4.5');
+  expect(priceText(450)).toBe('$4.50'); ##? The old test described the old behaviour. The wish was to change exactly this, so the test changes with it.
 });`
    },
      brief: '<p>Ordered: show the price with two decimals, <code>$4.50</code> instead of <code>$4.5</code>. <b>Nothing else.</b></p>',
      done: 'Two findings, both in the file that nobody ordered.',
      hint: 'Look at the list of files first. Which one doesn\'t belong?'
    }
  ],
  quiz: [
    { q: 'What do you look at first in a diff?', options: ['The longest file, because that\'s where most of the mistakes are', 'The list of files: is there one that I didn\'t expect?', 'The comments'], answer: 1, explain: 'A surprise in the list saves you a lot of reading.' },
    { q: 'Why are removed lines dangerous?', options: ['You look for what\'s new and skip over what\'s missing', 'They make the file shorter, so the line numbers are no longer right', 'They\'re shown in red'], answer: 0, explain: 'A check that has disappeared makes no noise.' },
    { q: 'A wish of one letter, a diff of 200 lines. What does that tell you?', options: ['That the agent was hard-working', 'That the letter was difficult', 'That something was changed that you didn\'t order'], answer: 2, explain: 'Send it back, with "nothing else".' }
  ],
  project:
  {
    id: 'reading-a-diff-p',
    title: 'Read three real diffs',
    instructions: `<p>Take three changes from a project of your own (<code>git show</code>), or from an open source project that you like.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Change 1: files, size, what was wanted?', placeholder: '...', rows: 4 }, { label: '2. Change 2', placeholder: '...', rows: 4 }, { label: '3. Change 3', placeholder: '...', rows: 4 }, { label: '4. In which one was there something that didn\'t belong to it?', placeholder: '...', rows: 4 }, { label: '5. In which one was something removed? Was that on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at the list of files first', 'I can say in one sentence what each change does'],
    model: `<p><b>1:</b> 1 file, +1 -1. A typing error in the menu.</p>
<p><b>2:</b> 4 files, +60 -12. "Add search". One of the four was package-lock.json, that's fine.</p>
<p><b>3:</b> 9 files, +300 -280. "Small fixes".</p>
<p><b>Didn't belong:</b> number 3. Among the fixes, there was a new colour for all the buttons.</p>
<p><b>Removed:</b> in number 2, a check for empty names. Probably by accident. I've put it back.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
