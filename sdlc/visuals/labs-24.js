/* Tools inside the lessons of chapter 24 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('saturday-9-pm', {
    kind: 'sim',
    who: 'The night', meters: { trust: ['Trust', 60], down: ['Minutes down', 0, '', 0, 240], calm: ['Calm', 60] },
scenes: {
  a: { t: '21:04', p: '"Bookings: 0 in 20 minutes. Normal: 9." You\'re at a birthday party.', c: [
    { a: 'It\'s Saturday evening, surely nobody\'s booking', e: 'down+90 trust-20', r: 'At 22:30, Hana calls. Her sister has tried to book.' },
    { a: 'Go outside, open the laptop, write: "I\'ve seen it, I\'m looking"', e: 'down+5 calm+10', r: 'Two people see that they don\'t have to do anything. That\'s worth a lot.' },
    { a: 'Call everybody: Jonas, Priya, Kofi, Mira', e: 'down+15 calm-20', r: 'Five people talk at the same time. Nobody looks.' } ] },
  b: { t: '21:12', p: 'The page opens. When booking: "Something went wrong". In the log: "column visits.voucher does not exist". At 20:45, Jonas brought a change live.', c: [
    { a: 'Read Jonas\'s code until you\'ve understood it', e: 'down+50', r: 'It\'s interesting. At 22:00 you\'ve found it. Nobody could book in the meantime.' },
    { a: 'Back to the version from this afternoon', e: 'down+6 calm+10', r: '21:18: the first booking. You still don\'t know why. That doesn\'t matter right now.' },
    { a: 'Quickly add the column by hand to the live database', e: 'down+20 calm-15', r: 'Slipped by a letter. Now the list of visits doesn\'t open either.' } ] },
  c: { t: '21:20', p: 'It\'s running again. 11 people saw the error. What now?', c: [
    { a: 'Back to the party, nobody needs to know', e: 'trust-15', r: 'On Monday, Rosa asks why Hana\'s sister couldn\'t book.' },
    { a: 'Five lines to Rosa and the team: what, from when to when, how many people, what\'s next', e: 'trust+20', r: 'Rosa: "Thanks. Good night!"' },
    { a: 'A long explanation of the database to Rosa', e: 'trust-5', r: 'She reads three lines and calls you, worried.' } ] },
  d: { t: '21:30', p: 'Jonas writes: "Oh no, that was me! I\'ll repair it now and bring it live again."', c: [
    { a: '"Yes, please, quickly!"', e: 'down+35 calm-10', r: '23:10. Repaired tiredly, tested barely, down again.' },
    { a: '"Leave it. It\'s running. Monday at 9, together, with a test. How\'s your evening?"', e: 'calm+15 trust+5', r: 'Jonas breathes out.' },
    { a: '"You\'re not bringing anything live any more"', e: 'calm-20 trust-10', r: 'From now on, everybody will hide their mistakes well.' } ] },
  e: { t: 'Monday, 9:00', p: 'What do you do so that it doesn\'t happen again?', c: [
    { a: 'New rule: nothing goes live after 18:00', e: 'trust+5', r: 'It would have broken at 17:55 as well.' },
    { a: 'The pipeline tries out the change to the tables on a copy, and going live waits for it', e: 'trust+15 calm+5', r: 'The next forgotten column stops at 14:20 on a Tuesday, and nobody notices anything.' },
    { a: 'Jonas promises to be more careful', e: 'trust-5', r: 'He was careful.' } ] },
  z: { t: 'The next Saturday', p: 'The phone stays silent.' }
},
ends: [[function (m) { return m.trust >= 95 && m.down <= 15; }, 'good', '11 minutes, and nobody was shouted at', 'Say it, go back, tell people, sleep, and on Monday close the gap in the pipeline instead of in Jonas.'], [function (m) { return m.trust >= 60; }, 'mixed', 'Survived, but it took a long time', 'Try again: when did you try to understand before you\'d helped?'], [function () { return true; }, 'bad', 'Rosa found out from Hana\'s sister', 'Try again. First sentence, first way back, then everything else.']],
    goals: [
      { t: 'Reach the end with 11 minutes', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Go outside and look, go back at once, tell people, leave it until Monday, change the pipeline.',
    solution: `2 2 2 2 2`
  });

  DESK.lab('fifty-messages', {
    kind: 'board',
    text: `<p>Click a card and set <code>cause</code>: <code>product</code> (we have to change something), <code>text</code> (the wording is misleading), <code>person</code> (needs personal help), or <code>other</code>. Then move the <b>three</b> that would save the most messages, and that aren't <code>other</code>, to <code>Change now</code>.</p>`,
    cards: `M-1 | "Where can I see when my visit is?" | task | - | Inbox | | count=14; text=It's in the email. In the app, you have to tap on the plant first.
M-2 | "I haven't got the email with the link" | task | - | Inbox | | count=9; text=In the spam folder. Our sender address is new and isn't confirmed yet.
M-3 | "What does 'slot held' mean?" | task | - | Inbox | | count=8; text=It means: 15 minutes to pay. Nobody understands it.
M-4 | "My fern died. Could I speak to Lena?" | task | - | Inbox | | count=1; text=A customer is sad.
M-5 | "Do you also sell bicycles?" | task | - | Inbox | | count=2; text=No.
M-6 | "The photo won't upload" | task | - | Inbox | | count=5; text=Always Android 11, always 20 seconds, then people give up.
M-7 | "Please in dark colours" | task | - | Inbox | | count=2; text=A wish.
M-8 | "I'd like to cancel, I'm in hospital" | task | - | Inbox | | count=1; text=It's 3 hours before the visit. According to the rule, no money back.
M-9 | "Why does it cost $25?" | task | - | Inbox | | count=6; text=The page says "from $25". People ask: what's added?
M-10 | "Thank you, great!" | task | - | Inbox | | count=2; text=Pass it on to the team.`,
    columns: 'Inbox | Change now:3 | Later', can: ['move', 'edit', 'order', 'search'], fields: [['cause', '?']], extra: ['cause', 'count'],
    goals: [
      { t: 'Three cards are in "Change now": the ones with the most messages', f: function (s, h) { return (h.in('Change now').slice().sort().join() === 'M-1,M-2,M-3'); } },
      { t: '"slot held" and "from $25" are a matter of words', f: function (s, h) { return (h.card('M-3').cause === 'text' && h.card('M-9').cause === 'text'); } },
      { t: 'The appointment that can\'t be found, the lost email and the photo are up to the product', f: function (s, h) { return (['M-1','M-2','M-6'].every(i => h.card(i).cause === 'product')); } },
      { t: 'The dead fern and the hospital need a person, not a feature', f: function (s, h) { return (h.card('M-4').cause === 'person' && h.card('M-8').cause === 'person'); } }
    ],
    ask: [
      { q: 'The three changes take two days. How many messages would they have saved in two weeks?', options: [['31 of 50', '14 + 9 + 8. That\'s more than a day of Hana\'s time, every two weeks.'], ['All 50', 'The sad ones and the nice ones will always come. That\'s good.'], ['3', 'Three cards, but more people.']], answer: 0 }
    ],
    hint: 'The number of messages is <code>count</code>. What\'s in the instructions but isn\'t found is up to the product.',
    solution: `set M-1 cause = product
set M-2 cause = product
set M-6 cause = product
set M-3 cause = text
set M-9 cause = text
set M-4 cause = person
set M-8 cause = person
move M-1 to Change now
move M-2 to Change now
move M-3 to Change now`
  });

  DESK.lab('operations-tools-chooser', {
    kind: 'stack',
    text: `<p><b>Decision 10</b> says: the watching must be done by another company than the host. And you have three programs (web, phone, desk) in TypeScript.</p>`,
    from: 'monitor', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'where', t: 'Shows for a fault: which version, which device, which line of the code', no: { ping: 'Only says: gone. Useful as an addition, for free.' } },
  { id: 'money', t: 'At most $50 a month, also after a bad week with many faults', no: { datadog: 'Very good, but you pay per machine and per amount. A bad week gets expensive.' } },
  { id: 'hours', t: 'Fits into Kofi\'s four hours a month', no: { own: 'Free, but it wants updates, disk space, and somebody who watches the watcher.' } }
],
weights: { easy: 0, all: 0, calm: 0, cheap: 0, free: 0 },
    goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Little to look after" gets at least 4', f: function (s, h) { return (h.weight('calm') >= 4); } },
      { t: 'Choose between the last two, with a reason of at least eight words', f: function (s, h) { return (['sentry', 'grafana'].includes(h.pick) && h.why >= 8); } }
    ],
    ask: [
      { q: 'The check from outside fell out. Do you do without it?', options: [['No, it\'s an addition: a second, tiny tool that calls if everything\'s gone', 'If the whole house is dark, the lamp inside doesn\'t help.'], ['Yes, one tool is enough', 'Who\'ll tell you that the page is gone, if the page itself was supposed to say so?'], ['Paul can look every minute', 'He\'s got customers.']], answer: 0 }
    ],
    solution: `out ping where
out datadog money
out own hours
weight easy 4
weight all 3
weight calm 5
weight cheap 5
weight free 2
pick sentry
why text Shows the line and the device for all three programs, and Kofi hardly has to look after it.`
  });
})();
