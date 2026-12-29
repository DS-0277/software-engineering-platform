window.LESSONS.push({
  id: 'not-the-agent',
  title: 'Not the agent\'s fault',
  summary: 'Unclear spec, broken set-up, missing access.',
  sections: [
    {
      heading: 'Look at the floor before you scold the cook',
      html: `
<p>Sometimes the agent fails again and again, and you change the model, the tool, the wording. And the cause is somewhere else entirely: the test database is empty. The spec contradicts itself. A key has expired.</p>
<p>If two good attempts fail, ask: "<b>Could a good colleague do it with what's there?</b>" Give them the same brief, the same computer, the same access. If the answer is no, a larger model won't help either.</p>
`
    },
    {
      heading: 'The five layers',
      html: `
<ol><li><b>Environment:</b> does the project even start? Are the packages installed, the database filled?</li><li><b>Access:</b> can it reach what it needs? Is something blocked, expired, forbidden?</li><li><b>Checks:</b> does the test even test the right thing? Does it flicker?</li><li><b>Brief and spec:</b> is it clear? Does something contradict something else?</li><li><b>Agent:</b> only now. Context full, wrong model, bad idea</li></ol>
<p>A good first question to the agent, by the way, is: "<b>What's stopping you?</b>" Surprisingly often, it'll tell you: "I can't start the tests because port 3000 is in use." It just worked around it, without mentioning it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'not-the-agent-1',
      title: 'Where does the cause lie?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Environment', 'Access', 'Check', 'Brief', 'Agent'],
      items: [
      { text: 'All 40 tests are red, even before the change', bucket: 'Environment', why: 'So it can\'t be the change' },
      { text: '"I couldn\'t load the page, so I assumed what\'s in it"', bucket: 'Access', why: 'Blocked by the network rules' },
      { text: 'A test fails about every tenth time, no matter what\'s changed', bucket: 'Check', why: 'It flickers' },
      { text: 'The spec says 12:00 in one place and 13:00 in another', bucket: 'Brief', why: 'It can only get it wrong' },
      { text: 'After two hours in one session, it mixes up stalls and customers', bucket: 'Agent', why: 'Start a new session' },
      { text: '"Make it better"', bucket: 'Brief', why: 'What\'s better?' }
    ]
    }
  ],
  quiz: [
    { q: 'All the tests are red before the agent has changed anything. What do you do?', options: ['Tell the agent to repair them on the side', 'Get the environment in order first', 'Take a larger model'], answer: 1, explain: 'Otherwise nobody can tell what the change did.' },
    { q: 'Which question helps you find the layer?', options: ['"Could a good colleague do it with what\'s there?"', '"Which model is the best?"', '"Whose fault is it?"'], answer: 0, explain: 'If not, it isn\'t the agent.' },
    { q: 'What\'s a good question for an agent that\'s stuck?', options: ['"Why are you so slow?"', '"Can you try harder?"', '"What\'s stopping you?"'], answer: 2, explain: 'It often works round an obstacle without mentioning it.' }
  ],
  project:
  {
    id: 'not-the-agent-p',
    title: 'Check the floor',
    instructions: `<p>Take something that has gone wrong with an agent, and go through the five layers.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Environment: does the project start on a fresh computer?', placeholder: '...', rows: 4 }, { label: '2. Access: what was blocked?', placeholder: '...', rows: 4 }, { label: '3. Checks: did they test the right thing?', placeholder: '...', rows: 4 }, { label: '4. Brief: where was it unclear?', placeholder: '...', rows: 4 }, { label: '5. Agent: what\'s left that was really its fault?', placeholder: '...', rows: 4 }],
    checklist: ['I began at the bottom', 'The cause that I found has been repaired, not worked around'],
    model: `<p><b>Environment:</b> <code>npm install</code> failed with a message that I'd been ignoring for weeks.</p>
<p><b>Access:</b> fine.</p>
<p><b>Checks:</b> fine.</p>
<p><b>Brief:</b> "like last time". The agent doesn't know last time.</p>
<p><b>Agent:</b> nothing. I'd blamed it for three days.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
