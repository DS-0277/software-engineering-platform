window.LESSONS.push({
  id: 'tree-testing',
  title: 'Can they find it?',
  summary: 'Testing the structure without any design.',
  sections: [
    {
      heading: 'The naked menu',
      html: `
<p>Is your site map good? You can find out before anything's drawn. In a <b>tree test</b>, people see only the words of the structure and get a task:</p>
<p>> You want to take your dog to Rowan. Where would you look for what it costs?</p>
<p>They click through the bare list until they say "here". Nothing distracts: no picture, no colour, no search. If they go wrong, it's down to the <b>structure</b> or the <b>names</b>.</p>
<p>Card sorting and tree testing are siblings. In card sorting, people <b>build</b> the order. In a tree test, they <b>use</b> yours.</p>
`
    },
    {
      heading: 'Three figures',
      html: `
<div class="tbl"><table><tr><th>Figure</th><th>Question</th><th>A rule of thumb</th></tr><tr><td><b>Found</b></td><td>How many ended up in the right place?</td><td>Below 70%: look at it</td></tr><tr><td><b>Direct</b></td><td>How many without turning back?</td><td>Low although found: the names are vague</td></tr><tr><td><b>First click</b></td><td>Where did they begin?</td><td>If many start in the wrong place, put a link there</td></tr></table></div>
<p>The first click is the most interesting. Those who begin right usually get there. Those who begin wrong often don't.</p>
`
    },
    {
      heading: 'Good tasks',
      html: `
<ul><li><b>A situation, not a search word.</b> "Where's lost property?" gives the word away. "You left your umbrella on the ferry" doesn't.</li><li><b>Only things that matter.</b> Eight tasks, starting with the most frequent questions.</li><li><b>For numbers:</b> 30 to 50 people, online, ten minutes. For <b>reasons</b>, five in person who think aloud.</li></ul>
`,
      tip: 'Test the <b>old</b> structure too. "29 instead of 11 found it straight away" convinces everybody.'
    }
  ],
  exercises: [
    {
      id: 'tree-testing-1',
      title: 'Read the results',
      instructions: `<p>50 people, five tasks. In column D, work out the share that found it, in column E the share that found it directly. Then write in G2 the name of the task that you repair first.</p>`,
      kind: 'sheet',
      sheet: `# Test
Task | Found | Directly | Found % | Direct % | | Repair first
Dog to Rowan | 38 | 29 | | | |
Umbrella | 47 | 45 | | | |
Money back | 31 | 22 | | | |
Last ferry back | 44 | 40 | | | |
Send a box | 19 | 12 | | | |
!format D 0%
!format E 0%`,
      goals: [
      { t: 'The share found is worked out for all five', f: function (s, h) { return ([38, 47, 31, 44, 19].every(function (n, i) { return Math.abs(h.v('D' + (i + 2)) - n / 50) < .001; })); } },
      { t: 'The direct share too', f: function (s, h) { return ([29, 45, 22, 40, 12].every(function (n, i) { return Math.abs(h.v('E' + (i + 2)) - n / 50) < .001; })); } },
      { t: 'You choose the weakest one', f: function (s, h) { return (/box/i.test(h.v('G2'))); } }
    ],
      hint: 'In D2 write <code>=B2/50</code> and fill it down.',
      solution: `D2: =B2/50
fill D2 to D3:D6
E2: =C2/50
fill E2 to E3:E6
G2: Send a box`
    },
    {
      id: 'tree-testing-2',
      title: 'Found, but not directly',
      instructions: `<p>For "Prices for children", 46 of 50 found the place, but only 20 directly. Most began with "Help". What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look at the names on the first level and put a link where they began', why: 'Vague names cost time, even if people arrive in the end.' },
      { text: 'Move children\'s prices to "Help"', why: 'Then those look in vain who begin with "Prices".' },
      { text: 'Nothing, 92% is great', why: 'They got there, by detours and with irritation.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a tree test check?', options: ['Whether the design is pleasing', 'Whether the structure and names work', 'How quickly the page loads on a phone with a weak signal'], answer: 1, explain: 'Only words, no drawing.' },
    { q: '"Where\'s lost property?" is a poor task. Why?', options: ['It gives away the word from the menu', 'It\'s too short', 'Because hardly anyone ever loses anything on a ferry'], answer: 0, explain: 'People then compare letters instead of thinking.' },
    { q: 'Many people begin in the same wrong place. What\'s the cheapest help?', options: ['Train the passengers', 'Do the card sorting again with fifteen new people', 'Put a link there'], answer: 2, explain: 'Meet people where they look.' }
  ],
  project:
  {
    id: 'tree-testing-p',
    title: 'A tree test on paper',
    instructions: `<p>Write the structure of a website on a sheet (or on cards) and test it with two people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which structure?', placeholder: '...', rows: 4 }, { label: 'Three tasks as situations', placeholder: '...', rows: 4 }, { label: 'Where did they begin, where did they end up?', placeholder: '...', rows: 4 }, { label: 'What did they say?', placeholder: '...', rows: 4 }, { label: 'What do you change: a name, a place or a link?', placeholder: '...', rows: 4 }],
    checklist: ['No task contains the word from the menu', 'I said nothing when they went the wrong way'],
    model: `<p><b>The town library.</b> Tasks: "You want to keep a book longer." "Your child needs somewhere quiet to study." "You've lost a book."</p>
<p><b>Beginnings:</b> the first at "My account" (right). The second at "Events" (wrong, "Rooms" is under "About us"). The third: Sam looked in four places.</p>
<p><b>Said:</b> "I don't want to know <i>about</i> you, I want a table."</p>
<p><b>Change:</b> "Rooms" moves to the first level. "Lost or damaged" gets a link from "My account".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
