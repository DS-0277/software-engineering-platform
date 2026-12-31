window.LESSONS.push({
  id: 'interview-questions',
  title: 'Questions you may get',
  summary: 'Explaining choices and mistakes.',
  sections: [
    {
      heading: 'It\'s a conversation, not an exam',
      html: `
<p>Noor asks the applicant: "What would you do differently today?" Silence. "Nothing, it was very good." Noor makes a note. Not because the work was bad. But because somebody who sees nothing to improve will be difficult to work with.</p>
<p>Most questions in design interviews want to find out one of four things: <b>How do you think? How do you deal with mistakes? How do you work with others? Do you know the basics?</b></p>
`
    },
    {
      heading: 'A frame for stories',
      html: `
<p><b>Situation, task, action, result.</b> (Known as STAR.) Four sentences are enough:</p>
<p>> <i>"In the test, three of five failed at scanning</i> (situation). <i>I had a week left</i> (task). <i>I replaced it with a simple list and tested again</i> (action). <i>Five of five, and I learned not to fall in love with an idea</i> (result)."</p>
<p>Prepare <b>five stories.</b> They fit nearly every question: a success, a mistake, a quarrel, a tight deadline, a surprising finding.</p>
`
    },
    {
      heading: 'If you don\'t know something',
      html: `
<ul><li>"I haven't done that yet. I'd go about it like this: ..."</li><li>"May I think for a moment?" Ten seconds of silence feel long only to you.</li><li><b>Never bluff.</b> Noor will ask the second question.</li></ul>
`
    },
    {
      heading: 'You choose, too',
      html: `
<p>An interview works in both directions. Warning signs: nobody can say who the users are. "We're like a family." A test task that takes 20 hours and is unpaid. (Two to four hours are usual. With more, ask for payment, or whether you may show something you already have.)</p>
`,
      tip: 'Record yourself on your phone, one answer, two minutes. It\'s horrible. Do it three times. The fourth one\'s good.'
    }
  ],
  exercises: [
    {
      id: 'interview-questions-1',
      title: 'Your story of a mistake',
      instructions: `<p>Write one in four sentences.</p>`,
      kind: 'doc',
      title: 'When were you wrong?', facts: 'Take a real mistake from your project, or this one: <b>"Quick booking"</b> was the name of the short cut in the booking. In the test, 3 of 5 didn\'t understand it. It was then called <b>"The same as last time"</b>, and 5 of 5 found it.',
parts: [
  { id: 's', label: 'Situation', hint: 'What was it about?', rows: 2, need: [[{ min: 6 }, 'at least 6 words']] },
  { id: 'm', label: 'The mistake, without excuses', hint: 'I ...', rows: 2, need: [[['I '], '"I", not "we" or "one"'], [{ not: ['perfectionist', 'too thorough', 'unfortunately the others'] }, 'a real mistake']] },
  { id: 'a', label: 'What did you do?', hint: 'How did you notice it, what did you change?', rows: 2, need: [[['test', 'asked', 'watched', 'noticed', 'saw'], 'how you noticed it']] },
  { id: 'r', label: 'Result, and what you do differently since then', hint: 'Since then, I ...', rows: 2, need: [[['since', 'now', 'today', 'from then on'], 'what\'s different today']] }
],
check: ['I can tell it in one minute.', 'I sound neither crushed nor proud.'],
      solution: `s: Regulars should be able to buy the same ticket again with one tap.
m: I called the short cut "Quick booking" because it sounded good to me, and asked nobody.
a: In the test, I watched three of five walk past it. I renamed it "The same as last time" and tested again.
r: Five of five found it. Since then, I test words on paper before I draw anything.`
    },
    {
      id: 'interview-questions-2',
      title: '"What\'s your greatest weakness?"',
      instructions: `<p>What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"I haven\'t got any."', why: 'Now they know one.' },
      { text: '"I\'m a perfectionist."', why: 'Everybody says that.' },
      { text: '"I used to show my work too late. Now there\'s a fixed appointment on Tuesdays with whatever I have by then."', why: 'Real, and with a way of dealing with it.' }
    ],
      answer: 2
    },
    {
      id: 'interview-questions-3',
      title: 'What does the question want to find out?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['How you think', 'How you deal with mistakes', 'How you work with others'],
      items: [
      { text: '"Why didn\'t you make it a list?"', bucket: 'How you think', why: 'Reasons.' },
      { text: '"What would you do differently today?"', bucket: 'How you deal with mistakes', why: 'Being able to learn.' },
      { text: '"Tell me about a quarrel in the team"', bucket: 'How you work with others', why: 'Dealing with people.' },
      { text: '"How would you improve a lift?"', bucket: 'How you think', why: 'Way of working.' },
      { text: '"When did a test surprise you?"', bucket: 'How you deal with mistakes', why: 'Openness.' },
      { text: '"How do you hand a design over?"', bucket: 'How you work with others', why: 'Everyday life with developers.' }
    ]
    }
  ],
  quiz: [
    { q: '"When were you wrong?" What makes a good answer?', options: ['A mistake that\'s really a strength', 'A real mistake, how you noticed it, and what you do differently since then', 'An example in which it turned out in the end that it had been somebody else\'s mistake'], answer: 1, explain: 'Being able to learn is what\'s being asked about.' },
    { q: 'You don\'t know an answer in the interview. What do you say?', options: ['"I haven\'t done that yet. I\'d go about it like this ..."', 'Something that sounds good', 'Nothing, and you hope that they\'ll move on to the next question after a while by themselves'], answer: 0, explain: 'Your way of thinking interests them more than your knowledge.' },
    { q: 'Which question of yours tells you most about the company?', options: ['"Is there free coffee?"', '"How long has the company existed, and how many people have worked for it up to now?"', '"When did you last talk to users?"'], answer: 2, explain: 'The pause before the answer is part of the answer.' }
  ],
  project:
  {
    id: 'interview-questions-p',
    title: 'Your five stories',
    instructions: `<p>Write a heading and four sentences for each.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Success', placeholder: '...', rows: 4 }, { label: 'Mistake', placeholder: '...', rows: 4 }, { label: 'Quarrel, or different opinions', placeholder: '...', rows: 4 }, { label: 'Tight deadline', placeholder: '...', rows: 4 }, { label: 'Surprising finding', placeholder: '...', rows: 4 }, { label: 'Your three questions for the company', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve told every story aloud once'],
    model: `<p><b>Success:</b> 9 fields instead of 23. <b>Mistake:</b> scanning. <b>Quarrel:</b> Sam wanted points, I didn't; we tried it for a week. <b>Deadline:</b> club party, print file in one night. <b>Surprise:</b> "I know who's got it, I just don't dare."</p>
<p><b>Questions:</b> When did you last talk to users? Who decides if design and sales disagree? What will the person who gets this job have done in half a year?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
