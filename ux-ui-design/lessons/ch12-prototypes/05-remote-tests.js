window.LESSONS.push({
  id: 'remote-tests',
  title: 'With or without you',
  summary: 'In person, by video, or on their own.',
  sections: [
    {
      heading: 'Three ways to watch',
      html: `
<div class="tbl"><table><tr><th></th><th><b>In person</b></th><th><b>By video call</b></th><th><b>On their own</b> (unmoderated)</th></tr><tr><td>You're</td><td>beside them</td><td>on the screen</td><td>not there at all</td></tr><tr><td>You see</td><td>hands, face, glasses, sun</td><td>screen and voice</td><td>a recording and figures</td></tr><tr><td>Follow-up questions</td><td>yes</td><td>yes</td><td>no</td></tr><tr><td>People</td><td>those nearby</td><td>everywhere</td><td>many, quickly</td></tr><tr><td>Time for five people</td><td>one to two days</td><td>one day</td><td>a few hours</td></tr><tr><td>Good for</td><td>machine, pier, older people</td><td>website, app</td><td>short, clear tasks, comparisons</td></tr></table></div>
<p><b>Moderated</b> means: someone leads. <b>Unmoderated</b>: a tool shows the tasks, and people do them alone, whenever it suits them.</p>
`
    },
    {
      heading: 'Without you: what has to be different',
      html: `
<p>Nobody's there to explain. So:</p>
<ul><li><b>Every task has to be understood without you.</b> Try it on two people first.</li><li><b>Three or four tasks,</b> 15 minutes at most.</li><li><b>Build in a check:</b> a question whose answer shows that somebody really read it.</li><li><b>Expect waste.</b> Some just click through quickly to get the reward. Look at the recordings, not only at the figures.</li><li><b>More people:</b> 20 to 40, because some drop out and because you're comparing figures.</li></ul>
`
    },
    {
      heading: 'Can an AI test instead of people?',
      html: `
<p>Some tools offer "synthetic users": a language model plays Marek. In the survey by the Nielsen Norman Group (2026, 521 people from the field, checked in December 2026), 11% said they used something like that.</p>
<p>It can help to find <b>typing mistakes in your tasks</b> or to rehearse a conversation. But a model has never stood at the pier in the rain, and it's more patient and more polite than any person. <b>It isn't evidence.</b> More about that in Chapter 30.</p>
`,
      tip: 'In a video call, let people use <b>their own</b> device. Your perfect laptop shows you a world that they don\'t live in.'
    }
  ],
  exercises: [
    {
      id: 'remote-tests-1',
      title: 'Which kind of test?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In person', 'By video', 'On their own'],
      items: [
      { text: 'Does the crew\'s scanner work with gloves on?', bucket: 'In person', why: 'Hands, cold, a real scanner.' },
      { text: 'Five people who moved to another country buy a ticket for their parents', bucket: 'By video', why: 'Far away, and you want to ask questions.' },
      { text: 'Which of three words for "ten-trip card" do 40 people understand?', bucket: 'On their own', why: 'Short, clear, countable.' },
      { text: 'Can people find the pier with the new signs?', bucket: 'In person', why: 'You have to walk with them.' },
      { text: 'How long do 30 people need to find the last ferry back?', bucket: 'On their own', why: 'One task, one time.' }
    ]
    },
    {
      id: 'remote-tests-2',
      title: 'The figures are puzzling',
      instructions: `<p>In the unmoderated test, 14 of 40 fail at task 2. What next?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Repeat it with 80 people', why: 'Then it\'ll be 28 of 80.' },
      { text: 'Change something at once', why: 'You don\'t know why they failed.' },
      { text: 'Watch five of the recordings and test task 2 with three people in person', why: 'Figures say how many, watching says why.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does "unmoderated" mean?', options: ['The test has no tasks', 'People do the tasks alone', 'Several people take the test at the same time and may help one another'], answer: 1, explain: 'A tool shows the tasks and records.' },
    { q: 'What can\'t an unmoderated test do?', options: ['Ask follow-up questions', 'Measure times', 'Reach many people quickly, even in other time zones'], answer: 0, explain: 'You see that somebody fails, but often not why.' },
    { q: 'What are "synthetic users" suitable for at most?', options: ['As evidence that a design works', 'As a replacement for people with impairments, who are hard to find', 'For rehearsing and for finding weak tasks'], answer: 2, explain: 'They\'ve never stood at the pier.' }
  ],
  project:
  {
    id: 'remote-tests-p',
    title: 'The same test, twice',
    instructions: `<p>Do a small task once in person and once by video call or phone.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The task', placeholder: '...', rows: 4 }, { label: 'What did you see in person that wasn\'t visible in the call?', placeholder: '...', rows: 4 }, { label: 'What was better in the call?', placeholder: '...', rows: 4 }, { label: 'Which one do you choose next time, for what?', placeholder: '...', rows: 4 }],
    checklist: ['Both people had the same task, word for word'],
    model: `<p><b>Task:</b> "You'd like to know whether the library's open on Saturday."</p>
<p><b>Only in person:</b> Jo held the phone at arm's length and turned up the brightness. In the call, I only heard "Hm".</p>
<p><b>Better in the call:</b> Sam was at home, used the usual browser, with 40 open tabs. And typed the question straight into the address bar.</p>
<p><b>Next time:</b> in person for things that have to do with place and body, by call for everything on the web.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
