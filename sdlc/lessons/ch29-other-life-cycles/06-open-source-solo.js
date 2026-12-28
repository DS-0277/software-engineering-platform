window.LESSONS.push({
  id: 'open-source-solo',
  title: 'Open source and solo projects',
  summary: 'A light process that still works when nobody\'s watching.',
  sections: [
    {
      heading: 'Wednesday, 21:30',
      html: `
<p>No client, no team, an hour after work. Does that need a life cycle? Yes, only a very small one. Because the most common reason why such projects die isn't bad code. It's: <i>after six weeks' break, I didn't know any more where I was.</i></p>
<p>Five habits are nearly always worth it. The rest can go.</p>
`
    },
    {
      heading: 'A solo project',
      html: `
<ul><li><b>A sentence about what it's for</b>, and three about what it isn't. That's your entire analysis</li><li><b>Small pieces:</b> each evening, something's finished that runs</li><li><b>At the end of each evening, one line:</b> "Next: ..." A present for the person that you'll be in six weeks</li><li><b>A test for what mustn't break.</b> Three are better than none</li><li><b>Releasing with one command.</b> Otherwise you'll put it off</li><li><b>The stack:</b> whatever you know best, unless learning is the goal. Don't mix up the two: <i>either</i> finish something <i>or</i> learn something new</li></ul>
`
    },
    {
      heading: 'Open source: with strangers from all over the world',
      html: `
<p>A project that others join in on needs things that you don't notice in an office:</p>
<ul><li><b>README:</b> what is it, for whom, started in five minutes</li><li><b>LICENSE:</b> without a licence, nobody may use it, even if everybody can see it. MIT, Apache 2.0: nearly everything's allowed. GPL: whoever passes it on has to pass on the source code too</li><li><b>CONTRIBUTING:</b> how to take part, which tests, how large</li><li><b>Pipeline</b> that also checks strangers' changes, but <b>without keys</b></li><li><b>Decisions in public</b> and in writing. At midnight in Oakham, it's noon in Tokyo</li><li><b>SECURITY:</b> where do I report a hole?</li><li><b>No:</b> the most important word. "Thank you, that's a good idea, but it doesn't belong in this project." And nobody owes a stranger their weekend</li></ul>
<p>A tip for joining in: begin with the documentation, with a fault that you've found yourself, or with an issue called "good first issue". And ask before you build something big.</p>
`,
      tip: 'Your README is your test for clarity. Write it <i>before</i> the code. If you can\'t explain in three sentences what it\'s for, then it\'s too early for the first line of code.'
    }
  ],
  exercises: [
    {
      id: 'open-source-solo-1',
      title: 'For one, or for many?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Already alone', 'Only with others'],
      items: [
      { text: 'Git, with small commits', bucket: 'Already alone', why: 'Your way back at 23:00' },
      { text: 'CONTRIBUTING file', bucket: 'Only with others', why: 'Who would read it?' },
      { text: 'One line "Next: ..."', bucket: 'Already alone', why: 'For you, in six weeks' },
      { text: 'A code of conduct', bucket: 'Only with others', why: 'As soon as strangers talk to each other' },
      { text: 'Three tests for the most important thing', bucket: 'Already alone', why: 'Nobody else is checking' },
      { text: 'A public vote on the direction', bucket: 'Only with others', why: 'By yourself, that\'s quickly done' }
    ]
    },
    {
      id: 'open-source-solo-2',
      title: '14 strangers are asking when their wish will be ready',
      instructions: `<p>Your free project has 3,000 users. You've got one evening a week.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the project', why: '3,000 people would like a day\'s notice.' },
      { text: 'Work through the nights', why: 'That\'s how projects and people break.' },
      { text: 'Answer honestly: "I\'ve got two hours a week. These are the next three. Whoever wants something else: here\'s how to build it with me."', why: 'Clear, kind, and two of the 14 will help.' },
      { text: 'Don\'t answer any more', why: 'Then it seems dead, although it\'s alive.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why do most after-work projects die?', options: ['Because of the wrong framework', 'After a break, nobody knows any more where they were', 'Because of missing diagrams'], answer: 1, explain: 'One line, "Next: ...", helps more than any tool.' },
    { q: 'A project on the internet has no licence. May you use it?', options: ['Yes, it\'s public', 'Yes, if you\'re nice', 'No, being visible isn\'t permission'], answer: 2, explain: 'Ask, or choose one with a licence.' },
    { q: 'What do you do before building something big for a foreign project?', options: ['Ask whether it\'s wanted', 'Build it as quickly as possible', 'Copy the project'], answer: 0, explain: 'It saves both sides a weekend.' }
  ],
  project:
  {
    id: 'open-source-solo-p',
    title: 'Your five habits',
    instructions: `<p>Set the smallest process that you'll really keep to.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The sentence: what\'s it for? Three things that it isn\'t', placeholder: '...', rows: 4 }, { label: '2. Your five habits', placeholder: '...', rows: 4 }, { label: '3. Which habit did you drop, even though it\'s sensible?', placeholder: '...', rows: 4 }, { label: '4. How do you begin again after six weeks\' break?', placeholder: '...', rows: 4 }, { label: '5. When will you stop, or hand it over?', placeholder: '...', rows: 4 }],
    checklist: ['All five together take less than ten minutes an evening', '"Next: ..." is among them', 'Ending it is allowed'],
    model: `<p><b>For:</b> our tools come back. Not: a shop, an app, a tool for other libraries.</p>
<p><b>Five:</b> Git; "Next:" at the end; three tests; one command for releasing; a copy before each update.</p>
<p><b>Dropped:</b> reviews. Nobody's there. For member data, I ask Karl.</p>
<p><b>After a break:</b> read the last three "Next:" lines, run the tests, one very small thing.</p>
<p><b>Stopping:</b> when Ana stops. The handover page is ready.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
