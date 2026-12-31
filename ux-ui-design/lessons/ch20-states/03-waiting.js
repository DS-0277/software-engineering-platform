window.LESSONS.push({
  id: 'waiting',
  title: 'Waiting',
  summary: 'Spinner, placeholder, progress, or instant.',
  sections: [
    {
      heading: 'Two seconds',
      html: `
<p>Two seconds are short, if you know what's happening. They're endless, if nothing's moving. <b>Felt time and clock time are two different things,</b> and you can design the first one.</p>
<p>Three limits that have been known since the 1960s and that still hold (Jakob Nielsen made them popular):</p>
<div class="tbl"><table><tr><th>Duration</th><th>Feels like</th><th>What you show</th></tr><tr><td>up to <b>0.1 s</b></td><td>instant</td><td>nothing</td></tr><tr><td>up to <b>1 s</b></td><td>I'm waiting, but my thought holds</td><td>nothing, or the button says "Saving ..."</td></tr><tr><td>up to <b>10 s</b></td><td>my thoughts are wandering</td><td>placeholder, progress, what's happening</td></tr><tr><td>longer</td><td>I'll do something else</td><td>estimate of the time, let them go on, tell them when it's done</td></tr></table></div>
`
    },
    {
      heading: 'The tools',
      html: `
<ul><li><b>Button says so:</b> "Paying ...". For anything that somebody has triggered.</li><li><b>Placeholder (skeleton):</b> grey shapes where the content will be. For whole pages, if the shape is known. It has to <b>match</b>, otherwise everything jumps.</li><li><b>Spinner:</b> for one small thing with an unknown duration. Not for the whole page. Only show it after half a second, otherwise it flickers.</li><li><b>Progress bar:</b> if the share is known. "3 of 12 photos."</li><li><b>Text:</b> "We're asking your bank" is better than "Please wait".</li><li><b>Assume it works (optimistic):</b> the heart is red at once, and the server learns about it afterwards. If it fails, take it back and say so. <b>Not for payments.</b></li></ul>
`
    },
    {
      heading: 'The best waiting is none',
      html: `
<p>Before you design a beautiful wait, ask: does it have to be? Load the next page in advance. Remember what was there last time. Smaller pictures. Ask fewer questions of the server. Sit down with Kaya and Theo. An hour of theirs often saves more than a week of animation.</p>
`,
      tip: 'Slow down your browser artificially (developer tools, Network, "Slow 4G") and use your app for an hour. That\'s the harbour in July, with 1,100 people in the same mobile cell.'
    }
  ],
  exercises: [
    {
      id: 'waiting-1',
      title: 'Which kind of waiting?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Placeholder', 'Progress bar', 'Button says so', 'Assume it works'],
      items: [
      { text: 'Open the list of sailings', bucket: 'Placeholder', why: 'Shape is known.' },
      { text: 'Upload 12 photos of the damaged bicycle', bucket: 'Progress bar', why: 'The share is known.' },
      { text: '"Pay $12" was pressed', bucket: 'Button says so', why: 'Just triggered.' },
      { text: 'Mark a sailing with the heart', bucket: 'Assume it works', why: 'Harmless if it goes wrong.' },
      { text: '"Cancel ticket" was pressed', bucket: 'Button says so', why: 'Never assume it with money.' }
    ]
    },
    {
      id: 'waiting-2',
      title: 'The placeholder has to match',
      instructions: `<p>The page with the sailings is loading. Build the placeholder so that nothing jumps later: the same heights and widths as the finished page on the right.</p>`,
      kind: 'frame',
      design: `g frame w=300 pad=16 gap=12 title="Loading"
  gt text "Today" size=24 weight=700
  g1 frame fill=sand radius=12 pad=14 gap=8
    g2 frame fill=edge h=60 w=80 radius=6
    g3 frame fill=edge h=40 w=230 radius=6
s frame w=300 pad=16 gap=12 title="Finished"
  st text "Today" size=24 weight=700
  s1 frame fill=sand radius=12 pad=14 gap=8
    s2 text "09:40 to Alder" size=20 weight=700
    s3 text "52 places free" size=16`,
      can: { g2: ['w', 'h'], g3: ['w', 'h'] }, check: false,
      goals: [
      { t: 'The upper bar is about as wide as the time and the island', f: function (s, h) { return (Math.abs(h.n('g2').w - 145) <= 25); } },
      { t: 'The lower bar is about as wide as the text with the places', f: function (s, h) { return (Math.abs(h.n('g3').w - 108) <= 25); } },
      { t: 'The card is just as high as the finished one (4 pixels at most)', f: function (s, h) { return (Math.abs(h.n('g1').h - h.n('s1').h) <= 4); } }
    ],
      hint: 'The heading in the card is about 28 high and 145 wide, the text below it about 24 high and 108 wide.',
      solution: `g2 w=145 h=28
g3 w=108 h=24`
    },
    {
      id: 'waiting-3',
      title: 'The storm: calculating a new plan takes about 40 seconds',
      instructions: `<p>What does Grace see?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A game', why: 'Grace has a storm.' },
      { text: 'A spinner in the middle of the page', why: 'After 10 seconds, Grace reloads. Everything starts again.' },
      { text: '"We\'re calculating the new plan, about 40 seconds. You can go on working, we\'ll tell you."', why: 'Time, freedom, a message.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What do you show for a delay of 0.1 seconds?', options: ['Nothing', 'A small spinner', 'A placeholder in the shape of the page, so that people get used to it'], answer: 0, explain: 'It feels instant.' },
    { q: 'What matters most with a placeholder (skeleton)?', options: ['That it glitters', 'That it is shown for at least two seconds, so that people can take it in', 'That it has the shape of what\'s coming, so that nothing jumps'], answer: 2, explain: 'Same heights, same widths.' },
    { q: 'When must you not "assume it works"?', options: ['With hearts and favourites', 'With payments and cancellations', 'When sorting a list, since the order can change on the server in the meantime'], answer: 1, explain: 'With money, wait for the answer.' }
  ],
  project:
  {
    id: 'waiting-p',
    title: 'Slow things',
    instructions: `<p>Find the slow places in an app, with the net slowed down.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three places with their durations', placeholder: '...', rows: 4 }, { label: 'What is shown there?', placeholder: '...', rows: 4 }, { label: 'What would be better?', placeholder: '...', rows: 4 }, { label: 'Where could you avoid the waiting altogether?', placeholder: '...', rows: 4 }, { label: 'In your project: which actions may "assume it works"?', placeholder: '...', rows: 4 }],
    checklist: ['I measured with a clock instead of guessing'],
    model: `<p><b>Photo album:</b> opening 4 s, spinner. Better: placeholders in the grid. <b>Weather:</b> 2 s of white. Better: yesterday's weather with "as of 18:00". <b>Library:</b> search 6 s, nothing. Better: "Searching 14 libraries ..."</p>
<p><b>Avoid:</b> the weather could load overnight.</p>
<p><b>Assume:</b> ticking off, swapping request. <b>Not:</b> inviting (the link has to be right).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
