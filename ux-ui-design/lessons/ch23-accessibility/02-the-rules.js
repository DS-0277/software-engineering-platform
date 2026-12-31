window.LESSONS.push({
  id: 'the-rules',
  title: 'The rules',
  summary: 'WCAG 2.2, its levels, and what comes next.',
  sections: [
    {
      heading: 'A checklist from all over the world',
      html: `
<p>Theo asks: "When is the site accessible? Give me something I can test." There's an answer: the <b>Web Content Accessibility Guidelines</b>, WCAG for short (often spoken "wuh-cag"). They come from the W3C, the group that also looks after HTML and CSS. The current version is <b>2.2</b>, from October 2023. (Checked in December 2026.)</p>
`
    },
    {
      heading: 'Four words hold it all together',
      html: `
<p>Together, the first letters make <b>POUR</b>. A good word to remember in a review: does this page pour, or does it get stuck somewhere?</p>
`
    },
    {
      heading: 'Three levels',
      html: `
<div class="tbl"><table><tr><th>Level</th><th>Criteria in 2.2</th><th>What it means</th><th>Example</th></tr><tr><td><b>A</b></td><td>31</td><td>without it, some people are completely locked out</td><td>works with the keyboard</td></tr><tr><td><b>AA</b></td><td>24 more</td><td>the usual goal, and what most laws ask for</td><td>contrast 4.5 to 1</td></tr><tr><td><b>AAA</b></td><td>31 more</td><td>very good, but not possible for every content</td><td>contrast 7 to 1, sign language for videos</td></tr></table></div>
<p><b>"We meet AA"</b> means: all of A and all of AA, 55 criteria. AAA as a goal for a whole website isn't recommended even by the W3C itself. For single pages (timetable, emergency), it's often easy.</p>
`
    },
    {
      heading: 'New in 2.2',
      html: `
<p>Nine criteria were added in 2023. These six belong to A and AA:</p>
<ul><li><b>Focus not hidden (2.4.11):</b> a sticky bar mustn't completely cover the focused field.</li><li><b>Dragging (2.5.7):</b> there's always a way without dragging.</li><li><b>Target size (2.5.8):</b> at least 24 × 24 pixels, or enough space around it.</li><li><b>Consistent help (3.2.6):</b> contact and help in the same place on every page.</li><li><b>Redundant entry (3.3.7):</b> don't ask for the same thing twice in one process.</li><li><b>Accessible sign-in (3.3.8):</b> no puzzles, no memory test. Pasting a password must work.</li></ul>
`
    },
    {
      heading: 'And version 3?',
      html: `
<p>Since 2021, the W3C has been working on <b>WCAG 3</b>. It's going to be ordered differently and rate results less strictly by "met or not met". But it's a <b>draft</b>, and will be for years. No law refers to it. Plan with <b>2.2, level AA</b>. (Checked in December 2026.)</p>
`,
      tip: 'Rules are the floor, not the ceiling. You can meet all 55 criteria and still have a form that nobody understands.'
    }
  ],
  exercises: [
    {
      id: 'the-rules-1',
      title: 'Which principle?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Perceivable', 'Operable', 'Understandable', 'Robust'],
      items: [
      { text: 'The map has a text next to it with the same information', bucket: 'Perceivable', why: '1.1' },
      { text: 'The menu opens with the Enter key too', bucket: 'Operable', why: '2.1' },
      { text: '"The card number has 16 digits, 15 are here"', bucket: 'Understandable', why: '3.3' },
      { text: 'The heart button tells the screen reader "Favourite, on"', bucket: 'Robust', why: '4.1' },
      { text: 'The session doesn\'t end without asking', bucket: 'Operable', why: '2.2' },
      { text: 'Grey text that you can still read in the sun', bucket: 'Perceivable', why: '1.4' }
    ]
    },
    {
      id: 'the-rules-2',
      title: 'What do you write into the contract?',
      instructions: `<p>Lantern Ferries is having the website built. Which sentence belongs in the contract?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The website meets WCAG 2.2, level AA. It\'s tested before the launch by somebody outside the team."', why: 'Testable, and with a date.' },
      { text: '"The website meets WCAG 3."', why: 'That\'s a draft.' },
      { text: '"The website meets AAA on every page, and any violation leads to a penalty."', why: 'Impossible for some content.' },
      { text: '"The website has to be accessible."', why: 'Everybody understands something else by it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which version and level do you usually plan with at the end of 2026?', options: ['WCAG 3, level gold', 'WCAG 1.0', 'WCAG 2.2, level AA', 'WCAG 2.2, level AAA for every page'], answer: 2, explain: 'Version 3 is still a draft, and AAA isn\'t possible for everything.' },
    { q: 'What does POUR stand for?', options: ['Perceivable, operable, understandable, robust', 'Pretty, open, usable, responsive', 'Print, online, users with a mouse, readers without a mouse'], answer: 0, explain: 'Four principles, everything else hangs on them.' },
    { q: 'A page meets every criterion of level AA. What do you know then?', options: ['That everybody can use it well, and no further test with people is needed', 'That known obstacles have been removed. Whether people get along with it, a test shows', 'Nothing at all'], answer: 1, explain: 'Rules are the floor, not the ceiling.' }
  ],
  project:
  {
    id: 'the-rules-p',
    title: 'Your page through POUR',
    instructions: `<p>Take one page of your project and ask one question per principle.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Perceivable: what can only be seen or only be heard?', placeholder: '...', rows: 4 }, { label: 'Operable: what works only with a mouse or only by swiping?', placeholder: '...', rows: 4 }, { label: 'Understandable: which word or error message is unclear?', placeholder: '...', rows: 4 }, { label: 'Robust: which button has no name?', placeholder: '...', rows: 4 }, { label: 'Which level do you promise, and who tests it?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s at least one real finding under each principle, or I\'ve written how I checked it'],
    model: `<p><b>Bins app, page "This week".</b></p>
<p><b>Perceivable:</b> the kind of bin is shown only by its colour. <b>Operable:</b> swapping turns works only by dragging. <b>Understandable:</b> "Rotation conflict" as an error message. <b>Robust:</b> the three dots have no name.</p>
<p><b>Promise:</b> WCAG 2.2, AA. Alex tests with the keyboard, Mrs Petrov with large letters.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
