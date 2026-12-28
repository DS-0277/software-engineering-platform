window.LESSONS.push({
  id: 'standards-maturity',
  title: 'Standards and maturity models',
  summary: 'ISO/IEC/IEEE 12207 and CMMI in plain words.',
  sections: [
    {
      heading: 'A dictionary for the life cycle',
      html: `
<p>What does "verification" mean exactly? And "validation"? If a German car maker, an Indian software company and an American authority work together, everybody needs the same words. That's what <b>ISO/IEC/IEEE 12207</b> is for. It describes <i>which</i> processes there are in the life of software (about 30, from purchasing to switching off) and what should come out of them. It does <b>not</b> tell you how or in which order, and no tools either.</p>
<p>The edition from <b>2026</b> replaced the one from 2017. It says more clearly that the processes can run in rounds and at the same time, so it fits agile work too. The six phases of this course are a simple picture of it.</p>
`
    },
    {
      heading: 'Maturity models: five steps',
      html: `
<p><b>CMMI</b> asks: how dependably does an organisation work? In five levels, simplified:</p>
<ol><li><b>Initial:</b> it works if the right people have a good day</li><li><b>Managed:</b> each project is planned and followed</li><li><b>Defined:</b> the whole company has a common way that's adapted</li><li><b>Quantitatively managed:</b> numbers show what's normal</li><li><b>Optimizing:</b> it keeps getting better, on purpose</li></ol>
<p>Large clients, above all authorities and the defence industry, sometimes demand a certain level. An inspection costs a lot of time and money.</p>
<p><b>What's good about it:</b> it finds gaps that you no longer notice yourself. <b>What's dangerous:</b> working for the certificate. Then there are folders for everything, and the program's still bad. A level says something about the way of working, not about the product.</p>
`,
      tip: 'Read the table of contents of 12207 once, as a list of questions: "Do we have something for that? For switching off? For the handover?" That takes an hour, costs nothing, and usually finds two gaps.'
    }
  ],
  exercises: [
    {
      id: 'standards-maturity-1',
      title: 'Is it worth it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No', 'Yes, as a list of questions'],
      items: [
      { text: 'You\'re applying for a contract with an authority that demands CMMI level 3', bucket: 'Yes', why: 'Then it\'s your ticket to get in' },
      { text: 'A studio with nine people would like to "seem more professional"', bucket: 'No', why: 'Better show good work' },
      { text: 'A supplier for cars has to prove its processes', bucket: 'Yes', why: 'There\'s a model of its own for that, Automotive SPICE' },
      { text: 'You\'re writing your way of working down for the first time', bucket: 'Yes, as a list of questions', why: 'Take what helps' },
      { text: 'As a punishment after a failed project', bucket: 'No', why: 'Then only the folders get thicker' }
    ]
    }
  ],
  quiz: [
    { q: 'What does ISO/IEC/IEEE 12207 tell you?', options: ['Which processes there are in the life of software, and what should come out of them', 'Which programming language to take', 'How to run a daily meeting'], answer: 0, explain: 'A common language, not a method.' },
    { q: 'Does a high CMMI level guarantee good software?', options: ['Yes, always', 'No, it says something about the way of working, not about the product', 'Only from level 5'], answer: 1, explain: 'Good habits help. They don\'t prove anything about the result.' },
    { q: 'When\'s a certificate worth it?', options: ['As decoration for the start page', 'After every failed project', 'When clients or laws demand it, and it opens doors for you'], answer: 2, explain: 'Otherwise, take the questions and leave the folder.' }
  ],
  project:
  {
    id: 'standards-maturity-p',
    title: 'Your level, honestly',
    instructions: `<p>Look at your way of working through the glasses of a stranger.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What works only because a certain person is there?', placeholder: '...', rows: 4 }, { label: '2. What\'s written down, and is it really done like that?', placeholder: '...', rows: 4 }, { label: '3. Which process from the life cycle is missing at your place? Purchasing? Handover? Switching off?', placeholder: '...', rows: 4 }, { label: '4. Would a certificate bring you anything? What?', placeholder: '...', rows: 4 }, { label: '5. One step up: what would it be?', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t made it look nicer than it is', 'One gap was new to me', 'The step is small enough for one month'],
    model: `<p><b>Only because of a person:</b> installing (me), knowing where things are (Tom).</p>
<p><b>Written down:</b> opening times. Yes. What to do about lost tools: yes, but nobody does it.</p>
<p><b>Missing:</b> handover. If I'm run over by a bus, nobody can do anything.</p>
<p><b>Certificate:</b> nothing at all.</p>
<p><b>One step:</b> a page "How to start it", and Karl does it once without me.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
