window.LESSONS.push({
  id: 'capstone-tasks',
  title: 'Capstone 1: Task Manager Engine',
  summary: 'Put everything together: design, build and test the "brain" of a real task manager.',
  sections: [
    {
      heading: 'Welcome to the capstones',
      html: `
        <p>You have learned the language piece by piece. Now you will <b>build real things</b> from start to finish, like a working developer. There are three capstones, each bigger than a normal project:</p>
        <ol>
          <li><b>Task Manager Engine</b> (this one): data, sorting, filtering, saving. Pure logic.</li>
          <li><b>Bank System:</b> classes, errors, and async code.</li>
          <li><b>Expense Dashboard:</b> a complete web page with forms, storage and a chart.</li>
        </ol>
        <p>There is no new theory here. Instead you will practice the <b>habits</b> that make big programs manageable. Take your time, and use the checks as a guide.</p>`,
      examples: []
    },
    {
      heading: 'Step 1: Understand before you code',
      html: `
        <p>The biggest beginner mistake is to start typing at once. Spend a few minutes to answer:</p>
        <ul>
          <li><b>What does it do?</b> Write the features as a list.</li>
          <li><b>What data does it need?</b> Draw the shape of one item.</li>
          <li><b>What can go wrong?</b> Empty input, missing items, wrong types.</li>
        </ul>
        <p>For our Task Manager the data for one task is:</p>`,
      examples: [
        {
          code: `const exampleTask = {
  id: 1,                       // unique, made by the manager
  title: "Write the report",   // text, cannot be empty
  priority: "high",            // "low" | "medium" | "high"
  due: "2026-11-20",           // ISO date text, or null
  tags: ["work", "writing"],   // array of text
  done: false                  // true after complete()
};
console.log(exampleTask);`
        }
      ]
    },
    {
      heading: 'Step 2: Break it into small functions',
      html: `
        <p>A big program is just many small functions that each do <b>one thing</b>. Build the smallest, easiest pieces first and test each before moving on. Compare these two approaches:</p>
        <ul>
          <li><b>Bad:</b> one huge function <code>doEverything()</code> with 200 lines.</li>
          <li><b>Good:</b> <code>validateTask</code>, <code>sortTasks</code>, <code>filterTasks</code>, <code>stats</code> that you combine.</li>
        </ul>
        <p>Small functions are easy to name, easy to test, and easy to fix. It also helps to keep <b>data</b> (the tasks) separate from <b>actions</b> (functions that change it).</p>`,
      examples: [
        {
          code: `// small, pure helper functions combine into features
const byPriority = (a, b) => ["high", "medium", "low"].indexOf(a.priority) - ["high", "medium", "low"].indexOf(b.priority);
const isOpen = (task) => !task.done;
const titles = (tasks) => tasks.map((t) => t.title);

const tasks = [
  { title: "Nap", priority: "low", done: false },
  { title: "Ship it", priority: "high", done: false },
  { title: "Email", priority: "medium", done: true }
];
console.log(titles(tasks.filter(isOpen).sort(byPriority)));`
        }
      ]
    },
    {
      heading: 'Step 3: Test as you go',
      html: `
        <p>After each small piece, <b>check it works</b>. The Project below has many checks, so you can build the manager one method at a time and press <b>Check my answer</b> often. The red items tell you what is still missing. This is called <b>test-driven development</b>: the tests describe what you want, and you write code until they are green.</p>
        <p>When something fails, do not guess. Read the message, <code>console.log</code> the values, and fix <b>one</b> thing at a time.</p>`,
      examples: []
    },
    {
      heading: 'Step 4: Review and improve',
      html: `
        <p>When it works, make it <b>better</b>:</p>
        <ul>
          <li>Are the names clear? Is any code repeated? Could a helper remove the repetition?</li>
          <li>Did you handle bad input with clear <b>errors</b>?</li>
          <li>Did you avoid changing data that the caller still owns (copy before sorting!)?</li>
          <li>Try the stretch ideas to keep growing.</li>
        </ul>
        <p>You do not need to write perfect code the first time. <b>Working first, then clean.</b></p>`,
      examples: []
    }
  ],
  exercises: [
    {
      id: 'ct-validate',
      title: 'Warm-up: validate a task',
      instructions: `<p>Finish <code>validateTask(input)</code>. It receives an object with <code>title</code> and optional <code>priority</code>, and returns an <b>array of problem messages</b> (empty if everything is fine):</p>
        <ul>
          <li>title missing, not a text, or only spaces: <code>"Title is required"</code></li>
          <li>priority present but not <code>"low"</code>, <code>"medium"</code> or <code>"high"</code>: <code>"Invalid priority"</code></li>
        </ul>`,
      starter: `function validateTask(input) {
  const problems = [];

  return problems;
}`,
      hint: 'if (typeof input.title !== "string" || input.title.trim() === "") problems.push("Title is required"); then check priority: if (input.priority !== undefined && !["low", "medium", "high"].includes(input.priority)) ...',
      solution: `function validateTask(input) {
  const problems = [];
  if (typeof input.title !== "string" || input.title.trim() === "") {
    problems.push("Title is required");
  }
  if (input.priority !== undefined && !["low", "medium", "high"].includes(input.priority)) {
    problems.push("Invalid priority");
  }
  return problems;
}`,
      tests: `
        test('a good task has no problems', () => assertEqual(validateTask({ title: 'Do it', priority: 'high' }), []));
        test('priority is optional', () => assertEqual(validateTask({ title: 'Do it' }), []));
        test('missing title', () => assertEqual(validateTask({}), ['Title is required']));
        test('title of spaces', () => assertEqual(validateTask({ title: '   ' }), ['Title is required']));
        test('title must be text', () => assertEqual(validateTask({ title: 42 }), ['Title is required']));
        test('bad priority', () => assertEqual(validateTask({ title: 'x', priority: 'urgent' }), ['Invalid priority']));
        test('both problems are reported', () => assertEqual(validateTask({ priority: 'no' }), ['Title is required', 'Invalid priority']));
      `
    },
    {
      id: 'ct-sort',
      title: 'Warm-up: sort tasks',
      instructions: `<p>Finish <code>sortTasks(tasks)</code>. Return a <b>new array</b> sorted by: <b>not done first</b>, then by priority (<code>high</code>, <code>medium</code>, <code>low</code>), then by <code>due</code> date (earlier first; tasks with no due date <code>null</code> go last), then by title A to Z. Do not change the original array.</p>`,
      starter: `function sortTasks(tasks) {

}`,
      hint: 'Use a compare function that tries each rule in order: return Number(a.done) - Number(b.done) || rank(a.priority) - rank(b.priority) || dueCompare(a, b) || a.title.localeCompare(b.title). The || only moves on when the previous result is 0.',
      solution: `function sortTasks(tasks) {
  const rank = (p) => ["high", "medium", "low"].indexOf(p);
  const dueValue = (t) => (t.due === null ? "9999-99-99" : t.due);
  return tasks.slice().sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      rank(a.priority) - rank(b.priority) ||
      dueValue(a).localeCompare(dueValue(b)) ||
      a.title.localeCompare(b.title)
  );
}`,
      tests: `
        const t = (title, priority, due, done = false) => ({ title, priority, due, done });
        test('not done comes first', () => assertEqual(sortTasks([t('a', 'high', null, true), t('b', 'low', null)]).map((x) => x.title), ['b', 'a']));
        test('high before medium before low', () => assertEqual(sortTasks([t('l', 'low', null), t('h', 'high', null), t('m', 'medium', null)]).map((x) => x.title), ['h', 'm', 'l']));
        test('earlier due date first, no date last', () => assertEqual(sortTasks([t('none', 'low', null), t('late', 'low', '2026-12-01'), t('soon', 'low', '2026-11-01')]).map((x) => x.title), ['soon', 'late', 'none']));
        test('title breaks ties', () => assertEqual(sortTasks([t('b', 'low', null), t('a', 'low', null)]).map((x) => x.title), ['a', 'b']));
        test('does not change the original', () => { const list = [t('b', 'low', null), t('a', 'high', null)]; sortTasks(list); assertEqual(list[0].title, 'b'); });
      `
    }
  ],
  quiz: [
    {
      q: 'What should you do before writing code for a big feature?',
      options: ['Start typing immediately', 'List the features, the data and what can go wrong', 'Copy code from the internet', 'Write all the comments last'],
      answer: 1,
      explain: 'A few minutes of planning avoids hours of rewriting.'
    },
    {
      q: 'Why split a program into many small functions?',
      options: ['It uses less memory', 'Each one is easier to name, test and fix', 'JavaScript requires it', 'It makes the code longer'],
      answer: 1,
      explain: 'Small single-purpose functions are simpler to understand and reuse.'
    },
    {
      q: 'In test-driven development, what comes first?',
      options: ['The code', 'The tests that describe what you want', 'The documentation', 'The deployment'],
      answer: 1,
      explain: 'You describe the goal with tests, then write code until they pass.'
    },
    {
      q: 'Your function sorts the array it receives. What is a good habit?',
      options: ['Sort the original so everyone sees the change', 'Sort a copy so the caller\'s data is not surprised', 'Sort twice', 'Avoid sorting'],
      answer: 1,
      explain: 'sort() changes the array in place, so copy first with slice() or spread.'
    }
  ],
  project: {
    id: 'capstone-tasks-project',
    title: 'Capstone: Task Manager Engine',
    instructions: `<p>Build <code>createTaskManager(initialTasks = [])</code>. It returns an object with the methods below. Build them <b>one at a time</b> and press <b>Check my answer</b> as you go. Everything is plain data and functions, so no page is needed.</p>
      <p><b>Data:</b> a task is <code>{ id, title, priority, due, tags, done }</code>. The manager gives out ids <code>1, 2, 3...</code> (continuing after the biggest id in <code>initialTasks</code>).</p>
      <ol>
        <li><code>add(title, options = {})</code>: <code>options</code> can have <code>priority</code> (default <code>"medium"</code>), <code>due</code> (default <code>null</code>) and <code>tags</code> (default <code>[]</code>). Trim the title. If the title is empty or the priority is invalid, <b>throw</b> an <code>Error</code> whose message is the problem text <code>"Title is required"</code> or <code>"Invalid priority"</code>. Return the new task.</li>
        <li><code>get(id)</code>: the task, or <code>undefined</code>.</li>
        <li><code>complete(id)</code> and <code>reopen(id)</code>: set <code>done</code> to true / false and return the task. A missing id throws <code>Error("Task not found: ID")</code>.</li>
        <li><code>update(id, changes)</code>: apply changes to <code>title</code>, <code>priority</code>, <code>due</code> or <code>tags</code> (same validation as <code>add</code>; you cannot change <code>id</code> or <code>done</code> this way). Return the updated task.</li>
        <li><code>remove(id)</code>: delete the task and return <code>true</code>, or return <code>false</code> if it was not there.</li>
        <li><code>list({ status, tag, search, sort } = {})</code>: returns a <b>new array</b>. <code>status</code> is <code>"open"</code>, <code>"done"</code> or omitted (all). <code>tag</code> keeps tasks having that tag. <code>search</code> keeps tasks whose title includes the text (ignore case). <code>sort: true</code> orders the result like the warm-up (not done, priority, due, title).</li>
        <li><code>overdue(today)</code>: titles of <b>open</b> tasks whose <code>due</code> is before <code>today</code> (ISO texts compare correctly as text), sorted by due date.</li>
        <li><code>stats()</code>: <code>{ total, done, open, percentDone, byPriority }</code>. <code>percentDone</code> is a whole number rounded (0 when there are no tasks). <code>byPriority</code> counts the <b>open</b> tasks: <code>{ high, medium, low }</code>.</li>
        <li><code>save()</code> returns a JSON text of the tasks. <code>createTaskManager.load(text)</code> (a static function on <code>createTaskManager</code>) returns a manager with those tasks, or an <b>empty</b> manager if the text is broken.</li>
      </ol>
      <p>The tasks you return must be <b>copies</b>, so changing a returned task does not change the manager's own data.</p>`,
    starter: `function createTaskManager(initialTasks = []) {
  let tasks = initialTasks.map((t) => ({ ...t, tags: [...t.tags] }));
  let nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;

  // helpers you may want: validate, copy, rank...

  return {
    add(title, options = {}) {

    },
    get(id) {

    },
    complete(id) {

    },
    reopen(id) {

    },
    update(id, changes) {

    },
    remove(id) {

    },
    list(filters = {}) {

    },
    overdue(today) {

    },
    stats() {

    },
    save() {

    }
  };
}

createTaskManager.load = function (text) {

};`,
    hint: 'Create small private helpers first: copy(task) returning a deep-enough copy, find(id) that throws "Task not found: ID", validate(title, priority). Then every method becomes 3 to 8 lines. list() is a chain: start with tasks, filter by each option if given, sort a copy if asked, and map to copies.',
    solution: `function createTaskManager(initialTasks = []) {
  let tasks = initialTasks.map((t) => ({ ...t, tags: [...t.tags] }));
  let nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;

  const PRIORITIES = ["high", "medium", "low"];
  const copy = (t) => ({ ...t, tags: [...t.tags] });

  function check(title, priority) {
    if (typeof title !== "string" || title.trim() === "") throw new Error("Title is required");
    if (!PRIORITIES.includes(priority)) throw new Error("Invalid priority");
  }

  function find(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error("Task not found: " + id);
    return task;
  }

  const rank = (p) => PRIORITIES.indexOf(p);
  const dueValue = (t) => (t.due === null ? "9999-99-99" : t.due);
  const compare = (a, b) =>
    Number(a.done) - Number(b.done) ||
    rank(a.priority) - rank(b.priority) ||
    dueValue(a).localeCompare(dueValue(b)) ||
    a.title.localeCompare(b.title);

  return {
    add(title, options = {}) {
      const { priority = "medium", due = null, tags = [] } = options;
      check(title, priority);
      const task = { id: nextId++, title: title.trim(), priority, due, tags: [...tags], done: false };
      tasks.push(task);
      return copy(task);
    },
    get(id) {
      const task = tasks.find((t) => t.id === id);
      return task ? copy(task) : undefined;
    },
    complete(id) {
      const task = find(id);
      task.done = true;
      return copy(task);
    },
    reopen(id) {
      const task = find(id);
      task.done = false;
      return copy(task);
    },
    update(id, changes) {
      const task = find(id);
      const next = {
        title: changes.title ?? task.title,
        priority: changes.priority ?? task.priority,
        due: changes.due !== undefined ? changes.due : task.due,
        tags: changes.tags ?? task.tags
      };
      check(next.title, next.priority);
      task.title = next.title.trim();
      task.priority = next.priority;
      task.due = next.due;
      task.tags = [...next.tags];
      return copy(task);
    },
    remove(id) {
      const before = tasks.length;
      tasks = tasks.filter((t) => t.id !== id);
      return tasks.length < before;
    },
    list({ status, tag, search, sort } = {}) {
      let result = tasks.slice();
      if (status === "open") result = result.filter((t) => !t.done);
      if (status === "done") result = result.filter((t) => t.done);
      if (tag) result = result.filter((t) => t.tags.includes(tag));
      if (search) result = result.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
      if (sort) result.sort(compare);
      return result.map(copy);
    },
    overdue(today) {
      return tasks
        .filter((t) => !t.done && t.due !== null && t.due < today)
        .sort((a, b) => a.due.localeCompare(b.due))
        .map((t) => t.title);
    },
    stats() {
      const done = tasks.filter((t) => t.done).length;
      const byPriority = { high: 0, medium: 0, low: 0 };
      for (const t of tasks) if (!t.done) byPriority[t.priority]++;
      return {
        total: tasks.length,
        done,
        open: tasks.length - done,
        percentDone: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
        byPriority
      };
    },
    save() {
      return JSON.stringify(tasks);
    }
  };
}

createTaskManager.load = function (text) {
  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) return createTaskManager();
    return createTaskManager(data);
  } catch (error) {
    return createTaskManager();
  }
};`,
    tests: `
      function fresh() { return createTaskManager(); }
      test('add returns a task with defaults', () => assertEqual(fresh().add('  Buy milk '), { id: 1, title: 'Buy milk', priority: 'medium', due: null, tags: [], done: false }));
      test('add uses the options', () => { const t = fresh().add('Report', { priority: 'high', due: '2026-11-20', tags: ['work'] }); assertEqual([t.priority, t.due, t.tags], ['high', '2026-11-20', ['work']]); });
      test('ids count up', () => { const m = fresh(); assertEqual([m.add('a').id, m.add('b').id, m.add('c').id], [1, 2, 3]); });
      test('empty title throws', () => assertThrows(() => fresh().add('   '), 'Title is required'));
      test('bad priority throws', () => assertThrows(() => fresh().add('x', { priority: 'urgent' }), 'Invalid priority'));
      test('get finds a task or undefined', () => { const m = fresh(); m.add('a'); assertEqual([m.get(1).title, m.get(9)], ['a', undefined]); });
      test('returned tasks are copies', () => { const m = fresh(); const t = m.add('a', { tags: ['x'] }); t.title = 'hacked'; t.tags.push('y'); assertEqual(m.get(1), { id: 1, title: 'a', priority: 'medium', due: null, tags: ['x'], done: false }); });
      test('complete and reopen', () => { const m = fresh(); m.add('a'); assertEqual(m.complete(1).done, true); assertEqual(m.get(1).done, true); assertEqual(m.reopen(1).done, false); });
      test('complete a missing task throws', () => assertThrows(() => fresh().complete(5), 'Task not found: 5'));
      test('update changes fields', () => { const m = fresh(); m.add('a'); const t = m.update(1, { title: ' New ', priority: 'low', due: '2026-12-01', tags: ['z'] }); assertEqual([t.title, t.priority, t.due, t.tags], ['New', 'low', '2026-12-01', ['z']]); });
      test('update only touches given fields', () => { const m = fresh(); m.add('a', { priority: 'high', due: '2026-11-20' }); assertEqual(m.update(1, { title: 'b' }).priority, 'high'); assertEqual(m.get(1).due, '2026-11-20'); });
      test('update can clear the due date', () => { const m = fresh(); m.add('a', { due: '2026-11-20' }); assertEqual(m.update(1, { due: null }).due, null); });
      test('update validates and does not change anything on error', () => { const m = fresh(); m.add('a'); assertThrows(() => m.update(1, { title: '' }), 'Title is required'); assertEqual(m.get(1).title, 'a'); });
      test('update cannot change id or done', () => { const m = fresh(); m.add('a'); const t = m.update(1, { id: 99, done: true }); assertEqual([t.id, t.done], [1, false]); });
      test('remove', () => { const m = fresh(); m.add('a'); assertEqual(m.remove(1), true); assertEqual(m.remove(1), false); assertEqual(m.get(1), undefined); });
      test('ids are never reused after a remove', () => { const m = fresh(); m.add('a'); m.add('b'); m.remove(2); assertEqual(m.add('c').id, 3); });
      const seed = () => { const m = fresh(); m.add('Write report', { priority: 'high', due: '2026-11-10', tags: ['work'] }); m.add('Buy milk', { priority: 'low', tags: ['home'] }); m.add('Call mom', { priority: 'medium', due: '2026-12-01', tags: ['home', 'family'] }); m.add('Pay rent', { priority: 'high', due: '2026-11-01', tags: ['home'] }); m.complete(4); return m; };
      test('list returns everything by default', () => assertEqual(seed().list().map((t) => t.id), [1, 2, 3, 4]));
      test('list by status', () => { const m = seed(); assertEqual(m.list({ status: 'open' }).map((t) => t.id), [1, 2, 3]); assertEqual(m.list({ status: 'done' }).map((t) => t.id), [4]); });
      test('list by tag', () => assertEqual(seed().list({ tag: 'home' }).map((t) => t.id), [2, 3, 4]));
      test('list by search (ignores case)', () => assertEqual(seed().list({ search: 'MILK' }).map((t) => t.id), [2]));
      test('list filters combine', () => assertEqual(seed().list({ tag: 'home', status: 'open' }).map((t) => t.id), [2, 3]));
      test('list sorted', () => assertEqual(seed().list({ sort: true }).map((t) => t.title), ['Write report', 'Call mom', 'Buy milk', 'Pay rent']));
      test('list does not change the order of the manager', () => { const m = seed(); m.list({ sort: true }); assertEqual(m.list().map((t) => t.id), [1, 2, 3, 4]); });
      test('overdue', () => assertEqual(seed().overdue('2026-11-13'), ['Write report']));
      test('overdue ignores done tasks and uses strict before', () => { const m = seed(); assertEqual(m.overdue('2026-11-10'), []); assertEqual(m.overdue('2026-12-02'), ['Write report', 'Call mom']); });
      test('stats', () => assertEqual(seed().stats(), { total: 4, done: 1, open: 3, percentDone: 25, byPriority: { high: 1, medium: 1, low: 1 } }));
      test('stats of an empty manager', () => assertEqual(fresh().stats(), { total: 0, done: 0, open: 0, percentDone: 0, byPriority: { high: 0, medium: 0, low: 0 } }));
      test('percentDone is rounded', () => { const m = fresh(); m.add('a'); m.add('b'); m.add('c'); m.complete(1); assertEqual(m.stats().percentDone, 33); });
      test('save and load round trip', () => { const m = seed(); const loaded = createTaskManager.load(m.save()); assertEqual(loaded.list(), m.list()); assertEqual(loaded.add('next').id, 5); });
      test('load of broken text gives an empty manager', () => { assertEqual(createTaskManager.load('{ nope').list(), []); assertEqual(createTaskManager.load('"text"').list(), []); });
      test('managers are independent', () => { const a = fresh(); const b = fresh(); a.add('x'); assertEqual(b.list(), []); });
      test('the initialTasks array is not changed', () => { const init = [{ id: 1, title: 'a', priority: 'low', due: null, tags: [], done: false }]; const m = createTaskManager(init); m.complete(1); assertEqual(init[0].done, false); });
    `,
    stretch: [
      'Add recurring tasks: <code>repeat: "daily"</code> creates the next task when you complete one.',
      'Add <code>undo()</code> that reverts the last change (hint: keep a history of snapshots of <code>tasks</code>).',
      'Build a page for it! After the browser chapter you can connect this engine to a form and a list.'
    ]
  }
});
