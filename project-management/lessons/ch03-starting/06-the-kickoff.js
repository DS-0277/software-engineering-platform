window.LESSONS.push({
  id: 'the-kickoff',
  title: 'The kickoff',
  summary: 'The first meeting of the team: one goal, clear roles, and a few agreements.',
  sections: [
    {
      heading: 'More than coffee and slides',
      html: `
<p>At the <b>kickoff</b> the people of a project come together for the first time, all at once. For an hour or two you have what you will rarely have again: everybody's attention. Afterwards, each person should be able to answer four questions:</p>
<ul><li><b>What is this for?</b> Not from your slides, but in their own words.</li><li><b>What is my part?</b> And whose work depends on mine?</li><li><b>What happens next week?</b></li><li><b>How do we work together?</b> Where do we write things down, and how quickly do we answer?</li></ul>
`
    },
    {
      heading: 'Let the others talk',
      html: `
<p>The most common kickoff: the project manager shows 40 slides, and at the end asks "Any questions?" Nobody has any. In week three it turns out that everybody understood something different.</p>
<p>Do it the other way round. Let Rosa say in three minutes why the café matters to her. Then ask everybody: <b>"What does this look like for you? What worries you?"</b> The worries are the treasure. Tom says: "The entrance is so narrow that the digger won't fit through." You wouldn't have found that on any slide.</p>
`
    },
    {
      heading: 'A few agreements',
      html: `
<p>Teams that have never worked together have different habits. Agree on five to seven points, no more. For example: bad news on the same day. Everybody comes on time, or says so. Decisions are written on the board. Phones stay in the pocket for these 15 minutes. Let the <i>team</i> choose them. Rules that people made themselves are kept.</p>
`
    },
    {
      heading: 'Before and after',
      html: `
<p>The hour itself is only the middle. Before it, people need something to read. After it, they need to see that their words were heard: a photo of the board and the list of first steps, on the same day.</p>
`,
      tip: 'Send out the purpose and the charter two days earlier. The kickoff is for talking, not for reading aloud.'
    }
  ],
  exercises: [
    {
      id: 'the-kickoff-1',
      title: 'An hour that works',
      instructions: `<p>Bring a good kickoff of one hour into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Short round: who is here, and what is everybody good at?', 'The sponsor tells why this project matters', 'Goal, limits and rough plan, from the charter', 'Everybody says what worries them', 'Roles: who does what, who needs what from whom?', 'A few agreements about working together', 'Everybody names their first step, with a date']
    }
  ],
  quiz: [
    { q: 'What is the best sign of a good kickoff?', options: ['All slides were shown', 'Everybody can say in their own words what the project is for and what they do first', 'Nobody had questions', 'It was over early'], answer: 1, explain: '"No questions" usually means that nobody dared, or nobody listened.' },
    { q: 'Somebody frowns during your talk. What do you do?', options: ['Go on, so that you stay on time', 'Write to them afterwards', 'Ask what they see that the others don\'t', 'Ask everybody whether they have questions'], answer: 2, explain: 'The frown may be worth more than the whole slide.' },
    { q: 'Who should make the rules for working together?', options: ['The project manager', 'The sponsor', 'The team', 'The human resources department'], answer: 2, explain: 'People keep the rules they made themselves.' }
  ],
  project:
  {
    id: 'the-kickoff-p',
    title: 'Plan your kickoff',
    instructions: `<p>Plan the kickoff for the app test: Mina, Ida, two people from the shop, Rosa and you. You have 45 minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What should each person be able to say afterwards?', placeholder: '...', rows: 4 }, { label: '2. The agenda, with minutes and names', placeholder: '...', rows: 4 }, { label: '3. One question with which you find out what worries people', placeholder: '...', rows: 4 }, { label: '4. What do you send out before, and what do you write down afterwards?', placeholder: '...', rows: 4 }],
    checklist: ['I talk for less than half of the time', 'Rosa has a part, and it is short', 'There is time for worries', 'It ends with first steps and dates'],
    model: `<p><b>Afterwards everybody can say:</b> what we want to find out in ten weeks, what their part is, and what they do until next Tuesday.</p>
<p><b>Agenda:</b> 5 min names and one strength (all). 3 min why (Rosa). 7 min what we test and what we don't (me). 12 min "What will go wrong on the first Saturday?" (all, on cards). 8 min who does what (all). 5 min three agreements (team). 5 min first steps with dates (all).</p>
<p><b>Question:</b> "Imagine it is April and nobody has used the app. What was the reason?"</p>
<p><b>Before:</b> the charter, one page. <b>Afterwards:</b> a photo of the board, and the first steps in one mail, on the same day.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
