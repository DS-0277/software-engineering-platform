window.LESSONS.push({
  id: 'type-details',
  title: 'Small details',
  summary: 'Prices, times, dashes, quotation marks.',
  sections: [
    {
      heading: 'Ten little things',
      html: `
<p>Nobody praises you for them. But a page on which they're right looks careful, and you trust somebody careful with your card number.</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th><th>Why</th></tr><tr><td>9:40am, 09.40, 9.40 h</td><td><b>09:40</b> everywhere</td><td>One form</td></tr><tr><td>$12.00 next to $7.5</td><td><b>$12</b> and <b>$7.50</b></td><td>Two decimals or none</td></tr><tr><td>10:15 - 11:30</td><td><b>10:15 to 11:30</b></td><td>A dash can also be a minus</td></tr><tr><td>15 June 26 / 06/15/26</td><td><b>15 June</b> or <b>Mon 15 June</b></td><td>06/07 is ambiguous worldwide</td></tr><tr><td>"straight" quotes in print</td><td><b>“curly”</b> ones</td><td>Typographic care</td></tr><tr><td>1 passengers</td><td><b>1 passenger</b></td><td>Singular and plural</td></tr><tr><td>1200 passengers</td><td><b>1,200</b></td><td>Thousands in groups</td></tr><tr><td>5550142</td><td><b>555 0142</b></td><td>Groups can be remembered</td></tr><tr><td>35min</td><td><b>35 min</b></td><td>Space between figure and unit</td></tr><tr><td>... all over the place</td><td>rarely</td><td>It suggests that something's missing</td></tr></table></div>
`
    },
    {
      heading: 'Things that must stay together',
      html: `
<p>"10:15" at the end of a line and "to Tern" on the next is fine. But "$" and "12", "35" and "min", "Pier" and "2" ought not to be torn apart. For this there's the <b>non-breaking space</b> (<code>&nbsp;</code> in HTML).</p>
<p>And the last line of a paragraph or heading shouldn't consist of a single lonely word. Newer browsers can take care of this themselves in headings with <code>text-wrap: balance</code>.</p>
`
    },
    {
      heading: 'Decide it once',
      html: `
<p>None of these details is worth a discussion each time. Write a page "How we write" and hang it up: times, prices, dates, phone numbers, singular and plural. The word list from Chapter 11 is its sister.</p>
<p>And think about it <b>before</b> you go into other languages: 12.50 is 12,50 in German, and in some countries the date begins with the year. Let the software format that and don't type it by hand (Chapter 24).</p>
`,
      tip: 'Read a page backwards, line by line. That way your brain doesn\'t fill in what ought to be there.'
    }
  ],
  exercises: [
    {
      id: 'type-details-1',
      title: 'Correct the ticket',
      instructions: `<p>Bring the details into one form. Times as 10:15, prices with two decimals only where needed, units with a space, singular and plural.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Ticket"
  t text "Tern, 10.15am" size=26 weight=700
  dur text "Crossing: 75min" size=16
  who text "1 adults, 1 child" size=16
  pr text "$ 27.0" size=20 weight=700
  tel text "Questions? 5550142" size=16`,
      can: { t: ['text'], dur: ['text'], who: ['text'], pr: ['text'], tel: ['text'] },
      goals: [
      { t: 'The time in the usual form', f: function (s, h) { return (/\b10:15\b/.test(h.text('t')) && !/am/i.test(h.text('t'))); } },
      { t: 'A space before the unit', f: function (s, h) { return (/75 min/.test(h.text('dur'))); } },
      { t: 'One adult', f: function (s, h) { return (/1 adult\b(?!s)/.test(h.text('who'))); } },
      { t: 'The price: $27 or $27.00, without a gap', f: function (s, h) { return (/\$27(\.00)?$/.test(h.text('pr').trim())); } },
      { t: 'The phone number in groups', f: function (s, h) { return (/555 0142/.test(h.text('tel'))); } }
    ],
      solution: `t "Tern, 10:15"
dur "Crossing: 75 min"
who "1 adult, 1 child"
pr "$27"
tel "Questions? 555 0142"`
    },
    {
      id: 'type-details-2',
      title: '06/07',
      instructions: `<p>In the app, it says "Valid on 06/07". What do you write instead?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '7 July', why: 'Understood everywhere.' },
      { text: '6.7.', why: 'In other countries, the other way round.' },
      { text: '06/07/2026', why: 'Now it\'s just longer, and still two dates.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why is "06/07" a bad date?', options: ['It\'s too short', 'It\'s read differently in different countries', 'Because numbers should always be written as words in running text'], answer: 1, explain: '"7 July" is clear everywhere.' },
    { q: 'What does a non-breaking space do?', options: ['It saves a line', 'It makes the space between two words exactly twice as wide', 'It keeps "35 min" together on one line'], answer: 2, explain: 'In HTML: &nbsp;.' },
    { q: 'Why write down rules for such small things?', options: ['So that they\'re decided once', 'Because the law requires a uniform form for prices and times', 'So that mistakes can be blamed on somebody'], answer: 0, explain: 'Then nobody has to think about it any more.' }
  ],
  project:
  {
    id: 'type-details-p',
    title: 'Our house rules',
    instructions: `<p>Write the page "How we write" for your project, a club or a company.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Times and dates', placeholder: '...', rows: 4 }, { label: 'Prices and large numbers', placeholder: '...', rows: 4 }, { label: 'Phone numbers and units', placeholder: '...', rows: 4 }, { label: 'Something special about yours', placeholder: '...', rows: 4 }, { label: 'Where have you found violations already?', placeholder: '...', rows: 4 }],
    checklist: ['Every rule has an example', 'It fits on one page'],
    model: `<p><b>Our choir.</b> Times: 19:30, never "half past". Dates: Wed 14 October. Without the year, if it's this year.</p>
<p><b>Prices:</b> $8, $7.50. <b>Phone:</b> 555 0190. <b>Units:</b> 90 min.</p>
<p><b>Special:</b> names of pieces in quotation marks, composers without first names: "Magnificat", Bach.</p>
<p><b>Violations:</b> the last poster: "Wed. 14.10. at 7:30PM (20h!!)".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
