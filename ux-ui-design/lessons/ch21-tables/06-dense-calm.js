window.LESSONS.push({
  id: 'dense-calm',
  title: 'Dense, but calm',
  summary: 'Screens for people who work in them all day.',
  sections: [
    {
      heading: '"Now it\'s modern, and I\'m slower"',
      html: `
<p>The new system for the ticket office: large cards, lots of air, three bookings on the screen. Lovely in the presentation. After a week, Bea says: "I used to see 25. Now I scroll all day long."</p>
<p><b>Beginners need air. Professionals need density.</b> Whoever works 8 hours a day with a screen knows where everything is. Every scroll costs them time, 200 times a day.</p>
`
    },
    {
      heading: 'Dense isn\'t crammed',
      html: `
<p>A cockpit is dense, and a pilot finds everything. What makes it calm:</p>
<ul><li><b>Strict alignment.</b> With little space, every crooked edge disturbs twice.</li><li><b>Few colours, few weights.</b> Only what needs attention may be loud.</li><li><b>Fixed places.</b> The same thing always stands in the same place. Nothing jumps.</li><li><b>Thin lines instead of boxes.</b></li><li><b>Small letters, but not tiny ones:</b> 13 to 14 is the lower limit on a desk screen, and it must be possible to enlarge them.</li></ul>
`
    },
    {
      heading: 'What professionals need besides',
      html: `
<ul><li><b>Keyboard shortcuts,</b> shown beside the command: "Refund (R)".</li><li><b>No sweet animations.</b> The hundredth time, 300 ms are 300 ms.</li><li><b>Several things at once:</b> list on the left, details on the right (split view).</li><li><b>Undo instead of questions.</b></li><li><b>A density setting:</b> "Compact / comfortable". And comfortable for the new colleague.</li></ul>
<p>And: <b>ask them.</b> People who have been working with a system for years have built shortcuts you know nothing about (Bea's yellow notes!). If you clear them away, you clear away experience.</p>
`,
      tip: 'Before a redesign, count how long the five most frequent tasks take. Afterwards, count again. If it takes longer, it isn\'t an improvement, however beautiful it is.'
    }
  ],
  exercises: [
    {
      id: 'dense-calm-1',
      title: 'More bookings for Bea',
      instructions: `<p>Five bookings hardly fit onto the screen. Make it denser: less height, thin lines instead of cards. Letters not below 14, rows not below 32.</p>`,
      kind: 'frame',
      design: `s frame w=420 pad=16 gap=14 title="Bookings"
  a frame fill=sand radius=12 pad=20 dir=row justify=between
    a1 text "Nowak, 10:15" size=20
    a2 text "$51" size=20 weight=700
  b frame fill=sand radius=12 pad=20 dir=row justify=between
    b1 text "Dahl, 11:30" size=20
    b2 text "$15" size=20 weight=700
  c frame fill=sand radius=12 pad=20 dir=row justify=between
    c1 text "Haddad, 09:40" size=20
    c2 text "$12" size=20 weight=700`,
      can: { s: ['gap'], a: ['fill', 'pad', 'h', 'radius', 'align'], b: ['fill', 'pad', 'h', 'radius', 'align'], c: ['fill', 'pad', 'h', 'radius', 'align'], a1: ['size'], a2: ['size'], b1: ['size'], b2: ['size'], c1: ['size'], c2: ['size'] }, add: [['A line', 'line', 's']], order: true, check: ['small', 'contrast'],
      goals: [
      { t: 'Each row is between 32 and 44 high', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return h.n(k).h >= 32 && h.n(k).h <= 44; })); } },
      { t: 'The letters are between 14 and 17', f: function (s, h) { return (['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].every(function (k) { return +h.p(k, 'size') >= 14 && +h.p(k, 'size') <= 17; })); } },
      { t: 'No boxes any more, but at least two lines between the rows', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return !h.p(k, 'fill'); }) && h.all('line').length >= 2 && h.above('a', 'b') && h.all('line').some(function (l) { return l.y >= h.n('a').y + h.n('a').h - 1 && l.y <= h.n('b').y + 1; }) && h.all('line').some(function (l) { return l.y >= h.n('b').y + h.n('b').h - 1 && l.y <= h.n('c').y + 1; })); } },
      { t: 'All three rows together take up less than 150', f: function (s, h) { return (h.n('c').y + h.n('c').h - h.n('a').y < 150); } }
    ],
      hint: 'For each row: remove fill, pad=0, h=36, align=center, letters 15. Set the gap of the page to 4, add two lines and move them up between the rows.',
      solution: `s gap=4
a.fill -
a pad=0 h=36 align=center
b.fill -
b pad=0 h=36 align=center
c.fill -
c pad=0 h=36 align=center
a1 size=15
a2 size=15
b1 size=15
b2 size=15
c1 size=15
c2 size=15
add l1 line in s before b
add l2 line in s before c`
    },
    {
      id: 'dense-calm-2',
      title: 'For Bea or for Marek?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['For the professional', 'For the newcomer'],
      items: [
      { text: '25 rows on one screen', bucket: 'For the professional', why: 'Bea knows what\'s where.' },
      { text: 'An explanation beside every field', bucket: 'For the newcomer', why: 'The first time, it helps.' },
      { text: 'Shortcuts on the keyboard', bucket: 'For the professional', why: '200 times a day.' },
      { text: 'One question per page', bucket: 'For the newcomer', why: 'Once a year, safely.' },
      { text: 'List and details side by side', bucket: 'For the professional', why: 'No going back and forth.' }
    ]
    },
    {
      id: 'dense-calm-3',
      title: '"Bea still works with the old system because the new one is slower"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Measure the most frequent tasks together with Bea, and repair the new one', why: 'Bea knows why.' },
      { text: 'Switch off the old one', why: 'Then the notes on the monitor multiply.' },
      { text: 'Bea has to get used to it', why: 'After four weeks, still slower?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What do people need who work with a screen for eight hours a day?', options: ['More pictures', 'As much air as possible', 'Density with strict order'], answer: 2, explain: 'Beginners need air, professionals need density.' },
    { q: 'What keeps a dense screen calm?', options: ['Alignment, few colours, fixed places', 'A colour of its own for every kind of information', 'Boxes with rounded corners and shadows around each of the many values'], answer: 0, explain: 'Only what needs attention may be loud.' },
    { q: 'How do you know whether a redesign for staff is a success?', options: ['The staff say that it looks better', 'The most frequent tasks take less time than before', 'Visitors who are shown round the company are impressed by the new system'], answer: 1, explain: 'Measure before and after.' }
  ],
  project:
  {
    id: 'dense-calm-p',
    title: 'A professional\'s screen',
    instructions: `<p>Look at a screen that somebody works with all day (a till, a surgery, a library).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who, where, which task?', placeholder: '...', rows: 4 }, { label: 'How many entries can be seen?', placeholder: '...', rows: 4 }, { label: 'Which shortcuts or notes has the person made for themselves?', placeholder: '...', rows: 4 }, { label: 'What\'s dense, and what\'s crammed?', placeholder: '...', rows: 4 }, { label: 'One improvement that saves a click', placeholder: '...', rows: 4 }],
    checklist: ['I asked for permission and watched without disturbing'],
    model: `<p><b>Surgery, front desk.</b> Appointments of three doctors.</p>
<p><b>Seen:</b> 40 appointments, letters about 13.</p>
<p><b>Of their own:</b> three coloured pens beside the keyboard, a list "Never put these two in the waiting room together".</p>
<p><b>Crammed:</b> 17 symbols without names at the top. Four of them are used.</p>
<p><b>Improvement:</b> after "arrived", jump straight to the next person.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
