window.LESSONS.push({
  id: 'mapping-stakeholders',
  title: 'Mapping them',
  summary: 'Power, interest and attitude: whom do you involve closely, whom do you keep informed, and whom do you visit first?',
  sections: [
    {
      heading: 'You can\'t talk to everybody every day',
      html: `
<p>Your list has 25 names. If you give all of them the same attention, the important ones get too little and the others too much. So sort them with two questions:</p>
<ul><li><b>Power:</b> How much can this person change or stop?</li><li><b>Interest:</b> How much does it matter to them?</li></ul>
<div class="tbl"><table><tr><th></th><th>Little interest</th><th>Much interest</th></tr><tr><td><b>Much power</b></td><td>Keep satisfied: short, seldom, no surprises (the bank)</td><td>Involve closely: talk often, decide together (Rosa)</td></tr><tr><td><b>Little power</b></td><td>Keep an eye on them (the parcel driver)</td><td>Keep informed: they notice a lot (the shop team)</td></tr></table></div>
`
    },
    {
      heading: 'Attitude: the third dimension',
      html: `
<p>Two people can stand in the same field and still need different things. Rosa is for the café. The neighbour is against it. So write down where each person stands today and where you need them: <b>against, doubtful, neutral, for it, helps actively.</b></p>
<p>You don't have to turn everybody into a fan. For the neighbour, "neutral" is a great success. For Tom, "neutral" would be a problem.</p>
`
    },
    {
      heading: 'Things that the map doesn\'t show',
      html: `
<p><b>Quiet power.</b> Ida has no title, but everybody asks Ida before they do anything new. If Ida thinks that the app is nonsense, the shop thinks so too.</p>
<p><b>Movement.</b> The neighbour has little power, until twelve neighbours write a letter to the town together. Look at the map every few weeks.</p>
<p><b>It is private.</b> "Difficult, against everything" doesn't belong in a file that the person might read one day. Write what you know: "Is worried about noise in the evening. Wants to be asked early."</p>
`,
      tip: 'If you have only one hour this week, spend it on the person with much power and a doubtful attitude, not with your fans.'
    }
  ],
  exercises: [
    {
      id: 'mapping-stakeholders-1',
      title: 'One hour',
      instructions: `<p>You have one hour. Whom do you visit?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The parcel driver, who thinks that the café is a silly idea.', why: 'Little power, little interest. A sign in time is enough.' },
      { text: 'The bank, which gets its report every three months.', why: 'It is satisfied. Don\'t wake it up without a reason.' },
      { text: 'Rosa, who loves the project.', why: 'Pleasant, but nothing changes afterwards.' },
      { text: 'Ms Lind from the building office, who has doubts about the parking spaces.', why: 'Much power, and an open doubt. One hour now can save weeks later.' }
    ],
      answer: 3
    },
    {
      id: 'mapping-stakeholders-2',
      title: 'Which field?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Involve closely', 'Keep satisfied', 'Keep informed', 'Keep an eye on them'],
      items: [
      { text: 'Rosa, who pays and decides', bucket: 'Involve closely', why: '' },
      { text: 'Ms Lind, who can stop the building, and has an open question', bucket: 'Involve closely', why: '' },
      { text: 'The bank, as long as the figures arrive', bucket: 'Keep satisfied', why: '' },
      { text: 'The shop team, which will answer all the guests\' questions', bucket: 'Keep informed', why: '' },
      { text: 'The gardening club, which wants to meet in the café', bucket: 'Keep informed', why: '' },
      { text: 'The parcel driver, who needs another parking space for two weeks', bucket: 'Keep an eye on them', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What do the two axes of the usual map show?', options: ['Age and experience', 'Power and interest', 'Cost and time', 'Likelihood and impact'], answer: 1, explain: 'Likelihood and impact belong to risks, in Chapter 11.' },
    { q: 'Somebody has much power and little interest. What do they need?', options: ['A daily report', 'Nothing', 'Little, but reliable information, and no surprises', 'To be persuaded until they are interested'], answer: 2, explain: 'If they suddenly become interested, something has usually gone wrong.' },
    { q: 'Why should you write the map so that everybody on it could read it?', options: ['Because it will be published', 'Because it is fair, and because such files do get around', 'Because the law demands it in every country', 'So that people like you'], answer: 1, explain: '"Worried about noise" helps you. "Troublemaker" doesn\'t, and it hurts if it is read.' }
  ],
  project:
  {
    id: 'mapping-stakeholders-p',
    title: 'Your map',
    instructions: `<p>Take your list from the last lesson, and choose the six most important people or groups.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each one: power and interest, high or low?', placeholder: '...', rows: 4 }, { label: '2. Where does each one stand today, and where do you need them?', placeholder: '...', rows: 4 }, { label: '3. Who has quiet power?', placeholder: '...', rows: 4 }, { label: '4. The one visit you make first this week, and why', placeholder: '...', rows: 4 }],
    checklist: ['I judged power by what somebody can stop, not by their title', 'I don\'t expect everybody to be enthusiastic', 'I could show the page to every person on it', 'My first visit isn\'t to a fan'],
    model: `<p><b>Rosa:</b> power high, interest high. For it. Should stay that way.</p>
<p><b>Omar:</b> power medium (his stock numbers decide whether the app is right), interest low. Doubtful. I need him to help actively.</p>
<p><b>Ida:</b> power high without a title, interest high. Neutral. I need her for it.</p>
<p><b>Tess:</b> power high (payments), interest low. Neutral is enough.</p>
<p><b>Quiet power:</b> Ida. If she says "try it", they try it.</p>
<p><b>First visit:</b> Omar. Not to convince him, but to ask what goes wrong with the stock numbers today.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
