window.LESSONS.push({
  id: 'portfolio',
  title: 'Your portfolio',
  summary: 'Few projects, a clear role, easy to open.',
  sections: [
    {
      heading: 'The door',
      html: `
<p>A portfolio isn't an archive. It's a <b>door:</b> somebody stands in front of it, has little time, and should want to come in. And the portfolio itself is your first piece of work that's judged: does it load? Can I read it on the phone? Do I find what I'm looking for? <i>You've been designing exactly that for 35 chapters.</i></p>
`
    },
    {
      heading: 'What belongs in it',
      html: `
<ul><li><b>One sentence about you.</b> <i>"I design forms that people understand at the first try. Before, I spent four years at a hotel reception."</i></li><li><b>Two to four projects.</b> Better two good ones than six half-baked.</li><li><b>A short page about you,</b> with a way to write to you.</li><li><b>Nothing else.</b> No bars with "Figma 87%". (87% of what?)</li></ul>
`
    },
    {
      heading: 'Which projects?',
      html: `
<p>Choose <b>different kinds of evidence:</b> one where you researched deeply, one that was built, one that looks good. The five capstones are exercises: many people do them. <b>Your own product (34.5) is worth more,</b> because only you have it. If you show an exercise, write "exercise" next to it.</p>
`
    },
    {
      heading: 'Where?',
      html: `
<div class="tbl"><table><tr><th></th><th>Good for</th><th>Careful</th></tr><tr><td><b>Your own small website</b> (HTML and CSS from Chapter 29)</td><td>shows that you know the material</td><td>look after it</td></tr><tr><td><b>Tools such as Framer, Webflow, Notion</b></td><td>done quickly</td><td>change the template, otherwise it looks like a thousand others</td></tr><tr><td><b>PDF or slides</b></td><td>for the interview, for confidential work</td><td>can't be read on the phone</td></tr><tr><td><b>Behance, Dribbble</b></td><td>visual work</td><td>says little about thinking</td></tr></table></div>
`
    },
    {
      heading: 'Confidential work',
      html: `
<p>Ask in writing whether you may show it. If not: tell of the problem and the decisions without names and real numbers ("a transport company, about a third fewer calls"), draw the screens anew, or show it only in conversation. Somebody who gives away secrets of their last employer will also give away the next one's.</p>
`,
      tip: 'Test your portfolio like a product: three people, 60 seconds, then close it. "What do I do? What was my best project?" That\'s the five-second test from Chapter 2.'
    }
  ],
  exercises: [
    {
      id: 'portfolio-1',
      title: 'The first page',
      instructions: `<p>Build the first page of a portfolio: who, what for, two projects, a way to write.</p>`,
      kind: 'frame',
      design: `var accent #17695f
s frame w=380 pad=20 gap=16 title="Portfolio"
  h text "Hello, I'm a passionate designer" size=20
  p text "Figma 87%, creativity 95%, teamwork 100%" size=13 color=#b9a688
  c frame fill=sand pad=14 radius=10 gap=6 w=fill
    c1 text "Project 1" size=16`,
      can: { '*': ['text', 'size', 'weight', 'color', 'fill', 'pad', 'gap', 'radius', 'w'] }, lock: ['s'], vars: ['accent'], add: [['Text', 'text "Text"', '?'], ['Card', 'frame fill=sand pad=14 radius=10 gap=6 w=fill', 's'], ['Button', 'button "Button" kind=main', '?']], order: true, remove: true, check: ['contrast', 'small'],
      goals: [
      { t: 'The first sentence says what you do for whom, without "passionate"', f: function (s, h) { return (!/passionate|creative/i.test(h.text('h')) && h.text('h').split(' ').length >= 5 && +h.p('h', 'size') >= 24); } },
      { t: 'No percentages for skills', f: function (s, h) { return (!h.all('text').some(function (n) { return /figma.*%|%.*100|creativity/i.test(h.text(n.id)); })); } },
      { t: 'Two project cards whose titles contain a result or a problem', f: function (s, h) { return (h.kids('s').filter(function (k) { return h.n(k).type === 'frame'; }).length >= 2 && !h.all('text').some(function (n) { return /^project \d$/i.test(h.text(n.id)); }) && h.all('text').filter(function (n) { return /\d|who|how|why/i.test(h.text(n.id)); }).length >= 2); } },
      { t: 'A way to write to you', f: function (s, h) { return (h.all('button').some(function (n) { return /write|mail|contact|talk/i.test(h.text(n.id)); })); } },
      { t: 'Everything can be read: contrast and size', f: function (s, h) { return (!h.issues('contrast').length && !h.issues('small').length && h.all('button').length > 0); } }
    ],
      hint: '"I design forms that people understand at once". Cards: "Buying a ticket in 3 minutes instead of 9", "Who\'s got my drill?". Button: "Write to me".',
      solution: `h "I design forms that people understand at once"
h size=28 weight=700
p "Before, I spent four years at a hotel reception."
p size=17 color=ink
c1 "Buying a ticket in 3 minutes instead of 9"
c1 size=18 weight=700
add d frame fill=sand pad=14 radius=10 gap=6 w=fill in s
add d1 text "Who's got my drill? A shelf that asks for things back" size=18 weight=700 in d
add b button "Write to me" kind=main in s`
    },
    {
      id: 'portfolio-2',
      title: 'Take it out, or leave it in?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Leave it in', 'Take it out'],
      items: [
      { text: 'The project with 40 users that you built yourself', bucket: 'Leave it in', why: 'Real.' },
      { text: '"Redesign of Spotify", without a problem and without a test', bucket: 'Take it out', why: 'Seen a thousand times.' },
      { text: 'An exercise, labelled as one, with a good decision', bucket: 'Leave it in', why: 'Honest.' },
      { text: 'Logos from 2019 that you no longer like', bucket: 'Take it out', why: 'You\'re judged by the weakest.' },
      { text: 'One sentence about your earlier job', bucket: 'Leave it in', why: 'Makes you recognisable.' },
      { text: 'Bars with percentages for programs', bucket: 'Take it out', why: 'Percent of what?' }
    ]
    },
    {
      id: 'portfolio-3',
      title: 'You have one good project and three weak ones',
      instructions: `<p>What do you show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing until there are six good ones', why: 'Then in three years.' },
      { text: 'All four, so that it looks like more', why: 'The three pull down the one.' },
      { text: 'The good one in detail, and one of the weak ones properly reworked', why: 'Two are enough.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How many projects does a good portfolio have?', options: ['About two to four, the best one first', 'As many as possible', 'Exactly ten, since most companies count them before they even begin to look at one of them'], answer: 0, explain: 'It\'s judged by the weakest.' },
    { q: 'You mustn\'t show a client\'s project. What do you do?', options: ['Show it anyway, but only at the very bottom', 'Tell of the problem and the decisions without names, or show it only with permission', 'Write "secret" under it, together with the client\'s name and a link to their website'], answer: 1, explain: 'Trust is part of the application.' },
    { q: 'What do bars such as "Figma 87%" say?', options: ['How well somebody can design', 'That the person\'s honest, since they\'ve admitted that there are still 13% missing', 'Nothing. Percent of what?'], answer: 2, explain: 'Projects show what you can do.' }
  ],
  project:
  {
    id: 'portfolio-p',
    title: 'Your portfolio',
    instructions: `<p>Plan it, build it, test it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your sentence: what, for whom, what makes you recognisable?', placeholder: '...', rows: 4 }, { label: 'The projects, in order, and what each proves', placeholder: '...', rows: 4 }, { label: 'What do you take out?', placeholder: '...', rows: 4 }, { label: 'Where do you build it, by when?', placeholder: '...', rows: 4 }, { label: '60-second test with three people: what did they say?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve opened it on a strange phone', 'The keyboard works'],
    model: `<p><b>Sentence:</b> "I make rules understandable: house rules, forms, timetables. Before that, hotel reception."</p>
<p><b>Projects:</b> 1. Drill (research, own product). 2. Club registration (built, 9 fields instead of 23). 3. Ticket board (exercise, look).</p>
<p><b>Out:</b> wedding cards.</p>
<p><b>Where:</b> own page, HTML and CSS, by 15 February.</p>
<p><b>Test:</b> two said "something with houses". So the sentence got clearer.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
