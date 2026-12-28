window.LESSONS.push({
  id: 'giving-review',
  title: 'Giving one',
  summary: 'What to look for, and kind wording.',
  sections: [
    {
      heading: 'From top to bottom',
      html: `
<p>Don't begin with line 1. Begin with the question "What's this for?":</p>
<ol><li><b>Does it do the right thing?</b> Read the ticket. Does it fit?</li><li><b>Is anything missing?</b> Empty, twice, at the same time, without rights. And tests for it.</li><li><b>Is it safe?</b> Who may do this? What comes from outside? What's in the log?</li><li><b>Does it fit in?</b> Does this rule exist already? Is it in the right place?</li><li><b>Can I understand it?</b> Names, length, comments.</li><li><b>Taste:</b> only as an idea, or not at all.</li></ol>
<p>If 1 is wrong, you can save yourself 5 and 6.</p>
`
    },
    {
      heading: 'The tone makes the music',
      html: `
<p>Written words sound harder than spoken ones. Three small habits:</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th></tr><tr><td>"You forgot the check"</td><td>"What happens if somebody else has this number?"</td></tr><tr><td>"That's wrong"</td><td>"With exactly 24 hours, I get no refund. Is that intended?"</td></tr><tr><td>"Why don't you just ...?"</td><td>"idea: With <code>find</code>, it would be three lines shorter."</td></tr></table></div>
<p>Ask when you aren't sure. It's quite possible that Jonas knows something you don't.</p>
`,
      tip: 'Try the change out yourself, don\'t only read it. Two minutes with the test account find things that no reading finds.'
    }
  ],
  exercises: [
    {
      id: 'giving-review-1',
      title: 'How serious is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Must', 'Idea', 'Question'],
      items: [
      { text: 'Anybody can cancel anybody\'s visits', bucket: 'Must', why: 'Not without that.' },
      { text: 'forEach instead of for', bucket: 'Idea', why: 'Taste. Say so, or say nothing.' },
      { text: 'No test for the refund', bucket: 'Must', why: 'It\'s in your rule for "done".' },
      { text: 'Why 7 days and not 5?', bucket: 'Question', why: 'Perhaps there\'s a reason.' },
      { text: 'The customer\'s address is in the log', bucket: 'Must', why: 'Personal data.' },
      { text: 'The function could have a shorter name', bucket: 'Idea', why: 'Would be nice, but nobody has to wait for it.' }
    ]
    },
    {
      id: 'giving-review-2',
      title: 'The author disagrees',
      instructions: `<p>You write "must: this check is missing". Jonas: "That can't happen, the page only shows your own visits." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"I\'m sure it can. Change it."', why: 'That doesn\'t help him.' },
      { text: '"Try it: sign in as Karim and send a request with Ada\'s number. The page doesn\'t stop it, only the server can."', why: 'An example convinces and explains.' },
      { text: 'Ask Mira to decide', why: 'Not for a fact that can be tried out in one minute.' },
      { text: '"OK then."', why: 'Whoever changes the number in the address gets past the page.' }
    ],
      answer: 1,
      explain: 'With facts, an example wins. With taste, the author wins.'
    }
  ],
  quiz: [
    { q: 'What do you look at first in a review?', options: ['Spaces', 'Whether it does the right thing', 'The number of files'], answer: 1, explain: 'If that\'s wrong, the rest is a waste of time.' },
    { q: 'How do you mark a suggestion that isn\'t urgent?', options: ['With a word such as "idea:"', 'With capital letters', 'Not at all'], answer: 0, explain: 'Then the author knows what they may leave out.' },
    { q: 'You disagree about a fact. What helps most?', options: ['Whoever has been there longest decides', 'A louder comment', 'An example that can be tried out'], answer: 2, explain: 'Facts can be shown.' }
  ],
  project:
  {
    id: 'giving-review-p',
    title: 'A review of your own',
    instructions: `<p>Review something: a change by somebody else, or your own code from last year.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s it for, and does it do that?', placeholder: '...', rows: 4 }, { label: '2. One finding with "must", with an example', placeholder: '...', rows: 4 }, { label: '3. One question', placeholder: '...', rows: 4 }, { label: '4. One idea', placeholder: '...', rows: 4 }, { label: '5. What did you like?', placeholder: '...', rows: 4 }],
    checklist: ['I tried it out, not only read it', 'Every finding has a reason', 'I\'d be glad to get this review myself'],
    model: `<p><b>For:</b> list of overdue loans. Yes, it does that.</p>
<p><b>must:</b> a tool that's in repair also appears. Example: the saw, loan 41.</p>
<p><b>question:</b> is the list sorted by name on purpose? I'd have expected the oldest at the top.</p>
<p><b>idea:</b> <code>days</code> could be called <code>days_late</code>.</p>
<p><b>nice:</b> the test names read like a letter to Ana.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
