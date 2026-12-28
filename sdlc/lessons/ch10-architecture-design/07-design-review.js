window.LESSONS.push({
  id: 'design-review',
  title: 'Design reviews',
  summary: 'Finding trouble while it\'s still a drawing.',
  sections: [
    {
      heading: 'The cheapest mistakes',
      html: `
<p>A mistake in a drawing costs an eraser. The same mistake after the launch costs a weekend. So before you build something larger, others look at the design: a <b>design review</b>.</p>
<p>It isn't an exam. The question isn't "Is it good?" but "<b>Under what circumstances does it break?</b>"</p>
`
    },
    {
      heading: 'Questions that almost always find something',
      html: `
<ul><li>What happens if this part <b>fails for an hour</b>?</li><li>What happens if it <b>arrives twice</b>?</li><li>What happens with <b>ten times as much</b>?</li><li>Who could <b>do harm</b> with it?</li><li>How do we get <b>back</b> if it was wrong?</li><li>How do we <b>notice</b> that it's broken?</li><li>What's the <b>simplest</b> thing that would do as well?</li></ul>
`,
      tip: 'Send the page two days before, and begin the meeting with five quiet minutes for reading. Nobody has to admit that they haven\'t read it.'
    }
  ],
  exercises: [
    {
      id: 'design-review-1',
      title: 'Helps or harms?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helps', 'Harms'],
      items: [
      { text: '"What happens if the message arrives twice?"', bucket: 'Helps', why: 'A concrete case.' },
      { text: '"I\'d have done it completely differently"', bucket: 'Harms', why: 'And what\'s Priya supposed to do with that?' },
      { text: '"I like the small copy on the computer. How old may it be?"', bucket: 'Helps', why: 'What\'s good, and a real question.' },
      { text: '"Everybody uses X for that nowadays"', bucket: 'Harms', why: 'Not a reason.' },
      { text: '"What would we do if we only had a week?"', bucket: 'Helps', why: 'Finds the simplest version.' },
      { text: 'Half an hour about the names of the boxes', bucket: 'Harms', why: 'Later, or never.' }
    ]
    },
    {
      id: 'design-review-2',
      title: 'The boss is in the room',
      instructions: `<p>Mira would like to come along to the design review. What do you think about?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Great, then it will be decided at once.', why: 'And who would still say "I don\'t understand it"?' },
      { text: 'She may never come.', why: 'She\'s a clever person with good questions.' },
      { text: 'People admit mistakes less easily when the boss is listening. "Would you like to come at the end, for the summary?"', why: 'Protects the open talk and keeps her informed.' },
      { text: 'Priya should only show the good parts.', why: 'Then you don\'t need a review.' }
    ],
      answer: 2,
      explain: 'A review lives from people saying "I don\'t know". Make that easy.'
    }
  ],
  quiz: [
    { q: 'What is the best question in a design review?', options: ['"Is it good?"', '"Under what circumstances does it break?"', '"Who did that?"'], answer: 1, explain: 'Best of all with a concrete case and with times.' },
    { q: 'Who should find the solution?', options: ['Those who will build it, after the meeting', 'Everybody, in the meeting', 'The boss'], answer: 0, explain: 'In the review you find problems. Five people designing at once is expensive.' },
    { q: 'Why send the design two days before?', options: ['For politeness', 'So that nobody comes', 'So that the time is used for questions instead of for presenting'], answer: 2, explain: 'Or begin with five quiet minutes for reading.' }
  ],
  project:
  {
    id: 'design-review-p',
    title: 'Review a design',
    instructions: `<p>Take a drawing of your own from Lesson 10.2 or somebody else's. Ask it the seven questions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s it about, in two sentences?', placeholder: '...', rows: 4 }, { label: '2. Four of the questions, with an honest answer', placeholder: '...', rows: 4 }, { label: '3. The worst thing you found', placeholder: '...', rows: 4 }, { label: '4. What do you change now, what later, what not at all?', placeholder: '...', rows: 4 }],
    checklist: ['I played through at least one concrete case with times', 'There\'s something good in it as well', 'Every change has a name beside it'],
    model: `<p><b>About:</b> photos go to the server, then into the storage. Lena gets a message.</p>
<p><b>Storage fails for an hour:</b> the customer sees an error. Better: keep the photo and try again later. <b>Arrives twice:</b> two entries. Each photo gets a number from the phone, then the second one is recognised. <b>Do harm:</b> somebody sends 10,000 photos. A limit of 10 a day. <b>Notice:</b> not at all so far!</p>
<p><b>The worst:</b> nobody notices when photos no longer reach Lena.</p>
<p><b>Now:</b> a message if no photo has arrived for four hours on a working day. Kofi. <b>Later:</b> try again by itself. <b>Not:</b> a second storage.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
