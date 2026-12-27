window.LESSONS.push({
  id: 'colour',
  title: 'Colour for everyone',
  summary: 'Meaning, contrast, colour blindness, text alternatives.',
  sections: [
    {
      heading: 'Three jobs of colour',
      html: `
<ol><li><b>Telling apart</b> (shops, groups): different hues, at most five or six. The same shop has the same colour in <b>all</b> charts.</li><li><b>Showing how much</b>: one hue from light to dark. With a real middle (zero, target): two hues, light in the middle.</li><li><b>Pointing</b>: grey for everything, one strong colour for what matters.</li></ol>
<p>What colour isn't for: decoration.</p>
`
    },
    {
      heading: 'Eyes differ',
      html: `
<p>About 1 in 12 men and 1 in 200 women have a colour vision deficiency, most often with red and green. In a meeting with ten men, probably one of them can't see your traffic light.</p>
<p>What helps:</p>
<ul><li>blue and orange instead of red and green</li><li>different <b>lightness</b>, not only a different hue. Test: print it in black and white.</li><li>a second sign: the name at the line, ▲▼, dashed or solid</li></ul>
<p><b>Contrast</b>: text needs a clear difference from its background. The usual rule (WCAG) asks for <b>4.5 : 1</b> for normal text, 3 : 1 for large text and for lines and bars.</p>
`
    },
    {
      heading: 'Those who can\'t see it at all',
      html: `
<p>Screen readers read aloud what is written. Every chart needs an <b>alternative text</b>. Not "chart with sales", but what one sees:</p>
<p><i>"Line chart: sales per month, January 2024 to June 2026. Every year with a peak in May. The latest peak, $23,635, is the highest so far."</i></p>
<p>Kind of chart, what is shown, the message. And next to it, a table with the numbers.</p>
`,
      tip: 'Take the colours from one tested palette and stop choosing. This saves time in every chart.'
    }
  ],
  exercises: [
    {
      id: 'colour-1',
      title: 'What job does the colour have?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Telling apart', 'How much', 'Pointing', 'Decoration'],
      items: [
      { text: 'Four shops in four hues', bucket: 'Telling apart', why: 'They have no order.' },
      { text: 'Heatmap of the orders from light to dark', bucket: 'How much', why: 'More is darker.' },
      { text: 'Below and above target, in blue and orange with a light middle', bucket: 'How much', why: 'A scale with a middle.' },
      { text: 'All bars grey, Station Road orange', bucket: 'Pointing', why: 'One thing stands out.' },
      { text: 'Each bar of one series in a different colour', bucket: 'Decoration', why: 'The colour says nothing, but everybody looks for its meaning.' },
      { text: 'A gradient from pink to yellow in the background', bucket: 'Decoration', why: 'It costs contrast.' }
    ]
    },
    {
      id: 'colour-2',
      title: 'Which chart can everyone read?',
      instructions: `<p>Two lines, plan and actual:</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'dark blue solid and orange dashed, names at the lines', why: 'Hue, lightness, pattern and name: four ways to tell them apart.' },
      { text: 'red thick and red thin', why: 'Possible, but hard in a small chart.' },
      { text: 'red and green, names in the legend', why: 'For one man in twelve, both are brownish.' },
      { text: 'light blue and light grey, names at the lines', why: 'The names help, but light lines on a light background have too little contrast.' }
    ],
      answer: 0,
      explain: 'Never leave the difference to the hue alone.'
    }
  ],
  quiz: [
    { q: 'Red for bad, green for good. What is the problem?', options: ['Nothing', 'Many people can\'t tell the two apart', 'Both are too bright', 'Green isn\'t modern'], answer: 1, explain: 'Blue and orange, or a sign in addition.' },
    { q: 'Which colours for a map of rates from 0 to 80%?', options: ['One for each area', 'Rainbow', 'One hue from light to dark', 'Red and green'], answer: 2, explain: 'The order of the values must be visible in the colours.' },
    { q: 'A good alternative text says ...', options: ['"Image"', 'all numbers of the chart', 'what kind of chart it is, what it shows, and the message', 'the file name'], answer: 2, explain: 'Whoever can\'t see the chart wants to know what the others see.' }
  ],
  project:
  {
    id: 'colour-p',
    title: 'Three alternative texts',
    instructions: `<p>Write the alternative text for these three charts of the course, in one to three sentences each:</p>
<ol><li>Bars: sales per shop, first half of 2026: Harbour Street $34,442, Online $32,201, Mill Lane $26,018, Station Road $13,436.</li><li>Line: sales of Station Road per month, January 2025 to June 2026, with a dip from March to May 2026.</li><li>Histogram: days until delivery, most at 2, a tail up to 12.</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'Chart 1', placeholder: '...', rows: 4 }, { label: 'Chart 2', placeholder: '...', rows: 4 }, { label: 'Chart 3', placeholder: '...', rows: 4 }],
    checklist: ['Each begins with the kind of chart and what is shown', 'Each has the message, not only the title', 'Numbers only where they carry the message', 'None says "as you can see"'],
    model: `<p><b>1.</b> Bar chart: sales per shop in the first half of 2026. Harbour Street leads with $34,442, closely followed by Online with $32,201. Station Road is far behind with $13,436.</p>
<p><b>2.</b> Line chart: monthly sales of Station Road from January 2025 to June 2026. In 2025 there is a clear peak in spring. In 2026 this peak is missing: during the roadworks from March to May, sales stay about a third below the year before.</p>
<p><b>3.</b> Histogram: number of days until an online order arrives, January to June 2026. Most parcels take two days. A thin tail reaches up to twelve days.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
