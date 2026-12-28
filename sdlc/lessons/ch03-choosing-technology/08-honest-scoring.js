window.LESSONS.push({
  id: 'honest-scoring',
  title: 'Scoring without fooling yourself',
  summary: 'Weights, close calls, and favourite tools in disguise.',
  sections: [
    {
      heading: 'From a feeling to a table',
      html: `
<p>After the musts, usually three or four candidates are left. Now you weigh:</p>
<ol><li>Write down <b>what matters</b>, five to seven points.</li><li>Give each a <b>weight</b> from 0 to 5, <i>before</i> you look at the candidates.</li><li>Give each candidate a <b>score</b> from 1 to 5 for every point, with a reason.</li><li>Multiply, add up, divide by all weights.</li></ol>
<p>The table doesn't decide. It shows <b>what your decision hangs on</b>.</p>
`
    },
    {
      heading: 'Four ways to fool yourself',
      html: `
<ul><li><b>The favourite in disguise:</b> you know the winner before and move the weights until it fits. Remedy: weights first, together, with a date.</li><li><b>False precision:</b> 3.42 beats 3.39. That isn't a win. Such numbers are opinions with decimals.</li><li><b>Twice the same:</b> "fast", "quick to load" and "light" are one point that counts three times.</li><li><b>Scores from the start page:</b> every tool gives itself a 5. Ask people who live with it.</li></ul>
<p>The best test: <b>change one weight by one.</b> Does the winner stay? Then it's firm. Does it flip? Then talk about that weight, not about the tools.</p>
`,
      tip: 'Let everybody score alone first and compare afterwards. The interesting part is where one person gives a 1 and another a 5.'
    }
  ],
  exercises: [
    {
      id: 'honest-scoring-1',
      title: '3.42 against 3.39',
      instructions: `<p>The table says: A 3.42, B 3.39. What does it tell you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Both are equally good for what you\'ve written down. Now something else may decide: a trial, or what the team would rather live with.', why: 'The table has done its work.' },
      { text: 'The table is useless.', why: 'It has just told you that you can\'t go very wrong here.' },
      { text: 'Add ten more points until one is clearly ahead.', why: 'Then you\'re only adding noise.' },
      { text: 'A is better. That\'s what the table is for.', why: 'The difference is smaller than the uncertainty of one single score.' }
    ],
      answer: 0,
      explain: 'A tie is a result too. Both are good enough. Choose, and go on.'
    },
    {
      id: 'honest-scoring-2',
      title: 'Whose favourite is this?',
      instructions: `<p>A consultant recommends <b>Angular</b> with this table. The client is a small library with <b>one</b> half-time developer, and the page mainly shows texts and opening hours. Set the weights in a way that fits the library, and see who wins then.</p>`,
      kind: 'stack',
      from: 'web', only: ['html', 'angular', 'react', 'astro'], can: ['weight', 'pick'], weights: { learn: 0, hire: 3, speed: 0, app: 5, calm: 5 }, brief: '<b>The consultant\'s weights:</b> rich screens 5, calm 5, people 3, the rest 0.', why: 'What was wrong with the weights?',
      goals: [
      { t: 'Easy to learn and fast pages count at least 3', f: function (s, h) { return (h.weight('learn') >= 3 && h.weight('speed') >= 3); } },
      { t: 'Rich screens count at most 1', f: function (s, h) { return (h.weight('app') <= 1); } },
      { t: 'Pick the winner for the library and say what was wrong', f: function (s, h) { return (h.pick && h.pick === h.top && h.pick !== 'angular' && h.why >= 8); } }
    ],
      hint: 'Texts and opening hours don\'t need rich screens. One person must be able to learn it alone.',
      solution: `weight learn 5
weight speed 4
weight app 0
weight calm 4
weight hire 2
pick html
why Rich screens were worth most, although the page mainly shows texts, and being easy to learn counted nothing.`
    }
  ],
  quiz: [
    { q: 'When do you set the weights?', options: ['When the winner is known', 'Before you look at the candidates', 'At the end, to break a tie'], answer: 1, explain: 'Otherwise they follow the favourite.' },
    { q: 'Changing one weight by one flips the winner. What do you do?', options: ['Hide it', 'Talk about this weight, because the decision hangs on it', 'Start all over'], answer: 1, explain: 'That\'s the most valuable thing the table can show you.' },
    { q: '"Fast", "loads quickly", "light": three points in a table. What\'s the problem?', options: ['The same thing counts three times', 'Three is too few', 'They have no units'], answer: 0, explain: 'And so the lightest tool wins every time.' }
  ],
  project:
  {
    id: 'honest-scoring-p',
    title: 'Your own table',
    instructions: `<p>Choose between three things, technical or not: a phone, a flat, a framework.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five points and their weights, written down before looking at the candidates', placeholder: '...', rows: 4 }, { label: '2. The scores, with a reason for every 1 and every 5', placeholder: '...', rows: 4 }, { label: '3. Who wins? What happens if you change the largest weight by one?', placeholder: '...', rows: 4 }, { label: '4. Did you want the result to be different? What does that tell you?', placeholder: '...', rows: 4 }],
    checklist: ['The weights came first', 'No point counts twice', 'I tried changing one weight'],
    model: `<p><b>A framework for the front desk program.</b> Weights: uses the printer 5, one code base with the web 4, light 2, people 3, same on all computers 2.</p>
<p><b>Result:</b> Tauri 3.9, Electron 3.7.</p>
<p><b>Changed:</b> if "people" counts one more, Electron is ahead. So that's what we have to talk about: do we dare to have a little Rust in the house?</p>
<p><b>Did I want something else?</b> I wanted Tauri. That's why I asked Priya to score too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
