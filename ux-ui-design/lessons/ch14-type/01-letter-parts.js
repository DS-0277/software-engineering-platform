window.LESSONS.push({
  id: 'letter-parts',
  title: 'Parts of a typeface',
  summary: 'What makes letters clear or tiring.',
  sections: [
    {
      heading: 'The sign on the pier',
      html: `
<p>Two signs hang in the harbour. On one of them, you can read "Pier 1" from thirty metres. On the other, you need fifteen. Both are the same height. The difference lies in the <b>form of the letters</b>.</p>
<p>A <b>typeface</b> is a family of letters drawn alike (Georgia). A <b>font</b> is one member of it: Georgia Bold. In everyday life, the words get mixed up, and that doesn't matter.</p>
`
    },
    {
      heading: 'The parts you should know',
      html: `
<ul><li><b>Baseline:</b> the line on which the letters stand.</li><li><b>x-height:</b> how tall a small x is. Large x-height: easy to read in small sizes.</li><li><b>Ascender and descender:</b> what sticks out at the top (b, d, h) and hangs down (g, p, y).</li><li><b>Counter:</b> the space inside (in o, e, a). Open counters stay clear when it gets small or blurred.</li><li><b>Serifs:</b> the little feet. Typefaces without them are called <i>sans serif</i>.</li><li><b>Weight:</b> from light to bold. <b>Width:</b> from narrow to wide.</li></ul>
`
    },
    {
      heading: 'What makes letters tiring',
      html: `
<ol><li><b>Lookalikes:</b> I, l and 1. O and 0. In a booking number, that's deadly. "LF-I0l1"?</li><li><b>Closed forms:</b> if the ends of c, e and s almost touch, they all look like o in the sun.</li><li><b>Too thin:</b> hairlines vanish on cheap displays and at the pier.</li><li><b>Too close:</b> r and n together look like m. "modern" becomes "modem".</li></ol>
<p>Test every typeface with this line: <b>Il1 O0 rn m 6 8 9 c e o</b>. In the size and on the device on which it'll be read.</p>
`,
      tip: 'Hold the phone at arm\'s length and squint. That\'s how Henrik reads on a good day.'
    }
  ],
  exercises: [
    {
      id: 'letter-parts-1',
      title: 'Which part is it about?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['x-height', 'Counter', 'Descender', 'Lookalikes'],
      items: [
      { text: '"At the same size, this one looks larger"', bucket: 'x-height', why: 'The small letters are taller.' },
      { text: '"The e fills up at size 11"', bucket: 'Counter', why: 'The inner space is too small.' },
      { text: '"The y touches the line below"', bucket: 'Descender', why: 'Too little line height.' },
      { text: '"Is it LF-10 or LF-IO?"', bucket: 'Lookalikes', why: 'Choose a typeface that tells them apart.' },
      { text: '"The capital letters tower over the rest"', bucket: 'x-height', why: 'Small x-height.' },
      { text: '"corner or comer?"', bucket: 'Lookalikes', why: 'r and n are too close.' }
    ]
    },
    {
      id: 'letter-parts-2',
      title: 'The booking number',
      instructions: `<p>"LF-1OI8" gets typed in wrongly again and again. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A note: "Attention, O isn\'t 0"', why: 'Nobody remembers it at the machine.' },
      { text: 'Print it in bold', why: 'Lookalikes stay lookalikes.' },
      { text: 'Leave out I, O, 0 and 1 in the numbers altogether', why: 'The mistake can\'t happen any more. Then the typeface is no longer so important either.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a large x-height do?', options: ['It makes the capital letters larger', 'Text looks larger at the same size', 'It increases the space between two lines, so that descenders fit in'], answer: 1, explain: 'Good for small sizes.' },
    { q: 'Which characters does everybody mix up most easily?', options: ['I, l and 1', 'A, B and C', 'The numerals 2, 4 and 7, since they\'re all made up of straight strokes'], answer: 0, explain: 'And O and 0. Leave them out of codes.' },
    { q: 'What does "sans serif" mean?', options: ['Particularly bold', 'Suitable for all the languages of the world', 'Without the little feet'], answer: 2, explain: 'From the French "sans", without.' }
  ],
  project:
  {
    id: 'letter-parts-p',
    title: 'Compare three typefaces',
    instructions: `<p>Look at the line <b>Il1 O0 rn m 6 8 9 c e o</b> in three typefaces (in a text program or on signs).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which three?', placeholder: '...', rows: 4 }, { label: 'Which characters look alike?', placeholder: '...', rows: 4 }, { label: 'Which one has the largest x-height?', placeholder: '...', rows: 4 }, { label: 'Which one would you take for the pier, and why?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at all three in the same size', 'I also looked at them from three metres away'],
    model: `<p><b>Arial, Georgia, Verdana.</b></p>
<p><b>Alike:</b> in Arial I and l are identical. In Georgia, the numerals 1 and I are quite close. In Verdana, I has crossbars, so all three differ.</p>
<p><b>x-height:</b> Verdana, by far. At size 12, it looks like 14.</p>
<p><b>For the pier:</b> Verdana or something related. Open forms, wide, and Il1 can be told apart. For the menu in the café, I'd take Georgia.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
