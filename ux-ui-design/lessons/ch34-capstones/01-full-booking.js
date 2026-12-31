window.LESSONS.push({
  id: 'full-booking',
  title: 'The booking, complete',
  summary: 'From research notes to a tested design.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>It's March. Grace: "On 1 June, the booking is going live. <b>At least 70 of 100 finish it, in under three minutes.</b> You're leading this one. Noor's on holiday."</p>
<p>You go the whole way: listen, sort, decide on a flow, draw, test. Allow yourself two to three hours, with breaks. Each part builds on the one before. <b>Part 1 is on this page. The work for parts 2 to 5 is waiting for you under Practice,</b> in the same order.</p>
`
    },
    {
      heading: 'Part 2: sort',
      html: `
<p>Now to the notes: these three talks, eight others, and Bea's exercise book.</p>
`
    },
    {
      heading: 'Part 3: the flow',
      html: `
<p>From the four groups follow four decisions: regulars get a short cut. The account comes <b>after</b> paying, voluntarily. The total can be seen all the time. And the way back is asked about <b>before</b> paying.</p>
`
    },
    {
      heading: 'Part 4: the most important screen',
      html: `
<p>"Who's travelling?" was the leak. Here, everything comes together: large targets, prices understood, the total always in sight.</p>
`
    },
    {
      heading: 'Part 5: test it',
      html: `
<p>On Thursday, five people are coming to the pier. What do they get told, and when's the test passed?</p>
`
    },
    {
      heading: 'How it turned out',
      html: `
<p>In the first test, 3 of 5 made it. The short cut was called "Quick booking", and nobody knew what that was. After "The same as last time", it was 5 of 5. In June: 71 of 100, median 2:40. Bea has 31 calls left a day, and time for tea.</p>
`
    }
  ],
  exercises: [
    {
      id: 'full-booking-1',
      title: 'What\'s it about?',
      instructions: `<p>Sort the ten notes into four groups with names.</p>`,
      kind: 'wall',
      notes: `n1 | "Typed in Alder, although I always go to Alder" | mint | Leila
n2 | "It wanted a password" | blush | Marek
n3 | "Bea tells me the total before I pay" | butter | Henrik
n4 | "Why do I need an account for one trip?" | blush | guest
n5 | "I'd like to have yesterday's ticket again" | mint | commuter
n6 | "Suddenly, it cost $4 more" | butter | student
n7 | "Was that the last ferry back?" | sky | guest
n8 | "Do the children pay?" | butter | Marek
n9 | "Logged out AGAIN" | blush | review
n10 | "How do I get home in the evening?" | sky | couple`,
      max: 5,
      goals: [
      { t: 'The same trip again', f: function (s, h) { return (h.same('n1 n5') && h.apart('n1 n2')); } },
      { t: 'The account\'s in the way', f: function (s, h) { return (h.same('n2 n4 n9')); } },
      { t: 'What does it cost?', f: function (s, h) { return (h.same('n3 n6 n8') && h.apart('n3 n2')); } },
      { t: 'The way back', f: function (s, h) { return (h.same('n7 n10') && h.apart('n7 n3')); } },
      { t: 'Nothing\'s left over', f: function (s, h) { return (!h.out.length); } }
    ],
      solution: `n1 n5 -> The same again
n2 n4 n9 -> The account's in the way
n3 n6 n8 -> What does it cost?
n7 n10 -> The way back`
    },
    {
      id: 'full-booking-2',
      title: 'The new way',
      instructions: `<p>At the moment, the account stands before paying, the short cut's missing, and if the card is refused, people are stuck. Rebuild it.</p>`,
      kind: 'flow',
      flow: `home start "Wants to go to an island"
trip screen "Choose island and time"
who screen "Who's travelling? With total"
back screen "And back again?"
account screen "Create an account"
pay screen "Pay"
okay ask "Card accepted?"
done end "Ticket on the phone"
home > trip
trip > who
who > back
back > account
account > pay
pay > okay
okay > done "yes"`,
      goals: [
      { t: 'Nobody needs an account before paying any more', f: function (s, h) { return (!h.reach('account', 'pay') && h.reach('home', 'done') && h.link('back', 'pay')); } },
      { t: 'If the card\'s refused, there\'s a way back to paying', f: function (s, h) { return (h.out('okay').length >= 2 && (h.link('okay', 'pay') || h.out('okay').some(function (x) { return x !== 'done' && h.reach(x, 'pay'); }))); } },
      { t: 'Regulars have a short cut: a screen "The same as last time" directly before paying', f: function (s, h) { return (h.any(/same|last time|again as/i).some(function (x) { return h.link(x, 'pay') && h.reach('home', x); })); } },
      { t: 'An account\'s possible, but only after the ticket or not at all; and nobody gets stuck', f: function (s, h) { return (h.dead.length === 0 && h.lost.length === 0 && !h.reach('account', 'okay')); } }
    ],
      hint: 'Cut <code>back &gt; account</code> and <code>account &gt; pay</code>, connect <code>back &gt; pay</code>. Remove the account or put it behind the ticket. Add a screen "The same as last time" with lines from home and to pay. And <code>okay &gt; pay</code> with "no".',
      solution: `cut back account
cut account pay
remove account
back > pay
again screen "The same as last time"
home > again "regulars"
again > pay
okay > pay "no: try again"`
    },
    {
      id: 'full-booking-3',
      title: 'Who\'s travelling?',
      instructions: `<p>Build the screen from the wireframe to the finished design. The heading and the frame are there.</p>`,
      kind: 'frame',
      design: `var accent #17695f
s frame w=360 pad=20 gap=16 title="Who's travelling?"
  h text "Passengers" size=16
  a frame dir=row pad=4 gap=8 align=center justify=between fill=sand w=fill
    a1 text "Adults" 
    a2 text "2"
  c frame dir=row pad=4 gap=8 align=center justify=between fill=sand w=fill
    c1 text "Child 4 to 15"
    c2 text "1"
  t text "$45" size=14 color=#b9a688
  b button "Submit" h=32 fill=#b9a688`,
      can: { '*': ['text', 'size', 'weight', 'color', 'fill', 'pad', 'gap', 'radius', 'w', 'h', 'kind', 'border'] }, lock: ['s'], vars: ['accent'], add: [['A line of text', 'text "Text"', '?'], ['Line for one kind of passenger', 'frame dir=row pad=14 gap=8 align=center justify=between fill=sand radius=10 w=fill', 's']], order: true, remove: true, check: ['contrast', 'small', 'target', 'space', 'name'],
      goals: [
      { t: 'The heading asks a question and is at least 24', f: function (s, h) { return (/\?/.test(h.text('h')) && +h.p('h', 'size') >= 24); } },
      { t: 'Both lines are at least 48 high', f: function (s, h) { return (h.n('a').h >= 48 && h.n('c').h >= 48); } },
      { t: 'Somewhere it says that children under 4 travel free', f: function (s, h) { return (h.all('text').some(function (n) { return /under 4.*free|free.*under 4/i.test(h.text(n.id)); })); } },
      { t: 'The total stands out: at least 20, readable, and says "Total"', f: function (s, h) { return (+h.p('t', 'size') >= 20 && h.con('t') >= 4.5 && /total/i.test(h.text('t'))); } },
      { t: 'The button says what comes next, in the accent colour, at least 48 high', f: function (s, h) { return (!/submit|ok$/i.test(h.text('b')) && String(h.p('b', 'fill')) === String(h.v('accent')) && h.n('b').h >= 48 && h.con('b') >= 4.5); } },
      { t: 'The checker finds no contrast that\'s too weak and no text that\'s too small', f: function (s, h) { return (!h.issues('contrast').length && !h.issues('small').length); } }
    ],
      hint: '<code>h "Who\'s travelling?"</code>, size 26. Lines: pad 14. Total: "Total: $45", 22, bold, ink. Button: "On to the way back".',
      solution: `h "Who's travelling?"
h size=26 weight=700
a pad=16 radius=10
c pad=16 radius=10
add f text "Children under 4 travel free." in s before t
t "Total: $45"
t size=22 weight=700 color=ink
b "On to the way back"
b fill=$accent h=52 w=fill`
    },
    {
      id: 'full-booking-4',
      title: 'The test plan',
      instructions: `<p>Write it on one page.</p>`,
      kind: 'doc',
      title: 'Test plan: booking', facts: '<b>Goal of the project:</b> 70 of 100 finish, under 3 minutes. <b>Risks:</b> is the short cut noticed? Do people understand why there\'s no account? Do they see the total? <b>People:</b> 5, among them somebody over 70 and somebody with a screen reader. <b>Place:</b> on the pier, their own phones.',
parts: [
  { id: 'q', label: 'Three questions that the test has to answer', hint: 'No tasks, but questions.', rows: 3, need: [[['?'], 'questions with a question mark'], [{ min: 10 }, 'at least 10 words']] },
  { id: 'who', label: 'Who, and how many?', hint: 'Different people.', rows: 2, need: [[{ number: true }, 'a number'], [['screen reader', '70', 'weak', 'older'], 'somebody who\'s often forgotten']] },
  { id: 'task', label: 'A task that reveals nothing', hint: 'A situation, without the words on the buttons.', rows: 3, need: [[{ not: ['click', 'button', 'press', 'who\'s travelling'] }, 'no words from the screen'], [{ min: 8 }, 'at least 8 words']] },
  { id: 'pass', label: 'When\'s it passed?', hint: 'Fixed beforehand, with numbers.', rows: 2, need: [[{ number: true }, 'a number'], [['minute', 'of 5', 'without help'], 'time, or how many of 5']] },
  { id: 'else', label: 'What do we do if it isn\'t passed?', hint: 'One sentence.', rows: 2, need: [[{ min: 5 }, 'at least 5 words']] }
],
check: ['I haven\'t told anybody where to tap.', 'The limit was fixed before the test.'],
      solution: `q: Do regulars notice the short cut? Do people see the total before they pay? Does anybody miss the account?
who: 5 people on the pier with their own phones, among them one over 70 and one with a screen reader.
task: It's Saturday morning. You'd like to go to Tern with a friend and an eight-year-old child and be back for dinner. Please get everything you need for it.
pass: 4 of 5 finish without help, in under 3 minutes.
else: We change the place where most of them got stuck and test again a week later with five new people.`
    },
    {
      id: 'full-booking-5',
      title: 'In the test, somebody asks: "Do I have to tap here?"',
      instructions: `<p>You're sitting beside them. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Yes, exactly!"', why: 'Now you know that they can follow your instructions.' },
      { text: '"What would you do if I weren\'t here?"', why: 'Friendly, and the test goes on.' },
      { text: '"No, further down."', why: 'You\'re steering.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What connects the research and the finished screen?', options: ['The colours', 'Decisions, each of which is based on a finding', 'The number of notes, since more notes will always lead to a better design in the end'], answer: 1, explain: '"Because" is the most important word.' },
    { q: 'Why was the limit fixed before the test?', options: ['So that you don\'t talk the result up afterwards', 'Because the participants want to know it', 'So that the test can be stopped as soon as it\'s clear that it won\'t be passed by everybody'], answer: 0, explain: '4 of 5 without help, under 3 minutes.' },
    { q: 'Where did the account go?', options: ['To the beginning, so that it\'s over and done with', 'Between the passengers and the way back, but in smaller letters and with a friendlier text', 'Behind the ticket, or out altogether'], answer: 2, explain: 'Ask only for what\'s needed now.' }
  ],
  project:
  {
    id: 'full-booking-p',
    title: 'The case, on one page',
    instructions: `<p>Sum up your work, as you'd tell it to Grace.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The problem, with a number and a person', placeholder: '...', rows: 4 }, { label: 'Three findings from the research, with evidence', placeholder: '...', rows: 4 }, { label: 'Three decisions, with "because"', placeholder: '...', rows: 4 }, { label: 'What the test changed', placeholder: '...', rows: 4 }, { label: 'What came out, and what you\'d do differently', placeholder: '...', rows: 4 }],
    checklist: ['Every decision has a finding that it\'s based on'],
    model: `<p><b>Problem:</b> 54 of 100 gave up. Marek stood there with two children and no hand free for a password.</p>
<p><b>Findings:</b> always the same trip (Leila, commuter); the account's in the way (Marek, guest, review); fear of the price (Henrik, student).</p>
<p><b>Decisions:</b> short cut, because regulars type in the same thing daily. No account before paying, because 3 out of 11 named it. Total always visible, because Bea does it like that.</p>
<p><b>Changed:</b> "Quick booking" became "The same as last time".</p>
<p><b>Result:</b> 71 of 100. Next time, I'd test the words earlier.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
