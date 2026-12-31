window.LESSONS.push({
  id: 'card-sorting',
  title: 'Card sorting',
  summary: 'How would passengers group it?',
  sections: [
    {
      heading: 'Whose order is it?',
      html: `
<p>At the moment, the menu has "Operations", "Passenger services", "Commercial" and "Corporate". Those are the departments of Lantern Ferries. Marek doesn't know them. Marek wants to know where the bicycles go.</p>
<p>If you want to know what order people have in their heads, let them <b>sort</b>. That's <b>card sorting</b>: 30 to 50 cards, each with one topic, and the request "Put together what belongs together for you."</p>
`
    },
    {
      heading: 'Two kinds',
      html: `
<div class="tbl"><table><tr><th><b>Open</b></th><th><b>Closed</b></th></tr><tr><td>People make groups <b>and name them</b> themselves</td><td>The groups exist, people assign the cards</td></tr><tr><td>At the beginning: how do people think?</td><td>Later: does our structure work?</td></tr><tr><td>Result: ideas for groups and words</td><td>Result: which cards don't fit anywhere</td></tr></table></div>
<p>About 15 people are a good number for an open sorting. With fewer, chance has too much to say. After that, hardly anything new comes.</p>
`
    },
    {
      heading: 'What you do with the result',
      html: `
<ol><li><b>Firm pairs</b> (more than about 70%) belong together. Done.</li><li><b>Names</b> that several people use on their own are strong candidates for the menu.</li><li><b>Wanderers</b>, cards that are somewhere else every time, need a better name or a place in two groups.</li><li><b>What people say</b> while sorting is often worth more than the figures. Let them think aloud.</li></ol>
<p>The result is advice, not a decision. Fifteen people don't draw a site map. You do.</p>
`,
      tip: 'Don\'t put the same word on several cards. "Buy a ticket", "Change a ticket", "Ticket prices" land together at once, because people sort by the word and not by the sense.'
    }
  ],
  exercises: [
    {
      id: 'card-sorting-1',
      title: 'You\'re the passenger now',
      instructions: `<p>Sort the twelve cards the way you'd look for them, and give each group a name. Between three and five groups.</p>`,
      kind: 'wall',
      notes: `a | Timetable | butter
b | Is it sailing today? | butter
c | Ticket prices | butter
d | Ten-trip card | butter
e | Taking bicycles | butter
f | Dogs on board | butter
g | Wheelchair access | butter
h | Lost property | butter
i | Get your money back | butter
j | How to find the pier | butter
k | Parking at the harbour | butter
l | Call us | butter`,
      max: 5,
      goals: [
      { t: 'Between three and five groups, and nothing left over', f: function (s, h) { return (h.count >= 3 && h.count <= 5 && !h.out.length); } },
      { t: 'The firm pairs are together: times, prices, and what you take with you', f: function (s, h) { return (h.same('a b') && h.same('c d') && h.same('e f')); } },
      { t: 'Pier and parking belong together', f: function (s, h) { return (h.same('j k')); } },
      { t: 'Every group has a name of its own', f: function (s, h) { return (h.names.length >= 3 && h.names.every(function (n) { return n.trim().length > 2 && !/^group/i.test(n); })); } }
    ],
      hint: 'Think of questions: "When?", "What does it cost?", "What can I take?", "How do I get there?", "What if something goes wrong?"',
      solution: `a b -> Times
c d -> Prices
e f g -> What you can take
j k -> At the harbour
h i l -> Help`
    },
    {
      id: 'card-sorting-2',
      title: 'Open or closed?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Open', 'Closed'],
      items: [
      { text: 'You don\'t know yet what the groups should be called', bucket: 'Open', why: 'People invent them.' },
      { text: 'The menu\'s been designed, and you want to check it', bucket: 'Closed', why: 'The groups exist.' },
      { text: 'You\'re looking for the passengers\' words', bucket: 'Open', why: 'The names come from them.' },
      { text: 'Where would you put "Sending boxes"? You have five groups', bucket: 'Closed', why: 'Assigning.' }
    ]
    },
    {
      id: 'card-sorting-3',
      title: 'The odd card',
      instructions: `<p>"Sending boxes" ends up somewhere else for each of the 15. What does that tell you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It\'s for other people than the rest, and needs its own way in', why: '"For businesses", for instance.' },
      { text: 'The participants didn\'t understand the task', why: 'The other nine cards went well.' },
      { text: 'The card must be removed', why: 'Ines lives on it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When do you use an open card sorting?', options: ['At the start, to find groups and names', 'At the end, to check the finished menu', 'Whenever there are more than a hundred cards that need to be put in order'], answer: 0, explain: 'The people invent the groups themselves.' },
    { q: '"Buy a ticket", "Change a ticket", "Ticket prices" always land together. Why might that be misleading?', options: ['Because three cards are too few', 'People may have sorted by the word', 'Because prices should always stand on their own page in every case'], answer: 1, explain: 'Vary the words, then you see the sense.' },
    { q: 'What do you do with a card that wanders?', options: ['Leave it out of the evaluation', 'Put it into the largest group', 'Check its name, or give it two places'], answer: 2, explain: 'Or it\'s for quite different people.' }
  ],
  project:
  {
    id: 'card-sorting-p',
    title: 'Sort with somebody',
    instructions: `<p>Write 15 to 20 real cards (the rooms of a flat, the menu of an app, a cookery book) and let two people sort them, one after the other.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you have sorted?', placeholder: '...', rows: 4 }, { label: 'Which groups did both of them make? What did they call them?', placeholder: '...', rows: 4 }, { label: 'Which card wandered?', placeholder: '...', rows: 4 }, { label: 'A sentence that somebody said while sorting', placeholder: '...', rows: 4 }, { label: 'What would you change in the present order?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t help them sort', 'I asked about the names of the groups at the end'],
    model: `<p><b>18 things from our kitchen.</b> Both made "breakfast", "cooking" and "you need that once a year".</p>
<p><b>Wanderer:</b> the scales. For Jo it's baking, for Sam it's coffee.</p>
<p><b>Said:</b> "I look for the bottle opener in the place where the glasses are."</p>
<p><b>Change:</b> the opener moves to the glasses. It's been in the drawer with the cutlery for six years, and every guest asks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
