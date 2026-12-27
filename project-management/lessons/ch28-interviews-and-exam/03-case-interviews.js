window.LESSONS.push({
  id: 'case-interviews',
  title: 'Case interviews',
  summary: '"The project is two months late. What do you do?"',
  sections: [
    {
      heading: 'They\'re watching you think',
      html: `
<p>In a case interview, you get a situation, and there's no single right answer. They watch: <b>Do you ask first? Do you put it in order? Do you know what's most important? Do you say what you'd need to know?</b></p>
<p>An order that nearly always works:</p>
<ol><li><b>Understand.</b> Two or three questions. <i>"Late compared with what? Is the date fixed? Who knows about it?"</i></li><li><b>Structure.</b> <i>"I'd look at three things: what's really finished, why, and what choices there are."</i></li><li><b>Act.</b> In order, with a reason. Today, this week, after that.</li><li><b>Options.</b> Less scope, more time, more money, stop. With their prices.</li><li><b>Check.</b> <i>"I'd notice whether it's working by ..."</i></li></ol>
<p>Think aloud. Silence is allowed too: <i>"Can I have half a minute?"</i></p>
`
    },
    {
      heading: 'Ask questions, too',
      html: `
<p>At the end: "Do you have any questions?" The worst answer's "No". Good ones that also tell you something:</p>
<ul><li>"How do you notice here that a project was successful?"</li><li>"What happened the last time a project went badly?"</li><li>"Who decides if two projects need the same person?"</li><li>"What would you want to have been done after my first three months?"</li></ul>
<p>You're also choosing. If the second question's followed by a long silence, then you've learned something.</p>
`,
      tip: 'Take a sheet of paper with you, and draw. Three circles, an arrow, a timeline. It gives you time to think, and them something to talk about.'
    }
  ],
  exercises: [
    {
      id: 'case-interviews-1',
      title: 'Two projects, one Mina',
      instructions: `<p>"Two projects both need the only database specialist next week. Both are important. What do you do?" What do you begin with?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"I\'d ask: what does it cost each one if she comes a week later? And who\'s allowed to decide between the two?"', why: 'Cost of delay, and the right person.' },
      { text: '"The one with the louder boss wins."', why: 'Honest. But don\'t say it.' },
      { text: '"She works at the weekend."', why: 'Once. And then you\'ve got no database specialist.' },
      { text: '"I share her out: half and half."', why: 'Then both will be late (Chapter 26).' }
    ],
      answer: 0
    },
    {
      id: 'case-interviews-2',
      title: 'Five steps in a case',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask two or three questions', 'Say how you\'ll go about it', 'Go through it in order, with reasons', 'Name options with their prices, and recommend one', 'Say how you\'d notice whether it\'s working']
    }
  ],
  quiz: [
    { q: 'What comes first in a case interview?', options: ['The solution', 'Two or three questions', 'A joke', 'A drawing of the organisation'], answer: 1, explain: 'They want to see that you understand before you act.' },
    { q: '"Put five more people on it?" What does a good answer contain?', options: ['Yes', 'No', 'A reason why it depends: learning time, and whether there\'s something separate to hand over', 'A different question'], answer: 2, explain: 'Brooks\'s law, and its limits.' },
    { q: '"Do you have any questions for us?" What do you say?', options: ['"No, everything\'s clear"', '"How much holiday do I get?"', 'Something that tells you how they really work, for example what happened the last time a project went badly', '"When will I be promoted?"'], answer: 2, explain: 'You\'re choosing, too.' }
  ],
  project:
  {
    id: 'case-interviews-p',
    title: 'A case for you',
    instructions: `<p>Case: "Three weeks before the launch, the most important customer wants something that takes six weeks. What do you do?"</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your first three questions', placeholder: '...', rows: 4 }, { label: '2. Your structure in one sentence', placeholder: '...', rows: 4 }, { label: '3. The options with their prices, and your recommendation', placeholder: '...', rows: 4 }, { label: '4. How do you notice that it was right?', placeholder: '...', rows: 4 }],
    checklist: ['I began with questions', 'There are at least three options', 'I said it aloud, in five minutes'],
    model: `<p><b>Questions:</b> What do they need it for? What happens if they don't get it on launch day? Is there a part of it that'd be enough?</p>
<p><b>Structure:</b> "First understand the need, then three ways, then you and the customer decide."</p>
<p><b>Options:</b> (A) launch without it, deliver in four weeks, free for the first month. (B) Launch three weeks later, costs all the other customers three weeks. (C) A small version by hand: we send them the list every Monday, half a day's effort. I recommend C now and A after that.</p>
<p><b>I'd notice</b> it by the customer using the list in week 2. If they don't, they didn't need it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
