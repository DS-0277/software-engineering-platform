window.LESSONS.push({
  id: 'slow-phones',
  title: 'Old phones, slow networks',
  summary: 'Design for less than your own laptop.',
  sections: [
    {
      heading: 'Three bars, one of them real',
      html: `
<p>Noor designs on a new laptop with fast Wi-Fi. Marek stands on the pier with a six-year-old phone, a crack in the glass, 4% battery and one bar of reception. The new start page has a film of the sunrise. On Noor's desk: wonderful. On Marek's phone: 41 seconds of white.</p>
`
    },
    {
      heading: 'A budget for bytes',
      html: `
<p>Money has a budget. So does weight. Agree on it at the beginning, with a number:</p>
<p>> The page "Buy a ticket" weighs at most <b>300 kilobytes</b>, and can be used after <b>3 seconds</b> on a mid-range phone with a poor network.</p>
<p>Then a new film isn't a question of taste but of arithmetic: what are we giving up for it?</p>
<p>What designers can influence:</p>
<ul><li><b>Pictures:</b> usually the heaviest thing. Small, in a modern format (AVIF, WebP), and only loaded when they come into view.</li><li><b>Fonts:</b> one family, two weights. Every further file costs about 20 to 100 KB.</li><li><b>Order:</b> the text first, then the button, then the pictures.</li><li><b>Reserved places</b> for pictures, so that nothing jumps (Chapter 20).</li></ul>
`
    },
    {
      heading: 'The three numbers of the web',
      html: `
<p>Google measures websites with <b>Core Web Vitals</b>, and so do many teams. As a designer, you should know what they mean:</p>
<div class="tbl"><table><tr><th>Name</th><th>The question behind it</th><th>Good</th></tr><tr><td><b>LCP</b></td><td>When is the main thing visible?</td><td>up to 2.5 seconds</td></tr><tr><td><b>INP</b></td><td>How quickly does the page react to a tap?</td><td>up to 0.2 seconds</td></tr><tr><td><b>CLS</b></td><td>How much does the page jump?</td><td>up to 0.1</td></tr></table></div>
<p>(Checked in December 2026.)</p>
`
    },
    {
      heading: 'Old devices, small screens, cracked glass',
      html: `
<ul><li><b>Test on the cheapest phone you can get.</b> A used one for $60 belongs in every design team.</li><li><b>Save battery:</b> dark mode, no endless animations.</li><li><b>Data costs money.</b> In many countries, a gigabyte costs an hour's pay or more. A film that plays by itself is then theft of a sort.</li><li><b>Text messages and phone calls</b> still work when nothing else does. "Text ALDER to 555 0142" is a user interface too.</li><li><b>Shared phones:</b> in many families, several people use one. "Stay signed in" isn't always a good default.</li></ul>
`,
      tip: 'Chrome has a slow network built in: press F12, "Network", then choose "Slow 4G". Try your page out with it, standing, with one hand. That\'s the closest thing to the pier.'
    }
  ],
  exercises: [
    {
      id: 'slow-phones-1',
      title: 'The budget for the start page',
      instructions: `<p>The page may weigh 300 KB. Calculate the total in B7 and the rest in B8. Then change the numbers in column C ("after the diet") until the diet meets the budget. The texts and the code can't be made any smaller.</p>`,
      kind: 'sheet',
      sheet: `# Budget
Part | Before in KB | After in KB
Text and code | 90 | 90
Photo at the top | 2100 | 2100
Fonts | 420 | 420
Icons | 60 | 60
Map | 700 | 700
Total | |
Left of 300 | |`,
      goals: [
      { t: 'B7: the total before', f: function (s, h) { return (Math.abs(h.v('B7') - 3370) < 1); } },
      { t: 'C7: the total after, as a formula that adds up', f: function (s, h) { return (Math.abs(h.v('C7') - (+h.v('C2') + +h.v('C3') + +h.v('C4') + +h.v('C5') + +h.v('C6'))) < 1 && h.v('C7') > 0); } },
      { t: 'C8: what\'s left of 300 KB, and it isn\'t below zero', f: function (s, h) { return (Math.abs(h.v('C8') - (300 - h.v('C7'))) < 1 && h.v('C8') >= 0); } },
      { t: 'The page still has a photo, a font and icons', f: function (s, h) { return (h.v('C3') >= 20 && h.v('C4') >= 15 && h.v('C5') >= 2 && h.v('C7') > 0); } },
      { t: 'Text and code stay at 90', f: function (s, h) { return (+h.v('C2') === 90); }, keep: true }
    ],
      hint: '<code>=SUM(B2:B6)</code> in B7, the same in C7. <code>=300-C7</code> in C8. A small photo needs about 80, one font about 50, icons 10. The map only comes when somebody asks for it: 0.',
      solution: `B7: =SUM(B2:B6)
C7: =SUM(C2:C6)
B8: =300-B7
C8: =300-C7
C3: 80
C4: 50
C5: 10
C6: 0`
    },
    {
      id: 'slow-phones-2',
      title: 'The photo at the top is Grace\'s favourite',
      instructions: `<p>2.1 MB, a sunrise. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Out with all the pictures', why: 'The island is why people come.' },
      { text: 'The same photo, smaller and in a modern format: 80 KB. Nobody will see the difference on a phone', why: 'Beautiful and quick.' },
      { text: 'Keep it, networks get faster every year', why: 'Not on the pier, and not for Marek.' }
    ],
      answer: 1
    },
    {
      id: 'slow-phones-3',
      title: 'What should appear first on a slow network?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The words: "Where to?"', 'The buttons with the islands and prices', 'The own font and the icons', 'The photo of the sunrise', 'The map']
    }
  ],
  quiz: [
    { q: 'What\'s usually the heaviest thing on a page?', options: ['The text', 'Pictures and films', 'The headings and the menu, since they appear again on each of the pages'], answer: 1, explain: 'That\'s where a diet pays off the most.' },
    { q: 'What does LCP measure?', options: ['How many people leave', 'How often the page jumps while loading, added up over the whole length of a visit', 'When the largest, most important content is visible'], answer: 2, explain: 'Good: up to 2.5 seconds.' },
    { q: 'Why does a team agree on a performance budget?', options: ['So that every new thing is weighed against a number instead of against taste', 'So that the finance department is satisfied', 'Because browsers refuse larger pages'], answer: 0, explain: '"What are we giving up for it?"' }
  ],
  project:
  {
    id: 'slow-phones-p',
    title: 'A budget for your project',
    instructions: `<p>Set a limit for one page, and check it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, which person, which phone, which network?', placeholder: '...', rows: 4 }, { label: 'Your budget: kilobytes and seconds', placeholder: '...', rows: 4 }, { label: 'What\'s the heaviest thing now? (F12, "Network")', placeholder: '...', rows: 4 }, { label: 'What do you make smaller, load later, or leave out?', placeholder: '...', rows: 4 }, { label: 'What still works entirely without a network?', placeholder: '...', rows: 4 }],
    checklist: ['I tried the page with a slowed-down network'],
    model: `<p><b>"Tonight", Mrs Petrov, a hand-me-down phone, cellar.</b></p>
<p><b>Budget:</b> 150 KB, 2 seconds.</p>
<p><b>Heaviest:</b> an animated bin, 1.4 MB.</p>
<p><b>Smaller:</b> a drawing as SVG, 4 KB. <b>Out:</b> the second font.</p>
<p><b>Without a network:</b> whose turn it is this week, saved from the last visit.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
