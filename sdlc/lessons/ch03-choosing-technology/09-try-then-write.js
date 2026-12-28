window.LESSONS.push({
  id: 'try-then-write',
  title: 'Try it, then write it down',
  summary: 'Small timed trials and a one-page decision record.',
  sections: [
    {
      heading: 'The spike',
      html: `
<p>A table is made of opinions. A <b>spike</b> is a small trial that gives you a fact. It has a question, a time limit and an end:</p>
<ul><li><b>The question:</b> "Can the label printer be used from a Tauri program?"</li><li><b>The time:</b> two days. Not "until it works".</li><li><b>The end:</b> yes, no, or "yes, but". And then the code goes into the bin.</li></ul>
<p>Try what you <b>doubt</b>, not what the start page shows. Every tool can do a list of tasks. Try the printer, the lost signal, the photo of 12 MB.</p>
`
    },
    {
      heading: 'The decision record',
      html: `
<p>In a year somebody will ask: "Why on earth do we use this?" If you're lucky, that's you, and you still remember.</p>
<p>A <b>decision record</b> (often called <b>ADR</b>, architecture decision record, after an article by Michael Nygard from 2011) is one page:</p>
<ul><li><b>Title and date</b></li><li><b>Situation:</b> what was the question, what were the limits?</li><li><b>Decision:</b> what do we do?</li><li><b>Options:</b> what else did we look at, and why not that?</li><li><b>Consequences:</b> what gets easier, what gets harder?</li></ul>
<p>It isn't changed later. When the decision changes, a new record is written and points to the old one. So the history stays readable.</p>
`,
      tip: 'Put the records where the code is, in a folder called "decisions". Then everybody finds them who needs them.'
    }
  ],
  exercises: [
    {
      id: 'try-then-write-1',
      title: 'Which question for the spike?',
      instructions: `<p>You have two days for trying out a database.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Rebuild the whole booking part with it and see."', why: 'In two days?' },
      { text: '"Can it make sure that two people never get the same free time, also when both click in the same second?"', why: 'The one doubt that everything hangs on. After two days you know.' },
      { text: '"Does the example from the website run?"', why: 'It does. That\'s why it\'s on the website.' },
      { text: '"Is it good?"', why: 'When would the answer be no?' }
    ],
      answer: 1,
      explain: 'A good question can be answered with no.'
    },
    {
      id: 'try-then-write-2',
      title: 'From the question to the record',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Collect the musts and rule out what can\'t meet them', 'Weigh what\'s left, with weights that were set before', 'Find the greatest doubt about the favourite', 'Try exactly that, with a time limit', 'Write the decision on one page, with its price', 'Throw away the code of the trial']
    }
  ],
  quiz: [
    { q: 'What makes a trial a spike?', options: ['It\'s large and complete', 'One question, a time limit, and then the code goes away', 'It ends when it works'], answer: 1, explain: 'Without a limit, it\'s a project that nobody has approved.' },
    { q: 'What do you do with a decision record when the decision changes later?', options: ['Correct the old one', 'Delete it', 'Write a new one that points to the old one'], answer: 2, explain: 'So people can see how it came about.' },
    { q: 'What should you try out in a trial?', options: ['What you doubt', 'What the start page shows', 'What\'s fun'], answer: 0, explain: 'The examples always work.' }
  ],
  project:
  {
    id: 'try-then-write-p',
    title: 'Your first record',
    instructions: `<p>Write a decision record for something you've decided lately, at work or at home.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Title and date', placeholder: '...', rows: 4 }, { label: '2. Situation: what had to be decided, under which limits?', placeholder: '...', rows: 4 }, { label: '3. Decision', placeholder: '...', rows: 4 }, { label: '4. Options that you didn\'t take, and why', placeholder: '...', rows: 4 }, { label: '5. Consequences: easier and harder', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'The price of the decision is in it', 'The losers get a fair reason'],
    model: `<p><b>Decision 1: we take the train to the trade fair. 14 January 2027</b></p>
<p><b>Situation:</b> three people, two boxes, at 9:00 in Leeds. Little money, and we have to prepare something on the way.</p>
<p><b>Decision:</b> we take the train at 6:12.</p>
<p><b>Not chosen:</b> the car (nobody can work, and parking is expensive), going the day before (hotel, $330).</p>
<p><b>Consequences:</b> easier: two hours to work together. Harder: we have to carry the boxes, and if the train is late, we miss the opening. So Hana takes one box the day before.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
