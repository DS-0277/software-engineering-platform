/* Tools inside the lessons of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('rewrite-six', {
    kind: 'doc',
    title: 'Six repairs',
facts: '<b>What Noor found out</b><ul><li>Customers wait at most <b>2 seconds</b> before they put the phone away.</li><li>Photos can be up to <b>20 MB</b>.</li><li>Lena answers within <b>one working day</b>.</li><li>Cancelling is free until <b>24 hours</b> before the visit.</li><li>Paul never uses the mouse while he\'s on the phone.</li></ul>',
parts: [
  { id: 'a', label: '1. "The page must be fast."', hint: 'The page ... within ...', rows: 2, need: [[{ number: true }, 'A number'], [['second'], 'A unit'], [{ not: ['fast', 'quick', 'quickly'] }, 'Without "fast"']] },
  { id: 'b', label: '2. "The system should support large photos if possible."', hint: 'The system accepts ...', rows: 2, need: [[{ all: ['20'] }, 'How large'], [{ not: ['if possible', 'should', 'large'] }, 'Without "should", "if possible" and "large"']] },
  { id: 'c', label: '3. "The customer gets an answer and can book and is reminded." Write only the first of the three', hint: 'One idea', rows: 2, need: [[['one working day', '1 working day'], 'By when'], [{ not: ['book', 'reminded', 'reminder'] }, 'Only one of the three ideas'], [{ max: 25 }, 'At most 25 words']] },
  { id: 'd', label: '4. "There\'s a big red button for cancelling."', hint: 'What must be possible?', rows: 2, need: [[['cancel'], 'What the customer can do'], [{ all: ['24'] }, 'Until when it\'s free'], [{ not: ['button', 'red', 'big'] }, 'Without the look']] },
  { id: 'e', label: '5. "The front desk program is user-friendly."', hint: 'What would you see Paul do?', rows: 2, need: [[['keyboard', 'keys', 'without a mouse', 'without the mouse'], 'What Paul told us'], [{ not: ['user-friendly', 'easy', 'simple', 'intuitive'] }, 'Without "user-friendly"']] },
  { id: 'f', label: '6. "Bookings are usually not taken twice."', hint: 'Usually?', rows: 2, need: [[{ not: ['usually', 'normally', 'mostly', 'should'] }, 'Without "usually"'], [['two', 'same time', 'twice', 'at most one', 'only one'], 'What must never happen']] }
],
    solution: `a: The start page appears within 2 seconds on a normal phone network.
b: The system accepts photos of up to 20 MB.
c: A customer receives an answer to a photo within one working day.
d: A customer can cancel a visit for free until 24 hours before it begins.
e: Paul can enter a booking with the keyboard alone, from the name to the label.
f: The system never gives the same time to two bookings.`
  });

  DESK.lab('draw-the-line', {
    kind: 'board',
    text: `<p>Every card has a <b>value</b> for the goal from the brief (fewer lost calls, fewer wrong bookings). Some need another card first: click a card to read it. Use "Plan" to put it into the first version.</p>`,
    cards: `C-1 | Customer sends a photo | story | 5 | Backlog | | value=9; needs=
C-2 | Lena answers a photo | story | 5 | Backlog | | value=9; needs=C-1
C-3 | Show free times and book one | story | 8 | Backlog | | value=9; needs=
C-4 | Paul enters and moves bookings at the desk | story | 8 | Backlog | | value=8; needs=C-3
C-5 | Pay by card | story | 5 | Backlog | | value=5; needs=C-3
C-6 | Cancel without a call | story | 3 | Backlog | | value=7; needs=C-3
C-7 | Reminder one day before | story | 3 | Backlog | | value=6; needs=C-3
C-8 | Chat with Lena | story | 13 | Backlog | | value=4; needs=C-2
C-9 | AI recognises diseases | story | 21 | Backlog | | value=3; needs=C-1
C-10 | Shop with special offers | story | 13 | Backlog | | value=1; needs=
C-11 | Customer chooses the colours of the app | story | 5 | Backlog | | value=1; needs=
C-12 | Desk works on without internet | story | 8 | Backlog | | value=6; needs=C-4`,
    view: 'backlog', can: ['plan', 'order', 'edit', 'search'], sprint: { name: 'First version', capacity: 40 }, extra: ['value', 'needs'], fields: [['value', ''], ['needs', '']],
    goals: [
      { t: 'At most 40 points in the first version', f: function (s, h) { return (h.load <= 40 && h.planned.length >= 5); } },
      { t: 'Photo, answer and booking are in it', f: function (s, h) { return (['C-1','C-2','C-3'].every(c => h.planned.includes(c))); } },
      { t: 'No card is in without the one that it needs', f: function (s, h) { return (h.planned.length > 4 && h.planned.every(id => { const n = h.card(id).needs; return !n || h.planned.includes(n); })); } },
      { t: 'The value of all planned cards is at least 48', f: function (s, h) { return (h.planned.reduce((a, id) => a + h.card(id).value, 0) >= 48); } }
    ],
    ask: [
      { q: 'Paying by card brings 5, the reminder 6. The payment costs 5 points, the reminder 3. Two cards don\'t fit any more. What do you do about paying?', options: [['Leave a card out on purpose, say so, and say how it\'s solved until then: "For the first weeks, people pay at the desk"', 'Leaving out is fine, if there\'s a way for the time in between.'], ['Put everything in and hope', '40 points are 40 points.'], ['Leave it out and don\'t mention it', 'Rosa will ask on the first day.']], answer: 0 }
    ],
    hint: 'Photo, answer, booking, desk: 26 points. Then look for the most value per point.',
    solution: `plan C-1, C-2, C-3, C-4, C-6, C-7, C-12`
  });

  DESK.lab('what-does-it-touch', {
    kind: 'trace',
    cols: [['need', 'Needs'], ['design', 'Design'], ['code', 'Code'], ['test', 'Tests']],
question: '<b>The change:</b> a visit lasts 30 minutes instead of 20. That\'s need <b>N2</b>. First follow the threads. Then switch to "Mark" and mark everything in design, code and tests that hangs on N2.',
can: ['link', 'mark'],
items: 'N1 | need | Send a photo\nN2 | need | A visit lasts 20 minutes\nN3 | need | Pay by card\nN4 | need | Reminder one day before\nD1 | design | Photo screen\nD2 | design | Calendar with free times\nD3 | design | Payment screen\nD4 | design | Text of the reminder\nC1 | code | photos\nC2 | code | freeTimes\nC3 | code | deskCalendar\nC4 | code | payments\nC5 | code | reminders\nT1 | test | Photo of 20 MB arrives\nT2 | test | No time is given twice\nT3 | test | At most 14 visits a day\nT4 | test | Desk shows the right end time\nT5 | test | Card is refused\nT6 | test | Reminder comes on time',
links: 'N1 D1, D1 C1, C1 T1, N2 D2, D2 C2, D2 C3, C2 T2, C2 T3, C3 T4, N3 D3, D3 C4, C4 T5, N4 D4, D4 C5',
    goals: [
      { t: 'Mark everything that hangs on N2, and nothing else', f: function (s, h) { return (h.marked.filter(x => x !== 'N2').join() === h.reach('N2').join()); } },
      { t: 'One need reaches no test. Which test would you write? Tie T6 to the right code', f: function (s, h) { return (h.linked('C5', 'T6')); } }
    ],
    ask: [
      { q: 'What does the map tell you about the reminder (N4)?', options: [['That it\'s finished', 'Look at the last column.'], ['That it was built, but nobody tests it', 'A gap in the last column. Without the map nobody would have noticed.'], ['That it isn\'t needed', 'It has a need, a design and code.']], answer: 1 }
    ],
    hint: 'Click N2 in "Follow and link": everything that hangs on it stays bright. For the second goal, click C5 and then T6.',
    solution: `mark D2, C2, C3, T2, T3, T4
link C5 T6`
  });

  DESK.lab('a-home-for-requirements', {
    kind: 'stack',
    crits: [['work', 'Close to the work', 'Can you see who\'s doing it?'], ['read', 'Whole picture', 'Can somebody new read it in one go?'], ['client', 'Easy for the client', 'Can Rosa open and understand it?'], ['hist', 'History', 'Who changed what, when?'], ['care', 'Little to look after', '']],
options: [
  { id: 'tickets', n: 'Tickets only', note: 'Every rule in a ticket', s: { work: 5, read: 1, client: 2, hist: 4, care: 4 } },
  { id: 'doc', n: 'One shared document', note: 'Google Docs or Word', s: { work: 1, read: 5, client: 5, hist: 3, care: 3 } },
  { id: 'wiki', n: 'Wiki', note: 'Pages with links to tickets', s: { work: 3, read: 4, client: 3, hist: 4, care: 2 } },
  { id: 'git', n: 'Markdown files in Git', note: 'Beside the code', s: { work: 4, read: 4, client: 1, hist: 5, care: 4 } },
  { id: 'both', n: 'One page for the picture, tickets for the work', note: 'The page holds the rules, tickets point to it', s: { work: 5, read: 4, client: 4, hist: 4, care: 3 } }
],
needs: [{ id: 'rosa', t: 'Rosa and Lena can read and comment without learning a new tool', no: { git: 'Rosa has never heard of Git, and doesn\'t have to. For a team without outsiders it would be a very good choice.' }, yes: { tickets: 'They can open a ticket by link. Reading 80 of them is another matter, that\'s for the weighing.' } }],
can: ['out', 'weight', 'pick'], weights: { work: 0, read: 0, client: 0, hist: 0, care: 0 }, why: 'What do you choose, and what stands only there?',
    goals: [
      { t: 'Rule out what the client can\'t use', f: function (s, h) { return (h.needsDone); } },
      { t: 'Being close to the work and the whole picture both get at least 3', f: function (s, h) { return (h.weight('work') >= 3 && h.weight('read') >= 3); } },
      { t: 'Pick one and say in at least eight words why', f: function (s, h) { return (h.needsDone && h.pick && h.why >= 8); } }
    ],
    hint: 'One of them asks the client to learn Git.',
    solution: `out git rosa
weight work 4
weight read 4
weight client 3
weight hist 2
weight care 2
pick both
why One page holds the rules and Rosa can read it, tickets hold the work and point to the page.`
  });
})();
