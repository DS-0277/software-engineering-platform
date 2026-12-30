window.LESSONS.push({
  id: 'permission-modes',
  title: 'Permission modes',
  summary: 'Ask, accept edits, automatic, plan only.',
  sections: [
    {
      heading: 'How long is the lead?',
      html: `
<p>Every tool lets you choose how much an agent may do without asking. The names differ, the steps are similar. In Claude Code, December 2026:</p>
<div class="tbl"><table><tr><th>Mode</th><th>May do without asking</th><th>Good for</th></tr><tr><td>Manual (<code>default</code>)</td><td>read</td><td>new project, sensitive places</td></tr><tr><td>Accept edits (<code>acceptEdits</code>)</td><td>read, change files in the project</td><td>daily work, with Git underneath</td></tr><tr><td>Plan (<code>plan</code>)</td><td>read, nothing else</td><td>exploring, planning</td></tr><tr><td>Auto (<code>auto</code>)</td><td>what a second model considers harmless</td><td>longer tasks</td></tr><tr><td>Don't ask (<code>dontAsk</code>)</td><td>only what's expressly allowed. Everything else is refused</td><td>scripts, the pipeline</td></tr><tr><td>Bypass (<code>bypassPermissions</code>)</td><td>everything</td><td>only in a room that you can throw away</td></tr></table></div>
<p><code>Shift+Tab</code> switches between the usual ones. Codex and Grok Build have similar steps; look at the comparison below.</p>
`
    },
    {
      heading: 'Three remarks on them',
      html: `
<ul><li><b>Bypass isn't "for professionals".</b> Its place is a container without a network and without secrets (Lesson 12.6)</li><li><b>Auto isn't a guarantee.</b> There, a model judges the actions of a model. It catches a lot, and not everything</li><li><b>Don't ask</b> is the most underrated one. In a script, nobody is there to answer. So everything that isn't on the list gets refused, instead of the script hanging</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'permission-modes-1',
      title: 'Which mode?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Manual', 'Accept edits', 'Plan', 'Don\'t ask', 'Bypass'],
      items: [
      { text: 'A project that you got from a stranger an hour ago', bucket: 'Manual', why: 'You don\'t know yet what\'s in it' },
      { text: 'Build the third page like the first two, on a branch', bucket: 'Accept edits', why: 'Files only, and Git underneath' },
      { text: '"How would you replace the date library?"', bucket: 'Plan', why: 'Nothing\'s to be changed yet' },
      { text: 'Every night, a script has the list of dependencies checked', bucket: 'Don\'t ask', why: 'Nobody\'s there to answer' },
      { text: 'An experiment in a container without a network', bucket: 'Bypass', why: 'The worst case: throw the container away' }
    ]
    }
  ],
  quiz: [
    { q: 'Where does "bypass" belong?', options: ['On the server, so that it\'s quick', 'With experienced people', 'In a throwaway room without a network and without secrets'], answer: 2, explain: 'There, the worst case is boring.' },
    { q: 'What does "don\'t ask" do in a script?', options: ['What isn\'t expressly allowed gets refused, instead of waiting for an answer', 'It allows everything, because nobody\'s there whom the script could ask a question', 'It sends you a message'], answer: 0, explain: 'In the pipeline, nobody\'s there to click.' },
    { q: 'Is "auto" a security boundary?', options: ['Yes, a model checks everything', 'No. It\'s a helpful sieve that can also be wrong', 'Yes, if the model is large'], answer: 1, explain: 'Boundaries are drawn by rules, rooms and missing keys.' }
  ],
  project:
  {
    id: 'permission-modes-p',
    title: 'Your modes',
    instructions: `<p>Decide which mode you use when.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My usual mode, and why', placeholder: '...', rows: 4 }, { label: '2. When do I shorten the lead?', placeholder: '...', rows: 4 }, { label: '3. When do I lengthen it, and what has to be true before that?', placeholder: '...', rows: 4 }, { label: '4. How do I see which mode is on at the moment?', placeholder: '...', rows: 4 }],
    checklist: ['For the longest lead, there\'s a condition, not only a feeling', 'I\'ve tried out switching'],
    model: `<p><b>Usual:</b> accept edits. I read diffs, not single questions.</p>
<p><b>Shorter:</b> import and login. And after 5 p.m.</p>
<p><b>Longer:</b> auto, if the folder is clean, no key is in it, and the task has a check.</p>
<p><b>See:</b> at the bottom of the window. I'd overlooked it for weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
