window.LESSONS.push({
  id: 'capstone-notes',
  title: 'Capstone 5: Offline Notes App',
  summary: 'Build the data layer of a notes app that works offline: a store with search and tags, saving to storage with debounced autosave, versioned data with migrations, and safe import and export.',
  sections: [
    {
      heading: 'The challenge',
      html: `
        <p>Apps like Apple Notes or Google Keep keep working with no internet connection, because the data lives in the browser first. In this capstone you build the <b>data layer</b> of such an app, the part that has to be right no matter what the screen looks like:</p>
        <ul>
          <li>a <b>store</b> of notes with create, update, delete, search and tags,</li>
          <li><b>persistence</b>: save to <code>localStorage</code> (injected, so we can test it) and load it back,</li>
          <li><b>debounced autosave</b>, so typing does not write to storage on every key,</li>
          <li><b>versioned data</b> with a <b>migration</b> from an older format,</li>
          <li><b>import and export</b> as JSON, rejecting bad files safely.</li>
        </ul>`
    },
    {
      heading: 'Design: one source of truth',
      html: `
        <p>All notes live in one place: the store. The UI asks the store for data and tells it about changes; it never keeps its own copy. Each note looks like:</p>
        <pre>{ id: "n1", title: "Shopping", body: "milk, eggs", tags: ["home"], updated: 1700000000000 }</pre>
        <p>The store takes its dependencies as options: a <code>storage</code> object with <code>getItem</code>/<code>setItem</code> (localStorage in the app, a fake in tests) and a <code>now()</code> function for timestamps.</p>
        <p>Saved data is wrapped with a <b>version number</b>: <code>{ version: 2, notes: [...] }</code>. When the format changes, bump the version and write a <b>migration</b> that upgrades old data when it is loaded. Users never lose notes because you changed your mind about the format.</p>`,
      examples: [
        {
          code: `// Version 1 stored tags as one comma-separated string. Version 2 uses arrays.
function migrate(data) {
  if (data.version === 1) {
    return {
      version: 2,
      notes: data.notes.map((n) => ({ ...n, tags: n.tags ? n.tags.split(",").map((t) => t.trim()).filter(Boolean) : [] }))
    };
  }
  return data;
}
console.log(migrate({ version: 1, notes: [{ id: "n1", title: "Hi", body: "", tags: "work, ideas", updated: 1 }] }));`
        }
      ]
    },
    {
      heading: 'Autosave with debounce',
      html: `
        <p>Saving the whole notes list on every keystroke is wasteful. Instead, every change <b>schedules</b> a save a little later (say 300 ms). Another change within that time cancels the old timer and schedules a new one. When the user pauses, one save happens. That is the <b>debounce</b> pattern from the async patterns lesson.</p>
        <p>Add a <code>flush()</code> method that saves immediately if a save is waiting, and call it on <code>pagehide</code> so nothing is lost when the tab closes.</p>`
    },
    {
      heading: 'Import, export and trust',
      html: `
        <p>Export is easy: <code>JSON.stringify</code> the versioned data. Import is where care matters, because the file comes from outside:</p>
        <ul>
          <li>Wrap <code>JSON.parse</code> in <code>try/catch</code>: the file may not be JSON at all.</li>
          <li>Check the shape: is there a <code>notes</code> array? Does every note have a string <code>id</code> and <code>title</code>?</li>
          <li>Run the migration, so old exports still import.</li>
          <li>Only replace the current notes once <b>everything</b> checks out, so a bad file never leaves you with half the data.</li>
        </ul>
        <p>And when you show note text on the page, use <code>textContent</code>: an imported note could contain HTML.</p>`,
      tip: 'Real offline apps often use IndexedDB instead of localStorage (it is asynchronous and holds much more), but the design is the same: a store, versioned data, migrations and validation at the edges.'
    }
  ],
  exercises: [
    {
      id: 'notes-search',
      title: 'Search notes',
      instructions: `<p>Write <code>searchNotes(notes, query)</code> that returns the notes whose title or body contains every word of <code>query</code> (case-insensitive, words split on spaces), newest <code>updated</code> first. An empty query returns all notes, newest first. Do not change the input array.</p>`,
      starter: `function searchNotes(notes, query) {
  return notes;
}`,
      hint: 'const words = query.toLowerCase().split(/\\s+/).filter(Boolean); keep a note if words.every((w) => (note.title + " " + note.body).toLowerCase().includes(w)); then .toSorted((a, b) => b.updated - a.updated).',
      solution: `function searchNotes(notes, query) {
  const words = query.toLowerCase().split(/\\s+/).filter(Boolean);
  return notes
    .filter((note) => {
      const text = (note.title + " " + note.body).toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .toSorted((a, b) => b.updated - a.updated);
}`,
      tests: `
        const notes = [
          { id: 'a', title: 'Shopping', body: 'Milk and eggs', updated: 1 },
          { id: 'b', title: 'Work ideas', body: 'Ship the milk app', updated: 3 },
          { id: 'c', title: 'Trip', body: 'Pack eggs? no', updated: 2 }
        ];
        test('all words must match', () => assertEqual(searchNotes(notes, 'MILK eggs').map((n) => n.id), ['a']));
        test('newest first', () => assertEqual(searchNotes(notes, 'milk').map((n) => n.id), ['b', 'a']));
        test('empty query', () => assertEqual(searchNotes(notes, '  ').map((n) => n.id), ['b', 'c', 'a']));
        test('input untouched', () => { searchNotes(notes, ''); assertEqual(notes.map((n) => n.id), ['a', 'b', 'c']); });
      `
    }
  ],
  quiz: [
    { q: 'Why store a version number with saved data?', options: ['For display', 'So old data can be migrated when the format changes', 'Browsers require it', 'To make it smaller'], answer: 1, explain: 'Migrations upgrade old data safely.' },
    { q: 'What does debounced autosave do while someone is typing?', options: ['Saves on every key', 'Waits for a pause, then saves once', 'Never saves', 'Saves every second'], answer: 1, explain: 'Each change restarts the timer.' },
    { q: 'An imported file fails validation halfway through. What should happen to the current notes?', options: ['Keep the half that worked', 'Nothing: they stay exactly as they were', 'Delete them', 'Replace them with an empty list'], answer: 1, explain: 'Validate everything first, then replace.' }
  ],
  project: {
    id: 'capstone-notes-project',
    title: 'Capstone: Notes store',
    instructions: `<p>Write <code>createNotesStore({ storage, now, saveDelay = 300 })</code>. Storage key: <code>"notes-app"</code>. Saved format: <code>{ version: 2, notes: [...] }</code>.</p>
      <ol>
        <li><b>Loading</b>: on creation, read the key. Missing → no notes. Version 1 data (tags as a comma-separated string) → migrate to version 2 (tags as a trimmed array, empty strings removed). Data that is not valid JSON → start empty (do not throw).</li>
        <li><code>add({ title, body = "", tags = [] })</code>: ids are <code>"n1"</code>, <code>"n2"</code>... continuing after the highest loaded id. Sets <code>updated: now()</code>. Returns the note. A blank title throws <code>Error("Title is required")</code>.</li>
        <li><code>update(id, changes)</code>: merges title/body/tags, sets <code>updated: now()</code>, returns the note. Unknown id throws <code>Error("Note not found: ID")</code>.</li>
        <li><code>remove(id)</code>, <code>get(id)</code> (or <code>undefined</code>), <code>all()</code> (newest <code>updated</code> first), <code>byTag(tag)</code>, <code>tags()</code> (every tag used, sorted A–Z, no duplicates).</li>
        <li><b>Autosave</b>: every add/update/remove schedules a save after <code>saveDelay</code> ms, debounced. <code>flush()</code> saves immediately if a save is pending.</li>
        <li><code>exportJson()</code> returns the saved format as a JSON string. <code>importJson(text)</code> validates (valid JSON, a <code>notes</code> array, every note has string <code>id</code> and <code>title</code>), migrates version 1, then replaces all notes and schedules a save. Bad input throws <code>Error("Invalid file")</code> and changes nothing.</li>
      </ol>
      <p>Return copies of notes, so callers cannot change the store by accident.</p>`,
    starter: `function createNotesStore({ storage, now, saveDelay = 300 }) {
  const KEY = "notes-app";

}`,
    hint: 'Write helpers first: migrate(data), isValid(data), load(), save(), scheduleSave(). Keep notes in an array and nextId as a number (parse it from the highest "nN" id). Copy notes with ({ ...n, tags: [...n.tags] }).',
    solution: `function createNotesStore({ storage, now, saveDelay = 300 }) {
  const KEY = "notes-app";
  let notes = [];
  let nextId = 1;
  let timer = null;

  function migrate(data) {
    if (data.version === 1) {
      return {
        version: 2,
        notes: data.notes.map((n) => ({
          ...n,
          tags: typeof n.tags === "string" ? n.tags.split(",").map((t) => t.trim()).filter(Boolean) : []
        }))
      };
    }
    return data;
  }
  function isValid(data) {
    return data && Array.isArray(data.notes) && data.notes.every((n) => n && typeof n.id === "string" && typeof n.title === "string");
  }
  function useNotes(list) {
    notes = list.map((n) => ({ body: "", tags: [], ...n }));
    const max = Math.max(0, ...notes.map((n) => Number(String(n.id).slice(1)) || 0));
    nextId = max + 1;
  }
  const copy = (n) => ({ ...n, tags: [...n.tags] });
  const save = () => storage.setItem(KEY, JSON.stringify({ version: 2, notes }));
  function scheduleSave() {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; save(); }, saveDelay);
  }
  function find(id) {
    const note = notes.find((n) => n.id === id);
    if (!note) throw new Error("Note not found: " + id);
    return note;
  }

  try {
    const raw = storage.getItem(KEY);
    if (raw) {
      const data = migrate(JSON.parse(raw));
      if (isValid(data)) useNotes(data.notes);
    }
  } catch {
    notes = [];
  }

  return {
    add({ title, body = "", tags = [] }) {
      if (!title || !title.trim()) throw new Error("Title is required");
      const note = { id: "n" + nextId++, title, body, tags: [...tags], updated: now() };
      notes.push(note);
      scheduleSave();
      return copy(note);
    },
    update(id, changes) {
      const note = find(id);
      for (const key of ["title", "body", "tags"]) if (key in changes) note[key] = key === "tags" ? [...changes.tags] : changes[key];
      note.updated = now();
      scheduleSave();
      return copy(note);
    },
    remove(id) {
      find(id);
      notes = notes.filter((n) => n.id !== id);
      scheduleSave();
    },
    get(id) {
      const note = notes.find((n) => n.id === id);
      return note ? copy(note) : undefined;
    },
    all() {
      return notes.map(copy).sort((a, b) => b.updated - a.updated);
    },
    byTag(tag) {
      return this.all().filter((n) => n.tags.includes(tag));
    },
    tags() {
      return [...new Set(notes.flatMap((n) => n.tags))].sort();
    },
    flush() {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
        save();
      }
    },
    exportJson() {
      return JSON.stringify({ version: 2, notes });
    },
    importJson(text) {
      let data;
      try { data = migrate(JSON.parse(text)); } catch { throw new Error("Invalid file"); }
      if (!isValid(data)) throw new Error("Invalid file");
      useNotes(data.notes);
      scheduleSave();
    }
  };
}`,
    tests: `
      function fakeStorage(initial) { const data = { ...initial }; const s = { writes: 0, data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { s.writes++; data[k] = String(v); } }; return s; }
      function clock() { let t = 1000; return () => (t += 10); }
      test('add, get and ids', () => { const st = createNotesStore({ storage: fakeStorage(), now: clock() }); const a = st.add({ title: 'A' }); const b = st.add({ title: 'B', tags: ['x'] }); assertEqual([a.id, b.id], ['n1', 'n2']); assertEqual(st.get('n2').tags, ['x']); assertThrows(() => st.add({ title: '  ' })); });
      test('update, remove, all newest first', () => { const st = createNotesStore({ storage: fakeStorage(), now: clock() }); st.add({ title: 'A' }); st.add({ title: 'B' }); st.update('n1', { body: 'edited' }); assertEqual(st.all().map((n) => n.id), ['n1', 'n2']); st.remove('n2'); assertEqual(st.all().length, 1); assertThrows(() => st.update('n9', {})); });
      test('tags and byTag', () => { const st = createNotesStore({ storage: fakeStorage(), now: clock() }); st.add({ title: 'A', tags: ['work', 'b'] }); st.add({ title: 'B', tags: ['work'] }); assertEqual(st.tags(), ['b', 'work']); assertEqual(st.byTag('work').map((n) => n.title), ['B', 'A']); });
      test('returns copies', () => { const st = createNotesStore({ storage: fakeStorage(), now: clock() }); const a = st.add({ title: 'A', tags: ['t'] }); a.title = 'hacked'; a.tags.push('x'); assertEqual(st.get('n1').title, 'A'); assertEqual(st.get('n1').tags, ['t']); });
      test('debounced autosave', async () => { const s = fakeStorage(); const st = createNotesStore({ storage: s, now: clock(), saveDelay: 300 }); st.add({ title: 'A' }); await sleep(100); st.add({ title: 'B' }); await sleep(100); assertEqual(s.writes, 0); await sleep(350); assertEqual(s.writes, 1); assertEqual(JSON.parse(s.data['notes-app']).notes.length, 2); });
      test('flush saves now', () => { const s = fakeStorage(); const st = createNotesStore({ storage: s, now: clock() }); st.add({ title: 'A' }); st.flush(); assertEqual(s.writes, 1); st.flush(); assertEqual(s.writes, 1); });
      test('loads and migrates version 1', () => { const s = fakeStorage({ 'notes-app': JSON.stringify({ version: 1, notes: [{ id: 'n7', title: 'Old', body: '', tags: 'a, b,', updated: 5 }] }) }); const st = createNotesStore({ storage: s, now: clock() }); assertEqual(st.get('n7').tags, ['a', 'b']); assertEqual(st.add({ title: 'New' }).id, 'n8'); });
      test('broken storage starts empty', () => { const st = createNotesStore({ storage: fakeStorage({ 'notes-app': '{oops' }), now: clock() }); assertEqual(st.all(), []); });
      test('export and import', () => { const a = createNotesStore({ storage: fakeStorage(), now: clock() }); a.add({ title: 'X', tags: ['t'] }); const b = createNotesStore({ storage: fakeStorage(), now: clock() }); b.importJson(a.exportJson()); assertEqual(b.all().map((n) => n.title), ['X']); assertEqual(JSON.parse(a.exportJson()).version, 2); });
      test('bad import changes nothing', () => { const st = createNotesStore({ storage: fakeStorage(), now: clock() }); st.add({ title: 'Keep me' }); for (const bad of ['not json', '{"notes": 5}', '{"notes": [{"id": 1, "title": "x"}]}']) { let msg = ''; try { st.importJson(bad); } catch (e) { msg = e.message; } assertEqual(msg, 'Invalid file'); } assertEqual(st.all().map((n) => n.title), ['Keep me']); });
    `,
    stretch: ['Add a "trash": removed notes go to a list for 30 days and can be restored.']
  }
});
