window.LESSONS.push({
  id: 'files',
  title: 'Reading and Writing Files',
  summary: 'Open files safely with with, read them whole or line by line, write and append, handle missing files, and find your way around folders with pathlib.',
  sections: [
    {
      heading: 'Opening a file with with',
      html: `
        <p><code>open(path, mode)</code> gives you a <b>file object</b>. Always open files in a <code>with</code> block: when the block ends, Python <b>closes the file for you</b>, even if an error happened inside.</p>
        <table class="tbl">
          <tr><th>Mode</th><th>Meaning</th></tr>
          <tr><td><code>"r"</code></td><td>read (the default); error if missing</td></tr>
          <tr><td><code>"w"</code></td><td>write; creates the file, or <b>empties</b> it if it exists</td></tr>
          <tr><td><code>"a"</code></td><td>append to the end; creates it if missing</td></tr>
          <tr><td><code>"x"</code></td><td>create; error if it already exists</td></tr>
          <tr><td><code>"rb"</code> / <code>"wb"</code></td><td>binary (bytes), for images and other non-text files</td></tr>
        </table>
        <p>Pass <code>encoding="utf-8"</code> for text, so your program behaves the same on every computer.</p>`,
      examples: [
        {
          caption: 'Every run in this course gets its own empty folder, so you can write files freely.',
          code: py`with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("Hello, file!\n")
    f.write("Second line\n")

with open("hello.txt", encoding="utf-8") as f:
    text = f.read()

print(text)
print(f.closed)   # closed automatically after the with block`
        }
      ],
      tip: '<code>write()</code> does not add a newline for you. Add <code>"\\n"</code> yourself, or use <code>print(..., file=f)</code>, which does.'
    },
    {
      heading: 'Reading line by line',
      html: `
        <p>Looping over a file object gives you one line at a time, <b>including</b> its trailing <code>"\\n"</code>. Strip it with <code>.rstrip("\\n")</code> or <code>.strip()</code>. This works even for huge files, because only one line is in memory at a time.</p>
        <ul>
          <li><code>f.read()</code>: the whole file as one string.</li>
          <li><code>f.readlines()</code>: a list of lines (with newlines).</li>
          <li><code>f.read().splitlines()</code>: a list of lines without newlines.</li>
        </ul>`,
      examples: [
        {
          code: py`with open("scores.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        name, score = line.strip().split(",")
        print(f"{number}. {name:<6} {int(score):>3}")`,
          files: { 'scores.txt': 'Ada,91\nLinus,78\nGrace,88\n' }
        }
      ]
    },
    {
      heading: 'Writing and appending',
      html: `
        <p><code>"w"</code> replaces everything; <code>"a"</code> adds to the end. <code>f.writelines(list)</code> writes many strings at once (again, no newlines added).</p>`,
      examples: [
        {
          code: py`def log(message):
    with open("app.log", "a", encoding="utf-8") as f:
        print(message, file=f)

log("started")
log("loaded 3 users")
log("stopped")

with open("app.log", encoding="utf-8") as f:
    print(f.read().splitlines())

with open("app.log", "w", encoding="utf-8") as f:
    f.write("fresh start\n")       # "w" wiped the old lines

with open("app.log", encoding="utf-8") as f:
    print(f.read().splitlines())`
        }
      ]
    },
    {
      heading: 'When the file is missing',
      html: `
        <p>Opening a missing file for reading raises <code>FileNotFoundError</code>. Catch it when a missing file is a normal situation, such as a first run with no saved data yet.</p>`,
      examples: [
        {
          code: py`def load_lines(path):
    try:
        with open(path, encoding="utf-8") as f:
            return f.read().splitlines()
    except FileNotFoundError:
        print(f"{path} not found, starting empty")
        return []

print(load_lines("todo.txt"))
print(load_lines("missing.txt"))`,
          files: { 'todo.txt': 'buy milk\nwrite report\n' }
        }
      ]
    },
    {
      heading: 'Paths with pathlib',
      html: `
        <p><code>pathlib.Path</code> is the modern way to work with file paths. Join paths with <code>/</code>, and ask a path about itself: <code>.name</code>, <code>.stem</code>, <code>.suffix</code>, <code>.parent</code>, <code>.exists()</code>. It also has shortcuts: <code>.read_text()</code>, <code>.write_text()</code>, <code>.mkdir()</code>, <code>.glob("*.txt")</code>.</p>`,
      examples: [
        {
          code: py`from pathlib import Path

notes = Path("notes")
notes.mkdir(exist_ok=True)
(notes / "monday.txt").write_text("gym\n", encoding="utf-8")
(notes / "tuesday.txt").write_text("piano\nshopping\n", encoding="utf-8")
(notes / "ideas.md").write_text("# ideas\n", encoding="utf-8")

for p in sorted(notes.glob("*.txt")):
    lines = p.read_text(encoding="utf-8").splitlines()
    print(p.name, "|", p.stem, "|", p.suffix, "|", len(lines), "lines")

p = notes / "monday.txt"
print(p, p.parent, p.exists(), (notes / "friday.txt").exists())`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting to close a file: use <code>with</code> and you never have to remember.',
    'Opening with <code>"w"</code> when you meant <code>"a"</code>, wiping the file.',
    'Forgetting that lines read from a file end with <code>"\\n"</code>.',
    'Expecting <code>write()</code> to add a newline.',
    'Building paths by gluing strings with <code>"/"</code> instead of using <code>Path</code>.'
  ],
  recap: [
    '<code>with open(path, mode, encoding="utf-8") as f:</code> opens and auto-closes.',
    'Modes: r read, w overwrite, a append, x create-new, b binary.',
    'Loop over the file for lines; <code>.strip()</code> each one.',
    'Catch <code>FileNotFoundError</code> when a file may not exist yet.',
    '<code>pathlib.Path</code>: join with <code>/</code>, <code>.read_text()</code>, <code>.glob()</code>, <code>.exists()</code>.'
  ],
  exercises: [
    {
      id: 'file-count',
      title: 'Count the lines',
      instructions: `<p>Write <code>count_lines(path)</code> that returns how many <b>non-blank</b> lines the file has (lines with only spaces count as blank). A file <code>poem.txt</code> is ready for you.</p>`,
      files: { 'poem.txt': 'Roses are red\n\nViolets are blue\n   \nPython is neat\n' },
      starter: py`def count_lines(path):
    pass

print(count_lines("poem.txt"))`,
      hint: 'with open(path, encoding="utf-8") as f: then count lines where line.strip() is not empty.',
      solution: py`def count_lines(path):
    with open(path, encoding="utf-8") as f:
        return sum(1 for line in f if line.strip())

print(count_lines("poem.txt"))`,
      tests: py`
test('poem.txt has 3', lambda: assert_equal(count_lines("poem.txt"), 3))
def other():
    with open("t.txt", "w", encoding="utf-8") as f:
        f.write("a\nb\n\nc\nd\n")
    assert_equal(count_lines("t.txt"), 4)
test('another file', other)
test('uses with', lambda: assert_true(uses("With"), "Open the file in a with block."))
`
    },
    {
      id: 'file-save',
      title: 'Save a list',
      instructions: `<p>Write <code>save(path, items)</code> that writes each item on its own line, and <code>load(path)</code> that reads them back as a list of strings (without newlines). <code>load</code> should return <code>[]</code> if the file does not exist.</p>`,
      starter: py`def save(path, items):
    pass

def load(path):
    pass`,
      hint: 'save: open with "w" and write item + "\\n" for each. load: try/except FileNotFoundError around reading, and use .read().splitlines().',
      solution: py`def save(path, items):
    with open(path, "w", encoding="utf-8") as f:
        for item in items:
            f.write(item + "\n")

def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return f.read().splitlines()
    except FileNotFoundError:
        return []`,
      tests: py`
def round_trip():
    save("list.txt", ["eggs", "flour", "sugar"])
    assert_equal(load("list.txt"), ["eggs", "flour", "sugar"])
test('round trip', round_trip)
def overwrite():
    save("list.txt", ["a"])
    save("list.txt", ["b", "c"])
    assert_equal(load("list.txt"), ["b", "c"])
test('save replaces the old content', overwrite)
test('missing file', lambda: assert_equal(load("nope.txt"), []))
`
    },
    {
      id: 'file-words',
      title: 'Most common words',
      instructions: `<p>Write <code>top_words(path, n)</code> that returns the <code>n</code> most common words in the file as a list of <code>(word, count)</code> tuples, most common first. Make words lower case and strip the punctuation <code>.,!?;:</code> from each one. Use <code>collections.Counter</code>.</p>`,
      files: { 'story.txt': 'The cat sat. The cat ran!\nA dog saw the cat; the dog barked.\n' },
      starter: py`from collections import Counter

def top_words(path, n):
    pass

print(top_words("story.txt", 3))`,
      hint: 'Read the text, .lower().split(), then word.strip(".,!?;:") for each. Counter(words).most_common(n).',
      solution: py`from collections import Counter

def top_words(path, n):
    with open(path, encoding="utf-8") as f:
        words = [w.strip(".,!?;:") for w in f.read().lower().split()]
    return Counter(w for w in words if w).most_common(n)

print(top_words("story.txt", 3))`,
      tests: py`
test('top 3', lambda: assert_equal(top_words("story.txt", 3), [("the", 4), ("cat", 3), ("dog", 2)]))
test('top 1', lambda: assert_equal(top_words("story.txt", 1), [("the", 4)]))
`
    },
    {
      id: 'file-glob',
      title: 'Folder report',
      instructions: `<p>A folder <code>docs</code> holds some files. Write <code>sizes(folder)</code> that returns a dict mapping the <b>name</b> of every <code>.txt</code> file in the folder to its number of characters. Use <code>pathlib</code>.</p>`,
      files: { 'docs/a.txt': 'hello', 'docs/b.txt': 'python!', 'docs/c.md': '# not text' },
      starter: py`from pathlib import Path

def sizes(folder):
    pass

print(sizes("docs"))`,
      hint: '{p.name: len(p.read_text(encoding="utf-8")) for p in Path(folder).glob("*.txt")}',
      solution: py`from pathlib import Path

def sizes(folder):
    return {p.name: len(p.read_text(encoding="utf-8")) for p in Path(folder).glob("*.txt")}

print(sizes("docs"))`,
      tests: py`
test('docs', lambda: assert_equal(sizes("docs"), {"a.txt": 5, "b.txt": 7}))
test('uses pathlib', lambda: assert_true("Path(" in source, "Use pathlib.Path."))
`
    }
  ],
  quiz: [
    { q: 'Why open files with <code>with</code>?', options: ['It is faster', 'The file is closed automatically, even on errors', 'It is required for reading', 'It creates a backup'], answer: 1, explain: 'The with block guarantees the file is closed when the block ends.' },
    { q: 'What does mode <code>"w"</code> do to an existing file?', options: ['Adds to the end', 'Raises an error', 'Empties it first', 'Opens it read-only'], answer: 2, explain: '"w" truncates the file. Use "a" to append.' },
    { q: 'Lines you get by looping over a file...', options: ['have no newline', 'end with "\\n" (except maybe the last)', 'are numbers', 'are reversed'], answer: 1, explain: 'Strip them with .strip() or .rstrip("\\n").' },
    { q: 'Which error do you get opening a missing file for reading?', options: ['KeyError', 'IOError only on Windows', 'FileNotFoundError', 'ValueError'], answer: 2, explain: 'FileNotFoundError, a subclass of OSError.' },
    { q: 'What is <code>Path("data/report.csv").suffix</code>?', options: ['"report"', '".csv"', '"data"', '"csv"'], answer: 1, explain: '.suffix includes the dot; .stem is "report", .name is "report.csv".' },
    { q: 'How do you write a line with a newline added for you?', options: ['f.write(text)', 'print(text, file=f)', 'f.read(text)', 'f.line(text)'], answer: 1, explain: 'print(..., file=f) adds "\\n" at the end like a normal print.' }
  ],
  project: {
    id: 'file-journal',
    title: 'Project: A daily journal',
    instructions: `<p>Build a tiny journal stored in a text file. Each entry is one line: <code>date|mood|text</code>, e.g. <code>2026-03-01|happy|Went hiking</code>.</p>
      <ul>
        <li><code>add_entry(path, date, mood, text)</code> appends one line.</li>
        <li><code>read_entries(path)</code> returns a list of dicts <code>{"date":..., "mood":..., "text":...}</code>, skipping blank lines; <code>[]</code> if the file does not exist.</li>
        <li><code>mood_counts(path)</code> returns a dict of mood to how many entries have it.</li>
        <li><code>search(path, word)</code> returns the dates of entries whose text contains <code>word</code>, ignoring case.</li>
      </ul>
      <p>Text may contain <code>|</code>, so split with <code>maxsplit=2</code>.</p>`,
    starter: py`def add_entry(path, date, mood, text):
    pass

def read_entries(path):
    pass

def mood_counts(path):
    pass

def search(path, word):
    pass`,
    hint: 'line.split("|", 2) gives at most 3 parts. Reuse read_entries() inside the other functions.',
    solution: py`def add_entry(path, date, mood, text):
    with open(path, "a", encoding="utf-8") as f:
        f.write(f"{date}|{mood}|{text}\n")

def read_entries(path):
    try:
        with open(path, encoding="utf-8") as f:
            lines = [line.strip() for line in f if line.strip()]
    except FileNotFoundError:
        return []
    entries = []
    for line in lines:
        date, mood, text = line.split("|", 2)
        entries.append({"date": date, "mood": mood, "text": text})
    return entries

def mood_counts(path):
    counts = {}
    for e in read_entries(path):
        counts[e["mood"]] = counts.get(e["mood"], 0) + 1
    return counts

def search(path, word):
    return [e["date"] for e in read_entries(path) if word.lower() in e["text"].lower()]`,
    tests: py`
test('empty journal', lambda: assert_equal(read_entries("j.txt"), []))
def build():
    add_entry("j.txt", "2026-03-01", "happy", "Went hiking")
    add_entry("j.txt", "2026-03-02", "tired", "Long day | lots of email")
    add_entry("j.txt", "2026-03-03", "happy", "Hiking again, then pizza")
    e = read_entries("j.txt")
    assert_equal(len(e), 3)
    assert_equal(e[1], {"date": "2026-03-02", "mood": "tired", "text": "Long day | lots of email"})
test('add and read', build)
test('mood_counts', lambda: assert_equal(mood_counts("j.txt"), {"happy": 2, "tired": 1}))
test('search ignores case', lambda: assert_equal(search("j.txt", "HIKING"), ["2026-03-01", "2026-03-03"]))
`,
    stretch: ['Add <code>entries_between(path, start, end)</code> using date strings (they sort correctly as text!).', 'Write a monthly summary to a second file.']
  }
});
