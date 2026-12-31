window.LESSONS.push({
  id: 'readable-tables',
  title: 'Tables people can read',
  summary: 'Alignment, order, lines and units.',
  sections: [
    {
      heading: '1,284.50 and 96',
      html: `
<p>Bea looks for the largest refund. The numbers stand in the middle, some with "$", some with two decimals, some without. Thick lines all round, every second row in bright blue. The eye finds the lines first, then the colours, then perhaps the numbers.</p>
<p><b>Tables are typography.</b> Everything from Chapters 13 to 15 applies here in small.</p>
`
    },
    {
      heading: 'The rules in short',
      html: `
<div class="tbl"><table><tr><th>What</th><th>How</th></tr><tr><td>Words</td><td>left</td></tr><tr><td>Numbers that are compared</td><td>right, same number of decimals, digits of equal width</td></tr><tr><td>Headings</td><td>aligned like their column</td></tr><tr><td>Lines</td><td>thin, horizontal only. Usually none vertically</td></tr><tr><td>Stripes</td><td>only in very wide tables, very pale</td></tr><tr><td>Units</td><td>once in the heading</td></tr><tr><td>Empty cells</td><td>"-" or "none", never simply empty. Empty could be a mistake</td></tr><tr><td>First column</td><td>what the row is about</td></tr></table></div>
`
    },
    {
      heading: 'Headings that stay',
      html: `
<p>If the table's longer than the screen, the headings must stay at the top while you scroll. After row 20, nobody remembers what column 5 was. On the web, <code>position: sticky</code> does it.</p>
`,
      tip: 'Tilt your head and let your eyes run down one column. If you stumble, something\'s crooked: alignment, spelling, or a line in the way.'
    }
  ],
  exercises: [
    {
      id: 'readable-tables-1',
      title: 'Repair Bea\'s table',
      instructions: `<p>Numbers to the right, thin horizontal lines only, digits of equal width, and headings aligned like their columns.</p>`,
      kind: 'live',
      files: {
      'index.html': `<table>
  <thead><tr><th>Name</th><th>Date</th><th class="num">Amount in $</th></tr></thead>
  <tbody>
    <tr><td>School Alder</td><td>10 June</td><td class="num">1,284.50</td></tr>
    <tr><td>Nowak</td><td>12 June</td><td class="num">51.00</td></tr>
    <tr><td>Haddad</td><td>9 June</td><td class="num">12.00</td></tr>
  </tbody>
</table>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 2px solid #2e241b; padding: 2px; text-align: center; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 380, h: 220,
      goals: [
      { t: 'Words and their headings stand on the left', js: `return css('tbody td', 'text-align') === 'left' && css('thead th', 'text-align') === 'left';` },
      { t: 'Amounts and their heading stand on the right', js: `return css('td.num', 'text-align') === 'right' && css('th.num', 'text-align') === 'right';` },
      { t: 'The digits have equal width', js: `return /tabular-nums/.test(css('td.num', 'font-variant-numeric'));` },
      { t: 'No vertical lines, and thin horizontal ones (1 to 2 pixels)', js: `var l = num('tbody td', 'border-left-width'), b = num('tbody td', 'border-bottom-width'); return l === 0 && b >= .5 && b <= 2;` },
      { t: 'The rows have air: at least 8 pixels above and below', js: `return num('tbody td', 'padding-top') >= 8 && num('tbody td', 'padding-bottom') >= 8;` }
    ],
      hint: '<code>th, td { border: 0; border-bottom: 1px solid #b89a6a; padding: 10px 8px; text-align: left; }</code> and then <code>.num { text-align: right; font-variant-numeric: tabular-nums; }</code>. A single class weighs more than <code>th, td</code>.',
      solution: `=== style.css
body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 0; border-bottom: 1px solid #b89a6a; padding: 10px 8px; text-align: left; }
.num { text-align: right; font-variant-numeric: tabular-nums; }`
    },
    {
      id: 'readable-tables-2',
      title: 'Left or right?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Left', 'Right'],
      items: [
      { text: 'Names of passengers', bucket: 'Left', why: 'Words.' },
      { text: 'Amounts in dollars', bucket: 'Right', why: 'Compare the size.' },
      { text: 'Booking numbers such as LF-4827', bucket: 'Left', why: 'A name made of digits, you don\'t calculate with it.' },
      { text: 'Number of free places', bucket: 'Right', why: 'Compare.' },
      { text: 'Phone numbers', bucket: 'Left', why: 'Nobody adds them up.' },
      { text: 'The heading "Amount in $"', bucket: 'Right', why: 'Like its column.' }
    ]
    },
    {
      id: 'readable-tables-3',
      title: 'A cell has no value',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave it empty', why: 'Forgotten? Loading? Zero?' },
      { text: '"-" with an explanation, or "none"', why: 'A clear statement.' },
      { text: 'Write 0', why: 'Zero passengers and "not counted" are two different things.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How do you align amounts?', options: ['Centred', 'To the right, with the same number of decimals', 'To the left, so that they start directly beside the words in front of them'], answer: 1, explain: 'Ones under ones.' },
    { q: 'Which lines does a table usually need?', options: ['Thin horizontal ones', 'A complete grid, so that no value can slip', 'Thick vertical ones between all columns, and none at all between the rows'], answer: 0, explain: 'The columns arise from the alignment.' },
    { q: 'Why is LF-4827 left-aligned?', options: ['Because it begins with a letter', 'Since it\'s short', 'It\'s a name, nobody calculates with it'], answer: 2, explain: 'Only what\'s compared by size goes to the right.' }
  ],
  project:
  {
    id: 'readable-tables-p',
    title: 'Repair a table',
    instructions: `<p>Take a table you know (a bill, a timetable, a school plan) and repair it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which table? What\'s it used for?', placeholder: '...', rows: 4 }, { label: 'What\'s wrong with alignment, spelling, lines, order?', placeholder: '...', rows: 4 }, { label: 'Your version in words or as a sketch', placeholder: '...', rows: 4 }, { label: 'What did you highlight, and why only that?', placeholder: '...', rows: 4 }],
    checklist: ['The numbers stand under each other', 'There are hardly any vertical lines'],
    model: `<p><b>Heating bill.</b> Used for: "How much, and why more than last year?"</p>
<p><b>Wrong:</b> 11 columns, numbers centred, kWh sometimes with, sometimes without decimals, the total in the middle.</p>
<p><b>Mine:</b> three columns: last year, this year, difference. Total at the top. Everything else on page 2.</p>
<p><b>Highlighted:</b> only the difference, "+$84".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
