window.LESSONS.push({
  id: 'question-tree',
  title: 'Breaking a question down',
  summary: 'Issue trees that split a big question into small ones, and guesses that can be tested.',
  sections: [
    {
      heading: 'Too big for one bite',
      html: `
<p>"Why did Station Road earn less this spring?" You could think of twenty reasons and try them in the order in which they come to mind. A better way is to split the question until every part can be checked with one number.</p>
<p>Sales are always the same small multiplication:</p>
<p><b>sales = number of orders × average amount of an order</b></p>
<p>If sales fell, one of the two fell. That is certain, it is not a guess. And the next level works in the same way: fewer orders means fewer visitors, or fewer of the visitors buy.</p>
<p>A drawing of this is called an <b>issue tree</b>. The question stands on top, and each branch is a part of the answer.</p>
`
    },
    {
      heading: 'Two rules for good branches',
      html: `
<ol><li><b>No gap.</b> The branches together cover everything. If you only look at "new customers" and forget the old ones, the reason may hide in the part you left out.</li><li><b>No overlap.</b> Nothing belongs to two branches. "Online customers" and "customers from Oakford" overlap: somebody from Oakford can order online and would be counted twice.</li></ol>
<p>In consulting this pair is called <b>MECE</b> (mutually exclusive, collectively exhaustive). You can test it: do the parts add up to the whole?</p>
<p>Good cuts are usually these: a multiplication (orders × amount), the parts of a whole (shop by shop), or the steps of a path (visit, basket, payment).</p>
`
    },
    {
      heading: 'Guesses that can be wrong',
      html: `
<p>On the lowest branches stand <b>hypotheses</b>: guesses that you can test. A good one says what you would see if it were true, and what if it weren't.</p>
<div class="tbl"><table><tr><th>Guess</th><th>If it is true, you see</th><th>If not</th></tr><tr><td>The closed road kept people away</td><td>Fewer orders from 2 March on, at Station Road only</td><td>The other shops fell too, or it began earlier</td></tr><tr><td>The new prices were too high</td><td>Fewer pots per order in all shops</td><td>Pots sell as before</td></tr><tr><td>The shop had nothing to sell</td><td>Many products with zero stock in April</td><td>The shelves were full</td></tr></table></div>
<p>"The mood was bad" is no hypothesis. Nothing could ever prove it wrong.</p>
<p>Test the guess first that is quickest to check, and that would explain the most.</p>
`,
      tip: 'Write down what you expect before you look at the numbers. Afterwards every result looks as if you had known it all along.'
    }
  ],
  exercises: [
    {
      id: 'question-tree-1',
      title: 'Which branch fell?',
      instructions: `<p>March to May at Station Road, this year and last year. Sales have fallen by 35%. Find out which branch of the tree is responsible.</p>
<ol><li>In <code>D2:D4</code>, work out the change: this year divided by last year, minus 1.</li><li>In <code>B4:C4</code>, work out the average amount of an order first: sales divided by orders.</li></ol>`,
      kind: 'sheet',
      sheet: `March to May, Station Road | 2025 | 2026 | Change
Sales | 10257 | 6664
Orders | 411 | 242
Average amount of an order
!format B2:C2 $#,##0
!format B3:C3 #,##0
!format B4:C4 $#,##0.00
!format D 0.0%
!width A 220
!input B4:C4
!input D2:D4`,
      goals: [
      { t: 'The average amount of an order for both years', f: function (s, h) { return (['B', 'C'].every((c) => h.is(c + '4', '=' + c + '2/' + c + '3'))); } },
      { t: 'The change of all three lines', f: function (s, h) { return ([2, 3, 4].every((r) => h.is('D' + r, '=C' + r + '/B' + r + '-1'))); } }
    ],
      ask: [
      { q: 'Which branch do you follow?', options: [['The amount of an order: people buy less ', 'The average order is even 10% larger than last year. That is not where the money went.'], ['The number of orders: fewer people buy', 'It fell by 41%. Those who came bought even a little more than before.'], ['Both the same', 'Compare D3 and D4.']], answer: 1 },
      { q: 'What do you look at next?', options: [['The colours of the shop window', 'Perhaps later. First narrow it down with numbers.'], ['The prices of the products', 'Higher prices would show up in the amount of an order.'], ['When the fall began, and whether the other shops had it too', 'If it began on one day and in one shop only, something happened there.']], answer: 2 }
    ],
      hint: '<code>=C2/B2-1</code> gives a fall as a negative percentage. The average amount is <code>=B2/B3</code>.',
      solution: `B4: =B2/B3
fill B4 to C4
D2: =C2/B2-1
fill D2 to D3:D4`
    },
    {
      id: 'question-tree-2',
      title: 'Does the split hold?',
      instructions: `<p>Somebody wants to split up all customers of Fern & Field. Which splits are clean?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Clean', 'Overlap', 'Gap'],
      items: [
      { text: 'Shop customers only, online customers only, customers of both', bucket: 'Clean', why: 'Everybody is in exactly one group.' },
      { text: 'First order in 2024 or earlier, in 2025, in 2026', bucket: 'Clean', why: 'Every customer has one first order.' },
      { text: 'Customers from Oakford, online customers, all others', bucket: 'Overlap', why: 'Somebody from Oakford can order online.' },
      { text: 'People who buy houseplants, people who buy tools, all others', bucket: 'Overlap', why: 'Many buy both.' },
      { text: 'Customers from Oakford, Saltmarsh and Westbury', bucket: 'Gap', why: 'Where are Elmhurst, Northcote, and those without a town?' },
      { text: 'Customers under 40, customers over 40', bucket: 'Gap', why: 'What about those who are exactly 40, and those who never told their age?' }
    ]
    }
  ],
  quiz: [
    { q: 'Sales are down by 12%, the number of orders is the same. What follows?', options: ['Fewer customers came', 'The average amount of an order is down by 12%', 'The data must be wrong', 'Prices have risen'], answer: 1, explain: 'Sales = orders × average amount. If one factor stays the same, the other one carries the whole change.' },
    { q: 'What does it mean that branches "don\'t overlap"?', options: ['They are drawn side by side', 'They all have the same size', 'Nothing is counted in two of them', 'They have different colours'], answer: 2, explain: 'Then the parts add up to the whole, and you can see which one is responsible.' },
    { q: 'Which of these is a testable guess?', options: ['Customers don\'t feel the magic any more', 'Since the new parcel company started, orders arrive later than before', 'Something is wrong with online', 'The team should try harder'], answer: 1, explain: 'You can compare the delivery times before and after that day. The others can\'t be proved wrong.' }
  ],
  project:
  {
    id: 'question-tree-p',
    title: 'Grow your own tree',
    instructions: `<p>Rosa asks: <b>"Why does the plant box bring in less money than we hoped?"</b> The small box costs $15 a month, the large one $27. Customers can stop it at any time.</p>
<p>Build a tree with two levels and three testable guesses.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The first cut: money from the box = ... × ...', placeholder: 'Which multiplication is always true?', rows: 4 }, { label: '2. The second cut: split each of the two parts once more', placeholder: '...', rows: 4 }, { label: '3. Three guesses, each with what you would see if it is true', placeholder: 'If ... then the data shows ...', rows: 4 }, { label: '4. Which one do you check first, and why?', placeholder: '...', rows: 4 }],
    checklist: ['The first cut is a multiplication or a sum that is always true', 'No branch overlaps with another one', 'Every guess could turn out to be wrong', 'I chose the first guess because it is quick to check or would explain a lot'],
    model: `<p><b>1. First cut.</b> Money per month = number of running boxes × average price of a box.</p>
<p><b>2. Second cut.</b> Running boxes = those of last month + new ones − stopped ones. Average price = depends on how many choose the small and how many the large box.</p>
<p><b>3. Guesses.</b> (a) Many stop after the first or second box: then most contracts that ended lasted under 60 days. (b) Nearly everybody chooses the small box: then the average price is close to $15. (c) Few new ones come since the advert stopped: then the number of new contracts per month falls from that month on.</p>
<p><b>4. First check.</b> (a), because it takes one column of the subscriptions table. If it is true, more advertising would only fill a bucket with a hole.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
