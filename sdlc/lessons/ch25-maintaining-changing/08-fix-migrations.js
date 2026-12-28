window.LESSONS.push({
  id: 'fix-migrations',
  title: 'Fix-it set: upgrades and moves in trouble',
  summary: 'Five moves that are about to forget somebody.',
  sections: [
    {
      heading: 'What always gets left behind',
      html: `
<p>Moving house, you find the box with the keys in the empty cellar. With software, it's the same: what gets lost isn't the large furniture. It's the list on Friday, the special price, the job that runs at night.</p>
<p>So draw it: on the left <b>what's in there now</b>, on the right <b>where it's going</b>. Whatever has no thread stays behind.</p>
`,
      tip: 'Let the oldest hand in the company look at your drawing. Ask just one question: "What happens here at the turn of the year?"'
    }
  ],
  exercises: [
    {
      id: 'fix-migrations-1',
      title: 'Ticket 1: the forgotten job',
      instructions: `<p>A town library moves to a new program. Link each old function with its new home. <b>One thing has no home: mark it.</b></p>`,
      kind: 'trace',
      cols: [['o', 'Old program'], ['n', 'New program']], can: ['link', 'mark'], question: 'What\'s being left behind?',
items: 'O1 | o | Lend and return | Every day\nO2 | o | Search the catalogue | Every day\nO3 | o | Reminders for overdue books | By email, in the morning\nO4 | o | At night: delete the lending history after 30 days | Nobody ever sees this job\nN1 | n | Desk | For the staff\nN2 | n | Search page | For everybody\nN3 | n | Messages | Email and text message',
      goals: [
      { t: 'Three functions have found their new home', f: function (s, h) { return (h.linked('O1','N1') && h.linked('O2','N2') && h.linked('O3','N3') && h.links === 3); } },
      { t: 'What nobody sees is marked', f: function (s, h) { return (h.marked.join() === 'O4'); } }
    ],
      ask: [
      { q: 'Why is this one dangerous?', options: [['Data protection: from now on, everybody\'s reading habits are kept for ever, and nobody notices', 'Invisible jobs are lost most often. Look at the timetable of the old server.'], ['Because it runs at night', 'That isn\'t what\'s bad about it.'], ['The disk will be full', 'In about 40 years.']], answer: 0 }
    ],
      solution: `link O1 N1
link O2 N2
link O3 N3
mark O4`
    },
    {
      id: 'fix-migrations-2',
      title: 'Ticket 2: the upgrade that pulls others along',
      instructions: `<p>A shop wants to get to the new version of its framework. Link each part with the <b>reason why it has to go along or not</b>. Mark the part that <b>stops</b> the upgrade.</p>`,
      kind: 'trace',
      cols: [['p', 'Parts'], ['r', 'What we found out']], can: ['link', 'mark'], question: 'Which part stops everything?',
items: 'P1 | p | Node.js 20 on the server | Runs, but its support has ended\nP2 | p | Package for the calendar | Last change: 2021\nP3 | p | Package for payments | Looked after well\nP4 | p | Own components, 84 of them | With tests\nR1 | r | Framework needs at least Node.js 22 | In its notes\nR2 | r | A tool changes the code by itself | 80 of 84 done\nR3 | r | New version is already there | Fits both\nR4 | r | Doesn\'t run with the new framework, and nobody answers | The question has been open for a year',
      goals: [
      { t: 'Each part has its finding', f: function (s, h) { return (h.linked('P1','R1') && h.linked('P2','R4') && h.linked('P3','R3') && h.linked('P4','R2') && h.links === 4); } },
      { t: 'The one that stops everything is marked', f: function (s, h) { return (h.marked.join() === 'P2'); } }
    ],
      ask: [
      { q: 'What comes first?', options: [['First Node.js, by itself. Then replace the calendar, still in the old framework. Only then the framework', 'One step at a time, live after each one.'], ['All on one Sunday', 'Then you won\'t know on Monday what it was.'], ['Upgrade the framework and see what breaks', 'You know already what breaks.']], answer: 0 }
    ],
      solution: `link P1 R1
link P2 R4
link P3 R3
link P4 R2
mark P2`
    },
    {
      id: 'fix-migrations-3',
      title: 'Ticket 3: columns on a journey',
      instructions: `<p>2,400 customers move into a new database. Somebody has drawn the threads quickly. <b>Two are wrong.</b> Cut them, and connect them correctly. Everything in the old table has to arrive, except for the field that nobody may keep.</p>`,
      kind: 'trace',
      cols: [['o', 'Old table'], ['n', 'New table']], can: ['link', 'mark'], question: 'Which old field mustn\'t come along?',
items: 'O1 | o | name | "Yilmaz, Selin"\nO2 | o | tel1 | Sometimes contains an email\nO3 | o | city | "Mill Lane 4, 12345 Oakham"\nO4 | o | since | 03/04/11\nO5 | o | card_no | Complete card number, from 2012!\nN1 | n | last name and first name | Two fields\nN2 | n | contact | Telephone or email, checked\nN3 | n | address | Street, code, place\nN4 | n | customer since | A real date',
links: 'O1 N2, O2 N1, O3 N3',
      goals: [
      { t: 'The two wrong threads are cut', f: function (s, h) { return (!h.linked('O1','N2') && !h.linked('O2','N1')); } },
      { t: 'All four allowed fields arrive in the right place', f: function (s, h) { return (h.linked('O1','N1') && h.linked('O2','N2') && h.linked('O3','N3') && h.linked('O4','N4')); } },
      { t: 'The field that mustn\'t come along is marked and has no thread', f: function (s, h) { return (h.marked.join() === 'O5' && h.links === 4); } }
    ],
      ask: [
      { q: '"03/04/11": 3 April or 4 March?', options: [['Look for a customer with 25/12 in there, and ask somebody who typed them in', '12/25 or 25/12 tells you the order. And perhaps it changed in 2015.'], ['3 April, obviously', 'Says the European.'], ['4 March, obviously', 'Says the American.']], answer: 0 }
    ],
      solution: `unlink O1 N2
unlink O2 N1
link O1 N1
link O2 N2
link O4 N4
mark O5`
    },
    {
      id: 'fix-migrations-4',
      title: 'Ticket 4: who still calls?',
      instructions: `<p>An old interface is going to be switched off on 1 June. Link everybody from the log with <b>what they need</b>. Mark the one that <b>nobody has spoken to yet</b>.</p>`,
      kind: 'trace',
      cols: [['c', 'Callers in the log'], ['w', 'What\'s been agreed']], can: ['link', 'mark'], question: 'Who\'ll have a bad 1 June?',
items: 'C1 | c | Own web page | 9,000 calls a day\nC2 | c | Phone app, version 1 | 40 calls a day\nC3 | c | "python-script/2.1" from an unknown address | Once a month, on the 1st, at 6:00\nC4 | c | Supplier Van Dijk | 200 a day\nW1 | w | Has been on the new interface since March | Rest: old copies in the cache\nW2 | w | Message in the app: "Please update", for three months | 40 old phones\nW3 | w | Letter with date, answer: "All right, in May" | Signed',
      goals: [
      { t: 'Three callers are looked after', f: function (s, h) { return (h.linked('C1','W1') && h.linked('C2','W2') && h.linked('C4','W3') && h.links === 3); } },
      { t: 'The unknown one is marked', f: function (s, h) { return (h.marked.join() === 'C3'); } }
    ],
      ask: [
      { q: 'Only one call a month. How do you find out who it is?', options: [['Switch it off for an hour on 1 May at 6:00, announced in the company, and see who calls', 'The scream test. It was the bookkeeper\'s monthly report.'], ['Wait until 1 June', 'Then 24 people get no salary.'], ['It isn\'t worth it for one call', 'On the 1st, at 6:00. That smells of salaries or invoices.']], answer: 0 }
    ],
      solution: `link C1 W1
link C2 W2
link C4 W3
mark C3`
    },
    {
      id: 'fix-migrations-5',
      title: 'Ticket 5: the great rewrite',
      instructions: `<p>A garden centre is rewriting everything: "We'll switch over on 1 January." Link the risks with the <b>slices</b> that would take the risk away, if you went wall by wall. Mark the slice that should come <b>first</b>.</p>`,
      kind: 'trace',
      cols: [['r', 'Risks of the big day'], ['s', 'Slices behind a door']], can: ['link', 'mark'], question: 'Which slice comes first?',
items: 'R1 | r | Till doesn\'t work on 2 January | 9 tills, sale\nR2 | r | Stock is wrong by thousands | Nobody has ever compared them\nR3 | r | Staff don\'t know the new pages | 60 people\nS1 | s | Stock: new list runs alongside, and is compared every night | Only read, nobody has to learn anything\nS2 | s | One till in the smallest branch, for four weeks | With the old one beside it\nS3 | s | New page for looking up prices, voluntary | People get to know it',
      goals: [
      { t: 'Every risk has a slice that takes it away', f: function (s, h) { return (h.linked('R1','S2') && h.linked('R2','S1') && h.linked('R3','S3') && h.links === 3); } },
      { t: 'The first slice shows the greatest unknown without bothering anybody', f: function (s, h) { return (h.marked.join() === 'S1'); } }
    ],
      ask: [
      { q: 'What do you do about 1 January?', options: [['Move it to 1 February', 'The same day with a different number.'], ['Keep it, everybody\'s working towards it', 'Towards the day with nine broken tills.'], ['Turn it into the day on which the first till runs', 'A small, honest day instead of a big one.']], answer: 2 }
    ],
      solution: `link R1 S2
link R2 S1
link R3 S3
mark S1`
    }
  ],
  quiz: [
    { q: 'What gets lost most often in a move?', options: ['The largest tables', 'Jobs that run at night, and things that happen only once a year', 'The logo'], answer: 1, explain: 'Nobody complains until it\'s too late.' },
    { q: 'In what order do you upgrade several parts?', options: ['All at once, then it\'s over', 'In alphabetical order', 'One at a time, live after each one, the part that blocks the others first'], answer: 2, explain: 'Then you always know what it was.' },
    { q: 'A field contains something that you may not keep. What happens to it during the move?', options: ['It doesn\'t come along, and it\'s deleted in the old place too', 'It gets a new name', 'It\'s moved and hidden'], answer: 0, explain: 'A move is the best moment for getting rid of old sins.' }
  ],
  project:
  {
    id: 'fix-migrations-p',
    title: 'Your moving list',
    instructions: `<p>Draw the map for a move of your own: a program, a phone, a flat.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s in there now? At least eight things, including invisible ones', placeholder: '...', rows: 4 }, { label: '2. Where does each one go?', placeholder: '...', rows: 4 }, { label: '3. What stays behind on purpose?', placeholder: '...', rows: 4 }, { label: '4. What happens only once a year?', placeholder: '...', rows: 4 }, { label: '5. Who looks over it who\'s been there for a long time?', placeholder: '...', rows: 4 }],
    checklist: ['Something that runs at night is on it', 'Something that happens only once a year is on it', 'Nothing without a thread is there by accident'],
    model: `<p><b>Now:</b> tools, members, loans, fees, reservations, the printed list, the backup, the sign on the door.</p>
<p><b>Where to:</b> all into the new program, except for the sign.</p>
<p><b>Stays behind:</b> loans from before 2020.</p>
<p><b>Once a year:</b> in January, the fees are set to "open". I nearly forgot that!</p>
<p><b>Looks over it:</b> Ana's predecessor, 79. He asked about the key for the shed.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
