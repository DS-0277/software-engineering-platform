window.LESSONS.push({
  id: 'design-final-exam',
  title: 'Review and final exam',
  summary: 'The whole course on one map, and 100 questions.',
  sections: [
    {
      heading: 'From nine minutes to three',
      html: `
<p>At the beginning, Marek stood on the pier with two children, a phone with 11% battery and a page that wanted a password. Nine minutes. You've since listened, sorted, drawn, thrown away, tested, explained and argued. Nothing of it was magic. It was always the same movement: <b>look, understand, decide, try out, look again.</b></p>
`
    },
    {
      heading: 'If you keep only ten sentences',
      html: `
<ol><li><b>You aren't the user.</b> Not even if you take the ferry yourself.</li><li><b>Ask about what people did, not about what they'd do.</b></li><li><b>First the problem, then the flow, then the screen.</b></li><li><b>One page, one main task.</b> The rest steps back.</li><li><b>Near things belong together.</b> Half of all layout problems are distances.</li><li><b>Never colour alone, never a sign alone.</b> A word belongs with it.</li><li><b>Draw the bad day first:</b> empty, full, wrong, slow, cancelled.</li><li><b>Five people on Thursday</b> are worth more than five opinions on Monday.</li><li><b>Who's left out</b> isn't a question for the end.</li><li><b>Say "because".</b> If there's nothing after it, think again.</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p><b>100 questions</b> from all the chapters, about an hour. Do it in one go, because a half-finished exam isn't saved. At the end, you'll get a <b>report by chapter</b>. Go to <a href="#/final">the final exam</a> when you're ready.</p>
<p>A good way: once without preparing. Then go through your three weakest chapters again. After a week, once more.</p>
`
    },
    {
      heading: 'And after that?',
      html: `
<p>Tools, prices and laws in this course carry the date December 2026, and some will be out of date soon. The ten sentences won't.</p>
<ul><li>How <b>charts</b> and dashboards become understandable: the <a href="../data-analytics/index.html">Data Analytics course</a></li><li>How a <b>project</b> is planned and led: the <a href="../project-management/index.html">Project Management course</a></li><li>How software comes about from the first talk to maintenance: the <a href="../sdlc/index.html">SDLC course</a></li><li>If you want to <b>build</b> what you design: the <a href="../frameworks-libraries-tools/index.html">Frameworks course</a></li></ul>
<p>But the best next step is outside: go somewhere where people are waiting, and watch for ten minutes. Bring a notebook.</p>
`
    }
  ],
  exercises: [
    {
      id: 'design-final-exam-1',
      title: 'Which chapter helps?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Understand people (4 to 6)', 'Piece by piece (18 to 22)', 'For everyone (23 to 25)'],
      items: [
      { text: '"I think that people want ..."', bucket: 'Understand people (4 to 6)', why: 'Ask them.' },
      { text: 'Nobody knows what happens after pressing', bucket: 'Piece by piece (18 to 22)', why: 'States.' },
      { text: 'It works, but not with the keyboard', bucket: 'For everyone (23 to 25)', why: 'Accessibility.' },
      { text: 'Two people are arguing about who the page is for', bucket: 'Understand people (4 to 6)', why: 'Persona, brief.' },
      { text: '"Error 40"', bucket: 'Piece by piece (18 to 22)', why: 'Words and errors.' },
      { text: 'The unsubscribe button\'s hidden', bucket: 'For everyone (23 to 25)', why: 'Honesty.' }
    ]
    },
    {
      id: 'design-final-exam-2',
      title: 'A friend asks: "Can you quickly make my page prettier?"',
      instructions: `<p>You've finished the course. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Design isn\'t about pretty."', why: 'True, and you\'ve lost a friend.' },
      { text: '"Sure, which colour?"', why: 'Then you know what nobody needs.' },
      { text: '"Gladly. What should people be able to do on it, and where do they get stuck?"', why: 'That\'s how it begins, every time.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which movement repeats itself throughout the whole course?', options: ['Drawing, colouring in, publishing', 'Look, understand, decide, try out, look again', 'Planning everything exactly once, then carrying it out, and never changing anything after that'], answer: 1, explain: 'From nine minutes to three.' },
    { q: 'A design has no "because". What does that mean?', options: ['The decision hasn\'t got a reason yet', 'It\'s especially modern', 'That the designer has so much experience that no reasons are needed for it any more'], answer: 0, explain: 'Then think again, or ask.' },
    { q: 'What\'s the best next step after this course?', options: ['To buy a new computer', 'To read all of the chapters once more from the beginning, before you begin with anything of your own', 'To solve a small problem of real people'], answer: 2, explain: 'Go outside, watch, bring a notebook.' }
  ],
  project:
  {
    id: 'design-final-exam-p',
    title: 'A letter to yourself',
    instructions: `<p>To be opened in six months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which problem am I going to solve, for whom, by when?', placeholder: '...', rows: 4 }, { label: '2. Which chapter changed my mind, and about what?', placeholder: '...', rows: 4 }, { label: '3. What did I use to say about design that I no longer say?', placeholder: '...', rows: 4 }, { label: '4. The sentence that hangs above my desk', placeholder: '...', rows: 4 }, { label: '5. Whom do I thank?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve put the date in my calendar'],
    model: `<p><b>1.</b> The registration form of the sports club, by the end of March.</p>
<p><b>2.</b> Chapter 5. I had always asked "Would you like ...?".</p>
<p><b>3.</b> "It just needs to look cleaner."</p>
<p><b>4.</b> "Because."</p>
<p><b>5.</b> Mrs Petrov, who said what the others only thought.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
