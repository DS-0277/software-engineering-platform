window.LESSONS.push({
  id: 'rules-and-exceptions',
  title: 'Rules and exceptions',
  summary: 'Business rules, and what happens when things go wrong.',
  sections: [
    {
      heading: 'The rules of the house',
      html: `
<p>A <b>business rule</b> is true without any software: "Cancelling is free until 24 hours before." "Lena takes at most 14 visits a day." "Children under 12 come with an adult."</p>
<p>Collect them in <b>one list</b>, each with a number. Otherwise the rule stands in a story, in a text on the page, in the code and in Paul's head, and in summer there are four versions of it.</p>
`
    },
    {
      heading: 'The sunny path and the others',
      html: `
<p>Everybody describes the <b>sunny path</b>: customer chooses a time, pays, comes. The work is in the others:</p>
<ul><li>What if the time has just been taken?</li><li>What if the payment fails, or goes through twice?</li><li>What if <b>we</b> cancel, because Lena is ill?</li><li>What if the network disappears after "Pay"?</li><li>What if somebody does nothing for 20 minutes?</li></ul>
<p>A practical trick: go through the sunny path and ask at every step: <b>"And if not?"</b> Write down the answer, even if it's "Then Paul calls".</p>
`
    },
    {
      heading: 'A table instead of ten sentences',
      html: `
<p>When several conditions come together, sentences become a maze. A <b>decision table</b> is clearer:</p>
<div class="tbl"><table><tr><th>Who cancels?</th><th>When?</th><th>What happens</th></tr><tr><td>Customer</td><td>More than 24 hours before</td><td>$25 back, time free</td></tr><tr><td>Customer</td><td>Less than 24 hours before</td><td>Nothing back, time free</td></tr><tr><td>Clinic</td><td>At any time</td><td>$25 back, new time offered first</td></tr><tr><td>Nobody, customer doesn't come</td><td>.</td><td>Nothing back, note in the list</td></tr></table></div>
<p>If a row is missing, you see it at once. In Lesson 19.5, you'll make tests out of such tables.</p>
`,
      tip: 'Ask Paul, not only Rosa. The owner knows the rules. The front desk knows the exceptions.'
    }
  ],
  exercises: [
    {
      id: 'rules-and-exceptions-1',
      title: 'Exactly 24 hours',
      instructions: `<p>A customer cancels exactly 24 hours before the visit, to the minute. Does the money go back? The rule says: "Free until 24 hours before."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The sentence doesn\'t say it. Ask, write it down ("24 hours or more: free"), and add the test.', why: 'One question now, or a quarrel in summer.' },
      { text: 'Doesn\'t matter, it never happens.', why: 'With 60 visits a week it happens sooner than you think.' },
      { text: 'Yes, obviously.', why: 'Is it? Another developer reads it the other way.' },
      { text: 'No, obviously.', why: 'See above.' }
    ],
      answer: 0,
      explain: 'Borders belong into the rule: "24 hours or more".'
    },
    {
      id: 'rules-and-exceptions-2',
      title: 'From the sunny path to the full picture',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write down the path on which everything works', 'Ask "And if not?" at every step', 'Collect the answers from those who do the work every day', 'Put rules that belong together into a table', 'Look for missing rows and for borders', 'Give every rule a number and one single place']
    }
  ],
  quiz: [
    { q: 'What is a business rule?', options: ['A rule about how to write code', 'A rule that\'s true without any software, such as "at most 14 visits a day"', 'A law'], answer: 1, explain: 'The software only has to follow it.' },
    { q: 'What do you ask at every step of the sunny path?', options: ['"Is that pretty?"', '"And if not?"', '"How much does it cost?"'], answer: 1, explain: 'That\'s how you find the other paths.' },
    { q: 'When is a decision table better than sentences?', options: ['When several conditions come together', 'Always', 'Only for tax laws'], answer: 0, explain: 'Missing combinations are easy to see in it.' }
  ],
  project:
  {
    id: 'rules-and-exceptions-p',
    title: 'A decision table',
    instructions: `<p>Choose a rule with at least two conditions: discounts, returns, who may take part, holidays.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule, as people say it', placeholder: '...', rows: 4 }, { label: '2. The conditions, and which values they can have', placeholder: '...', rows: 4 }, { label: '3. The table, one line per combination', placeholder: '...', rows: 4 }, { label: '4. Which line had nobody thought of?', placeholder: '...', rows: 4 }, { label: '5. What happens exactly at the border?', placeholder: '...', rows: 4 }],
    checklist: ['All combinations are there', 'I found at least one gap', 'The border is decided'],
    model: `<p><b>Rule:</b> "Members get 10% off, and from $100 on, delivery is free."</p>
<p><b>Conditions:</b> member yes or no, order $100 or more yes or no.</p>
<p><b>Table:</b> member, under 100: 10% off, delivery $6. Member, 100 or more: 10% off, delivery free. Not a member, under 100: $6. Not a member, 100 or more: delivery free.</p>
<p><b>Gap:</b> a member orders for $105. After the discount it's $94.50. Is delivery free? Nobody knew. Now: the price before the discount counts.</p>
<p><b>Border:</b> exactly $100 counts as free.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
