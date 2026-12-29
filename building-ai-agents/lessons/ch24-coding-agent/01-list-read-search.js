window.LESSONS.push({
  id: 'list-read-search',
  title: 'List, read, search',
  summary: 'Finding its way through files.',
  sections: [
    {
      heading: 'The most successful agents of all',
      html: `
<p>Nowhere are agents used as much as in programming. There's a reason for it: a program has something that most tasks haven't: <b>tests that tell you at once whether it's right.</b> That's the best feedback a loop can have.</p>
<p>How to <b>work</b> with such an agent is taught in the Agentic Coding course on this shelf. Here, you build a tiny one yourself. After that, the big ones hold no more secrets: it's the loop from Chapter 3 with six tools.</p>
`
    },
    {
      heading: 'The first three tools',
      html: `
<p>An agent in an unknown project does what you'd do too: look round, search, read.</p>
<ul><li><code>list_files(folder)</code>: what is there?</li><li><code>search(text)</code>: where does <code>price_of</code> occur? File, line, the line itself</li><li><code>read_file(path, from, to)</code>: a part of a file, <b>with line numbers</b></li></ul>
<p>It doesn't get the whole project into its context. Even a small one has 200,000 tokens. It fetches what it needs (Lesson 7.3).</p>
<p>Look at the second step: the agent guessed the path wrongly. The message names the right one, and in the next step it works. That's Lesson 4.4 in action.</p>
`,
      examples: [
        { caption: 'Three tools on files in memory', code: `from spoke import tool, ToolError, Script, Agent

FILES = {"shop/price.py": "RATE = 60\\n\\ndef price_of(minutes):\\n    # whole hours, rounded up\\n    hours = minutes // 60 + 1\\n    return hours * RATE\\n",
         "shop/calendar.py": "def is_open(day):\\n    return day not in ('Sat', 'Sun')\\n",
         "tests/test_price.py": "from shop.price import price_of\\n\\ndef test_one_hour():\\n    assert price_of(60) == 60\\n"}

@tool
def list_files(folder: str = ""):
    """List the files. folder: only below this folder"""
    return [p for p in sorted(FILES) if p.startswith(folder)]

@tool
def search(text: str):
    """Find a text in all files. Gives file, line number and line."""
    return [f"{p}:{n}: {line.strip()}" for p, t in sorted(FILES.items()) for n, line in enumerate(t.splitlines(), 1) if text in line][:20]

@tool
def read_file(path: str, start: int = 1, end: int = 200):
    """Read a file with line numbers."""
    if path not in FILES:
        raise ToolError(f"No file {path}. Similar: {[p for p in FILES if p.split('/')[-1] == path.split('/')[-1]] or sorted(FILES)}")
    return "\\n".join(f"{n:3} {line}" for n, line in enumerate(FILES[path].splitlines(), 1) if start <= n <= end)

plan = Script([{"name": "search", "input": {"text": "price_of"}}, {"name": "read_file", "input": {"path": "price.py"}}, {"name": "read_file", "input": {"path": "shop/price.py"}}, "Line 5: // 60 + 1 is one hour too much for exactly 60 minutes."])
run = Agent(plan, "", [list_files, search, read_file]).run("60 minutes cost 120. Why?")
for m in run.messages[1:]:
    print(m["role"], "|", [c["name"] for c in m["calls"]] if m.get("calls") else str(m["content"])[:110])` }
      ]
    },
    {
      heading: 'Small things with a large effect',
      html: `
<ul><li><b>Line numbers</b> when reading: the agent can say "line 5", and so can you</li><li><b>At most 20 hits</b> when searching, with "and 340 more". Otherwise a search for <code>the</code> fills the desk</li><li><b>Leave out</b> what nobody wants to read: <code>node_modules</code>, <code>.git</code>, pictures, generated files</li><li><b>A file with notes for agents</b> at the top of the project (<code>AGENTS.md</code>): how do you run the tests, what's where, what's not allowed? Saves ten searches on every run</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'list-read-search-1',
      title: 'A good search tool',
      instructions: `<p>Write <code>search(files, text, most=5, skip=("node_modules/", ".git/"))</code>. <code>files</code> goes from path to content. Look for <code>text</code> in each line (upper and lower case doesn't matter), files sorted by path, and leave out those whose path <b>contains</b> something from <code>skip</code>. Give back a list of <code>"path:line: content"</code> (content without spaces at the edges, cut to 60 characters), at most <code>most</code>. If there are more, append a line <code>"... and N more. Search more precisely."</code>. Nothing found: <code>["Nothing found for 'text'."]</code>.</p>`,
      starter: `def search(files, text, most=5, skip=("node_modules/", ".git/")):
    return [p for p in files if text in files[p]]

print(search({"a.py": "x = 1\\nprice = 2"}, "PRICE"))
`,
      hint: 'Collect all the hits first, then cut.',
      solution: `def search(files, text, most=5, skip=("node_modules/", ".git/")):
    hits = [f"{path}:{n}: {line.strip()[:60]}" for path in sorted(files) if not any(s in path for s in skip)
            for n, line in enumerate(files[path].splitlines(), 1) if text.lower() in line.lower()]
    if not hits:
        return [f"Nothing found for '{text}'."]
    more = len(hits) - most
    return hits[:most] + ([f"... and {more} more. Search more precisely."] if more > 0 else [])

print(search({"a.py": "x = 1\\nprice = 2"}, "PRICE"))
`,
      tests: `F = {"b.py": "Price\\n  price = 1", "a.py": "x\\nprice", "node_modules/z.py": "price", "lib/.git/c": "price"}
test("Sorted, with lines", lambda: assert_equal(search(F, "price"), ["a.py:2: price", "b.py:1: Price", "b.py:2: price = 1"]))
test("Too many", lambda: assert_equal(search({"a": "x\\n" * 9}, "x", 2), ["a:1: x", "a:2: x", "... and 7 more. Search more precisely."]))
test("Nothing", lambda: assert_equal(search(F, "bike"), ["Nothing found for 'bike'."]))
test("Long lines", lambda: assert_equal(len(search({"a": "x" * 500}, "x")[0]), 65))
`
    }
  ],
  quiz: [
    { q: 'Why is programming such a good field for agents?', options: ['Tests tell at once whether it\'s right', 'Programs are short, so a whole one always fits easily into the context', 'There are no mistakes there'], answer: 0, explain: 'Feedback in the loop is worth more than a bigger model.' },
    { q: 'Why does <code>read_file</code> show line numbers?', options: ['So that it looks the way it does in a real editor, which models are used to', 'So that the agent and people can talk about exact places', 'To save tokens'], answer: 1, explain: '"Line 5" can be found by anybody.' },
    { q: 'A search has 340 hits. What does the tool give back?', options: ['All of them', 'None', 'The first ones, and the hint to search more precisely'], answer: 2, explain: 'The size of results, Lesson 4.3.' }
  ],
  project:
  {
    id: 'list-read-search-p',
    title: 'Find your own way',
    instructions: `<p>Take a project that you don't know (or an old one of yours).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A question about it', placeholder: '...', rows: 4 }, { label: '2. Your first three searches', placeholder: '...', rows: 4 }, { label: '3. How many files did you have to read in the end?', placeholder: '...', rows: 4 }, { label: '4. What would you write into `AGENTS.md`?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t open any file at random'],
    model: `<p><b>1:</b> where is it decided that water is off in October?</p>
<p><b>2:</b> "water", "october", "month in".</p>
<p><b>3:</b> two out of 31.</p>
<p><b>4:</b> "Rules are in rules.json, not in the code. Tests: python -m pytest. Never change data/."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
