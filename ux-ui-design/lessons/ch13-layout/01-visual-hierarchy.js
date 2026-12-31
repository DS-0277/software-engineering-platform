window.LESSONS.push({
  id: 'visual-hierarchy',
  title: 'Where to look first',
  summary: 'Size, weight, colour and place.',
  sections: [
    {
      heading: 'The eye needs a leader',
      html: `
<p>Nobody reads a screen from the top left to the bottom right. The eye jumps to the strongest thing, then to the second strongest. The order in which that happens is called <b>visual hierarchy</b>. It arises whether you plan it or not.</p>
<p>In Chapter 10, you made a list of what's important. Now you make it <b>visible</b>. For this you've got four main tools:</p>
<div class="tbl"><table><tr><th>Tool</th><th>Stronger</th><th>Weaker</th></tr><tr><td><b>Size</b></td><td>large</td><td>small</td></tr><tr><td><b>Weight</b></td><td>bold</td><td>regular</td></tr><tr><td><b>Colour</b></td><td>dark, or an accent</td><td>pale, like its surroundings</td></tr><tr><td><b>Place</b></td><td>top, alone, with space around it</td><td>in a crowd</td></tr></table></div>
`
    },
    {
      heading: 'Three levels are enough',
      html: `
<p>Most screens need only three levels:</p>
<ol><li><b>One</b> main thing: "09:40".</li><li><b>A few</b> secondary things: pier, price, button.</li><li><b>The rest:</b> quiet.</li></ol>
<p>If you make a fourth thing louder, the first gets quieter. Emphasis is a cake: whoever takes a slice takes it away from somebody else.</p>
`
    },
    {
      heading: 'Usually it\'s enough to make things quieter',
      html: `
<p>If something doesn't stand out, the reflex is: larger! bolder! red! Try the opposite: <b>make everything around it quieter.</b> Grey for the secondary, regular instead of bold, less of it. Suddenly the main thing stands there, without your having touched it.</p>
<p>And use <b>several tools gently</b> rather than one brutally. The label "Pier" small and grey, the value "2" large and dark: the difference is clear without anything having to shout.</p>
`,
      tip: 'Three sizes, two weights, two text colours. With that you can solve nine of ten screens. If you need more, there\'s too much on it.'
    }
  ],
  exercises: [
    {
      id: 'visual-hierarchy-1',
      title: 'Give it an order',
      instructions: `<p>Everything's equally loud here. Make the time the main thing, then the pier, and the rest quiet. Don't add anything.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Ticket"
  a text "Your ferry to Rowan" size=20 weight=700
  time text "11:30" size=20 weight=700
  pier text "Pier 1" size=20 weight=700
  dur text "50 minutes, arrives 12:20" size=20 weight=700
  nr text "Booking number LF-4827" size=20 weight=700
  who text "1 adult" size=20 weight=700`,
      can: { a: ['size', 'weight', 'color'], time: ['size', 'weight', 'color'], pier: ['size', 'weight', 'color'], dur: ['size', 'weight', 'color'], nr: ['size', 'weight', 'color'], who: ['size', 'weight', 'color'] }, check: ['contrast', 'small'], eyes: ['normal', 'blur'],
      goals: [
      { t: 'The time is at least twice as large as the quiet lines', f: function (s, h) { return (h.p('time', 'size') >= 2 * Math.max(h.p('dur', 'size'), h.p('nr', 'size'), h.p('who', 'size'))); } },
      { t: 'The pier comes second', f: function (s, h) { return (h.p('pier', 'size') < h.p('time', 'size') && ['a', 'dur', 'nr', 'who'].every(function (k) { return h.p('pier', 'size') > h.p(k, 'size'); })); } },
      { t: 'Only the time and the pier are bold', f: function (s, h) { return (h.p('time', 'weight') >= 600 && h.p('pier', 'weight') >= 600 && ['a', 'dur', 'nr', 'who'].every(function (k) { return h.p(k, 'weight') < 600; })); } },
      { t: 'At most three different sizes', f: function (s, h) { return (h.sizes.length <= 3); }, keep: true },
      { t: 'The quiet lines are still readable (contrast and size)', f: function (s, h) { return (!h.bad.length && ['a', 'dur', 'nr', 'who'].every(function (k) { return h.p(k, 'size') >= 14; })); }, keep: true }
    ],
      hint: 'Start with the quiet ones: size 16, weight 400. Then enlarge the time.',
      solution: `a size=16 weight=400 color=soft
dur size=16 weight=400
nr size=16 weight=400 color=soft
who size=16 weight=400
pier size=24
time size=48`
    },
    {
      id: 'visual-hierarchy-2',
      title: '"Make my logo bigger"',
      instructions: `<p>Grace would like the logo twice as large on the ticket. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Fine, it\'s Grace\'s company', why: 'And Leila looks for the pier behind the logo.' },
      { text: '"At 9:38, Leila has to see two things: the time and the pier. If the logo gets larger, one of them gets smaller. Which one?"', why: 'Emphasis is a cake.' },
      { text: 'Logos aren\'t modern any more', why: 'That isn\'t an argument.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s visual hierarchy?', options: ['The order of the pages in the menu', 'The order in which the eye perceives things', 'The rule that headings always have to stand at the top left'], answer: 1, explain: 'It arises whether you plan it or not.' },
    { q: 'An important thing doesn\'t stand out. What do you try first?', options: ['Make everything around it quieter', 'Make it red', 'Make it larger and larger until it\'s noticed by everybody'], answer: 0, explain: 'Emphasis is a cake.' },
    { q: 'What does the squint test show?', options: ['Whether somebody needs glasses', 'Whether the colours match', 'What stands out when the details disappear'], answer: 2, explain: 'That\'s your real hierarchy.' }
  ],
  project:
  {
    id: 'visual-hierarchy-p',
    title: 'The squint test at home',
    instructions: `<p>Do the squint test on five things: an app, a letter, a packet, a poster, a website.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was the strongest thing on each?', placeholder: '...', rows: 4 }, { label: 'Was it also the most important one?', placeholder: '...', rows: 4 }, { label: 'The worst: what was shouting, and what was drowned out?', placeholder: '...', rows: 4 }, { label: 'How would you change it without making anything larger?', placeholder: '...', rows: 4 }],
    checklist: ['I looked for just two seconds each'],
    model: `<p><b>Bank app:</b> the advertisement for a loan. Not the balance. <b>Letter from the landlord:</b> the logo. Not the date. <b>Medicine packet:</b> the name, good, but then a colourful wave. The dose was tiny. <b>Poster of the circus:</b> elephant, then date, then place. Perfect. <b>News site:</b> the cookie notice.</p>
<p><b>Worst:</b> the medicine. <b>Change:</b> the wave goes, and the dose stands alone in the empty space.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
