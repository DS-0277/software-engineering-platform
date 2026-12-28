window.LESSONS.push({
  id: 'defending-your-choice',
  title: 'Defending your choice',
  summary: 'Answering a sceptical colleague.',
  sections: [
    {
      heading: 'A good decision can stand questions',
      html: `
<p>You've chosen. Now somebody comes and asks: "Why not X?" This happens in every project, in every job interview, with every client. There are three bad reactions: getting angry, giving in at once, or drowning the other person in technical words.</p>
<p>A good answer has three parts:</p>
<ol><li><b>What it depended on:</b> "For us, Paul's work without internet counted most."</li><li><b>What we give up for it:</b> "In return, somebody has to learn a little Rust."</li><li><b>What would change our minds:</b> "If he got a new computer, we'd look at it again."</li></ol>
<p>The second part is the strongest. Whoever names the weak side themselves is believed with the rest as well.</p>
`
    },
    {
      heading: 'Listen for the worry behind it',
      html: `
<p>"Why not Java?" is rarely about Java. It's more often: "Will this still run in ten years?" or "Can I still find people for it?" Answer <b>the worry</b>, not the word.</p>
`,
      tip: 'Practise with somebody who plays the sceptic, ten minutes, before the real meeting. The question that you stumble over is the one that will come.'
    }
  ],
  exercises: [
    {
      id: 'defending-your-choice-1',
      title: 'Which worry is behind it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Will it last?', 'Will we find people?', 'Will we be tied down?'],
      items: [
      { text: '"Isn\'t that a very young company?"', bucket: 'Will it last?', why: 'What if it\'s gone in three years?' },
      { text: '"Who here knows that?"', bucket: 'Will we find people?', why: 'And who if you leave?' },
      { text: '"What if they raise the price?"', bucket: 'Will we be tied down?', why: 'Show the way out.' },
      { text: '"I\'ve seen many fashions come and go."', bucket: 'Will it last?', why: 'Show how long the parts have been around.' },
      { text: '"My nephew has never heard of it."', bucket: 'Will we find people?', why: 'Show the number of jobs and people.' },
      { text: '"Do the data then belong to them?"', bucket: 'Will we be tied down?', why: 'Show the export.' }
    ]
    },
    {
      id: 'defending-your-choice-2',
      title: 'Two against one',
      instructions: `<p>In the meeting, two people are for Vue, you're for React. The arguments have been exchanged twice. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go on until they give in', why: 'Now it\'s about who has the most stamina.' },
      { text: '"We\'ve heard everything. Who decides? Then I\'ll help to make it a success either way."', why: 'As agreed in Lesson 8.3.' },
      { text: 'Vote', why: 'Possible. But was that agreed?' },
      { text: 'Build it with React secretly', why: 'That would be the end of any trust.' }
    ],
      answer: 1,
      explain: 'Arguments don\'t get better by being repeated. Then somebody has to decide.'
    }
  ],
  quiz: [
    { q: 'What makes a defence believable?', options: ['Many technical words', 'Speaking loudly', 'Naming the weak side yourself'], answer: 2, explain: 'Then the rest is believed as well.' },
    { q: 'You don\'t know the answer to a question. What do you say?', options: ['"I don\'t know. You\'ll have the answer by Thursday."', 'Something that sounds right', '"That isn\'t important."'], answer: 0, explain: 'And then really send it by Thursday.' },
    { q: '"Isn\'t that a very young company?" What is it really about?', options: ['The age of the founders', 'The worry whether it will still exist in some years', 'The logo'], answer: 1, explain: 'Answer the worry, not the word.' }
  ],
  project:
  {
    id: 'defending-your-choice-p',
    title: 'Your defence',
    instructions: `<p>Prepare the defence of a stack decision, from this course or your own life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did it depend on? One sentence', placeholder: '...', rows: 4 }, { label: '2. What do you give up for it?', placeholder: '...', rows: 4 }, { label: '3. The hardest question, and your answer', placeholder: '...', rows: 4 }, { label: '4. What would change your mind?', placeholder: '...', rows: 4 }, { label: '5. What don\'t you know? How will you find out?', placeholder: '...', rows: 4 }],
    checklist: ['The weak side comes from me, not from the others', 'No technical word without need', 'There\'s a real "I don\'t know"'],
    model: `<p><b>It depended on</b> two volunteers being able to repair it on their own.</p>
<p><b>We give up</b> a page that feels as smooth as an app.</p>
<p><b>Hardest question:</b> "Why not a finished service?" Because it costs $60 a month and we take in $80.</p>
<p><b>Mind changed:</b> if we get a grant, or if both of us stop.</p>
<p><b>Don't know:</b> whether 1,000 photos make the page slow. I'll try it on Sunday with 1,000 cat pictures.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
