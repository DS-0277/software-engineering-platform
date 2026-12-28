window.LESSONS.push({
  id: 'fix-releases',
  title: 'Fix-it set: releases about to go wrong',
  summary: 'Five pipelines, five accidents waiting to happen.',
  sections: [
    {
      heading: 'First ask: what would the customer notice?',
      html: `
<p>All five pipelines are green at the moment. That's what makes them dangerous. Send the changes through, look at what slips by, and repair it with as few changes as possible.</p>
`,
      tip: 'Whenever something slips through, ask two things: which job could have found it, and does going live wait for that job? Usually it\'s the second one.'
    }
  ],
  exercises: [
    {
      id: 'fix-releases-1',
      title: 'Ticket 1: built twice',
      instructions: `<p>A web shop. It's tested carefully, and then <b>built once more</b> for the customers. On Tuesday, a library had a new version between the two builds. Make sure that what was tested goes out, in 20 minutes at most.</p>`,
      kind: 'pipe',
      jobs: 'build | Build one package | 4 | broken | - | Has a number\ntest | Test this package | 6 | price, drift | build | Exactly this one\nagain | Build again for live | 4 | - | test | From "the same" code\nliveb | Go live with the second build | 2 | LIVE | again | Nobody has tested it\nlivea | Go live with the tested package | 2 | LIVE | test | Exactly this one',
start: ['build', 'again', 'liveb'],
changes: 'c1 | New text | -\nc2 | Price wrong | price\nc3 | Library changed between the builds | drift\nc4 | Doesn\'t build | broken',
      goals: [
      { t: 'Nothing slips through', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'The tested package goes out, and nothing\'s built a second time', f: function (s, h) { return (h.has('livea') && !h.has('again') && !h.has('liveb')); } },
      { t: 'Live in 20 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 20); } }
    ],
      ask: [
      { q: 'What\'s the simplest proof that the same thing is running live as on staging?', options: [['Jonas remembers it', 'Until his holiday.'], ['Both show the same number of the package', 'Build once, carry it along.'], ['Both look the same', 'So did Tuesday.']], answer: 1 }
    ],
      solution: `remove again
remove liveb
add test
add livea`
    },
    {
      id: 'fix-releases-2',
      title: 'Ticket 2: the app without a staircase',
      instructions: `<p>A phone app goes to all 40,000 users at once. In March, a crash on old phones hit all of them. The team can also send it to its own testers first, and to 1 of 100 users. Build a staircase. It may take <b>three days</b> (here: 4,400 minutes), but not longer.</p>`,
      kind: 'pipe',
      jobs: 'build | Build and sign | 25 | broken | - | For both stores\nauto | Automatic tests on six phones | 30 | pay | build | In a device farm\nown | A day with your own people | 1440 | odd | build | 25 colleagues with private phones\nreview | Check by the store | 1440 | rule | build | Often a day, sometimes longer\none | To 1 of 100 users for a day | 1440 | old | review | Look at crashes, then go on\nall | To everybody | 10 | LIVE | review | 40,000 phones',
start: ['build', 'review', 'all'],
changes: 'c1 | New colour | -\nc2 | Paying broken | pay\nc3 | Deleting the account is missing | rule\nc4 | Strange word on the button | odd\nc5 | Crash on old phones | old\nc6 | Can\'t be built | broken',
      goals: [
      { t: 'Nothing gets to all 40,000', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'A clean version is with everybody after three days at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 4400); } }
    ],
      ask: [
      { q: 'The crash on old phones still hits 400 people. Is that a failure?', options: [['No, it\'s 1 of 100 instead of everybody, and you can halt it', 'That\'s what the staircase is for.'], ['It doesn\'t matter, they\'re only old phones', 'They belong to people.'], ['Yes, it should be zero', 'Then you\'d need every phone in the world beforehand.']], answer: 0 }
    ],
      hint: 'The colleagues can try it while the store checks. Then 1 of 100. <code>all</code> has to wait for auto, own and one.',
      solution: `add auto
add own
add one
needs all auto, own, one`
    },
    {
      id: 'fix-releases-3',
      title: 'Ticket 3: the desk program with a blue warning',
      instructions: `<p>A program for dentists. For 40 minutes of waiting, everything's tested, but after the last update, 200 practices saw "unknown publisher", and in 12 of them it wouldn't start, because the old database wasn't understood. Repair it. At most <b>60 minutes</b>.</p>`,
      kind: 'pipe',
      jobs: 'build | Build for Windows | 12 | broken | - | One installer\nunit | Unit tests | 3 | price | - | Fast\nsign | Sign it | 2 | - | build | With the certificate\ncheck | Check the signature on a fresh Windows | 6 | unsigned | sign | As a customer sees it\nupold | Update from the oldest version still in use | 14 | olddata | sign | With an old database\nupnew | Update from the last version | 14 | - | sign | Hardly ever finds anything\nlive | Offer the update | 2 | LIVE | build, unit | To 200 practices',
start: ['build', 'unit', 'upnew', 'sign', 'live'],
changes: 'c1 | New icon | -\nc2 | Bill wrong | price\nc3 | Certificate has run out | unsigned\nc4 | Old database isn\'t understood | olddata\nc5 | Doesn\'t build | broken',
      goals: [
      { t: 'Nothing slips through', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'Offered after 60 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 60); } },
      { t: 'The job that hardly ever finds anything is gone', f: function (s, h) { return (h.escaped.length === 0 && !h.has('upnew')); } }
    ],
      ask: [
      { q: 'Why test the update from the oldest version?', options: [['Some practices skip versions, and then three changes to the database come at once', 'The holidays, a switched-off computer, a "later" too many.'], ['Because old versions are better', 'That\'s what people sometimes say.'], ['Out of respect', 'That\'s nice, but no.']], answer: 0 }
    ],
      solution: `remove upnew
add check
add upold
needs live unit, check, upold`
    },
    {
      id: 'fix-releases-4',
      title: 'Ticket 4: too careful',
      instructions: `<p>A small web page for a sports club. A new date for the training takes <b>four hours</b> until it's live, because of a sign-off by the board. So people change it directly on the server at night. Make the official way faster than the forbidden one: <b>15 minutes</b> at most, and still nothing may slip through.</p>`,
      kind: 'pipe',
      jobs: 'build | Build | 3 | broken | - | One package\nlinks | Check links and words | 2 | link | - | "Trainig"\nsee | Page for looking at, for the person who wrote it | 5 | content | build | An address just for this change\nboard | Sign-off by the board | 240 | content | build | Meets on Thursdays\nlook | Compare pictures | 4 | look | build | Has something moved?\nlive | Go live | 1 | LIVE | build, board | To the members',
start: ['build', 'board', 'live'],
changes: 'c1 | New training time | -\nc2 | Dead link | link\nc3 | Wrong hall | content\nc4 | Table runs off the page | look\nc5 | Doesn\'t build | broken',
      goals: [
      { t: 'Nothing slips through', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'Live in 15 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 15); } }
    ],
      ask: [
      { q: 'What do you tell the board?', options: [['Nothing, it\'s better like that', 'They\'ll notice, and then they\'ll want it back.'], ['"You decide on the rules, the person who knows the date checks the date. And every change can be undone in one minute."', 'Trust with a net.'], ['"You\'re too slow"', 'True. And no help at all.']], answer: 1 }
    ],
      solution: `remove board
add links
add see
add look
needs live build, links, see, look`
    },
    {
      id: 'fix-releases-5',
      title: 'Ticket 5: the table on Saturday',
      instructions: `<p>Tickets for a theatre. On Saturday, a change to the database locked the table with the seats for 35 minutes, in the middle of the sale. In the test, it had taken no time at all. And afterwards, the old version didn't start any more. Close both gaps, in <b>40 minutes</b> at most.</p>`,
      kind: 'pipe',
      jobs: 'build | Build | 4 | broken | - | One package\nunit | Unit tests | 2 | price | - | Fast\nsmall | Change to the tables, with 20 rows | 1 | typo | build | Is it correct at all?\nbig | Change to the tables, with 2 million rows | 15 | lock | build | How long, and what\'s locked?\nback | Start the old version with the new tables | 6 | noway | small | Is there a way back?\nlive | Go live | 3 | LIVE | build, unit, small | To the audience',
start: ['build', 'unit', 'small', 'live'],
changes: 'c1 | New picture | -\nc2 | Price wrong | price\nc3 | Slip in the change to the table | typo\nc4 | Locks the seats for 35 minutes | lock\nc5 | Old version doesn\'t start afterwards | noway\nc6 | Doesn\'t build | broken',
      goals: [
      { t: 'Nothing slips through', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'Live in 40 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 40); } }
    ],
      ask: [
      { q: 'And when should it go live?', options: [['On Saturday at 7 in the evening, that\'s when everybody\'s there', 'Everybody except the ticket sellers\' good mood.'], ['On Tuesday morning, when hardly anybody buys and everybody\'s in the office', 'Tests make it less likely. A quiet hour makes it harmless.'], ['Never again on any day', 'Then the next change will be ten times as big.']], answer: 1 }
    ],
      solution: `add big
add back
needs live unit, big, back`
    }
  ],
  quiz: [
    { q: 'A job finds the fault, but it goes live anyway. What\'s wrong?', options: ['Going live doesn\'t wait for that job', 'The job is too slow', 'The fault is too small'], answer: 0, explain: 'The most common gap of all.' },
    { q: 'People go around the pipeline. What does that usually tell you?', options: ['They\'re lazy', 'The official way is too slow or too tedious', 'The pipeline is too friendly'], answer: 1, explain: 'Make the right way the easiest one.' },
    { q: 'What do you do with a job that hasn\'t found anything for a year?', options: ['Keep it, you never know', 'Move it to the beginning', 'Check whether it still could find anything, and otherwise remove it'], answer: 2, explain: 'Every minute is paid for by everybody, every day.' }
  ],
  project:
  {
    id: 'fix-releases-p',
    title: 'The accident that hasn\'t happened yet',
    instructions: `<p>Look at your own way of releasing as if it were ticket 6.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your jobs, or your steps by hand', placeholder: '...', rows: 4 }, { label: '2. Which fault would slip through today?', placeholder: '...', rows: 4 }, { label: '3. Which step could find it, and does going live wait for that step?', placeholder: '...', rows: 4 }, { label: '4. Which step hardly ever finds anything?', placeholder: '...', rows: 4 }, { label: '5. What will you change this week?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve thought of a fault that could really happen', 'I\'ve changed exactly one thing', 'It hasn\'t got slower than people can stand'],
    model: `<p><b>Steps:</b> test, copy, start, look.</p>
<p><b>Would slip through:</b> I forget to copy one file. It's happened.</p>
<p><b>Step:</b> compare the number of files. Copying waits for it.</p>
<p><b>Hardly ever finds anything:</b> reading through the entire list by eye.</p>
<p><b>This week:</b> a small script that copies and counts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
