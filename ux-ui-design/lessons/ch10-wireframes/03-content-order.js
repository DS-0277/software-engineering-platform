window.LESSONS.push({
  id: 'content-order',
  title: 'What comes first',
  summary: 'Order of importance before any beauty.',
  sections: [
    {
      heading: 'Everything is important',
      html: `
<p>Ask in the company what belongs at the top of the start page. Priya: the summer offers. Sunil: the safety instructions. Grace: the new ferry. Theo: the cookie notice.</p>
<p>If everything's important, nothing is. A screen has <b>one</b> place at the very top. So you need an <b>order</b>, and you make it <b>before</b> you draw: a plain numbered list.</p>
`
    },
    {
      heading: 'How to decide the order',
      html: `
<p>For each part, ask three questions:</p>
<ol><li><b>How many</b> people need it at this moment?</li><li><b>How urgently?</b> What happens if they don't see it?</li><li><b>What do they need it for first?</b> Without the departure time, the price is no use.</li></ol>
<p>The arguments come from research: 40 of 60 calls ask "Is it sailing?". So that comes first. Not because you like it.</p>
`
    },
    {
      heading: 'From the list to the layout',
      html: `
<p>Now the order becomes visible: what comes first is <b>further up, larger, or has more space</b>. You'll learn the tools in Chapters 13 to 17. For now, a rough rule is enough: <b>one</b> large thing per screen, two or three medium ones, the rest small.</p>
<p>And the bottom needs care too. People do scroll if the beginning promises something. What they don't do is scroll past something that looks like the end.</p>
`,
      tip: 'Cover your screen from below with your hand and push it up slowly. After each piece, ask: "Would it still be enough for most people?"'
    }
  ],
  exercises: [
    {
      id: 'content-order-1',
      title: 'Marek at 9:55',
      instructions: `<p>This screen shows what comes after buying. What does Marek need at 9:55 at the harbour, with two children and two bicycles? Sort it by importance.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="After buying"
  thanks text "Thank you for your booking!" size=26 weight=700
  nr text "Booking number LF-4827" size=15
  bank text "Your bank statement will say LANTERN" size=15
  pier text "Pier 2, bicycles on the left ramp" size=15
  time text "10:15 to Tern" size=15
  back text "Last ferry back: 17:20" size=15`,
      can: { thanks: ['size'], time: ['size', 'weight'], pier: ['size', 'weight'], back: ['size', 'weight'] }, order: true,
      goals: [
      { t: 'Departure at the top, pier straight after it', f: function (s, h) { return (h.kids('s')[0] === 'time' && h.kids('s')[1] === 'pier'); } },
      { t: 'The departure is the largest', f: function (s, h) { return (['thanks', 'nr', 'bank', 'pier', 'back'].every(function (k) { return h.p('time', 'size') > h.p(k, 'size'); }) && h.p('time', 'size') >= 26); } },
      { t: 'The last ferry back comes in third place', f: function (s, h) { return (h.kids('s')[2] === 'back'); } },
      { t: 'The thanks no longer shout', f: function (s, h) { return (h.p('thanks', 'size') <= 18); } },
      { t: 'The bank statement comes last', f: function (s, h) { return (h.kids('s')[5] === 'bank'); } }
    ],
      hint: 'Ask of each line: "Does Marek need it now, today, or perhaps next week?"',
      solution: `move time to s before thanks
time size=30 weight=700
move pier to s before thanks
pier size=19 weight=700
move back to s before thanks
thanks size=16
move bank to s`
    },
    {
      id: 'content-order-2',
      title: 'Priya\'s offers',
      instructions: `<p>Priya insists on the summer offers at the top. What's a fair way?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ignore Priya', why: 'Priya will be at Grace\'s door tomorrow.' },
      { text: 'Put it at the top until Priya\'s satisfied', why: 'And 61 people have to scroll in the rain.' },
      { text: 'Show the order with the figures, and find the offers a place where they suit people\'s plans', why: 'For example after buying: "Next time: day return for $20".' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'When do you decide on the order of the contents?', options: ['When the design\'s finished', 'During the test with the first five passengers from the target group', 'Before drawing'], answer: 2, explain: 'As a plain numbered list.' },
    { q: 'What decides the first place?', options: ['What most people need most urgently at this moment', 'What the management considers most important', 'Whatever cost the most to produce'], answer: 0, explain: 'With figures from research as an argument.' },
    { q: 'People don\'t scroll down on a page. What might be the reason?', options: ['People never scroll', 'It looks as if it ended there', 'The page has been designed with too much content in its lower part'], answer: 1, explain: 'They do scroll if the start promises something and nothing looks like an end.' }
  ],
  project:
  {
    id: 'content-order-p',
    title: 'Rank a page',
    instructions: `<p>Take the start page of a shop, a school or an authority.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page? What\'s at the top?', placeholder: '...', rows: 4 }, { label: 'What do most people come for? How do you know?', placeholder: '...', rows: 4 }, { label: 'Your order of the six most important parts', placeholder: '...', rows: 4 }, { label: 'What moves right to the bottom, and who\'d complain?', placeholder: '...', rows: 4 }],
    checklist: ['I made the list before I drew', 'My first place has a reason that isn\'t taste'],
    model: `<p><b>The website of our swimming pool.</b> At the top: a photo of a slide with palm trees.</p>
<p><b>People come for:</b> is it open, what does it cost. I asked four neighbours: open, open, price, open.</p>
<p><b>Order:</b> open today until 20:00. Prices. How full is it? Courses. How to get there. Lost property.</p>
<p><b>Bottom:</b> the slide. The manager would complain. The slide's from 2024.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
