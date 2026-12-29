window.LESSONS.push({
  id: 'files-as-a-desk',
  title: 'Files as a desk',
  summary: 'Notes and drafts outside the context.',
  sections: [
    {
      heading: 'A place to put things down',
      html: `
<p>A carpenter doesn't hold all the boards in their hands. They put them down and pick up the one they need. An agent can do the same if you give it <b>files</b>: a small folder in which it can write, read and search.</p>
<ul><li><code>plan.md</code>: what's still to do</li><li><code>findings.md</code>: what it has found out, with sources</li><li><code>draft.md</code>: the text that's just being written</li></ul>
<p>There are three advantages: the context stays small. The files <b>survive</b> summarising and even a crash. And you can look at them while it's working.</p>
`
    },
    {
      heading: 'Large results go straight to the desk',
      html: `
<p>A useful trick in the harness: if a tool result is too big, the code puts it into a file and gives the model only the beginning and the name.</p>
<p>The model hasn't seen 399 lines, only three, and still finds the right one.</p>
`,
      examples: [
        { caption: 'Too big? Onto the desk with it', code: `from spoke import tokens

desk = {}

def put_down(name, result, limit=60):
    if tokens(result) <= limit:
        return result
    file = f"results/{name}-{len(desk) + 1}.txt"
    desk[file] = result
    lines = result.split("\\n")
    return "\\n".join(lines[:3]) + f"\\n[{len(lines)} lines in {file}. Use read_file or search_file]"

def search_file(file, word):
    return [f"{n}: {line}" for n, line in enumerate(desk[file].split("\\n"), 1) if word.lower() in line.lower()][:5]

catalogue = "\\n".join(f"CH-{n} chain for {n % 4 + 8} gears, \${20 + n % 17}" for n in range(1, 400))
print(put_down("catalogue", catalogue))
print(search_file("results/catalogue-1.txt", "CH-11 "))` }
      ]
    },
    {
      heading: 'Rules for the desk',
      html: `
<ul><li><b>A folder per run.</b> Otherwise Pip reads yesterday's notes about somebody else</li><li><b>Tell it about the folder.</b> "Write what you've found into findings.md after each supplier"</li><li><b>Not a second memory.</b> What should be known next month belongs in the memory (Chapter 9), and there's more to consider there</li><li><b>Paths checked by code.</b> <code>../../keys.txt</code> isn't on the desk</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'files-as-a-desk-1',
      title: 'A safe desk',
      instructions: `<p>Write a class <code>Desk</code> with <code>write(path, text)</code>, <code>read(path)</code> and <code>list()</code>.</p>
<ul><li>Paths may contain only lower case letters, digits, <code>-</code>, <code>_</code>, <code>.</code> and <code>/</code>. They mustn't begin with <code>/</code> or contain <code>..</code>. Otherwise: <code>ValueError</code></li><li><code>write</code> gives back a short confirmation such as <code>"plan.md: 3 lines"</code></li><li><code>read</code> of an unknown file: <code>ValueError</code> with the names of the files there are</li><li><code>list</code> gives back the names, sorted</li></ul>`,
      starter: `class Desk:
    def __init__(self):
        self.files = {}

    def write(self, path, text):
        self.files[path] = text

d = Desk()
print(d.write("plan.md", "a\\nb\\nc"))
`,
      hint: '<code>re.fullmatch(r"[a-z0-9_\\-./]+", path)</code>, plus the two checks. Number of lines: <code>text.count("\\n") + 1</code>.',
      solution: `import re

class Desk:
    def __init__(self):
        self.files = {}

    def _check(self, path):
        if not re.fullmatch(r"[a-z0-9_\\-./]+", path) or path.startswith("/") or ".." in path:
            raise ValueError(f"{path} is not a path on the desk. Use something like notes/plan.md")

    def write(self, path, text):
        self._check(path)
        self.files[path] = text
        return f"{path}: {text.count(chr(10)) + 1} lines"

    def read(self, path):
        self._check(path)
        if path not in self.files:
            raise ValueError(f"No file {path}. There are: " + (", ".join(self.list()) or "none"))
        return self.files[path]

    def list(self):
        return sorted(self.files)

d = Desk()
print(d.write("plan.md", "a\\nb\\nc"))
`,
      tests: `def ok():
    d = Desk(); assert_equal(d.write("notes/plan.md", "a\\nb\\nc"), "notes/plan.md: 3 lines"); d.write("a.md", "x"); assert_equal((d.read("a.md"), d.list()), ("x", ["a.md", "notes/plan.md"]))
test("Write, read, list", ok)
for bad in ("../keys.txt", "/etc/passwd", "notes/../../x", "a b.md"):
    test(f"{bad} is refused", lambda bad=bad: assert_raises(ValueError, lambda: Desk().write(bad, "x")))
test("Reading is checked too", lambda: assert_raises(ValueError, lambda: Desk().read("../keys.txt")))
def names():
    d = Desk(); d.write("plan.md", "x")
    try: d.read("plna.md")
    except ValueError as e: assert_true("plan.md" in str(e), "name the files"); return
    raise AssertionError("raise a ValueError")
test("A typing mistake gets help", names)
`
    }
  ],
  quiz: [
    { q: 'What\'s good about files next to the context?', options: ['They keep the context small and survive a summary or a crash', 'Models can only read files, so everything else has to be turned into one first', 'They\'re faster than tools'], answer: 0, explain: 'And you can look over the agent\'s shoulder.' },
    { q: 'A result has 400 lines. What does the harness do?', options: ['Give the model all 400 lines, since it can\'t know beforehand what will be important', 'Throw it away', 'Put it into a file, and give the model the beginning and the name'], answer: 2, explain: 'With a search, it finds what it needs.' },
    { q: 'Why check the paths?', options: ['Because file names with special characters lead to mistakes on some computers', 'So that nothing outside the folder can be read or overwritten', 'Because of capital letters'], answer: 1, explain: '<code>../</code> leads out of the folder.' }
  ],
  project:
  {
    id: 'files-as-a-desk-p',
    title: 'A folder for a long job',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A job of your agent that takes longer than ten steps', placeholder: '...', rows: 4 }, { label: '2. Three files, and what\'s in each', placeholder: '...', rows: 4 }, { label: '3. The sentence in the rules that says when to write into them', placeholder: '...', rows: 4 }, { label: '4. When is the folder deleted?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody could continue the job with only the folder'],
    model: `<p><b>1:</b> the yearly report of the garden club.</p>
<p><b>2:</b> <code>sources.md</code> (which minutes I've read), <code>numbers.md</code> (members, fees, harvest), <code>report.md</code>.</p>
<p><b>3:</b> "After each set of minutes, write the numbers into numbers.md with the date and the page."</p>
<p><b>4:</b> four weeks after the report has been approved.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
