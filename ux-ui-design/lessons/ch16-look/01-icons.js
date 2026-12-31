window.LESSONS.push({
  id: 'icons',
  title: 'Icons that explain',
  summary: 'Known symbols, labels, and one family.',
  sections: [
    {
      heading: 'The mystery of the star',
      html: `
<p>In the old app, there's a star at the top right. Favourites? Rating? Something new? Marek taps it. It opens the terms and conditions. "We still had a star," Theo explains.</p>
<p>Icons are words without letters. They only work if everybody <b>knows</b> the word. And there are surprisingly few of those.</p>
`
    },
    {
      heading: 'The truly known ones',
      html: `
<p>Almost everybody recognises: <b>magnifier</b> (search), <b>house</b> (home), <b>X</b> (close), <b>arrow</b> (back), <b>bin</b> (delete), <b>printer</b>, <b>shopping cart</b>, <b>play</b>. And in some surroundings, the cogwheel (settings) and the three lines (menu).</p>
<p>Everything else needs a <b>label</b>. A heart can mean "like", "save", "health" or "donate".</p>
`
    },
    {
      heading: 'With a label or without?',
      html: `
<p>Studies by the Nielsen Norman Group and many others keep finding the same thing: <b>an icon with a visible label is understood best</b>. An icon alone is fine only if:</p>
<ul><li>it's one of the truly known ones, <b>and</b></li><li>there's no space, <b>and</b></li><li>a mistake costs nothing.</li></ul>
<p>And even then, it needs a <b>name for the screen reader</b>, otherwise it says "button". You'll see that in Chapter 23.</p>
`
    },
    {
      heading: 'What icons can really do',
      html: `
<p>Why have them at all, if the word is needed? Because the eye finds shapes faster than words <b>when you already know the place</b>. Leila doesn't read "Tickets". Leila goes to the ticket shape. Icons are for finding <b>again</b>.</p>
`
    },
    {
      heading: 'One family',
      html: `
<p>An icon set is like a typeface. All of them have the same <b>line thickness, corners, size and style</b> (line or filled). If you mix three sets, you see it at once, like three fonts in one sentence. So: choose <b>one</b> set (there are good free ones, such as Material Symbols, Lucide or Phosphor), check the licence, and draw the missing ones in the same style.</p>
`,
      tip: 'Test an icon by showing it to five people without its surroundings: "What could this be?" If two of them hesitate, it needs a word.'
    }
  ],
  exercises: [
    {
      id: 'icons-1',
      title: 'Three buttons, no words',
      instructions: `<p>The bar at the bottom has only icons. Give each of them a visible label, so that Henrik also knows where to go.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Ticket"
  t text "09:40 to Alder" size=26 weight=700
  p text "Pier 2, today"
  l line
  bar frame dir=row justify=between
    a frame gap=4 align=center w=90
      ai icon name=ticket size=28 color=teal alt="My tickets"
    b frame gap=4 align=center w=90
      bi icon name=clock size=28 color=ink alt="Timetable"
    c frame gap=4 align=center w=90
      ci icon name=info size=28 color=ink alt="Help"`,
      add: [['Label under the first', 'type "Text" size=14', 'a'], ['Label under the second', 'type "Text" size=14', 'b'], ['Label under the third', 'type "Text" size=14', 'c']], can: { '*': [] }, check: ['small', 'contrast'],
      goals: [
      { t: 'A label about tickets under the first', f: function (s, h) { return (h.kids('a').length > 1 && /ticket/i.test(h.kids('a').map(h.text).join(' '))); } },
      { t: 'A label about times under the second', f: function (s, h) { return (h.kids('b').length > 1 && /time|sailing|ferr/i.test(h.kids('b').map(h.text).join(' '))); } },
      { t: 'A label about help under the third', f: function (s, h) { return (h.kids('c').length > 1 && /help|question/i.test(h.kids('c').map(h.text).join(' '))); } },
      { t: 'Each label has at most two words', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return h.kids(k).length > 1 && h.kids(k).map(h.text).join(' ').trim().split(/\s+/).length <= 2; })); } }
    ],
      hint: 'Choose "Label under the first", then click the new text and write "Tickets".',
      solution: `add la text "Tickets" size=14 in a
add lb text "Times" size=14 in b
add lc text "Help" size=14 in c`
    },
    {
      id: 'icons-2',
      title: 'Icon alone, or with a word?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Icon alone is enough', 'With a word'],
      items: [
      { text: 'X to close a dialog, with a name for the screen reader', bucket: 'Icon alone is enough', why: 'Known, and a mistake costs nothing.' },
      { text: '"Take a bicycle along"', bucket: 'With a word', why: 'A bicycle could also mean "hire a bicycle".' },
      { text: 'Delete the account', bucket: 'With a word', why: 'A mistake would be expensive.' },
      { text: 'Magnifier beside the search field', bucket: 'Icon alone is enough', why: 'Beside the field, everything\'s clear.' },
      { text: 'Share, change and cancel the ticket', bucket: 'With a word', why: 'Three actions with consequences.' }
    ]
    }
  ],
  quiz: [
    { q: 'When can an icon do without a label?', options: ['If it\'s truly known and a mistake costs nothing', 'If it looks good', 'If the explanation can be found in the help'], answer: 0, explain: 'And it still needs a name for the screen reader.' },
    { q: 'What are icons especially good at?', options: ['Replacing words', 'Being found again by people who already know the place', 'Saving the work of translating the app into other languages'], answer: 1, explain: 'The eye finds shapes quickly.' },
    { q: 'What makes icons a family?', options: ['The same colour', 'They were all downloaded on the same day', 'The same line, corners, size and style'], answer: 2, explain: 'Like letters of one typeface.' }
  ],
  project:
  {
    id: 'icons-p',
    title: 'Icon test',
    instructions: `<p>Pick six icons from an app, take pictures of them without their surroundings, and ask three people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The six icons and what they really do', placeholder: '...', rows: 4 }, { label: 'What did the three guess?', placeholder: '...', rows: 4 }, { label: 'Which one did everybody know? Which one nobody?', placeholder: '...', rows: 4 }, { label: 'Which one would get a label from you, and which?', placeholder: '...', rows: 4 }, { label: 'Do they all come from one family?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t help and didn\'t give any hints'],
    model: `<p><b>Photo app.</b> Magnifier (search), heart (save), square with arrow (share), three sliders (edit), circle with lines (Live Photo), cloud (stored online).</p>
<p><b>Guessed:</b> magnifier 3 of 3. Heart: "like" 2, "favourites" 1. Sliders: "sound?" 2. Circle with lines: "sun", "target", "brightness".</p>
<p><b>Everybody:</b> magnifier. <b>Nobody:</b> the circle.</p>
<p><b>Labels:</b> "Edit" and "Live".</p>
<p><b>Family:</b> yes, the same line everywhere.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
