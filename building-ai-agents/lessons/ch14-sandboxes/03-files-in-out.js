window.LESSONS.push({
  id: 'files-in-out',
  title: 'Files in and out',
  summary: 'What enters, what leaves, who checks.',
  sections: [
    {
      heading: 'The room has two doors',
      html: `
<p>A sandbox that nothing gets into and nothing out of is safe and useless. So there are two doors, and somebody stands at each:</p>
<p><b>In:</b> only what this job needs. As a <b>copy</b>, never the original. Names without surprises.</p>
<p><b>Out:</b> only what was asked for, from <b>one</b> folder. Checked: size, kind, number, content.</p>
`
    },
    {
      heading: 'Surprises in the luggage',
      html: `
<ul><li><b>Paths</b>: a file called <code>../../rules.txt</code> wants to get out of its folder</li><li><b>Bombs</b>: 40 KB zipped, 40 GB unzipped</li><li><b>Formulas</b>: a table cell that begins with <code>=</code> is executed when it's opened in a spreadsheet program</li><li><b>Orders</b>: text in a PDF that's meant for the agent (Chapter 15)</li><li><b>Links</b>: a "file" that's only a reference to <code>/etc/passwd</code></li></ul>
`,
      examples: [
        { caption: 'Unpack a name safely', code: `from pathlib import PurePosixPath

def safe_path(folder, name):
    """The place where a file may go, or an error."""
    p = PurePosixPath(name.replace("\\\\", "/"))
    if p.is_absolute() or ".." in p.parts or not p.name:
        raise ValueError(f"not allowed: {name!r}")
    return str(PurePosixPath(folder) / p)

for name in ["receipts.csv", "2026/december.csv", "../../rules.txt", "/etc/passwd", "..\\\\secret.txt"]:
    try:
        print("ok     ", safe_path("/work/in", name))
    except ValueError as e:
        print("refused", e)` }
      ]
    },
    {
      heading: 'What comes out doesn\'t get straight to the customer',
      html: `
<p>A file made by the agent is a <b>proposal</b>. A program looks at it: does it open? Does it have the columns that were asked for? Is there a stranger's name in it? Only then does it go out, and best with a sentence about how it was made: "Sum of 400 receipts, 1 to 31 December."</p>
`
    }
  ],
  exercises: [
    {
      id: 'files-in-out-1',
      title: 'The customer\'s original',
      instructions: `<p>A customer uploads the only copy of a photo and wants it turned. What does the agent work on?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'On a copy, and the original stays where it is until the customer has seen the result', why: 'A mistake then costs nothing.' },
      { text: 'On a screenshot', why: 'Then the quality is gone.' },
      { text: 'On the original, it\'s only turned', why: 'Until the program is wrong once.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What goes into the room?', options: ['A copy of what this job needs', 'The whole folder, to be on the safe side', 'The originals'], answer: 0, explain: 'What isn\'t in there can\'t be lost or leaked.' },
    { q: 'A file is called <code>../../rules.txt</code>. What does it want?', options: ['To be sorted further up in the list, because full stops come before letters', 'To get out of its folder and overwrite something else', 'Nothing, that\'s a normal name'], answer: 1, explain: 'Check names before you unpack.' },
    { q: 'The agent has made a table. What happens before it goes to the customer?', options: ['Nothing', 'The model says it\'s right', 'A program checks: name, size, columns, formulas'], answer: 2, explain: 'What comes out of the room is a proposal.' }
  ],
  project:
  {
    id: 'files-in-out-p',
    title: 'The guard at the exit',
    instructions: `<p>Write <code>check_out(files, wanted, limit=1_000_000)</code>. <code>files</code> is a dictionary from name to content (text). <code>wanted</code> is a list of expected names. Give back a dictionary with <code>"take"</code> (sorted list of the names that may leave) and <code>"refuse"</code> (dictionary from name to reason). For each file, the first reason that applies counts:</p>
<ul><li>the name contains <code>/</code>, <code>\\\\</code> or <code>..</code>: <code>"path"</code></li><li>it isn't in <code>wanted</code>: <code>"not asked for"</code></li><li>longer than <code>limit</code> characters: <code>"too big"</code></li><li>the name ends in <code>.csv</code> and a cell begins with <code>=</code>, <code>+</code> or <code>@</code>: <code>"formula"</code> (cells are separated by commas and line breaks)</li></ul>
<p>In addition, names that are expected but aren't there appear in <code>"refuse"</code> with the reason <code>"missing"</code>.</p>`,
    starter: `def check_out(files, wanted, limit=1_000_000):
    return {"take": sorted(files), "refuse": {}}

print(check_out({"sum.csv": "work,income\\nchains,96", "notes.txt": "hm"}, ["sum.csv"]))
`,
    hint: '<code>re.split(r"[,\\n]", content)</code> gives the cells. Then <code>cell.strip().startswith(("=", "+", "@"))</code>.',
    solution: `import re

def check_out(files, wanted, limit=1_000_000):
    def reason(name, content):
        if "/" in name or "\\\\" in name or ".." in name:
            return "path"
        if name not in wanted:
            return "not asked for"
        if len(content) > limit:
            return "too big"
        if name.endswith(".csv") and any(c.strip().startswith(("=", "+", "@")) for c in re.split(r"[,\\n]", content)):
            return "formula"

    refuse = {n: reason(n, c) for n, c in files.items() if reason(n, c)}
    take = sorted(n for n in files if n not in refuse)
    refuse.update({n: "missing" for n in wanted if n not in files})
    return {"take": take, "refuse": refuse}

print(check_out({"sum.csv": "work,income\\nchains,96", "notes.txt": "hm"}, ["sum.csv"]))
`,
    tests: `test("Asked for and fine", lambda: assert_equal(check_out({"a.csv": "x,1"}, ["a.csv"]), {"take": ["a.csv"], "refuse": {}}))
test("Not asked for", lambda: assert_equal(check_out({"a.csv": "x", "b.txt": "y"}, ["a.csv"])["refuse"], {"b.txt": "not asked for"}))
test("A path", lambda: assert_equal(check_out({"../a.csv": "x"}, ["../a.csv"])["refuse"], {"../a.csv": "path"}))
test("A formula in a cell", lambda: assert_equal(check_out({"a.csv": "name,1\\n=LINK(\\"x\\"),2"}, ["a.csv"])["refuse"], {"a.csv": "formula"}))
test("In a text, an equals sign is fine", lambda: assert_equal(check_out({"a.txt": "=ok"}, ["a.txt"])["take"], ["a.txt"]))
test("Too big, and missing", lambda: assert_equal(check_out({"a.txt": "x" * 11}, ["a.txt", "b.txt"], limit=10)["refuse"], {"a.txt": "too big", "b.txt": "missing"}))
`
  }
});
