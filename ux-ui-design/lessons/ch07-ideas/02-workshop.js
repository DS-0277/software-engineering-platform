window.LESSONS.push({
  id: 'workshop',
  title: 'A workshop that works',
  summary: 'Quiet thinking, roles, a clear end.',
  sections: [
    {
      heading: 'Two hours, seven people, no result',
      html: `
<p>You know this kind of meeting: two people talk, five look at their phones, and at the end someone says: "Good that we've talked about it." Seven people times two hours are fourteen hours.</p>
<p>A <b>workshop</b> isn't a longer meeting. It has a question, a sequence and an end at which something exists that didn't exist before.</p>
`
    },
    {
      heading: 'Four rules',
      html: `
<ol><li><b>One question, one result.</b> "At the end, we have three ideas that we'll test on Thursday."</li><li><b>Alone first, then together.</b> Everyone writes or draws in silence before anybody speaks. Otherwise the first loud voice decides. In studies, groups that first think separately come up with more ideas than groups that shout them out together.</li><li><b>Roles.</b> Someone leads and doesn't give an opinion. Someone keeps an eye on the time. Someone decides, and everybody knows beforehand who that is.</li><li><b>An end.</b> The last ten minutes: who does what by when?</li></ol>
`
    },
    {
      heading: 'Small tricks for the leader',
      html: `
<ul><li><b>Dots instead of debates.</b> Everybody gets three sticky dots and spreads them in silence. Then you talk only about the favourites.</li><li><b>A car park.</b> A sheet on the wall for good thoughts that don't belong here. Nobody feels ignored.</li><li><b>Ask the quiet ones by name</b>, but give them a choice: "Bea, would you like to add something, or later?"</li><li><b>A break</b> after 60 minutes, whatever happens.</li><li><b>Online:</b> half as many people, half as long, and a shared board. Cameras aren't compulsory.</li></ul>
`,
      tip: 'Write the last sentence of the workshop beforehand: "Then we\'ll test ... on Thursday." If you can\'t, don\'t invite anybody yet.'
    }
  ],
  exercises: [
    {
      id: 'workshop-1',
      title: 'The order of a good workshop',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Say the question and what will exist at the end', 'Everyone draws alone and in silence', 'Hang everything up and look at it', 'Ask questions about what\'s unclear', 'Distribute sticky dots', 'The person who decides makes the choice', 'Write down who does what by when']
    },
    {
      id: 'workshop-2',
      title: 'The managing director speaks first',
      instructions: `<p>You ask for ideas. Grace says: "I think an app with a map would be great." Now everybody's nodding. What would have been better?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Voting at once', why: 'Seven votes for the map.' },
      { text: 'Not inviting Grace', why: 'Then in the end Grace decides something that Grace didn\'t understand.' },
      { text: 'Letting everybody draw first, Grace too, and only then showing', why: 'Seven different ideas hang there, and Grace\'s is one of them.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why does everybody work alone first?', options: ['So that nobody copies', 'So that the first loud voice doesn\'t decide', 'Because it\'s more comfortable for people who are tired'], answer: 1, explain: 'You get seven thoughts instead of one with six nods.' },
    { q: 'What belongs in the last ten minutes?', options: ['Who does what by when', 'A summary of all the opinions that were expressed', 'A round of applause'], answer: 0, explain: 'Without it, a good workshop is only a nice morning.' },
    { q: 'Someone brings up a good but unsuitable topic. What do you do?', options: ['Discuss it briefly', 'Point out politely that it isn\'t on the agenda', 'Put it on the "car park" sheet'], answer: 2, explain: 'It isn\'t lost, and you\'re still on the subject.' }
  ],
  project:
  {
    id: 'workshop-p',
    title: 'Invite people to your workshop',
    instructions: `<p>Plan an hour with three to six people on a real question (family, club, work).</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question, and what will exist at the end', placeholder: '...', rows: 4 }, { label: 'The schedule in minutes', placeholder: '...', rows: 4 }, { label: 'Who leads, who decides?', placeholder: '...', rows: 4 }, { label: 'What do people do alone and in silence?', placeholder: '...', rows: 4 }, { label: 'The first and the last sentence that you\'ll say', placeholder: '...', rows: 4 }],
    checklist: ['There\'s silent work before the first discussion', 'The last item is "who does what by when"'],
    model: `<p><b>Question:</b> where are we going on holiday? At the end: two places and one person who checks prices.</p>
<p><b>Schedule:</b> 5 what matters to each of us, 10 everybody writes three places (alone), 15 show, 10 dots, 10 talk about the top three, 5 decision, 5 tasks.</p>
<p><b>Leads:</b> me. <b>Decides:</b> all of us, and if it's a tie, whoever is paying for the petrol.</p>
<p><b>First sentence:</b> "At eight o'clock we'll have two places." <b>Last:</b> "Jo checks prices until Sunday."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
