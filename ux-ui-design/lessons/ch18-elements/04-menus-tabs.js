window.LESSONS.push({
  id: 'menus-tabs',
  title: 'Menus and tabs',
  summary: 'Few or many, visible or hidden.',
  sections: [
    {
      heading: 'Behind three little lines',
      html: `
<p>"There's nothing in it about bicycles," says Marek. There is. In the menu. Behind the three lines at the top left, third entry. Marek hadn't opened it.</p>
<p><b>What's hidden gets used less.</b> Tests by the Nielsen Norman Group found that hidden menus were used clearly less, and people were slower at their tasks. That doesn't mean the three lines are forbidden. It means: <b>nothing important only behind them.</b></p>
`
    },
    {
      heading: 'Which one when?',
      html: `
<div class="tbl"><table><tr><th>Number of areas</th><th>Phone</th><th>Computer</th></tr><tr><td>2 to 5, equally important</td><td>bar at the bottom</td><td>words along the top</td></tr><tr><td>6 to 12</td><td>the 4 most important in the bar, plus "More"</td><td>words along the top, or a side column</td></tr><tr><td>Many, with levels</td><td>list to go into</td><td>side column with levels</td></tr><tr><td>Views of the same thing</td><td>tabs</td><td>tabs</td></tr><tr><td>Actions for one thing</td><td>menu with "⋯" or a sheet from below</td><td>menu, right mouse button in addition</td></tr></table></div>
`
    },
    {
      heading: 'Good tabs',
      html: `
<ul><li>They switch <b>at once</b>, without loading a new page.</li><li>One is always <b>clearly chosen</b>: not only through colour.</li><li>Short names, one line.</li><li><b>Nobody has to compare.</b> If somebody jumps back and forth between two tabs all the time, the things belong side by side.</li><li>They aren't steps. "1 Date, 2 People, 3 Pay" is a progress display, not tabs.</li></ul>
`,
      tip: 'Hide only things that people actively look for. "Change language" will be looked for. "You can take bicycles along" won\'t, since nobody knows it\'s possible.'
    }
  ],
  exercises: [
    {
      id: 'menus-tabs-1',
      title: 'Out of the drawer',
      instructions: `<p>Three areas are hidden behind the three lines. Build a bar at the bottom with visible names, and mark the area where you are.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Start"
  m icon name=menu size=28 alt="Menu"
  h1 text "Good morning" size=26 weight=700
  p text "Where are you going today?"
  c frame fill=sand h=90 radius=12
  l line
  bar frame dir=row justify=between
    a frame gap=4 align=center w=80
      ai icon name=ferry size=26 alt=""
    b frame gap=4 align=center w=80
      bi icon name=ticket size=26 alt=""
    d frame gap=4 align=center w=80
      di icon name=help size=26 alt=""`,
      add: [['Name under the ferry', 'type "Text" size=14', 'a'], ['Name under the ticket', 'type "Text" size=14', 'b'], ['Name under the question mark', 'type "Text" size=14', 'd']], remove: ['m'], can: { ai: ['color'], bi: ['color'], di: ['color'] }, check: ['small', 'contrast'],
      goals: [
      { t: 'The three lines are gone', f: function (s, h) { return (!h.has('m')); } },
      { t: 'Each of the three areas has a name', f: function (s, h) { return (['a', 'b', 'd'].every(function (k) { return h.kids(k).length === 2 && h.kids(k).map(h.text).join('').trim().length > 2 && !/^Text$/.test(h.kids(k).map(h.text).join('').trim()); })); } },
      { t: '"Travel" (or "Start") is marked: bold and in teal', f: function (s, h) { return ((function () { var k = h.kids('a').filter(function (x) { return x !== 'ai'; })[0]; return !!k && +h.p(k, 'weight') >= 600 && h.p(k, 'color') === 'teal' && h.p('ai', 'color') === 'teal'; })()); } },
      { t: 'The other two aren\'t marked', f: function (s, h) { return (['b', 'd'].every(function (f) { return h.kids(f).length === 2 && h.kids(f).every(function (k) { return h.p(k, 'color') !== 'teal' && !(+h.p(k, 'weight') >= 600); }); })); } }
    ],
      hint: 'Add the names, write "Travel", "Tickets", "Help", and give the first one weight 700 and color teal, the icon too.',
      solution: `remove m
add na text "Travel" size=14 weight=700 color=teal in a
ai color=teal
add nb text "Tickets" size=14 in b
add nd text "Help" size=14 in d`
    },
    {
      id: 'menus-tabs-2',
      title: 'Where does it go?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bar at the bottom', 'Behind "More" or in the menu', 'Tabs'],
      items: [
      { text: 'My tickets', bucket: 'Bar at the bottom', why: 'Used daily.' },
      { text: 'About Lantern Ferries since 1962', bucket: 'Behind "More" or in the menu', why: 'Nice, rarely looked for.' },
      { text: '"There" and "Back" on the page with the times', bucket: 'Tabs', why: 'Two views of the same thing.' },
      { text: 'Travel', bucket: 'Bar at the bottom', why: 'The main task.' },
      { text: 'Conditions of carriage', bucket: 'Behind "More" or in the menu', why: 'Those who need them will look for them.' }
    ]
    },
    {
      id: 'menus-tabs-3',
      title: 'Steps of a booking as tabs?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, then people can jump', why: 'You can\'t pay before there\'s a date.' },
      { text: 'No. A progress display that lets you go back', why: 'Steps have an order.' },
      { text: 'Yes, but with numbers', why: 'Then they still look like free choice.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What happens to functions behind three little lines?', options: ['They\'re loved for being tidy', 'They\'re used less often', 'They\'re used by everybody, because the symbol is known around the world'], answer: 1, explain: 'So nothing important only in there.' },
    { q: 'What are tabs for?', options: ['For the steps of a booking', 'For the main areas of an app with more than ten pages', 'For several views of the same thing'], answer: 2, explain: 'Sailings, island, bicycles: all about Tern.' },
    { q: 'When don\'t tabs fit?', options: ['When people have to compare what\'s in them', 'When there are only three', 'When every one of them has a short name that can be understood by itself'], answer: 0, explain: 'Then the things belong side by side.' }
  ],
  project:
  {
    id: 'menus-tabs-p',
    title: 'Your menu',
    instructions: `<p>Decide on the navigation of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How many areas, and what are they called?', placeholder: '...', rows: 4 }, { label: 'Which are used daily, which rarely?', placeholder: '...', rows: 4 }, { label: 'Phone: what\'s visible, what\'s hidden?', placeholder: '...', rows: 4 }, { label: 'Computer: the same? What\'s different?', placeholder: '...', rows: 4 }, { label: 'How do people see where they are?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing important is only behind three lines', 'Every icon has a name'],
    model: `<p><b>Three areas:</b> Week, People, House.</p>
<p><b>Daily:</b> Week. <b>Rarely:</b> House (address, rules).</p>
<p><b>Phone:</b> bar with three names. Settings inside "House".</p>
<p><b>Computer:</b> the same three words along the top. The week has room for all seven days side by side.</p>
<p><b>Where am I:</b> bold name, filled icon, thick line above.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
