window.LESSONS.push({
  id: 'where-it-runs',
  title: 'Where it runs',
  summary: 'Own servers, virtual machines, containers, platforms and serverless.',
  sections: [
    {
      heading: 'Five places to live',
      html: `
<p>Software needs a place where it runs, day and night. There are five kinds, and the difference is always the same question: <b>who looks after what?</b></p>
<ol><li><b>Own servers:</b> a house of your own. You decide everything, and you repair the roof.</li><li><b>Rented server</b> (virtual machine, VM): a rented house. The walls are somebody else's job. Heating, locks and cleaning are yours.</li><li><b>Containers, run for you:</b> you bring your furnished room in a box, and somebody finds a place for it and keeps the lights on.</li><li><b>A ready platform</b> (PaaS): a serviced flat. You bring the code, everything else is done.</li><li><b>Functions</b> (serverless): a hotel room by the minute. You only pay when you're there.</li></ol>
`
    },
    {
      heading: 'What\'s a container?',
      html: `
<p>A <b>container</b> is a box with your program and <b>everything it needs</b>: the right version of the language, all packages, the settings. It runs on your laptop just as it does on the server. "But it works on my machine" is over.</p>
<p>Docker made it well known. The DevOps course teaches it in detail. Here it's enough to know: if you have a container, you can <b>move</b>. Nearly every host can run it.</p>
`
    },
    {
      heading: 'What does it cost?',
      html: `
<p>Compare honestly. The rented server for $12 a month needs somebody who installs updates, watches the disk and gets up at night. Two hours a month at $75 are $150. <b>The cheap server is the expensive one</b>, as long as you're small.</p>
<p>That turns round with size: with 200 machines, a team of its own is cheaper than paying somebody else for each one.</p>
`,
      tip: 'Ask Kofi, not the price list: "Which of these would let you sleep?"'
    }
  ],
  exercises: [
    {
      id: 'where-it-runs-1',
      title: 'Who looks after what?',
      instructions: `<p>A ready platform (PaaS) runs your program.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['You', 'The platform'],
      items: [
      { text: 'The code', bucket: 'You', why: 'Always yours.' },
      { text: 'Security updates for the operating system', bucket: 'The platform', why: 'That\'s what you pay for.' },
      { text: 'Who may see which photo', bucket: 'You', why: 'Nobody else knows your rules.' },
      { text: 'A second machine if the first one fails', bucket: 'The platform', why: 'Without anybody getting up.' },
      { text: 'Updates for the packages that you use', bucket: 'You', why: 'Your packages, your job (Lesson 25.5).' },
      { text: 'The network and electricity', bucket: 'The platform', why: 'Of course.' }
    ]
    },
    {
      id: 'where-it-runs-2',
      title: '"Cloud is always cheaper"',
      instructions: `<p>Somebody says that to you. What's true about it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'At a small size, and when the load goes up and down a lot: usually. With a large and steady load: work it out, including the people.', why: 'The people are nearly always the largest item.' },
      { text: 'That depends on the colour of the cloud', why: 'Grey, mostly.' },
      { text: 'Yes, always', why: 'For 200 busy machines, all day long, it\'s often the other way round.' },
      { text: 'No, never', why: 'With 60 visits a week, it\'s by far the cheapest.' }
    ],
      answer: 0,
      explain: 'Compare the whole bill: machines plus the hours of the people.'
    }
  ],
  quiz: [
    { q: 'What\'s the main difference between the five places?', options: ['The speed', 'How much you have to look after yourself', 'The country'], answer: 1, explain: 'The further along the street, the less is left for you. And the less you can decide.' },
    { q: 'What is in a container?', options: ['The program and everything it needs to run', 'Only the source code', 'A whole computer with a screen'], answer: 0, explain: 'That\'s why it runs in the same way everywhere.' },
    { q: 'When are functions (serverless) a good fit?', options: ['For a program that\'s busy all day long', 'Never', 'When something is needed rarely or in bursts'], answer: 2, explain: 'You pay by the call. With a steady heavy load, that gets expensive.' }
  ],
  project:
  {
    id: 'where-it-runs-p',
    title: 'A home for your system',
    instructions: `<p>Choose a place for a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How much load, and does it go up and down?', placeholder: '...', rows: 4 }, { label: '2. Who looks after it, and how many hours a month do they have?', placeholder: '...', rows: 4 }, { label: '3. Which of the five places? What\'s left for you to do?', placeholder: '...', rows: 4 }, { label: '4. What does it cost, including hours?', placeholder: '...', rows: 4 }, { label: '5. When would you move?', placeholder: '...', rows: 4 }],
    checklist: ['The hours are in the bill', 'Somebody has a name', 'I know the sign for moving'],
    model: `<p><b>Tool library:</b> 40 requests an hour, nothing at night.</p>
<p><b>Ana,</b> two hours a month.</p>
<p><b>A ready platform</b> with one small program. Left for us: code, packages, a look at the backup.</p>
<p><b>Costs:</b> $14 a month plus two hours as a volunteer.</p>
<p><b>Move:</b> if it costs more than $60, or if we need something that the platform can't do.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
