/* Tools inside the lessons of chapter 19 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('sentence-to-test', {
    kind: 'code',
    text: `<p>In <code>cancel.feature.js</code> there are two scenarios. The second one is red: there's no step for its last line. Write the step in <code>steps.js</code>, and then add a <b>third scenario</b>: the clinic cancels one hour before, and Karim gets everything back.</p>`,
    files: {
      'cancel.feature.js': `feature(\`
Scenario: Cancelling in good time
  Given a paid visit in 25 hours
  When Karim cancels
  Then Karim gets $25 back

Scenario: Cancelling too late
  Given a paid visit in 3 hours
  When Karim cancels
  Then Karim gets nothing back
\`);`,
      'steps.js': `step(/^a paid visit in (\\d+) hours?$/, (world, hours) => {
  world.visit = { paid: true, hoursLeft: Number(hours) };
});

step(/^Karim cancels$/, world => {
  world.refund = refundCents(world.visit, 'customer');
});

step(/^Karim gets \\$(\\d+) back$/, (world, dollars) => {
  expect(world.refund).toBe(Number(dollars) * 100);
});`,
      'visit.js': `function refundCents(visit, by) {
  if (!visit.paid) return 0;
  return by === 'clinic' || visit.hoursLeft >= 24 ? 2500 : 0;
}`,
      'runner.js': `// a tiny Cucumber: every scenario becomes a test, every line looks for its step
var STEPS, SCENARIOS;
function step(pattern, run) { (STEPS = STEPS || []).push([pattern, run]); }
function feature(text) { (SCENARIOS = SCENARIOS || []).push(...text.split('Scenario:').slice(1)); }

function lineRun(world, line) {
  const words = line.trim().replace(/^(Given|When|Then|And|But) /, '');
  const found = (STEPS || []).find(([pattern]) => pattern.test(words));
  if (!found) throw Error('There is no step for: "' + words + '"');
  found[1](world, ...words.match(found[0]).slice(1));
}
(SCENARIOS || []).forEach(scenario => {
  const [name, ...lines] = scenario.trim().split('\\n');
  test(name, () => { const world = {}; lines.filter(l => l.trim()).forEach(l => lineRun(world, l)); });
});`
    },
    lock: ['runner.js', 'visit.js'],
    goals: [
      { t: 'Both of Rosa\'s scenarios are green', js: `return T.length >= 2 && T.slice(0, 2).every(t => t.ok) && T[1].name.trim() === 'Cancelling too late';` },
      { t: 'There\'s a third scenario in which the clinic cancels, and it\'s green', js: `return T.length >= 3 && T.every(t => t.ok) && /clinic cancels/i.test(src('cancel.feature.js')) && /in 1 hour/.test(src('cancel.feature.js'));` },
      { t: 'The scenarios really check something: a wrong rule turns them red', js: `const a = swap('visit.js', '>= 24 ? 2500 : 0', '>= 24 ? 2500 : 2500'), b = swap('visit.js', "by === 'clinic' || ", ''); return T.length >= 3 && T.every(t => t.ok) && a.some(t => !t.ok) && b.some(t => !t.ok);` }
    ],
    hint: '<code>step(/^Karim gets nothing back$/, world =&gt; { expect(world.refund).toBe(0); });</code> And for the clinic: <code>step(/^the clinic cancels$/, ...)</code> with <code>\'clinic\'</code>.',
    solution: `=== steps.js
step(/^a paid visit in (\\d+) hours?$/, (world, hours) => {
  world.visit = { paid: true, hoursLeft: Number(hours) };
});

step(/^Karim cancels$/, world => {
  world.refund = refundCents(world.visit, 'customer');
});

step(/^the clinic cancels$/, world => {
  world.refund = refundCents(world.visit, 'clinic');
});

step(/^Karim gets \\$(\\d+) back$/, (world, dollars) => {
  expect(world.refund).toBe(Number(dollars) * 100);
});

step(/^Karim gets nothing back$/, world => {
  expect(world.refund).toBe(0);
});
=== cancel.feature.js
feature(\`
Scenario: Cancelling in good time
  Given a paid visit in 25 hours
  When Karim cancels
  Then Karim gets $25 back

Scenario: Cancelling too late
  Given a paid visit in 3 hours
  When Karim cancels
  Then Karim gets nothing back

Scenario: The clinic cancels
  Given a paid visit in 1 hour
  When the clinic cancels
  Then Karim gets $25 back
\`);`
  });

  DESK.lab('thirty-minutes', {
    kind: 'sim',
    who: 'Elif', meters: { time: ['Minutes', 30, '', 0, 30], bugs: ['Real finds', 0, '', 0, 8], notes: ['Notes', 0, '', 0, 5] },
scenes: {
  a: { t: 'The start', p: 'The booking page is open. Where do you begin?', c: [
    { a: 'Click around and see', e: 'time-8', r: 'Eight minutes later: "Looks good." And what did you do exactly?' },
    { a: 'Book once in the normal way, and note every step', e: 'time-5 notes+1', r: 'Now you know the way: day, time, plant, photo, pay. Five places where something can go wrong.' },
    { a: 'Read the 40 written tests again', e: 'time-10', r: 'They\'re green. You were supposed to look for something else.' } ] },
  b: { t: 'The idea', p: 'What do you try first?', c: [
    { a: 'Press "Book" twice, very quickly', e: 'time-4 bugs+2 notes+1', r: 'Two visits. Two payments. <b>A real find in minute 9.</b> You note: time, account, both numbers.' },
    { a: 'Check the colours', e: 'time-5', r: 'They\'re pretty. That wasn\'t the mission.' },
    { a: 'Type 500 letters into the note', e: 'time-4 notes+1', r: 'It gets cut off cleanly. No find, but you know something now.' } ] },
  c: { t: 'Go on', p: 'One place has been found. What next?', c: [
    { a: 'Report it and stop, that\'s enough', e: 'time-5', r: 'Faults like company. There was more there.' },
    { a: 'Stay nearby: choose a time, press back, choose another one', e: 'time-6 bugs+2 notes+1', r: 'Now both times are blocked. For everybody. <b>The second find,</b> right beside the first.' },
    { a: 'Test a completely different page', e: 'time-6', r: 'Everything\'s fine there. The trail of the first find has gone cold.' } ] },
  d: { t: 'The network', p: 'Twelve minutes left. You have your phone in your hand.', c: [
    { a: 'Switch to flight mode while it says "Booking ..."', e: 'time-6 bugs+2 notes+1', r: 'The page says: "Failed." The visit is booked all the same. <b>The third find,</b> and the worst.' },
    { a: 'Go on as before', e: 'time-6', r: 'Always the same way, always the same result.' },
    { a: 'Have a coffee', e: 'time-12', r: 'It\'s good.' } ] },
  e: { t: 'The last minutes', p: 'What do you do now?', c: [
    { a: 'Quickly try three more things', e: 'time-5', r: 'You find something odd, and can\'t remember how you got there.' },
    { a: 'Tell Elif: what I did, what I found, where I\'d go on, what I didn\'t look at', e: 'time-5 notes+1', r: 'She nods. "The network. That\'s where we\'ll look tomorrow." And one find becomes an automatic test today.' },
    { a: 'Write "tested, 3 bugs"', e: 'time-2', r: 'Jonas: "Which ones? How?"' } ] },
  z: { t: 'Time\'s up', p: 'Elif puts the stopwatch away.' }
},
ends: [[function (m) { return m.bugs >= 6 && m.notes >= 5; }, 'good', 'Three finds, and every one can be shown again', 'You had a mission, stayed near the first find, disturbed the network, and took notes. Forty written tests hadn\'t found any of it.'], [function (m) { return m.bugs >= 2; }, 'mixed', 'Something found, something lost', 'Look at the notes: could somebody else repeat it?'], [function () { return true; }, 'bad', '"Looks good"', 'Clicking without a mission is a walk. Pleasant, but nobody knows afterwards what was tested.']],
    goals: [
      { t: 'Reach the end with three finds that can be repeated', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'First understand the way and take notes. Then: twice, back, interrupted. At the end, tell somebody.',
    solution: `2 1 2 1 2`
  });

  DESK.lab('one-page-plan', {
    kind: 'doc',
    title: 'Test plan: Plant Clinic, first version',
facts: '<b>What you know</b><ul><li>First version on <b>3 May</b>, fair on 8 May. Testing from <b>12 April</b>.</li><li>Elif tests for 40 hours. Paul and Lena have two mornings.</li><li>The worst things: double bookings, wrong refunds, other people\'s photos, the front desk without internet.</li><li>The page with the opening times and the colours are harmless.</li><li>There\'s a test system with invented customers.</li><li>Rosa decides about the start.</li></ul>',
parts: [
  { id: 'risk', label: '1. The three greatest risks', hint: 'What would hurt most?', rows: 3, need: [[{ all: [['double', 'twice'], ['refund', 'money']] }, 'Bookings and money'], [['photo', 'privacy'], 'Other people\'s data']] },
  { id: 'scope', label: '2. In and out', hint: 'What do you leave out on purpose?', rows: 2, need: [[['not', 'leave out', 'out:', 'without'], 'Something that you don\'t test'], [['opening times', 'colours', 'colour'], 'And it\'s something harmless']] },
  { id: 'who', label: '3. Who and where', rows: 2, need: [[{ all: [['Elif'], ['Paul', 'Lena']] }, 'Elif and people from the clinic'], [['test system', 'invented', 'test customers'], 'Not with real customers\' data']] },
  { id: 'start', label: '4. We begin when ...', hint: 'What has to be there beforehand?', rows: 2, need: [[['green', 'smoke', 'installed', 'running'], 'A condition that can be checked'], [['April', '12'], 'A date']] },
  { id: 'stop', label: '5. We\'re finished when ...', hint: 'With numbers, not "when everything\'s fine"', rows: 2, need: [[{ number: true }, 'A number'], [{ not: ['no bugs', 'no faults', 'everything is fine', 'everything works', 'perfect'] }, 'Nothing that nobody can promise']] },
  { id: 'tell', label: '6. Who hears what?', rows: 2, need: [[['Rosa'], 'Rosa, because she decides'], [['every', 'daily', 'weekly', 'Friday', 'Monday'], 'How often']] }
],
check: ['Somebody could start testing with this page tomorrow', 'What we don\'t test is in there, so that Rosa can object'],
    solution: `risk: Double bookings for the same time. Wrong refunds. Somebody sees photos of other customers.
scope: In: booking, paying, cancelling, front desk without internet. Out: we leave out opening times and colours, Hana will look at them once.
who: Elif, 40 hours. Paul and Lena on two mornings. On the test system with invented customers.
start: From 12 April, when the smoke test on the test system is green.
stop: All 24 risk tests were run, no open fault of severity 1 or 2, and at most 5 smaller ones that Rosa knows about.
tell: Rosa gets five lines every Friday, and one page with a recommendation on 29 April.`
  });

  DESK.lab('web-tests', {
    kind: 'stack',
    from: 'e2e', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'browser', t: 'Tests web pages in Chrome, Firefox **and** Safari\'s engine', no: { cypress: 'Strong in Chrome and Firefox. Safari\'s engine is only there as an experiment.', maestro: 'Its strength is phone apps.', appium: 'Possible for phones, but far too heavy for six ways through a web page.' } },
  { id: 'wait', t: 'Waits by itself until something is there, instead of failing by chance', no: { selenium: 'You have to build the waiting yourself, and that\'s where most chance failures come from.' } }
],
weights: { easy: 0, stable: 0, all: 0, phone: 0, fast: 0 },
    goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Rarely fails by chance" counts the most, 5', f: function (s, h) { return (h.weight('stable') === 5); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'playwright' && h.why >= 8); } }
    ],
    solution: `out cypress browser
out maestro browser
out appium browser
out selenium wait
weight stable 5
weight all 4
weight fast 4
weight easy 3
pick playwright
why text It runs in all three engines and waits by itself, so red really means red.`
  });
})();
