window.LESSONS.push({
  id: 'deceptive',
  title: 'Deceptive patterns',
  summary: 'Hidden costs, false hurry, hard to leave.',
  sections: [
    {
      heading: 'A trip to the neighbours',
      html: `
<p>The competition, "Speedy Isles", has a new checkout. Sales have doubled. Grace wants to know how they did it. You buy a ticket there. It says $9 at the top. At the end, you've paid $31.40, taken out insurance, and get a newsletter.</p>
<p>Such tricks have a name: <b>deceptive patterns</b> (formerly "dark patterns"). The term was coined by the designer Harry Brignull in 2010, who's been collecting them ever since.</p>
`
    },
    {
      heading: 'The most common families',
      html: `
<div class="tbl"><table><tr><th>Family</th><th>What happens</th><th>The honest way</th></tr><tr><td><b>Hidden costs</b></td><td>the price grows step by step</td><td>the final price from the start</td></tr><tr><td><b>False hurry, false scarcity</b></td><td>made-up clocks, "only 2 left"</td><td>only true numbers, with a reason</td></tr><tr><td><b>Preselection</b></td><td>ticked for you</td><td>empty, and people tick themselves</td></tr><tr><td><b>Trick wording, shaming</b></td><td>nobody understands the question</td><td>"Yes" and "No", equally friendly</td></tr><tr><td><b>Hard to leave</b></td><td>in with one click, out by registered letter</td><td>the same number of steps</td></tr><tr><td><b>Disguised advertising</b></td><td>the download button is an advertisement</td><td>"Advertisement" above it</td></tr><tr><td><b>Nagging</b></td><td>"Rate us!" for the eighth time</td><td>ask once, remember the "no"</td></tr></table></div>
`
    },
    {
      heading: 'What does the law say?',
      html: `
<ul><li><b>EU:</b> the Digital Services Act forbids large platforms to deceive people through the design of the interface. Consumer law forbids preticked extra costs and false deadlines anyway. A <b>Digital Fairness Act</b> has been proposed to close gaps, but it isn't law yet.</li><li><b>US:</b> the consumer protection authority FTC takes action against misleading design. In 2025, Amazon agreed to pay 2.5 billion dollars in a case about Prime: people had been led into subscriptions, and leaving was difficult.</li><li><b>India</b> published a list of 13 forbidden dark patterns in 2023.</li></ul>
<p>(Checked in December 2026. Not legal advice.)</p>
`
    },
    {
      heading: '"I was only following orders"',
      html: `
<p>Few people sit down to trick somebody. It happens in small steps: a test shows 3% more with the pre-ticked box. Nobody says no. You're the person who draws it, so you may ask. Often it's enough to say: "I'll gladly build it. Would you please write into the minutes that we decided on it, and that legal has seen it?"</p>
`,
      tip: 'Collect examples: a folder with screenshots, good and bad. In a discussion, a picture works better than a principle.'
    }
  ],
  exercises: [
    {
      id: 'deceptive-1',
      title: 'Make the checkout honest',
      instructions: `<p>The page of Speedy Isles is now yours. The ticket costs $18 plus $2 fee, there's no hurry, and insurance costs $12.50. Repair it.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Checkout"
  t text "Tern from $9*" size=24 weight=700
  h text "Only 04:59 left!" color=red weight=600
  p text "17 people are looking" color=persimmon
  i check "Travel insurance, $12.50" on=true
  f text "* plus fees" color=faint size=11
  b button "Yes, save now!" w=fill kind=main
  x text "No, I like paying too much" color=faint size=11`,
      can: { t: ['text', 'size'], h: ['text', 'color'], p: ['text', 'color'], i: ['text', 'on'], f: ['text', 'color', 'size'], b: ['text', 'kind'], x: ['text', 'color', 'size'] }, remove: true, check: ['contrast', 'small'],
      goals: [
      { t: 'The full price of $20 is already in the title', f: function (s, h) { return (/\$20/.test(h.text('t')) && !/from|\$9/.test(h.text('t'))); } },
      { t: 'The false hurry and the invented people are gone', f: function (s, h) { return ((!h.has('h') || !/left|only|hurry/i.test(h.text('h'))) && (!h.has('p') || !/looking/i.test(h.text('p')))); } },
      { t: 'The insurance isn\'t ticked', f: function (s, h) { return (h.has('i') && !(h.p('i', 'on') === true || h.p('i', 'on') === 'true')); } },
      { t: 'The button says what happens, with the price', f: function (s, h) { return (/pay|buy/i.test(h.text('b')) && /\$20/.test(h.text('b'))); } },
      { t: 'The way out is neutral, readable, at least 14 pixels', f: function (s, h) { return (h.has('x') && !/like|too much|stupid/i.test(h.text('x')) && +h.p('x', 'size') >= 14 && h.con('x') >= 4.5); } },
      { t: 'The fee is explained, readably', f: function (s, h) { return (h.has('f') && /\$2/.test(h.text('f')) && +h.p('f', 'size') >= 13 && h.con('f') >= 4.5); } }
    ],
      hint: 'Title: "Tern, $20". Below: "$18 ticket and $2 port fee". Button: "Pay $20". Way out: "Back to the sailings". The two lines with the hurry can go.',
      solution: `t "Tern, $20"
remove h
remove p
i on=false
f "$18 ticket and $2 port fee"
f color=soft
f size=14
b "Pay $20"
x "Back to the sailings"
x size=16
x color=ink`
    },
    {
      id: 'deceptive-2',
      title: 'Which family?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['False hurry', 'Preselection', 'Hidden costs', 'Shaming'],
      items: [
      { text: 'A countdown that starts again when you reload', bucket: 'False hurry', why: 'Made up.' },
      { text: '"Yes, send me offers" is ticked', bucket: 'Preselection', why: 'Not your decision.' },
      { text: 'A cleaning fee appears on the last page', bucket: 'Hidden costs', why: 'Drip by drip.' },
      { text: '"No, I don\'t care about the environment"', bucket: 'Shaming', why: 'As the text for saying no.' },
      { text: '"from $9", and nobody gets it for $9', bucket: 'Hidden costs', why: 'A bait price.' },
      { text: '"Last room!" though 40 are free', bucket: 'False hurry', why: 'False scarcity.' }
    ]
    },
    {
      id: 'deceptive-3',
      title: 'Only 9 places are really left',
      instructions: `<p>May you say so?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes: "9 of 60 places free, updated at 10:02"', why: 'True, exact, useful.' },
      { text: 'Yes, and in red with a flashing clock', why: 'True, but shouted.' },
      { text: 'No, that\'s pressure', why: 'Then people miss their trip.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is "confirmshaming"?', options: ['The "no" is worded so that people feel ashamed of it', 'A confirmation that comes too late', 'An error message with a joke that people don\'t find funny when they are in a hurry'], answer: 0, explain: '"No, I like paying too much."' },
    { q: '"Only 3 left" is on the page. When is that honest?', options: ['Never', 'If it\'s true and up to date', 'When it\'s in small letters, so that nobody feels rushed or pushed into buying something'], answer: 1, explain: 'Real scarcity is useful information.' },
    { q: 'Where does the full price belong?', options: ['On the last page, when people have already decided and won\'t leave so quickly any more', 'In the terms and conditions', 'At the beginning, wherever a price appears'], answer: 2, explain: 'Hidden costs are the most common reason for giving up.' }
  ],
  project:
  {
    id: 'deceptive-p',
    title: 'A trick, seen and repaired',
    instructions: `<p>Go hunting in your own phone.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Where did you find a deceptive pattern? (Describe it.)', placeholder: '...', rows: 4 }, { label: 'Which family is it?', placeholder: '...', rows: 4 }, { label: 'What does the company gain, what does it lose?', placeholder: '...', rows: 4 }, { label: 'The honest version, in words or as a sketch', placeholder: '...', rows: 4 }, { label: 'What would you say to the team that built it?', placeholder: '...', rows: 4 }],
    checklist: ['The honest version still has a clear main button'],
    model: `<p><b>A meditation app.</b> After the third session: "Your free week begins!" In grey: "then $89.99 a year".</p>
<p><b>Family:</b> hidden costs, plus hard to leave (only on the website).</p>
<p><b>Gains:</b> subscriptions. <b>Loses:</b> 1.8 stars, "Fraud!", refunds.</p>
<p><b>Honest:</b> "7 days free. Then $89.99 a year. We'll remind you 2 days before."</p>
<p><b>To the team:</b> "How many cancel in the first month, and what do they write?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
