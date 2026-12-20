(function () {
  window.LESSONS.push({
    id: 'saving-progress',
    title: 'How Web Apps Save Your Progress',
    summary: 'Putting the chapter together with a real example, this course itself: saving state as JSON in localStorage, loading it safely with defaults, versioned keys and migrations, what clears or loses saved data, and when progress belongs on a server with an account instead.',
    sections: [
      {
        heading: 'This course is the example',
        html: `
          <p>Every exercise you finish and every quiz you answer in this course is remembered when you come back tomorrow, with no account and no server. Here is how the course engine does it, simplified:</p>
          <pre><code>const STORE_KEY = 'computerfundamentals.progress.v1';

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved &amp;&amp; typeof saved === 'object') {
      return { exercises: saved.exercises || {}, quizzes: saved.quizzes || {}, drafts: saved.drafts || {} };
    }
  } catch (e) { /* nothing saved, or broken data */ }
  return { exercises: {}, quizzes: {}, drafts: {} };
}

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) { /* storage full or switched off */ }
}</code></pre>
          <p>Open DevTools → Application → Local storage on this page (Lesson 2) and you can see that key and its JSON value. Finish an exercise and watch it change.</p>`
      },
      {
        heading: 'Save state, not screens',
        html: `
          <p>The app keeps all progress in one plain JavaScript object (<b>state</b>) in memory, and the page is drawn from it. Saving is just: turn the object into text with <code>JSON.stringify</code> and store it. Loading is the reverse.</p>
          <ul>
            <li>Save small facts ("exercise cook-code passed", "quiz answer 2 chosen"), not HTML or whole pages. They are tiny and survive redesigns.</li>
            <li>Save when something meaningful changes (a test passes, an answer is picked), not on every keystroke. For typing, wait a moment after the last key (<b>debouncing</b>) before saving a draft.</li>
            <li>Keep one key per app (or per feature) with a clear prefix, so apps on the same origin do not trample each other.</li>
          </ul>`
      },
      {
        heading: 'Load defensively',
        html: `
          <p>The code above is careful in three ways, and every app should be:</p>
          <ol>
            <li><b>Nothing saved yet</b>: <code>getItem</code> returns <code>null</code> on a first visit; the app must start fresh, not crash.</li>
            <li><b>Broken data</b>: the value might be half-written, edited by hand in DevTools, or from an older version. <code>JSON.parse</code> throws on bad text, so it sits inside <code>try</code>, and each field falls back to a default (<code>|| {}</code>).</li>
            <li><b>No storage at all</b>: some privacy settings and embedded frames make <code>localStorage</code> throw. Wrapping <code>setItem</code> means the course still works; it just forgets when you leave.</li>
          </ol>
          <p>The rule: <b>saved data is input from outside</b>. Treat it like anything a user typed: check it before trusting it.</p>`
      },
      {
        heading: 'Versions and migrations',
        html: `
          <p>Notice the <code>.v1</code> at the end of the key. Apps change: one day the saved shape might need to be different (say, scores instead of true/false). Two common approaches:</p>
          <ul>
            <li><b>New key</b>: save under <code>…progress.v2</code>. On load, if v2 is missing but v1 exists, convert v1 to the new shape (a <b>migration</b>), save it as v2, and delete v1.</li>
            <li><b>Version inside the data</b>: store <code>{ version: 2, … }</code> and run each migration step in turn (1 → 2 → 3) until the data is current.</li>
          </ul>
          <p>Either way, never just throw old data away: users are rightly upset when an update wipes their progress.</p>`
      },
      {
        heading: 'When progress disappears',
        html: `
          <table class="tbl">
            <tr><th>Event</th><th>localStorage progress</th></tr>
            <tr><td>Closing the tab or restarting the computer</td><td>Kept</td></tr>
            <tr><td>Clearing cookies only</td><td>Usually kept (it is separate), depending on the browser</td></tr>
            <tr><td>"Clear site data" or clearing all browsing data</td><td>Gone</td></tr>
            <tr><td>A private window</td><td>Gone when it closes</td></tr>
            <tr><td>Another browser, another device, or a different address (origin)</td><td>Not there: each has its own storage</td></tr>
            <tr><td>Disk nearly full, or site unused for a long time (Lesson 4)</td><td>May be evicted</td></tr>
          </table>
          <p>The last two rows are the real limits. If progress must follow a person from laptop to phone, or must never be lost, it belongs on a <b>server</b>: the user signs in (a session cookie, Lesson 3), the app sends changes to the server, and local storage becomes just a fast copy for working offline, synced when the connection returns. An offline course like this one chooses simplicity instead: nothing to sign up for, and nothing about you leaves your computer.</p>`
      }
    ],
    mistakes: [
      'Calling JSON.parse on saved data without try/catch, so one bad value breaks the whole app.',
      'Assuming saved data has every field, then crashing on an old or hand-edited copy.',
      'Changing the saved shape without a version or migration and wiping users\' progress.',
      'Saving on every keystroke instead of debouncing.',
      'Expecting progress saved in one browser to appear on another device.'
    ],
    recap: [
      'Keep progress in one state object; save it as JSON under one versioned key.',
      'Load defensively: missing, broken or old data must fall back to defaults.',
      'Wrap storage calls; storage can be full or switched off.',
      'Version the data and migrate old shapes instead of discarding them.',
      'Browser storage is per browser, per origin and can be cleared; servers sync across devices.'
    ],
    exercises: [
      {
        id: 'save-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Is the progress still there?',
        instructions: '<p>A learner\'s progress is in localStorage. After each event, is it still there?</p>',
        buckets: ['Still there', 'Gone or not visible'],
        items: [
          { text: 'They close the browser and come back next week', bucket: 'Still there', why: 'localStorage survives restarts.' },
          { text: 'They open the course on their phone', bucket: 'Gone or not visible', why: 'Each device has its own storage.' },
          { text: 'They use "Clear site data" in DevTools', bucket: 'Gone or not visible', why: 'It wipes all storage for the origin.' },
          { text: 'They studied in a private window, then closed it', bucket: 'Gone or not visible', why: 'Private storage is thrown away.' },
          { text: 'They open a second tab of the same course', bucket: 'Still there', why: 'localStorage is shared by tabs of the origin.' },
          { text: 'They open it in Firefox instead of Chrome', bucket: 'Gone or not visible', why: 'Each browser has its own storage.' }
        ],
        hint: 'Same browser, same device, same origin, not cleared?'
      },
      {
        id: 'save-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'A crash on start-up',
        instructions: '<p>After an update, a few users of a to-do app see a blank page. The Console says <code>TypeError: Cannot read properties of undefined (reading \'filter\')</code> in the code that reads <code>saved.tasks.filter(…)</code>. What is the most likely cause and fix?</p>',
        options: [
          { text: 'Their saved data is from an older version with no tasks field; load defensively with defaults and add a migration', why: 'Correct. Old saved shapes are input to check, not trust.' },
          { text: 'Their computers are too slow', why: 'A TypeError is not about speed.' },
          { text: 'localStorage is broken in their browsers', why: 'It returned data; the data had a different shape.' },
          { text: 'They need to clear cookies', why: 'That might hide the bug and would wipe their tasks if it worked.' }
        ],
        answer: 0,
        hint: 'What could make saved.tasks undefined for some users only?'
      },
      {
        id: 'save-code',
        title: 'Load progress safely',
        instructions: `<p>Write <code>loadProgress(raw)</code>, where <code>raw</code> is what <code>localStorage.getItem</code> returned (a string or <code>null</code>). Return an object <code>{ exercises, quizzes }</code>, each a plain object. Use the saved values when they are objects; otherwise (missing key, bad JSON, wrong type, <code>null</code>) use <code>{}</code>. Never throw.</p>`,
        starter: `function loadProgress(raw) {
}

console.log(loadProgress('{"exercises":{"a":true}}'));
console.log(loadProgress('not json'));`,
        solution: `function loadProgress(raw) {
  let saved = null;
  try { saved = JSON.parse(raw); } catch (e) { saved = null; }
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  saved = obj(saved);
  return { exercises: obj(saved.exercises), quizzes: obj(saved.quizzes) };
}

console.log(loadProgress('{"exercises":{"a":true}}'));
console.log(loadProgress('not json'));`,
        tests: `
          test('good', () => assertEqual(JSON.stringify(loadProgress('{"exercises":{"a":true},"quizzes":{"q":1}}')), '{"exercises":{"a":true},"quizzes":{"q":1}}'));
          test('missing field', () => assertEqual(JSON.stringify(loadProgress('{"exercises":{"a":true}}').quizzes), '{}'));
          test('bad json', () => assertEqual(JSON.stringify(loadProgress('not json')), '{"exercises":{},"quizzes":{}}'));
          test('null', () => assertEqual(JSON.stringify(loadProgress(null)), '{"exercises":{},"quizzes":{}}'));
          test('wrong types', () => assertEqual(JSON.stringify(loadProgress('{"exercises":[1,2],"quizzes":"x"}')), '{"exercises":{},"quizzes":{}}'));
          test('a number', () => assertEqual(JSON.stringify(loadProgress('42')), '{"exercises":{},"quizzes":{}}'));
        `,
        hint: 'Parse inside try/catch, then check each field is a real object (not null, not an array).'
      }
    ],
    quiz: [
      { q: 'Where does this course save your progress?', options: ['On a server', 'In localStorage in your browser', 'In a cookie', 'In a text file on the desktop'], answer: 1, explain: 'Under a key ending in progress.v1.' },
      { q: 'Why wrap JSON.parse of saved data in try/catch?', options: ['It is faster', 'Saved data may be missing, broken or hand-edited, and parse throws on bad text', 'It is required by browsers', 'To encrypt it'], answer: 1, explain: 'Treat saved data as outside input.' },
      { q: 'What is the .v1 in a storage key for?', options: ['Decoration', 'A version, so the saved shape can change later with a migration', 'The volume level', 'The browser version'], answer: 1, explain: 'Convert old data rather than lose it.' },
      { q: 'A learner\'s progress is missing on their phone but fine on their laptop. Why?', options: ['The phone is broken', 'localStorage belongs to one browser on one device', 'The server deleted it', 'Phones cannot store data'], answer: 1, explain: 'Syncing needs a server and an account.' },
      { q: 'Debouncing a save means…', options: ['Saving twice', 'Waiting until typing pauses before saving', 'Never saving', 'Saving to a cookie'], answer: 1, explain: 'Avoids writing on every keystroke.' }
    ],
    project: {
      id: 'save-project',
      title: 'Migrate saved progress',
      instructions: `<p>A course stored progress under version 1 as <code>{ done: ['lesson-a', 'lesson-b'] }</code>. Version 2 stores <code>{ version: 2, lessons: { 'lesson-a': { done: true } } }</code>, and version 3 adds a score: <code>{ version: 3, lessons: { 'lesson-a': { done: true, score: 0 } } }</code>. Data with no <code>version</code> field is version 1. Write <code>migrate(data)</code> that takes saved data of any version and returns version 3, running each step in turn. Empty or non-object input returns <code>{ version: 3, lessons: {} }</code>. Keep existing scores, and return data from a newer version (above 3) unchanged rather than throwing it away.</p>`,
      starter: `function migrate(data) {
}

console.log(JSON.stringify(migrate({ done: ['intro', 'bits'] })));`,
      solution: `function migrate(data) {
  if (!data || typeof data !== 'object') return { version: 3, lessons: {} };
  let d = data;
  if (!d.version) {
    const lessons = {};
    for (const id of Array.isArray(d.done) ? d.done : []) lessons[id] = { done: true };
    d = { version: 2, lessons };
  }
  if (d.version === 2) {
    const lessons = {};
    for (const id in d.lessons || {}) lessons[id] = { done: !!d.lessons[id].done, score: 0 };
    d = { version: 3, lessons };
  }
  return d;
}

console.log(JSON.stringify(migrate({ done: ['intro', 'bits'] })));`,
      tests: `
        test('v1', () => assertEqual(JSON.stringify(migrate({ done: ['intro', 'bits'] })), '{"version":3,"lessons":{"intro":{"done":true,"score":0},"bits":{"done":true,"score":0}}}'));
        test('v2', () => assertEqual(JSON.stringify(migrate({ version: 2, lessons: { a: { done: true } } })), '{"version":3,"lessons":{"a":{"done":true,"score":0}}}'));
        test('v3 kept', () => assertEqual(JSON.stringify(migrate({ version: 3, lessons: { a: { done: true, score: 8 } } })), '{"version":3,"lessons":{"a":{"done":true,"score":8}}}'));
        test('null', () => assertEqual(JSON.stringify(migrate(null)), '{"version":3,"lessons":{}}'));
        test('newer version untouched', () => assertEqual(JSON.stringify(migrate({ version: 9, x: 1 })), '{"version":9,"x":1}'));
      `,
      hint: 'Write one step for 1 → 2 and one for 2 → 3, and run them in order.'
    }
  });
})();
