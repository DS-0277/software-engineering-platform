window.LESSONS.push({
  id: 'learning-from-users',
  title: 'Learning from users',
  summary: 'Interviews, watching and surveys.',
  sections: [
    {
      heading: 'Three ways to learn',
      html: `
<ul><li><b>Talking:</b> good for "why". Five to eight talks per group of users often show the most important patterns.</li><li><b>Watching:</b> good for what people do without thinking. Paul never said that he writes the plant's name on the back of his hand. You have to see it.</li><li><b>Asking many (a survey):</b> good for "how many". But only when you already know what to ask.</li></ul>
<p>Begin with talking and watching. Surveys come later, to count what you've found.</p>
`
    },
    {
      heading: 'Questions that don\'t lie to you',
      html: `
<p>People are polite. If you ask "Do you like our idea?", they say yes. It means nothing.</p>
<ul><li>Not <b>leading</b>: "How much would it help you ...?" already contains the answer.</li><li>Not about the <b>future</b>: "Would you pay?" costs nothing to answer. Better: "What have you paid for something like it?"</li><li>Not <b>two at once</b>: "Is it quick and easy?" What if it's only one of the two?</li><li>And after the question: <b>be quiet.</b> Count to five. The best sentence often comes after the pause.</li></ul>
`
    },
    {
      heading: 'Be careful with people',
      html: `
<p>Tell them what it's for, and what happens with your notes. Ask before you record anything. Write down only what you need, and not the name if you don't need it. Say thank you, and later tell them what came of it.</p>
<p>And look at <b>whom you're not hearing</b>. If you only ask customers in the shop, you'll never learn why others stopped coming.</p>
`,
      tip: 'Go in twos: one asks, one writes. Whoever has to do both does neither well.'
    }
  ],
  exercises: [
    {
      id: 'learning-from-users-1',
      title: 'Which way fits?',
      instructions: `<p>You'd like to know why customers cancel half an hour before the visit. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Charge more for cancelling late', why: 'You\'d fight something that you don\'t understand.' },
      { text: 'Ask Paul why he thinks they do it', why: 'Worth hearing. But it\'s a guess about others.' },
      { text: 'A survey to 4,000 customers with ten possible reasons', why: 'You\'d only get the reasons that you thought of yourself.' },
      { text: 'Call six people who did it last month and let them tell you about that day', why: 'First find the reasons. Counting them comes later.' }
    ],
      answer: 3,
      explain: '"Why" needs a talk. "How many" needs a count, and it comes afterwards.'
    },
    {
      id: 'learning-from-users-2',
      title: 'Talk, watch, or count?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Watch', 'Talk', 'Count'],
      items: [
      { text: 'What Paul does with his hands while he\'s on the phone', bucket: 'Watch', why: 'He doesn\'t notice it himself.' },
      { text: 'Why Mrs. Yilmaz didn\'t leave a message', bucket: 'Talk', why: 'Only she knows.' },
      { text: 'How many customers have an iPhone', bucket: 'Count', why: 'A number, and the web page may already know it.' },
      { text: 'What people are afraid of when their plant looks ill', bucket: 'Talk', why: 'A "why" question.' },
      { text: 'Which of four reminder times most people prefer', bucket: 'Count', why: 'The choices are known. Now you can count.' },
      { text: 'How somebody takes a photo of a leaf in bright sun', bucket: 'Watch', why: 'You\'ll see things that nobody would tell you.' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a survey useful?', options: ['At the very beginning', 'When you already know the possible answers and want to know how many', 'Never'], answer: 1, explain: 'First find the reasons, then count them.' },
    { q: 'What\'s wrong with "Would you pay $25 for it?"', options: ['It asks about the future and costs nothing to answer', 'It\'s too short', 'Money must not be mentioned'], answer: 0, explain: 'Ask what they\'ve really paid for something like it.' },
    { q: 'Why do you watch people, and not only talk to them?', options: ['To check on them', 'They do many things without noticing, so they can\'t tell you about them', 'Because it\'s quicker'], answer: 1, explain: 'Like the plant\'s name on the back of Paul\'s hand.' }
  ],
  project:
  {
    id: 'learning-from-users-p',
    title: 'A plan for five talks',
    instructions: `<p>Prepare five talks for Plant Clinic, or for your own idea.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do we want to know? One sentence', placeholder: '...', rows: 4 }, { label: '2. Whom do we ask, and who would easily be forgotten?', placeholder: '...', rows: 4 }, { label: '3. Five questions, in order', placeholder: '...', rows: 4 }, { label: '4. What do we say at the beginning about notes and names?', placeholder: '...', rows: 4 }, { label: '5. Which answer would surprise us?', placeholder: '...', rows: 4 }],
    checklist: ['No question can be answered with yes or no', 'No question asks what they would do', 'At least one person has stopped coming to us'],
    model: `<p><b>We want to know:</b> what people do between "the plant looks ill" and "I ask for help".</p>
<p><b>Whom:</b> three customers of the clinic, one who only buys plants, one who has complained. Easily forgotten: people who don't like phoning.</p>
<p><b>Questions:</b> Tell me about the last sick plant. What did you do first? And then? Who did you ask? What was the most annoying part?</p>
<p><b>At the beginning:</b> "I take notes, without your name. In three weeks I'll throw them away. You can stop at any time."</p>
<p><b>A surprise:</b> if people don't want a doctor at all but only want to hear "It's not your fault."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
