window.LESSONS.push({
  id: 'planning-a-release',
  title: 'Planning a release',
  summary: 'Readiness, rollout, rollback and training.',
  sections: [
    {
      heading: 'Finished isn\'t the same as out there',
      html: `
<p>The app has been tested. Between that and "customers use it happily" lies a day on which a lot can go wrong. A <b>release</b> is a small project of its own, with four questions:</p>
<ol><li><b>Are we ready?</b> (readiness)</li><li><b>How does it get out?</b> (rollout)</li><li><b>How do we get back?</b> (rollback)</li><li><b>Do people know?</b> (training, messages, support)</li></ol>
`
    },
    {
      heading: 'Not everybody at once',
      html: `
<ul><li><b>Pilot:</b> first one shop for a week.</li><li><b>In stages:</b> 5%, 25%, 100% of the customers.</li><li><b>Behind a switch</b> (<i>feature flag</i>): the function is already in there, but only switched on for some.</li><li><b>All at once</b> (<i>big bang</i>): only if there's no other way, for example because the old system's being switched off.</li></ul>
<p>The smaller the first step, the smaller the damage. And the calmer you sleep.</p>
`
    },
    {
      heading: 'Go or no-go',
      html: `
<p>On the day before, everybody sits down together for ten minutes and goes through a list: <b>ready, yes or no?</b> If a must is missing, it's <b>no-go</b>. The most important thing is to have agreed on the list <i>before</i>, while everybody's calm. On the evening before a launch, everybody wants to say yes.</p>
<p>And never on Friday afternoon. The best day is Tuesday morning.</p>
`,
      tip: 'Practise going back once <b>before</b> you need it. A rollback that nobody has ever tried is a wish.'
    }
  ],
  exercises: [
    {
      id: 'planning-a-release-1',
      title: 'The evening before',
      instructions: `<p>Monday, 18:00. In the test, 1 of 30 orders got lost. Nobody knows why. Everybody's tired and wants to start. The newspaper is coming tomorrow. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Start, and Sam keeps an eye on it.', why: 'Sam can\'t see what doesn\'t arrive.' },
      { text: 'Work through the night.', why: 'And start in the morning with tired people and a new mistake?' },
      { text: 'Start, it\'s only one.', why: 'With 200 orders a day, that\'s seven customers without a plant.' },
      { text: 'No-go. That was the rule. Ring the newspaper: "Come on Thursday, then you\'ll see it working."', why: 'Because you agreed on it beforehand, nobody has to discuss it at 18:00.' }
    ],
      answer: 3
    },
    {
      id: 'planning-a-release-2',
      title: 'The day it goes live',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The day before: go or no-go by the list', 'Early on Tuesday: switch it on for one shop', 'Try out one order yourself', 'Watch the first hours, somebody\'s on the spot', 'After a week: look at the numbers and ask Ida', 'Switch on the next shops']
    }
  ],
  quiz: [
    { q: 'What\'s the advantage of a pilot in one shop?', options: ['It\'s cheaper', 'If something goes wrong, it only affects a few, and you learn before the others follow', 'You don\'t need training', 'The others needn\'t know about it'], answer: 1, explain: 'Small first step, small damage.' },
    { q: 'When do you set the rules for "no-go"?', options: ['On the evening before', 'Early, while everybody\'s calm', 'After the first mistake', 'Never, that depresses people'], answer: 1, explain: 'In the evening, everybody wants to say yes.' },
    { q: 'What belongs to a rollback plan?', options: ['An apology', 'Who switches back, how, how fast, and what there is instead, and that it has been tried out', 'A new date', 'The phone number of a lawyer'], answer: 1, explain: 'A rollback that nobody has practised is a wish.' }
  ],
  project:
  {
    id: 'planning-a-release-p',
    title: 'Your own launch',
    instructions: `<p>Something that starts on a certain day (a course, a party, a new timetable at home).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. We only start if ... (two or three musts)', placeholder: '...', rows: 4 }, { label: '2. How could you start on a smaller scale?', placeholder: '...', rows: 4 }, { label: '3. How do you get back? Who decides, and by what sign?', placeholder: '...', rows: 4 }, { label: '4. Who needs to know what beforehand?', placeholder: '...', rows: 4 }],
    checklist: ['I could really say "no-go"', 'There\'s a smaller first step', 'The way back would take less than an hour'],
    model: `<p><b>Children walk to school alone.</b> Only if: they know the way with the traffic lights, the phone's charged, it isn't dark.</p>
<p><b>Smaller:</b> For a week I walk 50 metres behind them. Then only up to the lights. Then not at all.</p>
<p><b>Back:</b> If one of them comes home crying or 20 minutes late. We decide in the evening, all three of us.</p>
<p><b>Must know:</b> the teacher (rings by 8:15 if somebody's missing), Mrs Dahl at the bakery.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
