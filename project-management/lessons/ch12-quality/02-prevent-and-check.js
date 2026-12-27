window.LESSONS.push({
  id: 'prevent-and-check',
  title: 'Preventing and checking',
  summary: 'Building quality in, and the cost of finding faults late.',
  sections: [
    {
      heading: 'The later, the dearer',
      html: `
<p>Lee forgets a seal on a water pipe. When will it be noticed?</p>
<ul><li><b>Straight away,</b> because Lee checks it under pressure: 5 minutes.</li><li><b>Before the wall is closed,</b> because Tom looks at it: half an hour.</li><li><b>After the painting:</b> open the wall, dry it, close it, paint: two days, $1,100.</li><li><b>After the opening,</b> with guests under the tap: closed for a week, plus the talk in the village.</li></ul>
<p>The same mistake, the same seal. Only the moment is different. As a rule of thumb: with each phase, a mistake becomes several times more expensive. How much exactly, nobody knows for all projects. The direction is always the same.</p>
`
    },
    {
      heading: 'Four kinds of money',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Example</th></tr><tr><td><b>Prevention</b></td><td>Training, clear drawings, good tools</td></tr><tr><td><b>Checking</b></td><td>Pressure test, inspection, trial run</td></tr><tr><td><b>Mistakes found inside</b></td><td>Rework, scrap, waiting time</td></tr><tr><td><b>Mistakes found outside</b></td><td>Complaints, repairs, lost trust</td></tr></table></div>
<p>Whoever saves on the first two pays with the last two. Quality costs money, but <b>bad quality costs more</b>. That sentence has been in the world since the 1950s and has lost nothing of its truth.</p>
`
    },
    {
      heading: 'Prevent rather than inspect',
      html: `
<p>A check finds mistakes, but it doesn't make anything better. It's better if the mistake <b>can't happen</b> at all: a plug that fits only one way round. A form that doesn't accept a date in the past. This is called <i>poka-yoke</i>, Japanese for "avoiding mistakes".</p>
<p>And the check belongs to the work, not after it. "Finished" means "checked". The person who built it checks first, then a second pair of eyes.</p>
`,
      tip: 'Before every wall that is closed (every contract that is signed, every mail that goes to all customers), put a stop: who looks at it once more, before it can\'t be undone?'
    }
  ],
  exercises: [
    {
      id: 'prevent-and-check-1',
      title: 'What does a mistake cost?',
      instructions: `<p>Of 100 orders in the app, 6 have the wrong pot size. Work out whether a check pays. One wrong order costs $18 (new delivery, apology). A check at the counter costs $0.60 per order and finds 5 of 6. A clearer picture on the screen costs $240 once and prevents 4 of 6 mistakes.</p>`,
      kind: 'sheet',
      sheet: `Orders a month | 400
Wrong orders per 100 | 6
Cost of a wrong order | 18
.
Today: cost a month
With a check: cost a month
Better picture: cost a month
.
After how many months has the picture paid off?
!format B3 $0.00
!format B5:B7 $#,##0
!format B9 0.0
!width A 340
!input B5:B7
!input B9`,
      goals: [
      { t: 'B5: 400 orders with 6 in 100 wrong, times $18', f: function (s, h) { return (h.is('B5', '=B1*B2/100*B3')); } },
      { t: 'B6: with the check, 1 in 100 is left, plus $0.60 for every order', f: function (s, h) { return (h.is('B6', '=B1*1/100*B3+B1*0.6')); } },
      { t: 'B7: with the picture, 2 in 100 are left', f: function (s, h) { return (h.is('B7', '=B1*2/100*B3')); } },
      { t: 'B9: $240 divided by what is saved each month', f: function (s, h) { return (h.is('B9', '=240/(B1*B2/100*B3-B1*2/100*B3)')); } }
    ],
      ask: [
      { q: 'What do you do?', options: [['The check, because it finds more', 'It costs $240 every month, for ever.'], ['The picture. It prevents most of it, is cheaper each month, and has paid off within the first one', 'Preventing beats checking.'], ['Nothing, 6% is normal', 'That\'s $432 a month.']], answer: 1 }
    ],
      hint: 'B6: <code>=B1*1/100*B3+B1*0.6</code>',
      solution: `B5: =B1*B2/100*B3
B6: =B1*1/100*B3+B1*0.6
B7: =B1*2/100*B3
B9: =240/(B5-B7)`
    },
    {
      id: 'prevent-and-check-2',
      title: 'Which kind of cost?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Prevention', 'Checking', 'Mistakes found inside', 'Mistakes found outside'],
      items: [
      { text: 'A second person learns how to use the oven before it\'s delivered', bucket: 'Prevention', why: '' },
      { text: 'A template for all invoices', bucket: 'Prevention', why: '' },
      { text: 'Tom puts the pipes under pressure', bucket: 'Checking', why: '' },
      { text: 'Two guests try out the app', bucket: 'Checking', why: '' },
      { text: 'The door is planed down before the opening', bucket: 'Mistakes found inside', why: '' },
      { text: 'A guest gets $40 back because the soup was cold', bucket: 'Mistakes found outside', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a mistake cheapest?', options: ['After the opening, when you know it better', 'As early as possible, best while it\'s being made', 'At the final acceptance', 'It\'s always the same'], answer: 1, explain: 'With each step, more has to be opened up again.' },
    { q: 'Which is prevention?', options: ['An inspection at the end', 'Repairing a leak', 'A plug that fits only the right way round', 'An apology to the customer'], answer: 2, explain: 'It doesn\'t find the mistake, it doesn\'t let it happen.' },
    { q: 'Why isn\'t an inspection at the end enough?', options: ['Because inspectors are expensive', 'It finds mistakes when they\'re already built in, and it finds only some of them', 'Because it\'s not allowed', 'Because nobody reads the report'], answer: 1, explain: 'Quality has to be built in, it can\'t be inspected in afterwards.' }
  ],
  project:
  {
    id: 'prevent-and-check-p',
    title: 'Your closed wall',
    instructions: `<p>Look for the places in your project where a mistake can no longer be undone cheaply.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two to three such moments ("walls that get closed")', placeholder: '...', rows: 4 }, { label: '2. What do you check before each of them? Who?', placeholder: '...', rows: 4 }, { label: '3. One mistake that you could make impossible instead of checking for it', placeholder: '...', rows: 4 }, { label: '4. What does it cost if you leave all that out?', placeholder: '...', rows: 4 }],
    checklist: ['The check comes before the moment, not after it', 'A second pair of eyes is planned, with a name', 'At least one idea prevents instead of checking'],
    model: `<p><b>Sending 200 wedding invitations.</b> Walls: (1) the order at the printer, (2) the letterbox.</p>
<p><b>Before 1:</b> Sam reads date, time, place and telephone number <i>aloud</i>, and I compare. <b>Before 2:</b> we take ten envelopes at random and check name and stamp.</p>
<p><b>Prevent:</b> the addresses come from one list and are printed on labels. Then I can't mistype any.</p>
<p><b>Without it:</b> new print $310, and 200 people who call each other.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
