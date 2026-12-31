window.LESSONS.push({
  id: 'rescue-screen',
  title: 'Rescue a crowded screen',
  summary: 'The sailing list, step by step.',
  sections: [
    {
      heading: 'The worst screen of Lantern Ferries',
      html: `
<p>This is the old list of sailings. Everything's there. And nobody finds anything: five lines per ferry, all of them bold, boxes within boxes, a colour for everything.</p>
<p>You now know the tools. The order in which you use them saves you from going round in circles:</p>
<ol><li><b>Remove</b> what nobody needs for the decision.</li><li><b>Order</b> it by importance.</li><li><b>Group</b> with space.</li><li><b>Line up</b> on a few edges.</li><li><b>Emphasise</b> one thing.</li><li>Only then: colour and decoration.</li></ol>
`
    },
    {
      heading: 'Why remove first?',
      html: `
<p>Because everything else gets easier then. Tidying up a cupboard doesn't begin with buying boxes. In the old list, there were ten facts per ferry. For the decision "do I take this one?", people in the test needed five.</p>
<p>What's removed isn't lost: it's one level deeper, on the page of the sailing.</p>
`,
      tip: 'Keep a copy after every step. Often step 4 is better than step 6.'
    }
  ],
  exercises: [
    {
      id: 'rescue-screen-1',
      title: 'The order of tidying up',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Remove what nobody needs here', 'Put it in order of importance', 'Form groups with space', 'Line up on a few edges', 'Emphasise one thing', 'Use colour where it has a job']
    },
    {
      id: 'rescue-screen-2',
      title: 'Theo misses the "Status: ON TIME"',
      instructions: `<p>"But passengers want to know whether it's on time!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Put it back in everywhere', why: 'Then nobody sees the one ferry that\'s late.' },
      { text: '"We show it if it isn\'t on time, and large. No remark means: as planned."', why: 'Exceptions stand out only where the normal case is quiet.' },
      { text: '"Nobody reads that"', why: 'They do, when it matters.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What comes first when you tidy up a crowded screen?', options: ['Choose new colours', 'Remove what isn\'t needed', 'Set up a grid with twelve columns for the whole area'], answer: 1, explain: 'After that, everything else is easier.' },
    { q: 'Why isn\'t "on time" shown for each ferry?', options: ['There\'s no room for it', 'Because it\'s never true for long at a harbour', 'So that a delay stands out'], answer: 2, explain: 'Say the exception, not the normal case.' },
    { q: 'Where does colour come in this order?', options: ['At the end', 'At the beginning, so that the mood is right from the start', 'Together with the grid'], answer: 0, explain: 'It should strengthen an order that\'s already there.' }
  ],
  project:
  {
    id: 'rescue-screen-p',
    title: 'Rescue the card',
    instructions: `<p>Tidy up this card in the order that you've learned. You may remove, reorder and restyle.</p>`,
    kind: 'frame',
    design: `s frame w=340 pad=7 gap=9 title="Sailing"
  t text "SCHEDULE" size=16 weight=700 color=red
  card frame pad=7 gap=9 border=ink
    ves text "Vessel HERON, 120 PAX" weight=700 color=lake
    from text "Departure harbour: Saltmere" weight=700
    st text "Status: ON TIME" weight=700 color=moss
    pr text "$15" weight=700
    pier text "Pier 1" weight=700
    dest text "to Rowan" weight=700
    time text "11:30" weight=700
  b button "Submit" kind=main`,
    can: { s: ['pad', 'gap'], card: ['pad', 'gap', 'fill', 'border', 'radius'], t: ['text', 'size', 'color'], time: ['size', 'weight', 'color'], dest: ['size', 'weight', 'color'], pier: ['size', 'weight', 'color'], pr: ['size', 'weight', 'color'], b: ['text', 'w'] }, order: true, remove: true, check: ['contrast', 'space', 'target'], eyes: ['normal', 'blur'],
    goals: [
    { t: 'Removed: what nobody needs for the decision', f: function (s, h) { return (!h.has('ves') && !h.has('from') && !h.has('st')); } },
    { t: 'Order: the time comes first, then the destination', f: function (s, h) { return (h.has('time') && h.has('dest') && h.above('time', 'dest') && h.above('dest', 'pier') && h.above('time', 'pr')); } },
    { t: 'One main thing: the time is by far the largest', f: function (s, h) { return (['t', 'dest', 'pier', 'pr'].every(function (k) { return h.p('time', 'size') >= 1.4 * h.p(k, 'size'); })); } },
    { t: 'Not everything\'s bold', f: function (s, h) { return (['dest', 'pier', 'pr'].filter(function (k) { return h.p(k, 'weight') >= 600; }).length <= 1); } },
    { t: 'Spaces from the scale, a calm edge', f: function (s, h) { return (!h.issues('space').length && +h.p('s', 'pad') >= 16 && +h.p('card', 'pad') >= 12); } },
    { t: 'The button says what happens', f: function (s, h) { return (/buy|ticket/i.test(h.text('b'))); } }
  ],
    hint: 'Click ves, from and st and remove them. Then move "time" to the top.',
    solution: `remove ves
remove from
remove st
move time to card before pr
move dest to card before pr
move pier to card before pr
s pad=16 gap=16
card pad=16 gap=4 fill=sand border=none radius=10
t "Next sailing" size=20 color=ink
time size=36
dest size=18 weight=600
pier size=16 weight=400
pr size=16 weight=400
b "Buy ticket for $15" w=fill`
  }
});
