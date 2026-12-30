window.LESSONS.push({
  id: 'showing-your-work',
  title: 'Showing your work',
  summary: 'A portfolio that shows judgement.',
  sections: [
    {
      heading: 'Anybody can generate an app now',
      html: `
<p>In the past, a running app was proof that somebody can program. Today, it's an evening's work. So the question has changed: not "can you build something?" but <b>"can you judge what's good?"</b></p>
<p>Your portfolio has to show that. The good thing: hardly anybody does it.</p>
<ul><li><b>Decisions.</b> Three short pages: what you chose, what you rejected, why. Best of all, one where you changed your mind</li><li><b>What you left out,</b> and why</li><li><b>The frame.</b> AGENTS.md, checks, one hook. Somebody who knows their stuff will look there first</li><li><b>The history.</b> Small commits with a why. Not one with 14,000 lines called "init"</li><li><b>A mistake</b> that you found, with the test it left behind</li><li><b>Somebody who uses it.</b> One sentence from this person is worth more than ten technologies</li></ul>
`
    },
    {
      heading: 'Honest about the share',
      html: `
<p>Say how it was made: "Built with Claude Code. Design, rules and reviews by me." Don't hide it, don't show off. And be able to explain <b>every</b> file. If there's one that you can't explain: have it explained to you (Lesson 26.2), or throw it out.</p>
`
    }
  ],
  exercises: [
    {
      id: 'showing-your-work-1',
      title: 'Six projects',
      instructions: `<p>You've got six projects, five of them generated in an evening each. What do you show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The one that somebody uses, with decisions and mistakes', why: 'One thing you can talk about for an hour.' },
      { text: 'All six, but combined into one repository with a nice front page', why: 'Now nobody finds anything.' },
      { text: 'None, only a certificate', why: 'Then they\'ve got nothing to ask you about.' },
      { text: 'All six, quantity impresses', why: 'Five of them raise the question of whether you\'ve read them.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a portfolio have to show today?', options: ['That you can generate an app', 'That you can judge: decisions, what you left out, mistakes you found', 'As many projects as possible, in as many languages and frameworks as you know'], answer: 1, explain: 'A running app isn\'t proof any more.' },
    { q: 'How do you deal with the fact that an agent wrote most of it?', options: ['Say it openly, and be able to explain every file', 'Hide it', 'Leave it out of the portfolio'], answer: 0, explain: 'Honest, and without fuss.' },
    { q: 'What does somebody experienced look at first?', options: ['The logo', 'The number of stars', 'The history, the tests and the frame'], answer: 2, explain: 'That\'s where you can see how somebody works.' }
  ],
  project:
  {
    id: 'showing-your-work-p',
    title: 'Your page',
    instructions: `<p>Write the README of your best project, for a stranger with two minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One sentence: what, for whom, who uses it', placeholder: '...', rows: 4 }, { label: '2. Start in one command, and a picture', placeholder: '...', rows: 4 }, { label: '3. Three decisions, one sentence each, with what you rejected', placeholder: '...', rows: 4 }, { label: '4. A mistake, and what\'s prevented it since', placeholder: '...', rows: 4 }, { label: '5. How it was made: what the agent did, what you did', placeholder: '...', rows: 4 }],
    checklist: ['I can explain every file', 'A stranger read it and knew what it\'s for after ten seconds', 'There\'s no "robust", "seamless" or "cutting-edge" in it'],
    model: `<p><b>Who has the key?</b> Nine keys, one page. The choir's caretaker has used it since January.</p>
<p><b>Start:</b> <code>npm start</code>. <i>(Picture)</i></p>
<p><b>Decisions:</b> no accounts, because nine people know each other. A page instead of an app, because of an old phone. No framework: 140 lines.</p>
<p><b>Mistake:</b> all names were public. Found on day 11. Since then, a test asks as a stranger.</p>
<p><b>Made with:</b> Claude Code. It wrote most of the lines. Rules, design, the reviews and the talk with the caretaker were mine.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
