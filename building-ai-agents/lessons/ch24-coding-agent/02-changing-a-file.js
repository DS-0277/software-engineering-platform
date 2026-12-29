window.LESSONS.push({
  id: 'changing-a-file',
  title: 'Changing a file',
  summary: 'Exact edits, and why they fail.',
  sections: [
    {
      heading: 'Three ways to change something',
      html: `
<ol><li><b>Write the whole file afresh.</b> Simple. But for one changed line in 800, it writes 800 lines: slow, dear, and sometimes line 412 is missing afterwards</li><li><b>By line number</b>: "replace line 5". Short. But after the first change, all the numbers are shifted</li><li><b>Search and replace</b>: "replace this piece of text with that one". This is what most coding agents do: <code>edit(path, old, new)</code></li></ol>
<p>The third has one condition: <code>old</code> must occur <b>exactly once</b>. That's its strength. If the agent remembers the file wrongly, the edit fails, instead of quietly doing damage.</p>
`,
      examples: [
        { caption: 'edit, with messages that help', code: `def edit(files, path, old, new):
    text = files[path]
    n = text.count(old)
    if n == 1:
        files[path] = text.replace(old, new)
        return "ok"
    if n > 1:
        lines = [i for i, line in enumerate(text.splitlines(), 1) if old.splitlines()[0] in line]
        return f"found {n} times (lines {lines}). Take more lines around it."
    squeeze = lambda s: "".join(s.split())
    if squeeze(old) in squeeze(text):
        return "not found, but it's there with other spaces. Copy it exactly."
    return "not found. Read the file again."

FILES = {"price.py": "def price_of(m):\\n    hours = m // 60 + 1\\n    return hours * 60\\n\\ndef tax(m):\\n    return hours * 60\\n"}
for old in ("hours = m // 60 + 1", "return hours * 60", "hours=m//60+1", "hours = round(m / 60)"):
    print(f"{old:24} | {edit(dict(FILES), 'price.py', old, 'X')}")` }
      ]
    },
    {
      heading: 'Safety with changes',
      html: `
<ul><li><b>Read first, then change.</b> The harness can enforce that: whoever hasn't read a file in this run may not change it. And if it has changed on disk since: read again</li><li><b>Every change can be undone.</b> The simplest is Git: a commit before the agent begins</li><li><b>Show the difference</b>, not the file. People read ten changed lines, not eight hundred</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'changing-a-file-1',
      title: 'The edit tool',
      instructions: `<p>Write the class <code>Editor(files)</code>. <code>read(path)</code> gives back the text and remembers that (and in which state) it was read. <code>edit(path, old, new)</code> gives back:</p>
<ul><li><code>"read it first"</code> if the path hasn't been read yet</li><li><code>"changed since you read it"</code> if the content is no longer the one that was read (somebody else has written)</li><li><code>"nothing to change"</code> if <code>old == new</code></li><li><code>"found N times"</code> if <code>old</code> doesn't occur exactly once</li><li>otherwise make the change and give back <code>"ok"</code>. Your own changes count as read</li></ul>
<p><code>undo()</code> takes back the last successful change and gives back its path, or <code>None</code> if there isn't one.</p>`,
      starter: `class Editor:
    def __init__(self, files):
        self.files = files

    def read(self, path):
        return self.files[path]

    def edit(self, path, old, new):
        self.files[path] = self.files[path].replace(old, new)
        return "ok"

    def undo(self):
        return None

e = Editor({"a.py": "x = 1"})
print(e.edit("a.py", "1", "2"), e.read("a.py"), e.edit("a.py", "1", "2"), e.files)
`,
      hint: '<code>self.seen[path]</code> is the text as it was when last read. <code>self.past</code> is a list of <code>(path, text before)</code>.',
      solution: `class Editor:
    def __init__(self, files):
        self.files, self.seen, self.past = files, {}, []

    def read(self, path):
        self.seen[path] = self.files[path]
        return self.files[path]

    def edit(self, path, old, new):
        if path not in self.seen:
            return "read it first"
        text = self.files[path]
        if text != self.seen[path]:
            return "changed since you read it"
        if old == new:
            return "nothing to change"
        if text.count(old) != 1:
            return f"found {text.count(old)} times"
        self.past.append((path, text))
        self.files[path] = self.seen[path] = text.replace(old, new)
        return "ok"

    def undo(self):
        if not self.past:
            return None
        path, text = self.past.pop()
        self.files[path] = self.seen[path] = text
        return path

e = Editor({"a.py": "x = 1"})
print(e.edit("a.py", "1", "2"), e.read("a.py"), e.edit("a.py", "1", "2"), e.files)
`,
      tests: `N = lambda: Editor({"a": "x = 1\\ny = 1\\n"})
def order():
    e = N(); r = [e.edit("a", "x", "z")]; e.read("a"); r += [e.edit("a", "1", "2"), e.edit("a", "q", "2"), e.edit("a", "x", "x"), e.edit("a", "x = 1", "x = 2"), e.edit("a", "y = 1", "y = 3")]
    assert_equal(r, ["read it first", "found 2 times", "found 0 times", "nothing to change", "ok", "ok"]); assert_equal(e.files["a"], "x = 2\\ny = 3\\n")
test("Read, exact, twice in a row", order)
def other():
    e = N(); e.read("a"); e.files["a"] = "new"; assert_equal(e.edit("a", "new", "x"), "changed since you read it"); e.read("a"); assert_equal(e.edit("a", "new", "x"), "ok")
test("Somebody else was faster", other)
def undo():
    e = N(); e.read("a"); e.edit("a", "x", "z"); e.edit("a", "y", "w"); assert_equal((e.undo(), e.files["a"], e.undo(), e.undo()), ("a", "z = 1\\ny = 1\\n", "a", None)); assert_equal(e.edit("a", "x = 1", "ok"), "ok")
test("Back, step by step", undo)
`
    }
  ],
  quiz: [
    { q: 'Why must <code>old</code> occur exactly once?', options: ['So that it\'s clear which place is meant, and a wrong memory doesn\'t do damage', 'To save time', 'Because of Python, where the same line may only occur once in each file'], answer: 0, explain: 'Better a failed edit than a wrong one.' },
    { q: '<code>old</code> occurs four times. What does the agent do?', options: ['Replace all four', 'Take a few more lines around it, until it\'s unique', 'Give up'], answer: 1, explain: 'The message should say exactly that.' },
    { q: 'What\'s the disadvantage of writing the whole file afresh?', options: ['None', 'It\'s forbidden by most operating systems while a file is open somewhere else', 'Slow and dear, and lines can get lost without anybody noticing'], answer: 2, explain: 'For small files it\'s fine.' }
  ],
  project:
  {
    id: 'changing-a-file-p',
    title: 'Changing without damage',
    instructions: `<p>Your agent is supposed to be able to change a text (rules, notices, notes).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which of the three ways fits?', placeholder: '...', rows: 4 }, { label: '2. How does it notice that somebody else has changed something?', placeholder: '...', rows: 4 }, { label: '3. How do you undo it?', placeholder: '...', rows: 4 }, { label: '4. What do people get to see?', placeholder: '...', rows: 4 }],
    checklist: ['No change can be lost without anybody noticing'],
    model: `<p><b>1:</b> search and replace, the rules have 300 lines.</p>
<p><b>2:</b> the version when reading, checked when writing.</p>
<p><b>3:</b> every version is kept.</p>
<p><b>4:</b> old line red, new line green, "Karin, all right?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
