window.LESSONS.push({
  id: 'languages-compared',
  title: 'Languages compared',
  summary: 'JavaScript, Python, Java, Kotlin, C#, Go, PHP, Ruby and Rust.',
  sections: [
    {
      heading: 'Nine good answers',
      html: `
<p>All nine can run a backend for Plant Clinic. Really all of them. So the question "Which is the best language?" has no answer. Better: "<b>Which one is right for us, for this, for the next five years?</b>"</p>
`
    },
    {
      heading: 'Four differences that you\'ll feel',
      html: `
<ol><li><b>Are mistakes found before it runs?</b> TypeScript, Kotlin, Java, C#, Go and Rust check types beforehand. Python and Ruby don't by themselves, PHP partly. In a program that has to live for five years, that saves many evenings.</li><li><b>What's lying ready?</b> Python has everything for data and AI. Java and C# have everything for large companies. JavaScript has everything, five times over.</li><li><b>Who can do it?</b> In your town, at your salary?</li><li><b>How does it feel to run it?</b> Go and Rust produce one small file. Others bring a running environment with them and need more memory.</li></ol>
`
    },
    {
      heading: 'One language in front and behind',
      html: `
<p>For small teams there's a strong argument: if the web page is written in TypeScript anyway, the backend can be too. One language, one kind of tests, and everybody can help everywhere. The <b>types from the contract</b> are the same on both sides.</p>
<p>It isn't always the winner. If the heart of your product is a calculation with data, Python has more to offer. If there are already ten services in Java, an eleventh one in Go is a small island on which soon only one person lives.</p>
`,
      tip: 'Think of the person who has to repair it on a Sunday in three years. Which language do they know?'
    }
  ],
  exercises: [
    {
      id: 'languages-compared-1',
      title: 'Which language is obvious?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Python', 'Java or Kotlin', 'TypeScript', 'Go', 'PHP', 'Rust'],
      items: [
      { text: 'An app that recognises plant diseases in photos', bucket: 'Python', why: 'Nearly all tools for that begin in Python.' },
      { text: 'A new service in a bank with 200 Java developers', bucket: 'Java or Kotlin', why: 'The people and the rules are already there.' },
      { text: 'A web team of three builds its first own backend', bucket: 'TypeScript', why: 'One language for everything.' },
      { text: 'A small tool that runs on 500 servers and should start at once', bucket: 'Go', why: 'One file, no environment.' },
      { text: 'A club with cheap web space and a page that somebody knows from the past', bucket: 'PHP', why: 'Works nearly everywhere, and cheaply.' },
      { text: 'Part of a browser in which one mistake opens a door for attackers', bucket: 'Rust', why: 'The greatest care is worth the effort here.' }
    ]
    },
    {
      id: 'languages-compared-2',
      title: 'Jonas wants Rust',
      instructions: `<p>Jonas has learned Rust and is delighted. "It's the fastest and the safest! Let's build the backend with it." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, Rust is too difficult."', why: 'That hurts, and it isn\'t quite true.' },
      { text: '"Great, off we go!"', why: 'Priya can\'t read it.' },
      { text: '"What would be better for the clinic? We have 60 visits a week and two TypeScript people. But the small part of the front desk program is Rust anyway. Would you like to take that over?"', why: 'The need decides, and the delight gets a good place.' },
      { text: '"Ask Mira."', why: 'Mira doesn\'t know either.' }
    ],
      answer: 2,
      explain: 'Say what the product needs, and look for a place where the delight does good.'
    }
  ],
  quiz: [
    { q: 'What\'s the better question than "Which language is the best?"', options: ['Which one fits us, this task and the next five years?', 'Which one is the newest?', 'Which one has the nicest logo?'], answer: 0, explain: 'All nine could do it.' },
    { q: 'What do languages with checked types save?', options: ['Memory', 'Evenings: many mistakes are found before the program runs', 'Tests'], answer: 1, explain: 'You still need tests, for the rules themselves.' },
    { q: 'When is Python the obvious choice?', options: ['For every web page', 'When speed counts more than anything', 'When the heart of the product is data or AI'], answer: 2, explain: 'Its tools for that are far ahead.' }
  ],
  project:
  {
    id: 'languages-compared-p',
    title: 'Your language',
    instructions: `<p>Choose the backend language for a project, and argue for it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does the backend mainly do?', placeholder: '...', rows: 4 }, { label: '2. What can the team do already?', placeholder: '...', rows: 4 }, { label: '3. The three candidates', placeholder: '...', rows: 4 }, { label: '4. Your choice, and its weak side', placeholder: '...', rows: 4 }, { label: '5. What would have to be different for you to choose another one?', placeholder: '...', rows: 4 }],
    checklist: ['The word "best" isn\'t in it', 'I\'ve thought of the Sunday in three years', 'The weak side is honest'],
    model: `<p><b>Backend for the tool library:</b> lists, reservations, reminders. No heavy calculations.</p>
<p><b>Team:</b> two volunteers, a little Python from evening classes.</p>
<p><b>Candidates:</b> Python, PHP, TypeScript.</p>
<p><b>Choice:</b> Python, because both can read it. <b>Weak side:</b> mistakes only show when it runs. That's why we write tests for the reservation rules.</p>
<p><b>Another one:</b> if there was somebody here who builds web pages for a living, it would be TypeScript.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
