window.LESSONS.push({
  id: 'attention',
  title: 'Time and attention',
  summary: 'Endless feeds, streaks and alerts.',
  sections: [
    {
      heading: 'The app wants to be loved',
      html: `
<p>A consultant shows Grace a chart: "Your users only spend 40 seconds in the app! We can make it 6 minutes. With a feed of island news, a daily streak, and points."</p>
<p>Noor asks: "Who actually wants to spend 6 minutes in a ferry app?" Leila wants to know whether the ferry's sailing. 40 seconds isn't a bad number. It's <b>40 seconds too many</b>.</p>
`
    },
    {
      heading: 'How hooks work',
      html: `
<p>You don't have to use them to understand them:</p>
<ul><li><b>Unpredictable reward:</b> sometimes there's something great, usually not. Slot machines work the same way. Pulling down to refresh, too.</li><li><b>No end:</b> an endless feed takes away the moment at which you'd have stopped. A page has a bottom edge. That was a feature.</li><li><b>Fear of loss:</b> "Day 312!" After a year, you aren't learning Spanish any more, you're guarding a number.</li><li><b>The red dot:</b> looks like "important" and means "please come back".</li><li><b>Autoplay:</b> doing nothing becomes a yes.</li></ul>
`
    },
    {
      heading: 'Which number do you measure?',
      html: `
<p><b>You get what you measure.</b> Whoever measures "time in the app" builds hooks, even if everybody means well.</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th></tr><tr><td>minutes per day</td><td>how many achieve what they came for</td></tr><tr><td>openings per day</td><td>how many open the app and find the answer in 5 seconds</td></tr><tr><td>notifications sent</td><td>notifications that were useful (asked, not guessed)</td></tr><tr><td>length of the streak</td><td>what people can do afterwards</td></tr></table></div>
`
    },
    {
      heading: 'When is it all right?',
      html: `
<p>Not every playful element's evil. A streak can help somebody who <b>wants</b> to exercise every day. The question is always: does it serve the goal of the person or ours? And: does it let go?</p>
<ul><li><b>Freeze days:</b> "You were ill? No problem."</li><li><b>An end:</b> "You've seen everything new."</li><li><b>Collected instead of single messages:</b> once in the evening.</li><li><b>Quiet hours,</b> and off switches that are easy to find.</li><li><b>A stop that comes by itself:</b> "20 minutes. Go on?"</li></ul>
<p>The European Commission has criticised design that makes people dependent in proceedings against several large platforms, including endless scrolling and autoplay. For children, there are stricter rules in more and more countries. (Checked in December 2026.)</p>
`,
      tip: 'Ask on a Friday in the team: "What would our product look like if we wanted people to use it as briefly as possible?" For a ferry app, that\'s the whole job description.'
    }
  ],
  exercises: [
    {
      id: 'attention-1',
      title: 'Which goal for the app?',
      instructions: `<p>Grace wants one number for the poster in the office.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"9 of 10 passengers know within 5 seconds whether their ferry sails"', why: 'That\'s what they come for.' },
      { text: '"A million openings per year"', why: 'The bad app is opened more often, because nobody finds the answer.' },
      { text: '"6 minutes per person per day"', why: 'Then a feed will appear soon.' }
    ],
      answer: 0
    },
    {
      id: 'attention-2',
      title: 'Serves whom?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The person', 'The hook'],
      items: [
      { text: '"You\'ve seen everything new. See you tomorrow."', bucket: 'The person', why: 'An end.' },
      { text: 'The next film starts after 3 seconds', bucket: 'The hook', why: 'Nobody chose it.' },
      { text: 'One message in the evening instead of nine a day', bucket: 'The person', why: 'Quiet.' },
      { text: '"Pia has overtaken you!" about ferry trips', bucket: 'The hook', why: 'What for?' },
      { text: 'A streak with freeze days for people who want to practise', bucket: 'The person', why: 'They chose the goal.' },
      { text: 'A red 1 that means "We miss you"', bucket: 'The hook', why: 'Looks important, and isn\'t.' }
    ]
    },
    {
      id: 'attention-3',
      title: 'Rewrite the consultant\'s plan',
      instructions: `<p>Four suggestions are on the table. Turn them into something that serves the passengers.</p>`,
      kind: 'doc',
      title: 'Goals for the app', facts: '<b>Consultant:</b> 1. Daily streak with points. 2. News feed without an end. 3. A message every day at 17:00: "Miss you!" 4. Goal: 6 minutes per day. <b>From the research:</b> Leila opens the app to see whether the ferry sails. 40 of 60 calls a day ask exactly that. Messages are useful if something changes for one\'s own trip.',
parts: [
  { id: 'goal', label: 'The goal, instead of "6 minutes per day"', hint: 'A number that serves the passengers.', rows: 3, need: [[{ number: true }, 'a number'], [['seconds', 'calls', 'passengers', 'sails'], 'something the passengers get out of it']] },
  { id: 'msg', label: 'The messages: when, and when not?', hint: 'Only if ...', rows: 3, need: [[['only', 'cancelled', 'changes', 'change'], 'a condition'], [['switch', 'off', 'quiet', 'choose'], 'a way to stop them']] },
  { id: 'feed', label: 'The feed and the streak: what do you say to Grace?', hint: 'Friendly, with a reason.', rows: 4, need: [[{ min: 15 }, 'at least 15 words'], [['Leila', 'passenger', 'people', 'they'], 'from the point of view of the passengers']] }
],
check: ['The consultant isn\'t insulted.', 'Everything I say comes from the research.'],
      solution: `goal: 9 of 10 passengers know within 5 seconds whether their ferry sails. Calls with this question fall from 40 to under 30 a day.
msg: Only if something changes for your own trip: cancelled, delayed, another pier. Each kind can be switched off separately.
feed: Leila opens the app to see one thing: does the ferry sail? A feed and points would stand in the way of that. We'd rather make the answer quicker, that's what passengers tell each other about.`
    }
  ],
  quiz: [
    { q: 'The ferry app is used for 40 seconds a day. What does that say?', options: ['That the app\'s boring', 'Little on its own. The question is whether people find what they came for', 'That a feed is missing which shows new pictures of the islands every day'], answer: 1, explain: 'For some products, shorter is better.' },
    { q: 'Why does an endless feed keep people for so long?', options: ['The pictures are better', 'It loads faster than separate pages, and people like being served quickly', 'There\'s no end at which they would stop'], answer: 2, explain: 'The bottom edge used to be a feature.' },
    { q: '"You get what you measure." What does that mean for a team?', options: ['Choose a number that stands for the goal of the people, not for the time they spend', 'Measure as much as possible', 'Never measure anything'], answer: 0, explain: 'Whoever counts minutes builds hooks.' }
  ],
  project:
  {
    id: 'attention-p',
    title: 'An app that lets go',
    instructions: `<p>Take the app that eats most of your time, and rebuild one page.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which app? How many minutes a day? (It\'s in your phone\'s settings.)', placeholder: '...', rows: 4 }, { label: 'What did you really come for the last time?', placeholder: '...', rows: 4 }, { label: 'Which hooks do you recognise?', placeholder: '...', rows: 4 }, { label: 'The page without hooks', placeholder: '...', rows: 4 }, { label: 'Which number would the team have to measure so that your version wins?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve found at least two hooks and named them'],
    model: `<p><b>A video app, 71 minutes a day.</b></p>
<p><b>Came for:</b> how to mend a tyre. Found after 3 minutes.</p>
<p><b>Hooks:</b> autoplay, no end, a red dot.</p>
<p><b>Without:</b> the search first. After the film: "Did that help? Yes, close." No next film.</p>
<p><b>Number:</b> share of searches that end with "Yes, that helped".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
