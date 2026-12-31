window.LESSONS.push({
  id: 'modes',
  title: 'Modes',
  summary: 'Light, dark, compact, another language.',
  sections: [
    {
      heading: 'The night sailing',
      html: `
<p>At 22:30, the crew on the Heron has the bridge in darkness, and the tablet shines like a floodlight. A dark version is needed. Does Noor draw all 61 screens again? No. The variables get a second column: a <b>mode</b>. The name stays, the value changes.</p>
`
    },
    {
      heading: 'What modes are good for',
      html: `
<ul><li><b>Light and dark</b> (Chapter 15).</li><li><b>Dense and spacious:</b> Bea's table on the staff screen, large areas for passengers.</li><li><b>Phone, tablet, desktop:</b> title size 24, 28, 32.</li><li><b>Language:</b> text variables with English, German, Khmer. In one second you see whether "Einstellungen" fits.</li><li><b>Brands:</b> the same components for Lantern Ferries and for the partner company.</li></ul>
`
    },
    {
      heading: 'The condition: tasks, not paint pots',
      html: `
<p>Modes only work if the screens use <b>tasks</b>. <code>accent</code> can be dark teal by day and light mint at night. <code>teal-700</code> can't: a "teal-700" that's light at night is nonsense. That's why two levels were important in the last lesson.</p>
`
    },
    {
      heading: 'Always check the pairs',
      html: `
<p>In every mode, <b>pairs</b> have to fit: text on ground, text on card, words on accent. With 3 modes and 6 pairs, that's 18 checks. A contrast checker in Figma or our design checker does it in a second. And look at it in the <b>real situation</b>: the night version at night.</p>
`
    },
    {
      heading: 'What Figma\'s plans allow',
      html: `
<p>Modes need a paid plan: with Professional there are up to 10 per collection. The free plan only has one column. (Checked in December 2026.) On our design board, you can use them for free.</p>
<div class="home-box"><b>In Figma</b><p>In the variables window, click on the plus at the top right: a second column appears, "Dark". Then select a frame, and on the right under "Appearance" choose the mode. All the parts inside follow.</p></div>
`,
      tip: 'Put the most difficult screen in the dark mode first: with a photo, a warning and a disabled button. If that works, the rest works too.'
    }
  ],
  exercises: [
    {
      id: 'modes-1',
      title: 'Repair the night',
      instructions: `<p>By day, everything's fine. At night, two pairs don't work. Change only the night values. Switch between the modes above the board.</p>`,
      kind: 'frame',
      design: `var ground #f6ecd8 dark:#1d2a33
var card #e8d9ba dark:#2b3d49
var text #2e241b dark:#4a3d34
var accent #17695f dark:#17695f
s frame w=340 pad=16 gap=12 fill=$ground title="Bridge"
  t text "Heron, 22:30" size=22 weight=700 color=$text
  a frame fill=$card pad=14 radius=10 w=fill gap=4
    a1 text "38 of 120 passengers" color=$text
    a2 text "Wind: force 5" color=$text
  k text "Show passenger list" color=$accent weight=700`,
      can: {}, vars: ['text', 'accent', 'ground', 'card'], modes: ['base', 'dark'], check: ['contrast'],
      goals: [
      { t: 'At night, the text on the ground and on the card has at least 4.5 to 1', f: function (s, h) { return (h.in('dark').con('t') >= 4.5 && h.in('dark').con('a1') >= 4.5); } },
      { t: 'At night, the link has it too', f: function (s, h) { return (h.in('dark').con('k') >= 4.5); } },
      { t: 'The day stays as it is', f: function (s, h) { return (h.in('base').con('t') >= 7 && h.in('base').con('k') >= 4.5); }, keep: true },
      { t: 'The night stays dark', f: function (s, h) { return (SCREEN.lum(SCREEN.rgb(String(h.v('ground', 'dark')))) < 0.05); }, keep: true }
    ],
      hint: 'Text at night: a warm light tone, <code>#f1e6d0</code>. Accent at night: a lighter teal, <code>#7cc7b8</code>.',
      solution: `var text #f1e6d0 dark
var accent #7cc7b8 dark`
    },
    {
      id: 'modes-2',
      title: 'Dark mode for 61 screens',
      instructions: `<p>What's the first step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Check whether all the colours are variables with tasks, then add a second column', why: 'Afterwards it takes an hour.' },
      { text: 'Invert the colours', why: 'Photos turn into ghosts.' },
      { text: 'Copy all the screens and colour them in', why: 'From now on, everything twice.' }
    ],
      answer: 0
    },
    {
      id: 'modes-3',
      title: 'Can it be a mode?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Mode', 'Not a mode'],
      items: [
      { text: 'Light and dark', bucket: 'Mode', why: 'Other colours, same names.' },
      { text: 'English and German', bucket: 'Mode', why: 'Text variables.' },
      { text: 'Another order of the pages', bucket: 'Not a mode', why: 'That\'s another design.' },
      { text: 'Dense for staff, spacious for passengers', bucket: 'Mode', why: 'Distances and sizes.' },
      { text: 'A button that\'s missing on the phone', bucket: 'Not a mode', why: 'Rather a property or another screen.' },
      { text: 'The colours of the partner company', bucket: 'Mode', why: 'Brand.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a mode?', options: ['A second set of values for the same names', 'A new page in the file', 'A way of working in which only one person at a time may change something in the file'], answer: 0, explain: '<code>accent</code> stays, the value changes.' },
    { q: 'Why don\'t modes work with <code>teal-700</code>?', options: ['The number is too large', 'At night, the name would be wrong: "teal-700" is one particular colour', 'Because Figma only allows modes for names that are written without a hyphen or a number'], answer: 1, explain: 'Tasks can change, paint pots can\'t.' },
    { q: 'A design has 3 modes. What do you check in each one?', options: ['Only the logo', 'Whether each screen has the same number of layers, in the same order as in the first mode', 'Whether every pair of text and ground has enough contrast'], answer: 2, explain: 'By day, at night, and compact.' }
  ],
  project:
  {
    id: 'modes-p',
    title: 'Two modes for your project',
    instructions: `<p>Choose a second mode and write the values.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which mode, and who needs it in which situation?', placeholder: '...', rows: 4 }, { label: 'Table: name, value 1, value 2 (at least 5 rows)', placeholder: '...', rows: 4 }, { label: 'Which pairs do you have to check?', placeholder: '...', rows: 4 }, { label: 'Which contrast values did you measure?', placeholder: '...', rows: 4 }, { label: 'What can\'t be solved by changing values?', placeholder: '...', rows: 4 }],
    checklist: ['All pairs have at least 4.5 to 1 in both modes'],
    model: `<p><b>Cellar mode:</b> dark, with one hand, bins.</p>
<div class="tbl"><table><tr><th><code>ground</code></th><th>#f4ecdc</th><th>#20262a</th></tr><tr><td><code>text</code></td><td>#2b2320</td><td>#f0e7d6</td></tr><tr><td><code>accent</code></td><td>#48691f</td><td>#b7d98a</td></tr><tr><td><code>size</code></td><td>17</td><td>21</td></tr><tr><td><code>gap</code></td><td>12</td><td>20</td></tr></table></div>
<p><b>Pairs:</b> text on ground 13.9 and 12.6, accent on ground 5.4 and 9.8.</p>
<p><b>Not through values:</b> the photo of the courtyard. It's left out in the dark.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
