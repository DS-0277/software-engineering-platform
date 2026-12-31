window.LESSONS.push({
  id: 'describing-colour',
  title: 'How colour is described',
  summary: 'Lightness, strength and hue, and why OKLCH helps.',
  sections: [
    {
      heading: '"A bit friendlier, please"',
      html: `
<p>"The green could be a bit friendlier," says Priya. Do they mean lighter? Stronger? More yellow? To talk about colours, you need three words:</p>
<ul><li><b>Hue:</b> which place on the rainbow? Red, yellow, green, blue. An angle from 0 to 360.</li><li><b>Lightness:</b> how bright? From black to white.</li><li><b>Strength</b> (chroma, saturation): how colourful? From grey to glowing.</li></ul>
<p>Every colour can be described exactly by these three. Priya meant: a little lighter and a little more yellow.</p>
`
    },
    {
      heading: 'Four ways to write the same teal',
      html: `
<div class="tbl"><table><tr><th>Notation</th><th>Example</th><th>What it's like</th></tr><tr><td><b>HEX</b></td><td><code>#17695F</code></td><td>Short, everywhere, but nobody can read it</td></tr><tr><td><b>RGB</b></td><td><code>rgb(23 105 95)</code></td><td>How much light of red, green, blue</td></tr><tr><td><b>HSL</b></td><td><code>hsl(173 64% 25%)</code></td><td>Hue, saturation, lightness. Easy to read, but its lightness lies</td></tr><tr><td><b>OKLCH</b></td><td><code>oklch(0.47 0.08 182)</code></td><td>Lightness, chroma, hue, <b>the way the eye sees it</b></td></tr></table></div>
<p>What does "lies" mean? In HSL, yellow and blue both have a lightness of 50%. But yellow shines and blue is dark. In <b>OKLCH</b>, the same lightness really looks equally light. That's why it's good for building palettes: you change the hue, and the readability stays almost the same.</p>
<p>OKLCH works in all current browsers, and modern design systems use it.</p>
`
    },
    {
      heading: 'Colours depend on their neighbours',
      html: `
<p>A grey on black looks lighter than the same grey on white. A teal beside orange looks bluer. You never see a colour alone. So <b>always judge colours in the design, not in the colour picker</b>. And on several devices: the same HEX looks different on Theo's laptop and on the machine at the pier.</p>
`,
      tip: 'When you talk about colours, say which of the three you mean: "lighter", "stronger" or "more towards blue". Three words save three rounds.'
    }
  ],
  exercises: [
    {
      id: 'describing-colour-1',
      title: 'Which of the three?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Lightness', 'Strength', 'Hue'],
      items: [
      { text: '"In the sun I can\'t see the difference to the background"', bucket: 'Lightness', why: 'Light and dark carry readability.' },
      { text: '"It shouts so"', bucket: 'Strength', why: 'Less chroma makes it calmer.' },
      { text: '"It\'s more turquoise than green"', bucket: 'Hue', why: 'A shift on the circle.' },
      { text: '"It looks dull, as if dusty"', bucket: 'Strength', why: 'Little chroma.' },
      { text: '"The heading looks washed out on paper"', bucket: 'Lightness', why: 'Too light.' },
      { text: '"The red\'s nearly orange"', bucket: 'Hue', why: 'A few degrees further.' }
    ]
    },
    {
      id: 'describing-colour-2',
      title: 'Same lightness, other hue',
      instructions: `<p>You need five label colours that should look equally strong. Which notation helps you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'OKLCH, with the same lightness and chroma, and five hues', why: 'They look equally light to the eye.' },
      { text: 'HEX, since everybody knows it', why: 'You\'d have to try each one out.' },
      { text: 'HSL, with the same lightness for all', why: 'Then yellow glares and blue is almost black.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which three properties describe every colour?', options: ['Red, yellow and blue', 'Hue, lightness and strength', 'Warmth, brightness and the material on which the colour is seen'], answer: 1, explain: 'With these, you can talk about colours precisely.' },
    { q: 'What\'s the advantage of OKLCH over HSL?', options: ['Equal lightness really looks equal', 'It can be written more briefly', 'It contains colours that nobody has ever been able to see'], answer: 0, explain: 'That helps with palettes.' },
    { q: 'Why don\'t you judge a colour in the colour picker?', options: ['It displays colours wrongly', 'Because the picker only offers a limited number of colours', 'Its neighbours change how it looks'], answer: 2, explain: 'Always judge it in the design.' }
  ],
  project:
  {
    id: 'describing-colour-p',
    title: 'Describe five colours',
    instructions: `<p>Look for five colours around you and describe them in three words each.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five things: hue, lightness, strength', placeholder: '...', rows: 4 }, { label: 'Which one looks different depending on its surroundings?', placeholder: '...', rows: 4 }, { label: '"A bit friendlier": what would that be for one of them?', placeholder: '...', rows: 4 }, { label: 'Look up the values of one of them with a colour picker', placeholder: 'HEX and, if possible, OKLCH', rows: 4 }],
    checklist: ['I used "lighter", "stronger" and "towards ..." instead of "nicer"'],
    model: `<p><b>Cup:</b> blue, dark, medium strength. <b>Curtain:</b> yellow, light, weak. <b>Bin:</b> green, dark, weak. <b>Lemon:</b> yellow, light, strong. <b>Jo's bicycle:</b> red towards orange, medium, very strong.</p>
<p><b>Surroundings:</b> the curtain looks white in the morning and orange in the evening.</p>
<p><b>Friendlier bin:</b> lighter, and a little towards yellow.</p>
<p><b>Cup:</b> #2F4B7C, about oklch(0.42 0.09 262).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
