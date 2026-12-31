window.LESSONS.push({
  id: 'left-out',
  title: 'Who is left out?',
  summary: 'Lasting, for a while, or just now.',
  sections: [
    {
      heading: 'Eight people in front of one machine',
      html: `
<p>Saturday, 09:20. Eight people want a ticket to Alder. One uses a wheelchair. One is blind. One has an arm in plaster since Tuesday. One pushes a pushchair with one hand and holds a phone in the other.</p>
<p>Which of them has a disability? The more useful question is: <b>whom does our machine leave out?</b> The person isn't the obstacle. The machine is.</p>
`
    },
    {
      heading: 'Lasting, for a while, just now',
      html: `
<div class="tbl"><table><tr><th></th><th>Lasting</th><th>For a while</th><th>Just now</th></tr><tr><td><b>Hand</b></td><td>one arm</td><td>arm in plaster</td><td>child on the arm</td></tr><tr><td><b>Eye</b></td><td>blind, low vision</td><td>after an operation</td><td>bright sun</td></tr><tr><td><b>Ear</b></td><td>deaf</td><td>ear infection</td><td>loud engine room</td></tr><tr><td><b>Voice</b></td><td>can't speak</td><td>sore throat</td><td>in a silent carriage</td></tr><tr><td><b>Head</b></td><td>dementia, ADHD, dyslexia</td><td>concussion</td><td>stressed, tired, in a hurry</td></tr></table></div>
<p>The idea comes from Microsoft's Inclusive Design kit: <b>solve it for one, extend it to many.</b></p>
`
    },
    {
      heading: 'How many are they?',
      html: `
<p>The World Health Organization speaks of about <b>1.3 billion people</b> with a significant disability, one in six. Add everybody in the two columns on the right, and you reach everyone. You too. Just not today, perhaps.</p>
`
    },
    {
      heading: 'Words that are fine',
      html: `
<ul><li>Say what somebody <b>uses or needs</b>: "uses a wheelchair", "uses a screen reader". Not "is tied to a wheelchair".</li><li>Many blind and deaf people say <b>"blind person"</b> and <b>"Deaf community"</b> themselves. Others prefer "person with ...". If you don't know: ask, and take over what people say about themselves.</li><li>Not "normal users" and "disabled users". They're all passengers.</li><li>The short form <b>a11y</b> stands for accessibility: an a, eleven letters, a y.</li></ul>
`,
      tip: 'Never design "for" people without them. Invite two people who use a screen reader or a switch to your test. Fifteen minutes of watching teach more than this whole chapter.'
    }
  ],
  exercises: [
    {
      id: 'left-out-1',
      title: 'Lasting, for a while or just now?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Lasting', 'For a while', 'Just now'],
      items: [
      { text: 'Red-green weakness, like Sunil', bucket: 'Lasting', why: 'Since birth.' },
      { text: 'Eye drops at the doctor\'s, blurred for four hours', bucket: 'For a while', why: 'Goes away by itself.' },
      { text: 'Wet hands on the deck', bucket: 'Just now', why: 'In a minute they\'re dry.' },
      { text: 'Learning English since March', bucket: 'For a while', why: 'It gets better.' },
      { text: 'Deaf', bucket: 'Lasting', why: 'And has a language of their own, sign language.' },
      { text: 'The announcement is lost in the noise of the engine', bucket: 'Just now', why: 'Whoever stands there is deaf for a minute.' }
    ]
    },
    {
      id: 'left-out-2',
      title: '"We don\'t have any blind passengers"',
      instructions: `<p>A manager wants to cross accessibility off the list. What's the best answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Perhaps because they can\'t buy a ticket from us."', why: 'Whoever\'s locked out doesn\'t appear in the figures.' },
      { text: '"It\'s the law, full stop."', why: 'True in many places, but it doesn\'t win anybody\'s heart.' },
      { text: '"You\'re right, then we save the effort."', why: 'How would the manager know?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Whom does accessible design help?', options: ['Only people with a lasting disability', 'Mainly people over 65, because eyes, ears and hands get weaker with age and the rest hardly notice it', 'Everybody, because hands, eyes and attention are missing for all of us at some time'], answer: 2, explain: 'Lasting, for a while, or just now.' },
    { q: 'A passenger in a wheelchair can\'t read the screen of the machine. Where\'s the obstacle?', options: ['In the wheelchair', 'In the height and the angle of the screen', 'In a lack of patience, since the passenger could ask another person for help'], answer: 1, explain: 'We can change the machine.' },
    { q: 'What does "solve for one, extend to many" mean?', options: ['Find a solution with a person who\'s left out, and see who else benefits', 'Build a separate version for each disability, so that nobody gets in the way of anybody else', 'Ask one person, and leave the others out'], answer: 0, explain: 'Captions, large buttons, a calm page: made for some, used by all.' }
  ],
  project:
  {
    id: 'left-out-p',
    title: 'Your own table',
    instructions: `<p>Fill in the table for your project, and find the change that helps the most people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Hand: lasting, for a while, just now', placeholder: '...', rows: 4 }, { label: 'Eye: lasting, for a while, just now', placeholder: '...', rows: 4 }, { label: 'Ear and voice', placeholder: '...', rows: 4 }, { label: 'Head: memory, attention, reading', placeholder: '...', rows: 4 }, { label: 'One change that helps at least three of them', placeholder: '...', rows: 4 }],
    checklist: ['Every row has an example from the real use of my product'],
    model: `<p><b>Bins app, Lime Street 4.</b></p>
<p><b>Hand:</b> one hand, wrist in a splint, bin in the other hand. <b>Eye:</b> Mrs Petrov has cataracts, somebody's glasses are upstairs, dark cellar. <b>Ear, voice:</b> an alarm sound isn't heard by the deaf neighbour, nor by anybody with headphones. <b>Head:</b> Sam is forgetful, exam week, half asleep at 6 in the morning.</p>
<p><b>One change:</b> a single large line "Tonight: paper bin, Alex". It helps with one hand, without glasses, half asleep.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
