window.LESSONS.push({
  id: 'fix-requirements',
  title: 'Fix-it set: requirements',
  summary: 'Five sets of requirements that would fail.',
  sections: [
    {
      heading: 'Five tickets from the inbox',
      html: `
<p>Little Oak checks requirements for other companies too. On your desk are five cases. Each one looks fine at first sight, and each would have cost somebody a summer.</p>
<p>How to go about it: <b>read as if you were Elif.</b> Which two people would understand it differently? What's the border? Which kind is missing? And is there a solution where a need should stand?</p>
`,
      tip: 'Before you repair a requirement, ask what it was meant for. A well-written sentence about the wrong thing is still wrong.'
    }
  ],
  exercises: [
    {
      id: 'fix-requirements-1',
      title: 'Ticket 1: the gym',
      instructions: `<p>A gym wants an online course list. Repair its two sentences. The notes are on the left.</p>`,
      kind: 'doc',
      title: 'Course list',
facts: '<p><b>Written:</b> "Members can book quickly. Courses shouldn\'t be too full."</p><p><b>On the phone they said:</b> "A course has <b>16</b> places. After that there\'s a <b>waiting list</b>. People book on the tram, that takes them <b>under a minute</b>, or they give up."</p>',
parts: [
  { id: 'a', label: 'Booking', hint: 'A member can ... within ...', rows: 2, need: [[['minute', '60 seconds'], 'The time'], [{ not: ['quickly', 'quick', 'fast', 'easily'] }, 'Without "quickly"']] },
  { id: 'b', label: 'When it\'s full', hint: 'At the 17th booking ...', rows: 2, need: [[{ all: [['16', '17']] }, 'The border'], [['waiting list'], 'What happens then'], [{ not: ["shouldn't", 'should', 'too full'] }, 'Without "should"']] }
],
      solution: `a: A member can book a course on a phone in under one minute.
b: A course has 16 places. The 17th booking goes onto the waiting list.`
    },
    {
      id: 'fix-requirements-2',
      title: 'Ticket 2: the solution in disguise',
      instructions: `<p>A museum writes: "We need a blockchain for the tickets." In the talk it turned out what it's about.</p>`,
      kind: 'doc',
      title: 'Tickets for the museum',
facts: '<p>"Last year <b>140 tickets were copied</b> and used twice. The people at the entrance only look at the paper. The queue on Sundays is already long, more than <b>5 seconds</b> per person isn\'t possible."</p>',
parts: [
  { id: 'need', label: 'What is needed?', hint: 'Every ticket ...', rows: 2, need: [[['once', 'one time', 'second time', 'twice'], 'A ticket counts once'], [{ not: ['blockchain', 'database', 'app', 'qr'] }, 'No technology']] },
  { id: 'how', label: 'How well?', hint: 'Checking one ticket ...', rows: 2, need: [[{ all: [['5', 'five']] }, 'The number'], [['second'], 'The unit']] },
  { id: 'case', label: 'And if not?', hint: 'What if a ticket is shown the second time?', rows: 2, need: [[{ min: 6 }, 'What the person at the entrance sees and does']] }
],
      solution: `need: Every ticket lets one person in once. Whoever shows it a second time is noticed at the entrance.
how: Checking one ticket takes at most 5 seconds.
case: The person at the entrance sees that and when the ticket was used, and can sell a new one or call somebody.`
    },
    {
      id: 'fix-requirements-3',
      title: 'Ticket 3: the lost thread',
      instructions: `<p>A delivery service has five needs. Something is built that nobody has asked for, and something is asked for that nobody has built. <b>Mark</b> both: the need without code, and the code without a need. Then <b>tie</b> the test T4 to the code that has none.</p>`,
      kind: 'trace',
      cols: [['need', 'Needs'], ['code', 'Code'], ['test', 'Tests']], can: ['mark', 'link'],
items: 'N1 | need | Choose a delivery day\nN2 | need | Follow the parcel\nN3 | need | Leave it with a neighbour\nN4 | need | Give the money back when it\'s late\nN5 | need | Rate the driver\nC1 | code | dayPicker\nC2 | code | tracking\nC3 | code | neighbour\nC4 | code | rating\nC5 | code | weatherWidget\nT1 | test | Day in the past is refused\nT2 | test | Position is not older than 5 minutes\nT3 | test | Rating 0 is refused\nT4 | test | Neighbour gets a message',
links: 'N1 C1, N2 C2, N3 C3, N5 C4, C1 T1, C2 T2, C4 T3',
      goals: [
      { t: 'Mark the need that nobody has built, and the code that nobody needs', f: function (s, h) { return (h.marked.join() === 'C5,N4'); } },
      { t: 'Tie T4 to the right code', f: function (s, h) { return (h.linked('C3', 'T4')); } }
    ],
      hint: 'Look for boxes from which no thread leads to the next column.',
      solution: `mark N4, C5
link C3 T4`
    },
    {
      id: 'fix-requirements-4',
      title: 'Ticket 4: the ninth of March',
      instructions: `<p>A school wants to lend laptops. "Students may borrow one laptop for two weeks." On 9 March, 40 of them are missing. Add what was missing.</p>`,
      kind: 'doc',
      title: 'Lending laptops',
facts: '<p><b>What nobody had written down:</b></p><ul><li>May it be extended? "Once, by <b>one week</b>."</li><li>What if somebody doesn\'t bring it back? "A <b>reminder</b> after one day, after <b>7 days</b> a call to the parents."</li><li>What if it\'s broken? "Then please <b>say so right away</b>, nobody has to pay for that."</li></ul>',
parts: [
  { id: 'ext', label: 'Extending', hint: 'How often, how long?', rows: 2, need: [[['once', 'one time'], 'How often'], [['one week', '1 week', '7 days'], 'How long']] },
  { id: 'late', label: 'Too late', hint: 'What happens when?', rows: 2, need: [[['reminder'], 'First step'], [{ all: [['7', 'seven', 'one week']] }, 'When the second step comes'], [['parents'], 'And who is told']] },
  { id: 'broken', label: 'Broken', hint: 'What does the student do?', rows: 2, need: [[{ min: 6 }, 'What the student does, and what it means for them']] }
],
      solution: `ext: A loan can be extended once, by one week.
late: One day after the date, the student gets a reminder. After 7 days, the school calls the parents.
broken: The student reports a broken laptop at once. They don't have to pay for it.`
    },
    {
      id: 'fix-requirements-5',
      title: 'Ticket 5: everything is a must',
      instructions: `<p>A bakery wants an app for pre-orders. All ten cards are marked "must", and only 20 points fit in before Easter. The goal: <b>fewer unsold rolls</b>. Plan the first version, and change the priority of everything else to <code>later</code>. Click a card to change its field.</p>`,
      kind: 'board',
      cards: `B-1 | Order rolls for tomorrow | story | 5 | Backlog | | prio=must
B-2 | Baker sees the total for tomorrow | story | 5 | Backlog | | prio=must
B-3 | Order until 8 pm | story | 2 | Backlog | | prio=must
B-4 | Collect points | story | 8 | Backlog | | prio=must
B-5 | Show the day's special | story | 3 | Backlog | | prio=must
B-6 | Pay at the counter with a number | story | 3 | Backlog | | prio=must
B-7 | Invite friends | story | 5 | Backlog | | prio=must
B-8 | Film about the bakery | story | 3 | Backlog | | prio=must
B-9 | Dark colours for the evening | story | 2 | Backlog | | prio=must
B-10 | Baker can stop orders when the oven is broken | story | 3 | Backlog | | prio=must`,
      view: 'backlog', can: ['plan', 'order', 'edit', 'search'], sprint: { name: 'Until Easter', capacity: 20 }, extra: ['prio'], fields: [['prio', '']],
      goals: [
      { t: 'Ordering, the total for the baker, the time limit and collecting are planned', f: function (s, h) { return (['B-1','B-2','B-3','B-6'].every(c => h.planned.includes(c))); } },
      { t: 'At most 20 points, and somebody has thought of the broken oven', f: function (s, h) { return (h.load <= 20 && h.planned.includes('B-10')); } },
      { t: 'Nothing outside the plan is a must any more', f: function (s, h) { return (h.planned.length > 0 && ['B-1','B-2','B-3','B-4','B-5','B-6','B-7','B-8','B-9','B-10'].every(c => h.planned.includes(c) || h.card(c).prio !== 'must')); } }
    ],
      hint: '5 + 5 + 2 + 3 + 3 = 18 points. The rest gets prio later.',
      solution: `plan B-1, B-2, B-3, B-6, B-10
set B-4 prio = later
set B-5 prio = later
set B-7 prio = later
set B-8 prio = later
set B-9 prio = later`
    }
  ],
  quiz: [
    { q: '"We need a blockchain for the tickets." What do you do first?', options: ['Look for a blockchain', 'Ask what happened that made them think of it', 'Refuse'], answer: 1, explain: '140 copied tickets: that\'s the need.' },
    { q: 'A set of requirements has only sunny paths. What\'s the danger?', options: ['The exceptions are then decided by whoever happens to write the code', 'None', 'The document gets too short'], answer: 0, explain: 'Or by a student with 40 missing laptops.' },
    { q: 'All ten cards are "must". What does that tell you?', options: ['The project is very important', 'Ten things have to be built', 'Nobody has decided yet'], answer: 2, explain: 'If everything is a must, the date decides what\'s missing.' }
  ],
  project:
  {
    id: 'fix-requirements-p',
    title: 'Your checklist',
    instructions: `<p>Make your own checklist out of these five tickets. You'll use it in the capstone project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Six questions that you put to every requirement', placeholder: '...', rows: 4 }, { label: '2. Which of the five faults do you make yourself?', placeholder: '...', rows: 4 }, { label: '3. How will somebody else use your list?', placeholder: '...', rows: 4 }],
    checklist: ['Every question can be answered with yes or no', 'It fits on a small card', 'There\'s one question about "And if not?"'],
    model: `<ol><li>Is there exactly one idea in it?</li><li>Can I say how I'd show that it isn't fulfilled?</li><li>Does it say what, not how?</li><li>Is the border decided (exactly 24 hours, the 17th person)?</li><li>Is there an answer to "And if not?"</li><li>Do I know what it's for?</li></ol>
<p><b>My own fault:</b> number 3. I always see the screen in front of me and describe that.</p>
<p><b>Others:</b> I hang it beside the board, and in every review one person holds the card.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
