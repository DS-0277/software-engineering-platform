window.LESSONS.push({
  id: 'messy-text',
  title: 'Messy text and categories',
  summary: 'Spaces, spelling and mapping tables.',
  sections: [
    {
      heading: 'Fourteen ways to write one town',
      html: `
<p>Free text fields collect everything: <code>Saltmarsh</code>, <code>saltmarsh</code>, <code>Saltmarsh </code> (with a space), <code>Salt marsh</code>, <code>SALTMARSH</code>, <code>Saltmarch</code>, <code>St. marsh</code>. For you it is one town, for the program it is seven.</p>
<p>Clean in this order, since every step makes the next one easier:</p>
<ol><li><b>Spaces:</b> <code>TRIM</code> removes them at the ends and doubled ones in the middle. The "non-breaking space" from websites survives. It is <code>CHAR(160)</code>: <code>SUBSTITUTE(A2, CHAR(160), " ")</code>.</li><li><b>Capital letters:</b> <code>PROPER</code> or <code>LOWER</code>.</li><li><b>Count the different values.</b> Usually only a few are left.</li><li><b>Map the rest</b> with a table.</li></ol>
`
    },
    {
      heading: 'The mapping table',
      html: `
<p>A mapping table has two columns: <i>as written</i> and <i>as it should be</i>. You look up each value and take the second column. If it isn't in the table, you take the value itself.</p>
<div class="tbl"><table><tr><th>as written</th><th>correct</th></tr><tr><td>Saltmarch</td><td>Saltmarsh</td></tr><tr><td>Salt Marsh</td><td>Saltmarsh</td></tr><tr><td>Oakf.</td><td>Oakford</td></tr></table></div>
<p><code>=XLOOKUP(clean, Map[written], Map[correct], clean)</code></p>
<p>Why not "find and replace"? Because next month the same mistakes come back. The table stays, grows, and anybody can check it. Replacing by hand leaves no trace.</p>
`
    },
    {
      heading: 'Categories need an owner',
      html: `
<p>Who decides whether "Hanging basket" belongs to Pots or to Garden plants? If everybody decides alone, no two reports agree. So there is <b>one</b> list of categories, and one person who may change it. At the source, a list to choose from is better than any cleaning.</p>
<p>And take care with "Other". If "Other" is the third-largest group, it hides something.</p>
`,
      tip: 'After the mapping, count the values that weren\'t in the table and don\'t belong to the correct names. This list is your work for today, and it gets shorter every month.'
    }
  ],
  exercises: [
    {
      id: 'messy-text-1',
      title: '14 ways to write one city',
      instructions: `<p>The newsletter form has a free field for the town. 40 entries and far too many spellings.</p>
<ol><li><code>C</code>: the clean text: <code>PROPER(TRIM(B2))</code>.</li><li><code>D</code>: the correct town: look up <code>C2</code> in the table <code>Map</code>. If it isn't there, take <code>C2</code> itself.</li><li>Add the missing spellings to the table on the sheet <b>Map</b>, until only the <b>five</b> real towns are left: Saltmarsh, Oakford, Westbury, Northcote, Elmhurst.</li><li><code>G2</code>: the number of different towns in column D.</li></ol>`,
      kind: 'sheet',
      sheet: `# Form
!data form
!cell C1 clean
!cell D1 correct
!cell F2 Different towns
!width B 140
!width C 130
!width D 130
!width F 130
!input C2:D41
!input G2
# Map
written | correct
Saltmarch | Saltmarsh
Oakf. | Oakford
!table Map all
!width A 150
!width B 150`,
      tools: ['sheets', 'sort', 'filter'], data: { form: function () { var W = ['Saltmarsh', 'saltmarsh', ' Saltmarsh', 'SALTMARSH', 'Salt marsh', 'Saltmarch', 'Oakford', 'oakford ', 'Oakf.', 'Oak ford', 'Westbury', 'westbury', 'West  bury', 'Westburry', 'Northcote', 'NORTHCOTE', 'North cote', 'Elmhurst', 'elmhurst', 'Elm hurst']; return [0, 6, 10, 1, 7, 2, 14, 17, 4, 11, 3, 8, 12, 5, 9, 0, 13, 15, 18, 6, 16, 19, 1, 10, 0, 7, 4, 2, 11, 8, 14, 3, 5, 6, 0, 13, 12, 9, 17, 1].map(function (k, i) { return { id: i + 1, town: W[k] }; }); } },
      goals: [
      { t: 'Column C is clean: no extra spaces, one way of writing capital letters', f: function (s, h) { return (h.all('C2:C41', (v, r) => typeof v === 'string' && v === v.trim().replace(/ +/g, ' ') && h.f('C' + r)[0] === '=')); } },
      { t: 'Column D uses the table <code>Map</code>', f: function (s, h) { return (h.all('D2:D41', (v, r) => /Map/i.test(h.f('D' + r)))); } },
      { t: 'Only the five real towns are left', f: function (s, h) { return ((() => { const u = new Set(h.vals('D2:D41')); return u.size === 5 && ['Saltmarsh', 'Oakford', 'Westbury', 'Northcote', 'Elmhurst'].every((t) => u.has(t)); })()); } },
      { t: '<code>G2</code> counts them', f: function (s, h) { return (h.is('G2', 5)); } }
    ],
      hint: '<code>=XLOOKUP(C2, Map[written], Map[correct], C2)</code>. With <code>=SORT(UNIQUE(D2:D41))</code> in an empty column you see what is still missing.<br>Missing in the table: Salt Marsh, Oak Ford, West Bury, Westburry, North Cote, Elm Hurst.',
      solution: `C2: =PROPER(TRIM(B2))
D2: =XLOOKUP(C2,Map[written],Map[correct],C2)
fill C2:D2 to C3:D41
G2: =ROWS(UNIQUE(D2:D41))
go Map
A4: Salt Marsh
B4: Saltmarsh
A5: Oak Ford
B5: Oakford
A6: West Bury
B6: Westbury
A7: Westburry
B7: Westbury
A8: North Cote
B8: Northcote
A9: Elm Hurst
B9: Elmhurst
go Form`
    },
    {
      id: 'messy-text-2',
      title: 'Clean a text column',
      instructions: `<p>Put the steps into the order in which each one makes the next one easier.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Look at the column: count the different values', 'Remove spaces and invisible signs', 'Make capital letters the same everywhere', 'Count the different values again', 'Bring the rest together with a mapping table', 'List what is still not mapped, and ask'],
      explain: 'If you begin with the mapping table, you need one line for each combination of space, capital letter and typing error.'
    }
  ],
  quiz: [
    { q: 'Why is a mapping table better than "find and replace"?', options: ['It is prettier', 'It stays, can be checked, and works again next month', 'It is faster the first time', 'It finds typing errors by itself'], answer: 1, explain: 'Replacing leaves no trace. The table is a list of decisions that anybody can read.' },
    { q: '<code>TRIM</code> doesn\'t remove a space that came from a website. Why?', options: ['<code>TRIM</code> only works with numbers', 'It is a non-breaking space, another sign: <code>CHAR(160)</code>', 'The space is in the middle', 'The cell is protected'], answer: 1, explain: '<code>SUBSTITUTE(A2, CHAR(160), " ")</code> turns it into a normal one.' },
    { q: '"Other" is the third-largest category. What does that tell you?', options: ['That everything is fine', 'That the list of categories doesn\'t fit reality any more', 'That people are lazy', 'That the chart needs another colour'], answer: 1, explain: 'Look into it: often there is a new group that deserves a name.' }
  ],
  project:
  {
    id: 'messy-text-p',
    title: 'Free text into categories',
    instructions: `<p>Customers wrote in a free field why they sent something back. Turn 16 texts into categories.</p>
<ol><li>The table <code>Words</code> (sheet <b>Words</b>) contains word parts and categories. <code>C2</code>: find the category of the <b>first</b> word part that occurs in the text. A formula that does it: <code>=IFNA(INDEX(Words[category], MATCH(TRUE, ISNUMBER(SEARCH(Words[word], B2)), 0)), "Other")</code></li><li>Fill down. Add words to the table until at most <b>one</b> text is left in "Other".</li><li><code>F2:F5</code>: count the categories with <code>COUNTIF</code>.</li></ol>`,
    kind: 'sheet',
    sheet: `# Returns
id | reason | category | | Category | Number
1 | leaves were brown on arrival | | | Damaged
2 | Pot was broken | | | Too late
3 | came 9 days too late | | | Not as expected
4 | much smaller than in the picture | | | Other
5 | BROKEN pot again!!
6 | plant wilted
7 | not the colour I expected
8 | arrived after my mother's birthday, too late
9 | leaves yellow and wilted
10 | smaller than I thought
11 | box crushed, soil everywhere
12 | wrong size, too small for the window
13 | took two weeks
14 | broken stem
15 | don't need it any more
16 | brown spots on the leaves
!width B 290
!width C 140
!width E 140
!input C2:C17
!input F2:F5
# Words
word | category
broken | Damaged
brown | Damaged
late | Too late
smaller | Not as expected
!table Words all
!width A 130
!width B 150`,
    tools: ['sheets', 'sort'],
    goals: [
    { t: 'Every text has a category, found with the table', f: function (s, h) { return (h.all('C2:C17', (v, r) => ['Damaged', 'Too late', 'Not as expected', 'Other'].includes(v) && /Words/i.test(h.f('C' + r)))); } },
    { t: 'The categories fit the texts', f: function (s, h) { return (['Damaged', 'Damaged', 'Too late', 'Not as expected', 'Damaged', 'Damaged', 'Not as expected', 'Too late', 'Damaged', 'Not as expected', 'Damaged', 'Not as expected', 'Too late', 'Damaged'].every((t, i) => h.v('C' + (i + 2)) === t) && h.v('C17') === 'Damaged'); } },
    { t: 'At most one text is left in "Other"', f: function (s, h) { return (h.v('C17') !== null && h.vals('C2:C17').filter((v) => v === 'Other').length <= 1); } },
    { t: 'The categories are counted', f: function (s, h) { return (h.is('F2', '=COUNTIF(C2:C17,"Damaged")') && h.is('F3', '=COUNTIF(C2:C17,"Too late")') && h.is('F4', '=COUNTIF(C2:C17,"Not as expected")') && h.is('F5', '=COUNTIF(C2:C17,"Other")')); } }
  ],
    hint: 'Useful word parts: wilted, crushed (Damaged), weeks (Too late), colour, size (Not as expected). "small" would also find "smaller".',
    solution: `C2: =IFNA(INDEX(Words[category],MATCH(TRUE,ISNUMBER(SEARCH(Words[word],B2)),0)),"Other")
fill C2 to C3:C17
F2: =COUNTIF(C$2:C$17,E2)
fill F2 to F3:F5
go Words
A6: wilted
B6: Damaged
A7: crushed
B7: Damaged
A8: weeks
B8: Too late
A9: colour
B9: Not as expected
A10: size
B10: Not as expected
go Returns`
  }
});
