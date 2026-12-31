window.LESSONS.push({
  id: 'colour-vision',
  title: 'Seeing colour differently',
  summary: 'Colour blindness and bright sunlight.',
  sections: [
    {
      heading: 'Five people look at the same picture',
      html: `
<p>Sunil Perera has a weakness for red and green, as Sunil's father did. It came out when Sunil handed out the wrong flag at the age of twelve. Sunil isn't "colour-blind". Sunil sees colours, but some fall together.</p>
`
    },
    {
      heading: 'What there is',
      html: `
<div class="tbl"><table><tr><th>Name</th><th>What falls together</th><th>How often</th></tr><tr><td><b>Green weakness</b> (deutan)</td><td>red, green, brown, orange</td><td>most frequent, about 6% of men</td></tr><tr><td><b>Red weakness</b> (protan)</td><td>similar, and red looks darker</td><td>about 2% of men</td></tr><tr><td><b>Blue weakness</b> (tritan)</td><td>blue and green, yellow and pink</td><td>very rare</td></tr><tr><td><b>No colours at all</b></td><td>everything</td><td>extremely rare</td></tr></table></div>
<p>And then there's what can hit <b>everybody</b>: a yellowed lens in old age, a cheap display, night mode, sunlight on the glass. In the sun, dark tones become grey and light ones white. What's left is contrast.</p>
`
    },
    {
      heading: 'Designing so that it works',
      html: `
<ol><li><b>Differ in lightness,</b> not only in hue. Dark blue and light orange work for nearly everybody. Medium green and medium red for hardly anybody.</li><li><b>Blue and orange</b> are the safest pair of opposites.</li><li><b>Write it on it:</b> "Pier 1" in large letters. A colour may help in addition.</li><li><b>In charts:</b> names on the lines, different dashes, different markers.</li><li><b>Never say:</b> "Press the green button." Say: "Press 'Pay'."</li></ol>
`,
      tip: 'Most design tools and browsers have a simulation. In Chrome: Developer tools, Rendering, "Emulate vision deficiencies" (checked in December 2026).'
    }
  ],
  exercises: [
    {
      id: 'colour-vision-1',
      title: 'Four signs for everybody',
      instructions: `<p>Two of the four pier signs can't be told apart by Sunil. Change the colours so that they differ in lightness, and write the number on them.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Pier signs"
  a frame pad=14 radius=6 fill=#4f8f3a align=center
    a1 text "Alder" size=20 weight=700 color=cream
  b frame pad=14 radius=6 fill=#b5622a align=center
    b1 text "Tern" size=20 weight=700 color=cream`,
      can: { a: ['fill'], a1: ['text', 'color', 'size'], b: ['fill'], b1: ['text', 'color', 'size'] }, eyes: true, check: ['contrast'],
      goals: [
      { t: 'The number of the pier is on both of them', f: function (s, h) { return (/1/.test(h.text('a1')) && /2/.test(h.text('b1'))); } },
      { t: 'They clearly differ in lightness (contrast of the two areas of at least 3)', f: function (s, h) { return (SCREEN.contrast(h.p('a', 'fill'), h.p('b', 'fill')) >= 3); } },
      { t: 'The texts are readable on both', f: function (s, h) { return (h.con('a1') >= 4.5 && h.con('b1') >= 4.5); } }
    ],
      hint: 'For example: one sign in dark lake blue with light letters, the other in light mustard or peach with dark letters.',
      solution: `a1 "Pier 1, Alder"
b1 "Pier 2, Tern"
a fill=lake
b fill=butter
b1 color=ink`
    },
    {
      id: 'colour-vision-2',
      title: '"Go to the green sign"',
      instructions: `<p>What should the announcement say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Go to pier 1, on the left"', why: 'Number and place. Works in the fog, too.' },
      { text: '"Go to the sign with the light colour"', why: 'Compared with what?' },
      { text: '"Go to the green sign"', why: 'Sunil isn\'t the only one who asks: which one\'s that?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which pair can most people tell apart?', options: ['Medium red and medium green', 'Dark blue and light orange', 'Brown and olive green, since both of them are frequent in nature'], answer: 1, explain: 'Difference in lightness and blue against orange.' },
    { q: 'What happens to colours in bright sun?', options: ['Contrast sinks, and pale things disappear', 'They look stronger', 'They all shift towards blue, because the sky is reflected in them'], answer: 0, explain: 'That\'s why it affects everyone.' },
    { q: 'What do you say instead of "Press the green button"?', options: ['"Press the bright button"', '"Press the button on which you see the colour of a meadow"', '"Press \'Pay\'"'], answer: 2, explain: 'The name works for everybody.' }
  ],
  project:
  {
    id: 'colour-vision-p',
    title: 'See it as they do',
    instructions: `<p>Look at three things with a simulation or as a black and white picture: a map, a chart, an app.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you test, and with what?', placeholder: '...', rows: 4 }, { label: 'What fell together?', placeholder: '...', rows: 4 }, { label: 'Was there a second sign?', placeholder: '...', rows: 4 }, { label: 'Your repair for the worst case', placeholder: '...', rows: 4 }],
    checklist: ['I tried at least two kinds of vision', 'I also looked at it in bright light'],
    model: `<p><b>Metro plan, a chart in the newspaper, a game.</b></p>
<p><b>Fell together:</b> on the plan, the green and the brown line. In the chart: three of five parties. In the game: "red against green"!</p>
<p><b>Second sign:</b> the plan has numbers on the lines, saved. The chart doesn't. The game has a setting "colour-blind mode", well hidden.</p>
<p><b>Repair:</b> in the chart, names at the end of each line. Then you don't even need the legend.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
