window.LESSONS.push({
  id: 'gestures',
  title: 'Gestures',
  summary: 'Useful, but never the only way.',
  sections: [
    {
      heading: 'The hidden ticket',
      html: `
<p>"Just swipe the ticket to the left, then you can change it," Theo explains. Henrik: "How should I have known that?" A good question. <b>A gesture can't be seen.</b> A button says "I'm here". A swipe says nothing.</p>
`
    },
    {
      heading: 'Which gestures people know',
      html: `
<div class="tbl"><table><tr><th>Gesture</th><th>Known for</th><th>Rely on it?</th></tr><tr><td>Tap</td><td>everything</td><td>yes</td></tr><tr><td>Scroll</td><td>lists</td><td>yes</td></tr><tr><td>Swipe back from the edge</td><td>iOS, Android</td><td>yes, the system does it</td></tr><tr><td>Pull down</td><td>refresh</td><td>as an extra</td></tr><tr><td>Two fingers apart</td><td>enlarge pictures and maps</td><td>with + and − beside it</td></tr><tr><td>Swipe a row</td><td>delete, archive</td><td>only as a shortcut</td></tr><tr><td>Long press</td><td>menu</td><td>only as a shortcut</td></tr><tr><td>Three fingers, shaking, drawing</td><td>hardly anything</td><td>no</td></tr></table></div>
`
    },
    {
      heading: 'The rule',
      html: `
<p>WCAG demands it (2.5.1 and 2.5.7): everything that works through <b>dragging</b> or a <b>complicated gesture</b> must also work through <b>simple tapping</b>. That helps people with trembling hands, with a switch control, with a mouse, and everybody who has never heard of the gesture.</p>
<p>And: <b>don't fight with the system.</b> Swiping from the left edge means "back" on the phone. If your picture gallery starts there, both happen, or neither.</p>
`
    },
    {
      heading: 'Make it guessable',
      html: `
<ul><li><b>Show the beginning:</b> the next card sticks out a little at the edge. "There's more here."</li><li><b>A hint at the right moment:</b> after the third deletion with the button: "Tip: you can also swipe the row."</li><li><b>Give an answer during the gesture:</b> red appears, the bin gets larger, a short vibration at the point of no return. And you can still turn back.</li></ul>
`,
      tip: 'Give your app to somebody and ask: "What can you do here?" Whatever they don\'t mention is invisible.'
    }
  ],
  exercises: [
    {
      id: 'gestures-1',
      title: 'Enough by itself, or a shortcut only?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Enough by itself', 'Shortcut only'],
      items: [
      { text: 'Tapping on a sailing', bucket: 'Enough by itself', why: 'Everybody knows it.' },
      { text: 'Swiping a ticket to the left to change it', bucket: 'Shortcut only', why: 'Needs a visible button, too.' },
      { text: 'Dragging cards to change the order', bucket: 'Shortcut only', why: 'Also with "up" and "down".' },
      { text: 'Scrolling through a list', bucket: 'Enough by itself', why: 'Known.' },
      { text: 'Shaking to undo', bucket: 'Shortcut only', why: 'Who would guess it?' },
      { text: 'Pinching to enlarge the map', bucket: 'Shortcut only', why: 'Beside it: + and −.' }
    ]
    },
    {
      id: 'gestures-2',
      title: 'Make the hidden visible',
      instructions: `<p>On the map, you can only zoom with two fingers, and the row at the bottom has a hidden swipe. Add visible ways: plus and minus for the map, and a button for changing the ticket.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Harbour map"
  m img kind=map h=170 radius=12 alt="Harbour map with piers 1 and 2"
  zoom frame dir=row gap=10
  r frame fill=sand radius=10 pad=12 dir=row justify=between align=center
    r1 text "09:40 to Alder" weight=700`,
      add: [['Button under the map', 'button "+" kind=second w=48 h=48', 'zoom'], ['Button in the row', 'button "Button" kind=second', 'r']], can: {}, check: ['target', 'overlap', 'outside'],
      goals: [
      { t: 'Under the map, there are two buttons: plus and minus', f: function (s, h) { return (h.kids('zoom').length === 2 && h.kids('zoom').some(function (k) { return /^(\+|zoom in|larger)/i.test(h.text(k)); }) && h.kids('zoom').some(function (k) { return /^(−|-|–|zoom out|smaller)/i.test(h.text(k)); })); } },
      { t: 'Each is at least 44 by 44', f: function (s, h) { return (h.kids('zoom').length === 2 && h.kids('zoom').every(function (k) { return h.n(k).w >= 44 && h.n(k).h >= 44; })); } },
      { t: 'In the row, there\'s a button that says "Change"', f: function (s, h) { return (h.kids('r').some(function (k) { return /change/i.test(h.text(k)); })); } }
    ],
      hint: 'Add two buttons under the map and write "−" on the second. Add one to the row and write "Change".',
      solution: `add z1 button "+" kind=second w=48 h=48 in zoom
add z2 button "−" kind=second w=48 h=48 in zoom
add ch button "Change" kind=second in r`
    },
    {
      id: 'gestures-3',
      title: 'Theo has built a drawing gesture: draw a circle, and the next ferry appears',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A nice extra, but the button "Next ferry" stays', why: 'Then nobody\'s shut out.' },
      { text: 'Explain it in a tutorial on the first start', why: 'Skipped and forgotten.' },
      { text: 'Great, that makes us unmistakable', why: 'Nobody will find it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the main problem with gestures?', options: ['They\'re slow', 'You can\'t see them', 'They only work with expensive displays'], answer: 1, explain: 'So never as the only way.' },
    { q: 'What do you offer beside "drag cards to change the order"?', options: ['A video that shows how to do it', 'Nothing, dragging feels natural to everybody', 'Buttons for "up" and "down"'], answer: 2, explain: 'Dragging must also work through tapping.' },
    { q: 'Your gallery starts swiping at the left edge. What\'s the problem?', options: ['There, the phone means "back"', 'The edge can\'t be touched on most phones', 'People would swipe through the pictures too quickly and miss some of them'], answer: 0, explain: 'Don\'t fight with the system.' }
  ],
  project:
  {
    id: 'gestures-p',
    title: 'Hidden gestures',
    instructions: `<p>Look for gestures in an app you use daily.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five gestures you found', placeholder: '...', rows: 4 }, { label: 'Which of them can you see? Which did you find by chance?', placeholder: '...', rows: 4 }, { label: 'For which is there no button?', placeholder: '...', rows: 4 }, { label: 'Which ones do you use in your project, and what\'s the visible way?', placeholder: '...', rows: 4 }],
    checklist: ['I asked somebody "What can you do here?"'],
    model: `<p><b>Mail.</b> Swipe left (delete), right (read), long press (preview), pull down (refresh), two fingers across the list (select several).</p>
<p><b>Visible:</b> none! By chance: the last one, today.</p>
<p><b>No button:</b> selecting several does have one: "Edit".</p>
<p><b>Mine:</b> swipe a row = done. Visible: a circle on the left. Long press = swap. Visible: "..." on the right.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
