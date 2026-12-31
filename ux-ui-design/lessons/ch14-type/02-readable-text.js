window.LESSONS.push({
  id: 'readable-text',
  title: 'Comfortable reading',
  summary: 'Size, line length, line height.',
  sections: [
    {
      heading: 'Three controls',
      html: `
<p>Why are some texts tiring after one paragraph, although every letter is clear? Because it isn't about the letters but about the <b>page</b>. Three controls belong together:</p>
<div class="tbl"><table><tr><th>Control</th><th>Rule of thumb</th><th>Too little</th><th>Too much</th></tr><tr><td><b>Size</b></td><td>16 to 20 for running text</td><td>You squint</td><td>You see only a few words per glance</td></tr><tr><td><b>Line length</b></td><td>45 to 75 letters</td><td>The eye jumps back all the time</td><td>It no longer finds the next line</td></tr><tr><td><b>Line height</b></td><td>1.4 to 1.6 times the size</td><td>The lines stick together</td><td>The paragraph falls apart</td></tr></table></div>
<p>They depend on each other: <b>the longer the line, the more line height</b>. And large headings need less: 1.1 to 1.25.</p>
`
    },
    {
      heading: 'And also',
      html: `
<ul><li><b>Paragraphs:</b> two to four sentences on a phone, with space in between rather than indents.</li><li><b>Left-aligned,</b> ragged on the right. Justified text makes holes in narrow columns.</li><li><b>Capitals only for short things.</b> WHOLE SENTENCES LIKE THIS ARE HARDER WORK, because the words lose their outline.</li><li><b>Not lighter than necessary.</b> Pale grey text looks elegant on the designer's large screen and is invisible at the pier (Chapter 15).</li><li><b>Emphasis in bold,</b> not underlined: what's underlined is taken for a link.</li></ul>
`,
      tip: 'On phones, never go below 16 in input fields. On iPhones, the browser otherwise zooms in as soon as somebody taps on the field.'
    }
  ],
  exercises: [
    {
      id: 'readable-text-1',
      title: 'Make it pleasant to read',
      instructions: `<p>A page from the website, 640 wide. Bring size, width and line height into the comfortable range.</p>`,
      kind: 'frame',
      design: `s frame w=640 pad=24 gap=16 title="Taking bicycles"
  t text "Taking bicycles" size=20 weight=700
  p text "Bicycles travel on the car deck and cost $3 each. Please be at the left ramp ten minutes before departure. The crew shows you where to lock them up. You can leave bags on the bicycle, but take your valuables with you. In strong wind, only 20 bicycles are allowed on board, so come a little earlier then." size=13 lh=1.1 w=592`,
      can: { t: ['size', 'lh'], p: ['size', 'lh', 'w'] }, check: ['small', 'long'],
      goals: [
      { t: 'The text has a comfortable size', f: function (s, h) { return (h.p('p', 'size') >= 16 && h.p('p', 'size') <= 20); } },
      { t: 'No line has more than 75 letters, and most have more than 40', f: function (s, h) { return (Math.max.apply(null, h.n('p').lines.map(function (l) { return l.length; })) <= 75 && h.n('p').lines[0].length >= 40); } },
      { t: 'The line height is between 1.4 and 1.65', f: function (s, h) { return (h.p('p', 'lh') >= 1.4 && h.p('p', 'lh') <= 1.65); } },
      { t: 'The heading is clearly larger than the text', f: function (s, h) { return (h.p('t', 'size') >= 1.4 * h.p('p', 'size')); }, keep: true }
    ],
      hint: 'Size 17, line height 1.5, then make the width smaller until the lines have about 65 letters.',
      solution: `p size=17 lh=1.5 w=500
t size=28 lh=1.2`
    },
    {
      id: 'readable-text-2',
      title: 'Long lines on a large screen',
      instructions: `<p>On Bea's wide monitor, the help text runs across the full width: 210 letters per line. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Limit the width of the text to about 65 letters and leave the rest empty', why: 'Emptiness has a job here too.' },
      { text: 'Set the text in three columns', why: 'Then people have to scroll up and down on a screen.' },
      { text: 'Enlarge the letters until the line is full', why: 'Size 40?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How many letters should a line have?', options: ['As many as fit', 'About 45 to 75', 'Exactly 100, since that makes it easy to estimate the length of a text'], answer: 1, explain: 'On the phone, fewer is unavoidable.' },
    { q: 'The lines get longer. What do you change along with it?', options: ['More line height', 'Less line height', 'A bolder weight, so that the eye doesn\'t slip off the line'], answer: 0, explain: 'So that the eye finds the way back.' },
    { q: 'Why are whole sentences in capitals tiring?', options: ['They take up too much ink', 'Because capital letters are regarded as impolite in all countries', 'The words lose their outline'], answer: 2, explain: 'The eye recognises words partly by their shape.' }
  ],
  project:
  {
    id: 'readable-text-p',
    title: 'Measure what reads well',
    instructions: `<p>Choose a text on the screen that you like to read, and one that's tiring.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Good one: size, letters per line, line height', placeholder: 'Estimated is fine', rows: 4 }, { label: 'Tiring one: the same three values', placeholder: '...', rows: 4 }, { label: 'What\'s the main reason for the difference?', placeholder: '...', rows: 4 }, { label: 'Three changes for the tiring one', placeholder: '...', rows: 4 }],
    checklist: ['I counted the letters in three lines', 'I looked at both on the same device'],
    model: `<p><b>Good:</b> a long newspaper article. About 19, 66 letters, 1.55.</p>
<p><b>Tiring:</b> the letter from the insurance as a PDF on the phone: about 8, 95 letters, 1.1.</p>
<p><b>Main reason:</b> it was made for paper. I have to push it back and forth.</p>
<p><b>Changes:</b> as a web page rather than a PDF; 17 in size; paragraphs with subheadings instead of one block.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
