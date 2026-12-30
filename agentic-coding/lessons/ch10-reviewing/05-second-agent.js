window.LESSONS.push({
  id: 'second-agent',
  title: 'A second agent as a reviewer',
  summary: 'Fresh eyes, false alarms, and their limits.',
  sections: [
    {
      heading: 'Why not the same one?',
      html: `
<p>Whoever wrote it knows what was meant, and reads that into it. That goes for people, and for agents as well: the session that wrote the code still has all its reasons on the shelf. It'll find its own work convincing.</p>
<p>A <b>new session</b> (or a helper, Chapter 17) sees only the code and the brief. That's what "fresh eyes" means. Most tools have a command for it, for example <code>/code-review</code> in Claude Code.</p>
`
    },
    {
      heading: 'How to ask so that something comes of it',
      html: `
<ul><li><b>Give it the brief</b>, not only the diff. "Compare with docs/cancel.md"</li><li><b>Ask for faults, not for an opinion.</b> "Find places where it does something other than what's in the spec. For each one: file, line, an example that goes wrong"</li><li><b>Limit it.</b> "At most five, the worst first. Nothing about style"</li><li><b>Let it prove things.</b> "Write a test that shows the fault." Whatever can't be shown is a suspicion</li></ul>
<p>If you ask "What could be improved?", there'll be twelve suggestions, always. Even for perfect code. An agent that's told to find something finds something.</p>
`
    },
    {
      heading: 'What it can\'t do for you',
      html: `
<p>It doesn't know what Mara really wants. It often has the same blind spots as the first one, especially if it's the same model. And it doesn't sign. A second agent is a <b>sieve before you</b>, not a replacement.</p>
`
    }
  ],
  exercises: [
    {
      id: 'second-agent-1',
      title: 'What do you do with these remarks?',
      instructions: `<p>The second agent has reviewed the cancelling. Its remarks:</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Repair', 'Reject', 'Check first'],
      items: [
      { text: '"Line 9: customer isn\'t checked. Example: ada cancels order 7, which belongs to ben"', bucket: 'Repair', why: 'A place, an example, against the spec' },
      { text: '"Consider using a more functional style"', bucket: 'Reject', why: 'Taste' },
      { text: '"giveBack always gets 1. Example: 3 loaves ordered, 1 back"', bucket: 'Repair', why: 'Can be recalculated in ten seconds' },
      { text: '"Two cancellations at the same time could double the stock"', bucket: 'Check first', why: 'Plausible. Have a test written that shows it' },
      { text: '"closed(114) returns false, orders should be closed at 18:00"', bucket: 'Reject', why: 'Mara decided that 18:00 sharp still counts. It didn\'t know that' },
      { text: '"Add logging, metrics and a retry mechanism"', bucket: 'Reject', why: 'Nobody ordered that' }
    ]
    }
  ],
  quiz: [
    { q: 'Why a new session for the review?', options: ['Because the old one is tired', 'It\'s cheaper, because a new session always takes the smaller model', 'The old one knows its reasons and finds itself convincing'], answer: 2, explain: 'Fresh eyes see what\'s there, not what was meant.' },
    { q: 'Which request brings useful remarks?', options: ['"What could be improved here? Think of everything, from the names to the architecture"', '"Find at most five deviations from the spec, each with an example"', '"Is that good?"'], answer: 1, explain: 'Whoever asks for improvements always gets some.' },
    { q: 'The second agent finds nothing. Is the change good?', options: ['Not necessarily. It may have the same blind spots, and it doesn\'t know what the customer wants', 'Yes, two agents are enough, because the second one would have found every mistake that the first one made', 'Yes, if it was a large model'], answer: 0, explain: 'It\'s a sieve before you, not instead of you.' }
  ],
  project:
  {
    id: 'second-agent-p',
    title: 'Fresh eyes',
    instructions: `<p>Have a change reviewed by a new session, and check the review.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The words of your request', placeholder: '...', rows: 4 }, { label: '2. How many remarks came? How many were right?', placeholder: '...', rows: 4 }, { label: '3. The best one', placeholder: '...', rows: 4 }, { label: '4. A false alarm. Why did it come up?', placeholder: '...', rows: 4 }, { label: '5. Something that YOU found and the agent didn\'t', placeholder: '...', rows: 4 }],
    checklist: ['The reviewer had the brief, not only the code', 'I checked each remark before I had something changed'],
    model: `<p><b>Request:</b> "Compare the last commit with docs/answers.md. At most five deviations, with an example for each."</p>
<p><b>Came:</b> 5. Right: 2.</p>
<p><b>Best:</b> "At 14:01 on Sundays, an answer is still accepted."</p>
<p><b>False alarm:</b> "The number of members is fixed at 22." That's on purpose, and it's in the instructions. It hadn't read them.</p>
<p><b>Me:</b> the button says "Absagen", our people say "Ich kann nicht".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
