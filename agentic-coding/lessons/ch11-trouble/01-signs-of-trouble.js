window.LESSONS.push({
  id: 'signs-of-trouble',
  title: 'Signs of trouble',
  summary: 'Going in circles, growing changes, vague success.',
  sections: [
    {
      heading: 'You can smell it',
      html: `
<p>An experienced cook smells that something's burning before there's smoke. With agents, there are such smells, too. They show up in the course of the conversation, long before the result is wrong:</p>
<div class="tbl"><table><tr><th>Smell</th><th>What it usually means</th></tr><tr><td>It changes the same place for the third time</td><td>It's guessing. Something about its picture is wrong</td></tr><tr><td>The change is getting bigger and bigger</td><td>It repairs consequences, not the cause</td></tr><tr><td>"Should work now" without any output</td><td>It hasn't checked</td></tr><tr><td>"For the time being, I'll simplify the test"</td><td>It's moving the target</td></tr><tr><td>It apologises a lot</td><td>The conversation is full of failed attempts</td></tr><tr><td>It reads the same file again and again</td><td>It's no longer sure what's in it</td></tr><tr><td>"The rest is working"</td><td>One part isn't. Which one?</td></tr></table></div>
`
    },
    {
      heading: 'What you do then',
      html: `
<p><b>Stop. Look. Ask one question.</b> "What do you think is the cause, and what speaks for it?" If a clear answer comes, let it go on. If something vague comes, you go back (next lesson).</p>
<p>The worst reaction is hope: "Perhaps it'll manage in the next round."</p>
`
    }
  ],
  exercises: [
    {
      id: 'signs-of-trouble-1',
      title: 'Go on, or step in?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Let it go on', 'Step in'],
      items: [
      { text: 'A test is red, it names the line and repairs it', bucket: 'Let it go on', why: 'That\'s the loop doing its job' },
      { text: 'For the third time, it changes the same condition: >, >=, >', bucket: 'Step in', why: 'It\'s guessing' },
      { text: '"I\'ll switch off the check for now"', bucket: 'Step in', why: 'The target is being moved' },
      { text: 'It reads four files before it writes anything', bucket: 'Let it go on', why: 'That\'s a good sign' },
      { text: 'The diff has grown from 1 to 14 files', bucket: 'Step in', why: 'The cause is somewhere else' },
      { text: '"I was wrong about the time zone. The log shows ..."', bucket: 'Let it go on', why: 'It corrects itself because of evidence' }
    ]
    }
  ],
  quiz: [
    { q: 'The agent changes <code>&gt;</code> to <code>&gt;=</code> and back to <code>&gt;</code>. What does that show?', options: ['It\'s thorough and tries out every possibility to be sure', 'It\'s guessing instead of looking for the cause', 'It\'s nearly finished'], answer: 1, explain: 'Stop, and ask what speaks for its assumption.' },
    { q: 'The change grows from 1 to 14 files. What\'s the likely reason?', options: ['It repairs consequences, not the cause', 'The task was too small', 'It\'s working particularly fast'], answer: 0, explain: 'Go back, and look for the place where it begins.' },
    { q: '"The rest is working." What do you ask?', options: ['Nothing, that\'s good news', '"Since when has it been working, and who else has noticed?"', '"Which part isn\'t, and what does the message say?"'], answer: 2, explain: 'Vague success is a smell.' }
  ],
  project:
  {
    id: 'signs-of-trouble-p',
    title: 'Your smells',
    instructions: `<p>Remember two occasions when something went thoroughly wrong, with an agent or without.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was the first sign? When did it come?', placeholder: '...', rows: 4 }, { label: '2. When did you react?', placeholder: '...', rows: 4 }, { label: '3. What would the time in between have been worth?', placeholder: '...', rows: 4 }, { label: '4. Your three most important smells from now on', placeholder: '...', rows: 4 }],
    checklist: ['The signs are something that can be seen, not a feeling', 'I\'ve got a sentence ready for stepping in'],
    model: `<p><b>First sign:</b> it was the second time that it "corrected" the import, and I didn't look.</p>
<p><b>Reacted:</b> after an hour, when the page was white.</p>
<p><b>Worth:</b> 50 minutes, and my good mood.</p>
<p><b>Smells:</b> same place twice. More than five files. "For now".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
