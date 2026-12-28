window.LESSONS.push({
  id: 'asking-review',
  title: 'Asking for a review',
  summary: 'Small changes and good descriptions.',
  sections: [
    {
      heading: 'Make it easy for the other person',
      html: `
<p>The quality of a review is decided <b>before</b> it begins, by the author:</p>
<ol><li><b>Small.</b> Under 200 lines if possible. Studies have found again and again: beyond a few hundred lines, hardly anything is found any more.</li><li><b>One topic.</b> Not "refunds, and I also renamed everything and updated the packages".</li><li><b>A description</b> that answers three questions.</li><li><b>Read it yourself first,</b> on the review page. You'll find a third of it on your own.</li></ol>
`
    },
    {
      heading: 'Three questions for the description',
      html: `
<p>> <b>PC-38: Customers can move a visit</b> > > <b>What and why?</b> Until now they had to cancel and book again, and lost their photo. (Decision 14) > > <b>How can you check it?</b> Sign in as <code>test-karim</code>, open visit 77, press "Move". Try a time that has just been taken as well. > > <b>What should you look at closely?</b> <code>moveVisit</code>, lines 20 to 45: old and new time change in <b>one</b> step. I'm not sure about the text on the button.</p>
<p>And a screenshot if something can be seen: before and after.</p>
`
    },
    {
      heading: 'When the comments come',
      html: `
<ul><li>It's about the <b>code</b>, not about you.</li><li>"Good point, changed" is a perfect answer. So is "I left it, because ..."</li><li>After three times back and forth: talk to each other. Ten minutes, then write down the result.</li><li>Whoever opened the comment closes it, or you agree on it differently. But agree.</li></ul>
`,
      tip: 'Tidying first, then the change, as two reviews. The first one is read in one minute ("only moved, nothing changed"), and the second one is suddenly only 40 lines long.'
    }
  ],
  exercises: [
    {
      id: 'asking-review-1',
      title: 'Does it belong in this description?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: 'Which ticket, and why', bucket: 'Yes', why: 'Otherwise the reviewer guesses.' },
      { text: '"I\'m unsure about the lock in line 31"', bucket: 'Yes', why: 'That\'s where they\'ll look first. Clever.' },
      { text: '"Various changes"', bucket: 'No', why: 'Nobody knows what that means.' },
      { text: 'A picture before and after', bucket: 'Yes', why: 'Says more than 100 words.' },
      { text: 'Every changed file listed', bucket: 'No', why: 'The page shows that already.' },
      { text: 'How somebody can try it out', bucket: 'Yes', why: 'With a test account.' }
    ]
    },
    {
      id: 'asking-review-2',
      title: 'Half of it\'s done',
      instructions: `<p>You notice that your change has reached 600 lines, and there's still something missing. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Send it all now, half-finished', why: 'Then the reviewer reads things that change tomorrow.' },
      { text: 'Ask somebody who approves quickly', why: 'You know what that is.' },
      { text: 'Finish it, then send everything', why: '900 lines.' },
      { text: 'Take out what already stands on its own (the rule, the table), and send it as the first review today', why: 'The rest builds on it.' }
    ],
      answer: 3,
      explain: 'Splitting is a skill. It gets easier with each time.'
    }
  ],
  quiz: [
    { q: 'How large should a change for a review be?', options: ['As large as possible, so that it\'s worth it', 'Small, under about 200 lines, with one topic', 'Exactly one line'], answer: 1, explain: 'After a few hundred lines, hardly anything is found any more.' },
    { q: 'What\'s the first review of every change?', options: ['The boss\'s', 'The client\'s', 'Your own, on the review page'], answer: 2, explain: 'You\'ll find a third of it by yourself.' },
    { q: 'After three rounds of comments you still disagree. What now?', options: ['Talk to each other and write down the result', 'Write a fourth, longer comment', 'Merge it at night'], answer: 0, explain: 'Ten minutes of talking replace a day of writing.' }
  ],
  project:
  {
    id: 'asking-review-p',
    title: 'A description that helps',
    instructions: `<p>Write a description for a change: from your own project, or "The tool library now sends reminders".</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Title in one line', placeholder: '...', rows: 4 }, { label: '2. What and why?', placeholder: '...', rows: 4 }, { label: '3. How can it be checked? Step by step', placeholder: '...', rows: 4 }, { label: '4. What should be looked at closely? What are you unsure about?', placeholder: '...', rows: 4 }, { label: '5. What did you leave out on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else could check it without asking', 'It\'s one topic', 'There\'s an honest "I\'m unsure"'],
    model: `<p><b>Reminder on the day after a loan ends</b></p>
<p><b>Why:</b> Ana telephones for two hours a week.</p>
<p><b>Check:</b> start with <code>make demo</code>, set the clock to 3 March, open the mail catcher. There should be exactly two emails.</p>
<p><b>Closely:</b> old loans from before 2027 are left out. Is that the right place for it?</p>
<p><b>Left out:</b> a second reminder after a week. Own ticket.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
