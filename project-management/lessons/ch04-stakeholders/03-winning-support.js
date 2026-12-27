window.LESSONS.push({
  id: 'winning-support',
  title: 'Winning support',
  summary: 'Needs, worries and involvement: why people are against something, and what helps.',
  sections: [
    {
      heading: 'Behind every no there is a worry',
      html: `
<p>People are rarely against a project just for fun. They are afraid to lose something: quiet, time, influence, customers, their job, or the good feeling of knowing how things work.</p>
<p>If you answer a worry with arguments ("But the café has so many advantages!"), you talk about <i>your</i> interests. First find out what it is about: <b>"What would be bad about it for you?"</b> And then listen until the person has finished. That takes four minutes, and most people never do it.</p>
`
    },
    {
      heading: 'From informing to deciding together',
      html: `
<p>You can involve people a little or a lot:</p>
<ol><li><b>Inform:</b> "We are building from March on."</li><li><b>Ask:</b> "What should we keep in mind?"</li><li><b>Work together:</b> "How do we solve the noise problem?"</li><li><b>Let them decide:</b> "You choose the hedge."</li></ol>
<p>Take the step seriously that you choose. The worst is <b>asking, and then ignoring the answer</b>. Then it would have been better not to ask at all. If something can't be changed, say so: "The café will come. What it looks like on your side, we can still decide together."</p>
`,
      tip: 'Never promise what you can\'t control. "It will be loud for two days, and I will tell you which" builds more trust than "You won\'t notice a thing."'
    }
  ],
  exercises: [
    {
      id: 'winning-support-1',
      title: 'Ida thinks it\'s nonsense',
      instructions: `<p>Ida to the shop team: "The app is only extra work for us." Ida has no title, but everybody listens. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ignore it, the numbers will convince everybody.', why: 'Until then, the orders lie under the counter.' },
      { text: 'Ask Rosa to have a word with Ida.', why: 'Now Ida is against the app <i>and</i> against you.' },
      { text: 'Send all of them an article about the benefits of digital ordering.', why: 'Nobody has ever been convinced by an article from the project manager.' },
      { text: 'Ask Ida: "What will be more work? Show me on a Saturday." And then change what is right about it.', why: 'Ida knows the shop better than anybody else. If Ida helps to shape it, it becomes better, and it becomes hers.' }
    ],
      answer: 3
    },
    {
      id: 'winning-support-2',
      title: 'What is behind it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fear of extra work', 'Fear of losing influence', 'Bad experience'],
      items: [
      { text: '"And who is supposed to pack that on Saturdays?"', bucket: 'Fear of extra work', why: '' },
      { text: '"Another list that I have to fill in"', bucket: 'Fear of extra work', why: '' },
      { text: '"Until now, customers asked me which plant is right for them"', bucket: 'Fear of losing influence', why: '' },
      { text: '"Nobody showed me the plans"', bucket: 'Fear of losing influence', why: '' },
      { text: '"We already had that in 2019, and it never worked"', bucket: 'Bad experience', why: '' },
      { text: '"First everybody is excited, and then we are left alone with it"', bucket: 'Bad experience', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Somebody is against your project. What do you do first?', options: ['Collect better arguments', 'Find out what they are afraid to lose', 'Look for a higher authority', 'Wait until they get used to it'], answer: 1, explain: 'Arguments answer questions that nobody has asked.' },
    { q: 'What is worse than not asking people at all?', options: ['Asking them too early', 'Asking them, and then ignoring their answers', 'Asking them in writing', 'Asking too many'], answer: 1, explain: 'Then they feel that it was a show.' },
    { q: 'What can\'t be changed any more should be ...', options: ['kept quiet until somebody notices it', 'said openly, together with what can still be shaped', 'offered for discussion anyway', 'blamed on the sponsor'], answer: 1, explain: 'It saves everybody a fight that can\'t be won.' }
  ],
  project:
  {
    id: 'winning-support-p',
    title: 'Somebody is against it',
    instructions: `<p>Think of a person who was, or could be, against one of your projects, or take Omar and the app.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does the person say?', placeholder: '...', rows: 4 }, { label: '2. What might they be afraid to lose?', placeholder: '...', rows: 4 }, { label: '3. The question you ask, in your own words', placeholder: '...', rows: 4 }, { label: '4. What could you really offer, and what is not open?', placeholder: '...', rows: 4 }],
    checklist: ['I looked for the worry, not for the mistake in the argument', 'My question is open', 'I only offer what I can keep', 'I say honestly what is already decided'],
    model: `<p><b>Omar says:</b> "Apps are for people who have no plants."</p>
<p><b>Behind it:</b> His stock lists are not exact. Until now, only he knows that. With the app, every customer will see it.</p>
<p><b>My question:</b> "If the app said how many olive trees are there, how often would it be right?"</p>
<p><b>What I can offer:</b> For the test, only 20 plants that he chooses, and Mina builds him a button "sold out". <b>Not open:</b> that we do the test at all. Rosa has decided that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
