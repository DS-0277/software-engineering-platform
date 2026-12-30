window.LESSONS.push({
  id: 'production-away',
  title: 'Production stays away',
  summary: 'Separate access, read-only copies, and a person at the last step.',
  sections: [
    {
      heading: 'The door that stays shut',
      html: `
<p><b>Production</b> is the system that real people are using right now. The most important rule in this chapter: <b>an agent that's building doesn't have the key to it.</b> Not "it shouldn't". It doesn't have it.</p>
<ul><li><b>Separate:</b> development, test and production have their own databases and their own keys</li><li><b>Copies:</b> if it needs real data, then a copy, read-only and with names made unrecognisable</li><li><b>One way:</b> changes get into production only through the pipeline: check, review, button. For everybody, for you as well</li><li><b>A person presses the button</b> for everything that can't be undone</li></ul>
`
    },
    {
      heading: 'And if something\'s on fire?',
      html: `
<p>On Saturday at 8:20 the page is down. Now it's tempting to give the agent access to production, "just this once". That's exactly when the misunderstanding is most expensive.</p>
<p>Better: it may <b>read</b> the logs, and suggest. You carry it out. And the first step isn't a repair but going back to the last good version. Whoever has practised that needs one minute.</p>
`
    }
  ],
  exercises: [
    {
      id: 'production-away-1',
      title: 'Real data for a test',
      instructions: `<p>The bug only happens with real orders. The agent asks for a copy of the live database.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A copy in which names, addresses and phone numbers have been replaced', why: 'The pattern of the orders stays, and nobody is in it.' },
      { text: 'Refuse, it has to manage without', why: 'Then you\'ll be looking for the bug by hand tonight.' },
      { text: 'Give it the login, only for reading, and change the password again tomorrow', why: 'Then 2,000 names and phone numbers are in the conversation.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the most important rule about production?', options: ['The agent should be careful there', 'The agent that builds doesn\'t have the key to it', 'Only large models may go there'], answer: 1, explain: 'Not "it shouldn\'t". It can\'t.' },
    { q: 'Something\'s on fire on Saturday morning. What\'s the first step?', options: ['Back to the last good version', 'Give the agent access, just this once', 'Have a repair written quickly'], answer: 0, explain: 'After that, there\'s time for the cause.' },
    { q: 'The agent needs real data to find a bug. What does it get?', options: ['The live login, but only for reading and only for an hour', 'Nothing', 'A copy with names and addresses replaced'], answer: 2, explain: 'The pattern is enough. The people don\'t have to be in it.' }
  ],
  project:
  {
    id: 'production-away-p',
    title: 'Your door',
    instructions: `<p>Check how far production is from your agents.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where are the keys to the live system? Could an agent reach them?', placeholder: '...', rows: 4 }, { label: '2. How does a change get there? Is there a second way?', placeholder: '...', rows: 4 }, { label: '3. How long does going back take? When did you last try it?', placeholder: '...', rows: 4 }, { label: '4. For which actions does a person press the button?', placeholder: '...', rows: 4 }, { label: '5. The first thing you\'ll change', placeholder: '...', rows: 4 }],
    checklist: ['The building agent has no key to the live system', 'I\'ve tried going back once for real'],
    model: `<p><b>Keys:</b> in ~/.netrc. So yes, reachable!</p>
<p><b>Way:</b> upload by hand. The second way is also by hand.</p>
<p><b>Going back:</b> never tried. Today: 4 minutes, one picture was missing.</p>
<p><b>Button:</b> mails to everybody, deleting members.</p>
<p><b>First:</b> the login goes into the password manager.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
