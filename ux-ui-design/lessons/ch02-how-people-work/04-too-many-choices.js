window.LESSONS.push({
  id: 'too-many-choices',
  title: 'Too many choices',
  summary: 'When choosing slows people down, and when it doesn\'t.',
  sections: [
    {
      heading: 'Three buttons or twelve?',
      html: `
<p>The ticket machine shows twelve buttons at the same time: islands, returns, ten-trip cards, dogs, gift vouchers. The queue grows. "Too much choice," says Priya, "let's hide most of it."</p>
<p>Is that right? It depends on <b>how</b> people look for something:</p>
<ul><li><b>You know what you want, and the list is sorted.</b> 200 names from A to Z are no problem.</li><li><b>You know what you want, and there's no order.</b> Then you read everything. Twice as many entries take about twice as long.</li><li><b>You don't know yet.</b> Then every option asks to be compared. That's tiring, and it's where people give up.</li></ul>
`
    },
    {
      heading: 'Hick\'s law, honestly',
      html: `
<p>In textbooks, you'll read: "The more choices, the longer it takes. Hick's law." The law from 1952 is about something narrow: lamps and buttons you know by heart. There, the time grows only <b>slowly</b> with the number.</p>
<p>And the famous jam study, in which fewer kinds of jam sold better, couldn't be repeated in many later attempts. So don't quote laws to win an argument. Look at <b>what makes choosing hard</b>:</p>
<ul><li>the options are too alike ("Flex", "Flex Plus", "Flex Max"),</li><li>nobody says what's normal,</li><li>a wrong choice is expensive.</li></ul>
`
    },
    {
      heading: 'Four ways to make choosing easy',
      html: `
<ol><li><b>Order</b> that people know: by time, by alphabet, by distance.</li><li><b>A suggestion:</b> choose the usual one in advance, as long as it's good for people.</li><li><b>Two steps</b> instead of one: first the island, then the ticket.</li><li><b>Rare things</b> get a quiet place, "More tickets", instead of the same button as the common ones.</li></ol>
<p>But hiding has a price. What's hidden behind "More" isn't seen by many. So hide what's rare, never what's needed by few <b>urgently</b>, such as "My ferry is cancelled".</p>
`,
      tip: 'Count before you cut: which options did people use last month? Ask Bea, or look at the sales.'
    }
  ],
  exercises: [
    {
      id: 'too-many-choices-1',
      title: 'The buttons of the ticket machine',
      instructions: `<p>Twelve buttons on the first screen are too many. Sort them into three groups. In brackets: how often per 100 sales.</p>`,
      kind: 'wall',
      notes: `alder | Single to Alder (31) | butter
rowan | Single to Rowan (14) | butter
tern | Single to Tern (9) | butter
ret | Day return (28) | butter
bike | Bicycle (7) | mint
child | Child ticket (6) | mint
ten | Ten-trip card (3) | peach
gift | Gift voucher (0) | sky
group | Groups from 10 (1) | sky
dog | Dog (1) | mint
map | Hiking map (0) | sky
canc | My ferry is cancelled (rare, but urgent) | blush`,
      groups: ['First screen', 'Second step', 'More'], fixed: true,
      goals: [
      { t: 'Everything has a place', f: function (s, h) { return (!h.out.length); } },
      { t: 'The four most common tickets are on the first screen', f: function (s, h) { return (['alder', 'rowan', 'tern', 'ret'].every(function (k) { return h.of(k) === 'First screen'; })); } },
      { t: 'The first screen has six buttons at most', f: function (s, h) { return ((h.groups['First screen'] || []).length <= 6 && (h.groups['First screen'] || []).length >= 4); } },
      { t: 'Whoever needs help urgently finds it at once', f: function (s, h) { return (h.of('canc') === 'First screen'); } },
      { t: 'What nobody buys doesn\'t stand in the way', f: function (s, h) { return (['gift', 'map'].every(function (k) { return h.of(k) === 'More'; })); } }
    ],
      hint: 'What do people add to a ticket, after they\'ve chosen the way? That\'s the second step.',
      solution: `alder rowan tern ret canc -> First screen
bike child dog -> Second step
ten gift group map -> More`
    },
    {
      id: 'too-many-choices-2',
      title: 'Theo has a question',
      instructions: `<p>Theo shows you a page with 240 bus stops in one long list and asks: "Is that too much choice?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Is it sorted? Can people type the name?"', why: 'People know which stop they want. Then the length matters little, and the order matters a lot.' },
      { text: '"Hide the small stops."', why: 'For those who live there, they\'re the only important ones.' },
      { text: '"Yes, seven at most."', why: 'That\'s a rule of thumb from the wrong shelf.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When does a long list slow people down the most?', options: ['When it\'s sorted by alphabet', 'When it has no order, and people compare', 'When it\'s longer than seven entries'], answer: 1, explain: 'Known goal and good order: no problem, even with hundreds of entries.' },
    { q: 'What did Hick\'s law from 1952 measure?', options: ['How fast people react to lamps they know', 'How many kinds of jam people buy in a shop', 'The best length for menus'], answer: 0, explain: 'The famous law is about something much narrower than most people think.' },
    { q: 'A rarely used but urgent option: where does it go?', options: ['Under "More", because it\'s rare', 'Into the help pages', 'Where people see it at once'], answer: 2, explain: 'How rare something is isn\'t the only question. Ask also what happens if somebody can\'t find it.' },
    { q: 'When is it fair to choose an option in advance?', options: ['When it earns the company more', 'Never', 'When it\'s what most people want anyway'], answer: 2, explain: 'Chapter 25 is about suggestions that aren\'t fair.' }
  ],
  project:
  {
    id: 'too-many-choices-p',
    title: 'A choice that hurts',
    instructions: `<p>Find a place where you had to choose and found it hard: a menu, a subscription, a machine.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was there to choose, and how many options?', placeholder: '...', rows: 4 }, { label: 'What exactly made it hard: alike, unordered, no hint what\'s usual, expensive mistakes?', placeholder: '...', rows: 4 }, { label: 'Rename the options so that they describe situations', placeholder: '...', rows: 4 }, { label: 'Which one would you suggest, and is that good for people or only for the company?', placeholder: '...', rows: 4 }],
    checklist: ['I kept every option that somebody really needs', 'My suggestion is the one I\'d recommend to a friend'],
    model: `<p><b>The coffee machine at work.</b> Nine buttons: Lungo, Crema, Crema XL ...</p>
<p><b>Hard:</b> they're alike, and nobody knows how big "XL" is.</p>
<p><b>New names:</b> "small and strong", "a normal cup", "a big mug", "with milk". The rest under "More".</p>
<p><b>Suggestion:</b> the normal cup. It's what most of us drink. It isn't the most expensive one, so I'd say it's honest.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
