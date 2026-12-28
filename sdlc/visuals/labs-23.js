/* Tools inside the lessons of chapter 23 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('clinic-pipeline', {
    kind: 'pipe',
    text: `<p><b>The goal:</b> no fault reaches the customers, a clean change is live in <b>25 minutes</b> at most. And the look at staging comes <i>after</i> installing on staging.</p>`,
    jobs: 'build | Build one package | 4 | broken | - | Once, with a number\ncheck | Format, types, unit tests | 3 | price | - | Fast\napi | Tests with a database | 5 | double | build | The seams\nscan | Look for known holes in libraries | 2 | hole | - | Somebody else\'s code\nstage | Install on staging | 3 | setting | build | The first time in a real place\nsmoke | Smoke test on staging | 2 | dead | stage | Is it alive?\nsix | Six ways in the browser | 9 | pay | stage | On staging\nmove | Try out the change to the tables | 4 | table | stage | With as many rows as in real life\nlive | Go live | 3 | LIVE | build | To the customers',
start: ['build', 'check', 'live'],
changes: 'c1 | New help text | -\nc2 | Price wrong | price\nc3 | Double booking | double\nc4 | Library with a known hole | hole\nc5 | Setting missing on the server | setting\nc6 | Paying is broken | pay\nc7 | Changing the table takes 40 minutes with real amounts | table\nc8 | Doesn\'t start | dead',
    goals: [
      { t: 'No fault reaches the customers', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'A clean change is live in 25 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 25); } },
      { t: 'Going live waits for staging, directly or through others', f: function (s, h) { return (h.has('stage') && ['smoke', 'six', 'move'].every(j => h.has(j) && h.needs('live').includes(j))); } }
    ],
    ask: [
      { q: 'c7: The new column was added in 0.1 seconds in the test. Why would it have taken 40 minutes live?', options: [['Databases don\'t like new columns', 'They don\'t mind, usually.'], ['The server is slower', 'Not 24,000 times.'], ['The test has 20 rows, real life has 300,000, and the table is locked in the meantime', 'That\'s why staging needs as many rows as real life.']], answer: 2 }
    ],
    hint: 'Everything that finds something has to be waited for. <code>live</code> waits for check, api, scan, smoke, six, move. Longest way: 4 + 3 + 9 + 3 = 19 minutes.',
    solution: `add api
add scan
add stage
add smoke
add six
add move
needs live check, api, scan, smoke, six, move`
  });

  DESK.lab('release-notes', {
    kind: 'doc',
    title: 'Plant Clinic 1.1, 24 May 2027',
facts: '<b>From the changelog</b><ul><li>feat(plants): list of own plants with photos (#455)</li><li>fix(photo): resize on device, upload time on Android 11 from 20 s to 4 s (#431)</li><li>fix(reminder): job ran at 03:00, now 17:00 the day before (#440)</li><li>refactor(payments): extract module (#461)</li><li>chore: upgrade Next.js (#463)</li><li>breaking: Android 10 no longer supported from 1 July (#470)</li></ul><b>Support:</b> clinic@fernandfield.example, Tue to Sat.',
parts: [
  { id: 'new', label: '1. What\'s new?', hint: 'What can I do now?', rows: 2, need: [[['plants'], 'The list of your own plants'], [{ not: ['feat', '#4', 'component', 'module'] }, 'No words from the workshop']] },
  { id: 'fix', label: '2. What\'s better?', hint: 'Two things that annoyed people', rows: 3, need: [[{ all: [['photo', 'pictures'], ['remind']] }, 'Photos and reminders'], [{ not: ['resize', 'job', 'cron', 'refactor', 'Next.js', '#4'] }, 'No words from the workshop']] },
  { id: 'care', label: '3. What do I have to do?', hint: 'Who\'s affected, from when, and what can they do?', rows: 3, need: [[['Android 10'], 'Who?'], [['1 July', 'July 1'], 'From when?'], [['web', 'browser', 'update', 'page'], 'What can they do?']] },
  { id: 'help', label: '4. Questions?', rows: 1, need: [[['@', 'clinic@'], 'An address']] }
],
check: ['Mr. Okafor would understand every sentence', 'What changes inside only isn\'t mentioned'],
    solution: `new: You can now see all your plants in one place, with the photos that you've sent us.
fix: Sending photos from older phones takes 4 seconds instead of 20. Reminders now arrive the evening before at 5 and no longer at 3 in the morning. Sorry about that!
care: If your phone has Android 10, the app will stop getting updates from 1 July. You can carry on booking on our web page.
help: Write to clinic@fernandfield.example, Tuesday to Saturday.`
  });

  DESK.lab('rejected-on-friday', {
    kind: 'sim',
    who: 'The release', meters: { days: ['Days in hand', 6, '', 0, 10], trust: ['Trust', 55] },
scenes: {
  a: { t: 'Friday, 16:10', p: '"Guideline 2.1: We were unable to sign in. Guideline 5.1.1: People who create an account must also be able to delete it in the app." Jonas is angry: "They haven\'t understood it!"', c: [
    { a: 'Write to them that they\'re wrong', e: 'days-3 trust-5', r: 'On Monday the answer comes: the same two points, politely.' },
    { a: 'Check both points calmly. First: did the tester have an account to sign in with?', e: 'days+0 trust+5', r: 'They hadn\'t. Your sign-in sends a link by email, and nobody had given the tester an address.' },
    { a: 'Submit the same version again, perhaps another person checks it', e: 'days-3', r: 'Another person. The same answer.' } ] },
  b: { t: 'Point one: signing in', p: 'How does a stranger in California get in?', c: [
    { a: 'A demo account with a fixed code, invented plants, and a note on how to get in', e: 'trust+10', r: 'Two hours of work. It\'s also handy for Rosa when she shows the app to somebody.' },
    { a: 'Send them Rosa\'s account', e: 'trust-25', r: 'With all the customers\' names. Hana notices it in the evening.' },
    { a: 'Switch off signing in for everybody for the test', e: 'trust-10 days-1', r: 'Then something else is tested than what goes out.' } ] },
  c: { t: 'Point two: deleting the account', p: 'So far, you have to write an email for that. Apple wants a button. Priya: "Two days, with all the photos and so on."', c: [
    { a: 'A button that opens an email', e: 'days-3', r: 'Rejected on Tuesday. It must be possible to start it in the app.' },
    { a: 'Build it properly: button, explanation, delete the photos, keep what the tax office wants', e: 'days-2 trust+15', r: 'It was in the requirements anyway. Somebody had put it off. Google wants the same thing.' },
    { a: 'Hide accounts altogether', e: 'days-3 trust-10', r: 'Then nobody can cancel a visit.' } ] },
  d: { t: 'Tuesday, 27 April: approved!', p: 'How do you release it?', c: [
    { a: 'For everybody, right now', e: 'trust-5', r: 'The web page isn\'t open until 3 May. First reviews: "Doesn\'t work." One star.' },
    { a: '"Release manually", then on 3 May at 8:00, together with the web page', e: 'trust+10', r: 'The button\'s ready. Rosa may press it.' },
    { a: 'Wait with it. Submit again on 2 May with more features', e: 'days-3 trust-10', r: 'In the store on 6 May, if everything goes well.' } ] },
  e: { t: '12 May: a fault in version 1.0.1', p: 'It\'s being rolled out step by step, 5% have it. For them, the app crashes when they turn the phone.', c: [
    { a: 'Take the app out of the store', e: 'trust-15', r: 'New customers can\'t find it any more. Whoever has the faulty version still has it.' },
    { a: 'Pause the rollout, turn off photo turning from the server, submit 1.0.2 and ask for a quick check', e: 'trust+15', r: '95% never noticed anything. 1.0.2 is there on Friday.' },
    { a: 'Let it run and hope', e: 'trust-20', r: '10% tomorrow, 20% the day after.' } ] },
  z: { t: 'In the evening', p: 'Rosa looks at the reviews.' }
},
ends: [[function (m) { return m.trust >= 95 && m.days >= 3; }, 'good', '4.7 stars, and you\'ve got a list for next time', 'You read the rejection like a bug report, not like an insult. And you were able to pause instead of panicking.'], [function (m) { return m.trust >= 60; }, 'mixed', 'It\'s in the store, but it was tight', 'Try again: what would have saved you the most days?'], [function () { return true; }, 'bad', 'One star, "doesn\'t work"', 'Try again. First ask what the tester saw.']],
    goals: [
      { t: 'Reach the end with 4.7 stars', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Check first, a demo account, a real button, release by hand on the day, pause instead of deleting.',
    solution: `2 1 2 2 2`
  });

  DESK.lab('release-tools-chooser', {
    kind: 'stack',
    text: `<p><b>What's fixed:</b> the code is on GitHub (Chapter 16). There's a web page, an app for iOS and Android, and a program for Windows, later also for the Mac.</p>`,
    from: 'release', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'every', t: 'Can build all of it: web, iOS, Android, Windows and Mac', no: { eas: 'Great for the phone app, but it doesn\'t pack the desk program.', fastlane: 'Helps with stores. It isn\'t a pipeline for the web page.' } },
  { id: 'team', t: 'Anybody in the team can release, also when Jonas is on holiday', no: { hand: 'Only he knows how, and only on his laptop.' } },
  { id: 'server', t: 'Nobody has to look after a server for it', no: { jenkins: 'Your own server, with plugins that want updating. More than four hours a month.' } }
],
weights: { easy: 0, near: 0, all: 0, calm: 0, cheap: 0 },
    goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Close to the code" is important (at least 4)', f: function (s, h) { return (h.weight('near') >= 4); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'gha' && h.why >= 8); } }
    ],
    ask: [
      { q: 'Does that mean EAS is out for good?', options: [['Yes, one tool only', 'Then you\'d rebuild what it can do by hand.'], ['Only if the fair is postponed', 'That has nothing to do with it.'], ['No, the pipeline can call it for the phone app: it knows the stores and keeps the certificates', '"One or the other" is often the wrong question.']], answer: 2 }
    ],
    solution: `out eas every
out fastlane every
out hand team
out jenkins server
weight easy 3
weight near 5
weight all 5
weight calm 5
weight cheap 2
pick gha
why text The code is there already, it has machines for all systems, and nobody looks after a server.`
  });
})();
