window.LESSONS.push({
  id: 'fix-tests',
  title: 'Fix-it set: tests that miss it',
  summary: 'Five test suites that miss the real fault.',
  sections: [
    {
      heading: 'Green, and still wrong',
      html: `
<p>Five teams, five green test suites, and five faults that customers reported. Each time ask: <b>"Why was it green?"</b> The test can be too friendly, look in the wrong place, or test its own stand-in.</p>
`,
      tip: 'A test that has never been red has not yet proved anything. Build in the fault for ten seconds and see whether it notices.'
    }
  ],
  exercises: [
    {
      id: 'fix-tests-1',
      title: 'Ticket 1: the test looks away',
      instructions: `<p>Customers complain that the reminder names the wrong day. The test is green because it only checks <b>that</b> something comes out. Make it strict, then repair the function. (Days are counted from 0 = Sunday.)</p>`,
      kind: 'code',
      files: {
      'reminder.js': `const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function reminderText(visit) {
  return 'See you on ' + DAYS[visit.weekday] + ' at ' + visit.time + '.';
}`,
      'reminder.test.js': `test('there is a reminder', () => {
  const text = reminderText({ weekday: 2, time: '9:20' });
  expect(text).toBeTruthy();
  expect(text.length).toBeGreaterThan(5);
});`
    },
      goals: [
      { t: 'The text is right for Sunday, Tuesday and Saturday', js: `return reminderText({ weekday: 2, time: '9:20' }) === 'See you on Tuesday at 9:20.' && reminderText({ weekday: 0, time: '10:00' }) === 'See you on Sunday at 10:00.' && reminderText({ weekday: 6, time: '10:00' }) === 'See you on Saturday at 10:00.';` },
      { t: 'The test would have noticed the old fault', js: `const r = swap('reminder.js', src('reminder.js'), "const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']; function reminderText(v) { return 'See you on ' + DAYS[v.weekday] + ' at ' + v.time + '.'; }"); return T.length > 0 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      solution: `=== reminder.js
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function reminderText(visit) {
  return 'See you on ' + DAYS[visit.weekday] + ' at ' + visit.time + '.';
}
=== reminder.test.js
test('the reminder names the right day and time', () => {
  expect(reminderText({ weekday: 2, time: '9:20' })).toBe('See you on Tuesday at 9:20.');
});
test('the week begins with Sunday', () => {
  expect(reminderText({ weekday: 0, time: '10:00' })).toBe('See you on Sunday at 10:00.');
});`
    },
    {
      id: 'fix-tests-2',
      title: 'Ticket 2: the stand-in is too nice',
      instructions: `<p>In real life, some photos disappear. The stand-in for the storage always says yes. The real storage sometimes answers <code>{ ok: false }</code>. Add a test with a storage that refuses, then repair <code>sendPhoto</code>: it should try <b>once more</b>, and otherwise report <code>{ sent: false }</code>.</p>`,
      kind: 'code',
      files: {
      'photo.js': `function sendPhoto(storage, photo) {
  storage.put(photo);
  return { sent: true };
}`,
      'photo.test.js': `const niceStorage = { put: () => ({ ok: true }) };

test('a photo is sent', () => expect(sendPhoto(niceStorage, 'fern.jpg').sent).toBe(true));`
    },
      goals: [
      { t: 'With a storage that always refuses, it\'s reported honestly, after exactly two attempts', js: `let n = 0; const r = sendPhoto({ put() { n++; return { ok: false }; } }, 'x'); return r.sent === false && n === 2;` },
      { t: 'If the second attempt works, everything\'s fine. If the first one works, there\'s no second one', js: `let n = 0, m = 0; const a = sendPhoto({ put() { return { ok: ++n === 2 }; } }, 'x'), b = sendPhoto({ put() { m++; return { ok: true }; } }, 'x'); return a.sent === true && n === 2 && b.sent === true && m === 1;` },
      { t: 'A test with a storage that refuses is there', js: `const r = swap('photo.js', src('photo.js'), 'function sendPhoto(storage, photo) { storage.put(photo); return { sent: true }; }'); return T.length >= 2 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      solution: `=== photo.js
function sendPhoto(storage, photo) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    if (storage.put(photo).ok) return { sent: true };
  }
  return { sent: false };
}
=== photo.test.js
const niceStorage = { put: () => ({ ok: true }) };
const fullStorage = { put: () => ({ ok: false }) };

test('a photo is sent', () => expect(sendPhoto(niceStorage, 'fern.jpg').sent).toBe(true));
test('if the storage refuses, we say so', () => expect(sendPhoto(fullStorage, 'fern.jpg').sent).toBe(false));`
    },
    {
      id: 'fix-tests-3',
      title: 'Ticket 3: green only in this order',
      instructions: `<p>Alone, test 2 is red. Together with test 1, it's green. Both share one list. Write them so that each brings its own data (<code>newDay()</code> instead of <code>day</code>), and add a test for the 15th visit. Then you'll see the fault in <code>visits.js</code>: agreed were <b>at most 14 a day</b>.</p>`,
      kind: 'code',
      files: {
      'visits.js': `function newDay() { return { visits: [] }; }

function addVisit(day, name) {
  if (day.visits.length > 14) return false;
  day.visits.push(name);
  return true;
}`,
      'visits.test.js': `const day = newDay();

test('a visit is added', () => { addVisit(day, 'Karim'); expect(day.visits).toHaveLength(1); });
test('a second visit is added', () => { addVisit(day, 'Ada'); expect(day.visits).toHaveLength(2); });`
    },
      goals: [
      { t: 'The 14th visit fits in, the 15th is refused', js: `const d = newDay(); for (let i = 0; i < 14; i++) if (!addVisit(d, 'x' + i)) return false; return addVisit(d, 'one too many') === false && d.visits.length === 14;` },
      { t: 'The tests no longer share a day (no <code>newDay()</code> outside of a test), and one of them notices the old border', js: `const outside = /^(const|let|var)\\s+\\w+\\s*=\\s*newDay\\(\\)/m.test(src('visits.test.js')), r = swap('visits.js', src('visits.js'), 'function newDay() { return { visits: [] }; } function addVisit(d, n) { if (d.visits.length > 14) return false; d.visits.push(n); return true; }'); return !outside && T.length >= 3 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      hint: '<code>&gt;= 14</code> instead of <code>&gt; 14</code>. For the test: a loop that adds 14, then one more.',
      solution: `=== visits.js
const MOST_VISITS = 14;

function newDay() { return { visits: [] }; }

function addVisit(day, name) {
  if (day.visits.length >= MOST_VISITS) return false;
  day.visits.push(name);
  return true;
}
=== visits.test.js
test('a visit is added', () => { const day = newDay(); addVisit(day, 'Karim'); expect(day.visits).toHaveLength(1); });
test('a second visit is added', () => { const day = newDay(); addVisit(day, 'Karim'); addVisit(day, 'Ada'); expect(day.visits).toHaveLength(2); });
test('the 15th visit is refused', () => {
  const day = newDay();
  for (let i = 1; i <= 14; i++) addVisit(day, 'visit ' + i);
  expect(addVisit(day, 'one too many')).toBe(false);
  expect(day.visits).toHaveLength(14);
});`
    },
    {
      id: 'fix-tests-4',
      title: 'Ticket 4: the swallowed fault',
      instructions: `<p>This test <b>can't</b> fail: it catches everything itself. In fact, <code>parsePrice('25,00')</code> gives nonsense, and so does <code>parsePrice('')</code>. Agreed: a comma counts like a dot, and what isn't a price throws an error with the word "price".</p>`,
      kind: 'code',
      files: {
      'parse.js': `function parsePrice(text) {
  return Math.round(parseFloat(text) * 100);
}`,
      'parse.test.js': `test('prices are read', () => {
  try {
    expect(parsePrice('25.00')).toBe(2500);
    expect(parsePrice('12,50')).toBe(1250);
  } catch (e) {
    console.log('something was odd, never mind');
  }
});`
    },
      goals: [
      { t: 'Comma and dot are both read correctly', js: `return parsePrice('25.00') === 2500 && parsePrice('12,50') === 1250 && parsePrice('7') === 700;` },
      { t: 'Something that isn\'t a price throws an error in which "price" appears', js: `return ['', 'free', null].every(x => { const e = throws(() => parsePrice(x)); return e && /price/i.test(e.message); });` },
      { t: 'The test no longer catches anything, and notices the old fault', js: `const r = swap('parse.js', src('parse.js'), 'function parsePrice(t) { return Math.round(parseFloat(t) * 100); }'); return !/catch/.test(src('parse.test.js')) && T.length > 0 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      solution: `=== parse.js
function parsePrice(text) {
  const dollars = parseFloat(String(text).replace(',', '.'));
  if (Number.isNaN(dollars)) throw Error('This is not a price: "' + text + '"');
  return Math.round(dollars * 100);
}
=== parse.test.js
test('prices with a dot', () => expect(parsePrice('25.00')).toBe(2500));
test('prices with a comma', () => expect(parsePrice('12,50')).toBe(1250));
test('what is not a price is refused', () => expect(() => parsePrice('free')).toThrow());`
    },
    {
      id: 'fix-tests-5',
      title: 'Ticket 5: all tests green, wrong tests',
      instructions: `<p>A team has a lovely pipeline, and yet a double booking and a wrong page for Safari got through. Look at what each job finds. Exchange or add, so that nothing escapes, in <b>18 minutes</b> at most.</p>`,
      kind: 'pipe',
      jobs: 'unit | Unit tests | 2 | price | - | Fast, exact\nunit2 | The same unit tests on another computer | 2 | price | - | Twice is safer, isn\'t it?\nint | Tests with a stand-in for the database | 3 | - | - | The stand-in never refuses\nreal | Tests with a real database | 5 | double | - | In a container\nchrome | Browser tests, Chrome only | 8 | pay | - | One browser\nthree | Browser tests, three browsers | 11 | pay, safari | - | Side by side\nlive | Bring it live | 2 | LIVE | unit, unit2, int, chrome | To the customers',
start: ['unit', 'unit2', 'int', 'chrome', 'live'],
changes: 'c1 | New text | -\nc2 | Wrong price | price\nc3 | Two bookings for one time | double\nc4 | Paying broken | pay\nc5 | Page empty in Safari | safari',
      goals: [
      { t: 'No fault reaches the customers any more', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'What finds nothing extra is gone: the double unit tests, the kind stand-in and Chrome alone', f: function (s, h) { return (!h.has('unit2') && !h.has('int') && !h.has('chrome')); } },
      { t: 'A change is live in 18 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 18); } }
    ],
      solution: `remove unit2
remove int
remove chrome
add real
add three
needs live unit, real, three`
    }
  ],
  quiz: [
    { q: 'How do you find out whether a test is any good?', options: ['By its length', 'Build in a fault for a moment and see whether it turns red', 'By its colour'], answer: 1, explain: 'That can also be automated: mutation testing, Lesson 22.3.' },
    { q: 'Tests are green alone, but red together. What\'s the usual reason?', options: ['They share data', 'The computer is too old', 'Too many comments'], answer: 0, explain: 'Each test brings its own data.' },
    { q: 'What\'s dangerous about stand-ins that are too friendly?', options: ['They cost money', 'They\'re slow', 'They never say no, as the real thing sometimes does'], answer: 2, explain: 'Also test the case in which the other side refuses.' }
  ],
  project:
  {
    id: 'fix-tests-p',
    title: 'Test your tests',
    instructions: `<p>Take three tests from your product (or from this course), and try to outwit them.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Test one: which fault did you build in? Did it turn red?', placeholder: '...', rows: 4 }, { label: '2. Test two', placeholder: '...', rows: 4 }, { label: '3. Test three', placeholder: '...', rows: 4 }, { label: '4. Which of the five patterns did you find?', placeholder: '...', rows: 4 }, { label: '5. What did you change?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really built in the fault, and taken it out again', 'At least one test has become stricter', 'No test catches its own faults'],
    model: `<p><b>One:</b> fine per day set to 60 cents. Red. Good.</p>
<p><b>Two:</b> maximum removed. <b>Green!</b> The test only goes up to 10 days. Added: 21 days.</p>
<p><b>Three:</b> reminder also for returned tools. Red.</p>
<p><b>Pattern:</b> the test was too friendly, no edge in it.</p>
<p><b>Changed:</b> two new edges. Took eight minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
