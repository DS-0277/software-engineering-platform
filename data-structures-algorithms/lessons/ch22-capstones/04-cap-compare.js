window.LESSONS.push({
  id: 'cap-compare',
  title: 'Text Comparison Tool',
  summary: 'What changed between two versions? Like the red and green lines in Git.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Two versions of a text, one tool that shows what was taken out (<code>-</code>) and what came in (<code>+</code>).</p>`,
      examples: [
        { caption: 'Input and output', noRun: true, lang: 'text', code: py`
  milk
- bread
+ dark bread
  eggs
+ jam
` }
      ]
    },
    {
      heading: 'The plan',
      html: `
        <ol><li>The <b>longest common part</b> of the two lists of lines (Chapter 18) is what stayed the same. All the rest was taken out or put in.</li><li>Long texts are mostly equal. So cut off the equal <b>beginning</b> and <b>end</b> first. Only the middle needs the table. This makes the tool quick.</li><li>Show only the changes and a few lines around them.</li><li>If a line was replaced by a similar one, show the <b>words</b> that changed.</li></ol>`,
      tip: 'A lucky fact: the function does not care what the things are. Give it a list of lines, and it compares lines. Give it a list of words, and it compares words.'
    }
  ],
  exercises: [
    {
      id: 'cap-compare-1',
      title: 'Milestone 1: compare two lists',
      instructions: `<p>Write <code>compare(old, new)</code>: a list of pairs <code>(" ", x)</code>, <code>("-", x)</code>, <code>("+", x)</code>. The number of <code>" "</code> must be as big as possible. Where something is replaced, all <code>-</code> come before the <code>+</code>.</p>`,
      starter: py`
def compare(old, new):
    pass

print(compare(["milk", "bread", "eggs"], ["milk", "dark bread", "eggs", "jam"]))
`,
      hint: 'Fill the table from the end: d[i][j] = the longest common part of old[i:] and new[j:]. Then walk from the front: equal, take both. Otherwise "-" if d[i + 1][j] >= d[i][j + 1], else "+".',
      solution: py`
def compare(old, new):
    n, m = len(old), len(new)
    d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            d[i][j] = d[i + 1][j + 1] + 1 if old[i] == new[j] else max(d[i + 1][j], d[i][j + 1])
    out, i, j = [], 0, 0
    while i < n or j < m:
        if i < n and j < m and old[i] == new[j]:
            out.append((" ", old[i]))
            i, j = i + 1, j + 1
        elif j == m or i < n and d[i + 1][j] >= d[i][j + 1]:
            out.append(("-", old[i]))
            i += 1
        else:
            out.append(("+", new[j]))
            j += 1
    return out

print(compare(["milk", "bread", "eggs"], ["milk", "dark bread", "eggs", "jam"]))
`,
      tests: py`
import random
def ok(a, b, same):
    r = compare(a, b); assert_equal([x for s, x in r if s != "+"], list(a), "The old list is not complete."); assert_equal([x for s, x in r if s != "-"], list(b), "The new list is not complete."); assert_equal(sum(s == " " for s, _ in r), same, "More could stay the same.")
@test("Shopping")
def _(): assert_equal(compare(["milk", "bread", "eggs"], ["milk", "dark bread", "eggs", "jam"]), [(" ", "milk"), ("-", "bread"), ("+", "dark bread"), (" ", "eggs"), ("+", "jam")])
@test("Empty lists")
def _(): assert_equal([compare([], []), compare(["a"], []), compare([], ["a"])], [[], [("-", "a")], [("+", "a")]])
@test("As much as possible stays")
def _(): ok("ABCBDAB", "BDCABA", 4); ok("AXBYC", "ABC", 3); ok("abc", "xyz", 0)
`
    },
    {
      id: 'cap-compare-2',
      title: 'Milestone 2: cut the ends',
      instructions: `<p>Write <code>trim(old, new)</code>: returns <code>(start, end)</code>: how many things are equal at the beginning, and how many at the end. They must not overlap. For <code>a b c</code> and <code>a b b c</code> the answer is <code>(2, 1)</code>.</p>`,
      starter: py`
def trim(old, new):
    pass

print(trim(list("abc"), list("abbc")))
`,
      hint: 'First walk from the front. Then from the back, but only while start + end is smaller than the shorter list.',
      solution: py`
def trim(old, new):
    short, start, end = min(len(old), len(new)), 0, 0
    while start < short and old[start] == new[start]:
        start += 1
    while start + end < short and old[-1 - end] == new[-1 - end]:
        end += 1
    return start, end

print(trim(list("abc"), list("abbc")))
`,
      tests: py`
test('trim(list("abc"), list("abbc")) gives (2, 1)', lambda: assert_equal(trim(list("abc"), list("abbc")), (2, 1)))
test('trim(list("abc"), list("abc")) gives (3, 0)', lambda: assert_equal(trim(list("abc"), list("abc")), (3, 0)))
test('trim(list("abc"), list("xyz")) gives (0, 0)', lambda: assert_equal(trim(list("abc"), list("xyz")), (0, 0)))
test('trim([], list("a")) gives (0, 0)', lambda: assert_equal(trim([], list("a")), (0, 0)))
test('trim(list("aaa"), list("aa")) gives (2, 0)', lambda: assert_equal(trim(list("aaa"), list("aa")), (2, 0)))
test('trim(list("xbc"), list("ybc")) gives (0, 2)', lambda: assert_equal(trim(list("xbc"), list("ybc")), (0, 2)))
`
    },
    {
      id: 'cap-compare-3',
      title: 'Milestone 3: only the interesting part',
      instructions: `<p>Write <code>shorten(steps, around=1)</code>: <code>steps</code> is a result of <code>compare</code>. Keep all changes and up to <code>around</code> equal lines before and after each one. Replace each left-out block by <b>one</b> step <code>("…", number)</code> with the number of lines that it hides.</p>`,
      starter: py`
def shorten(steps, around=1):
    pass
`,
      hint: 'First mark which positions are kept. Then walk once and count the hidden ones.',
      solution: py`
def shorten(steps, around=1):
    keep = set()
    for i, (sign, _) in enumerate(steps):
        if sign != " ":
            keep.update(range(i - around, i + around + 1))
    out, hidden = [], 0
    for i, step in enumerate(steps):
        if i in keep:
            if hidden:
                out.append(("…", hidden))
                hidden = 0
            out.append(step)
        else:
            hidden += 1
    if hidden:
        out.append(("…", hidden))
    return out
`,
      tests: py`
test('shorten([(" ", "a"), (" ", "b"), ("-", "c"), (" ", "d"), (" ", "e"), (" ", "f")]) gives [("…", 1), (" ", "b...', lambda: assert_equal(shorten([(" ", "a"), (" ", "b"), ("-", "c"), (" ", "d"), (" ", "e"), (" ", "f")]), [("…", 1), (" ", "b"), ("-", "c"), (" ", "d"), ("…", 2)]))
test('shorten([(" ", "a"), (" ", "b")]) gives [("…", 2)]', lambda: assert_equal(shorten([(" ", "a"), (" ", "b")]), [("…", 2)]))
test('shorten([]) gives []', lambda: assert_equal(shorten([]), []))
test('shorten([("+", "a"), (" ", "b"), (" ", "c"), ("-", "d")]) gives [("+", "a"), (" ", "b"), (" ", "c"), ("-", ...', lambda: assert_equal(shorten([("+", "a"), (" ", "b"), (" ", "c"), ("-", "d")]), [("+", "a"), (" ", "b"), (" ", "c"), ("-", "d")]))
test('shorten([(" ", "a"), ("+", "b"), (" ", "c")], 0) gives [("…", 1), ("+", "b"), ("…", 1)]', lambda: assert_equal(shorten([(" ", "a"), ("+", "b"), (" ", "c")], 0), [("…", 1), ("+", "b"), ("…", 1)]))
`
    }
  ],
  quiz: [
    { q: 'Two files with 10,000 lines differ in one line. What makes the tool quick?', options: ['The equal beginning and end are cut off first', 'A faster table', 'Comparing letters instead of lines'], answer: 0, explain: 'The table then has about one field instead of 100 million.' },
    { q: 'What does the longest common part tell you?', options: ['What was added', 'What stayed the same', 'How long the files are'], answer: 1, explain: 'Everything else is a change.' },
    { q: 'You want to show changed words inside a line. What do you write?', options: ['A new program', 'A table of letters', 'The same function, with a list of words instead of lines'], answer: 2, explain: 'Good functions do not ask for more than they need.' }
  ],
  project: {
    id: 'cap-compare-p',
    title: 'The report',
    instructions: `<p>Write <code>report(old, new, around=1)</code>: two texts, the result is a text.</p>
      <ul><li>Compare <b>line by line</b>, with cut ends, so that two texts with 5000 lines and few changes are quick.</li><li>Each line of the report: the sign, a space, the line. Hidden blocks: <code>… 12 lines</code> (or <code>… 1 line</code>).</li><li>If in one place <b>exactly one</b> line was replaced by one line, and at least one word is the same, then show it as one line with the sign <code>~</code>. Words that went are in <code>[-…-]</code>, new words in <code>{+…+}</code>, each word on its own: <code>~ dark [-red-] {+green+} tea</code>.</li><li>The last line: <code>2 in, 1 out, 1 changed</code>. A <code>~</code> counts only as changed.</li><li>If nothing changed, return only <code>no changes</code>.</li></ul>`,
    starter: py`
def report(old, new, around=1):
    pass

print(report("milk\nred tea\neggs", "milk\ngreen tea\neggs\njam"))
`,
    hint: 'steps = equal beginning + compare(middle) + equal end, all as pairs. Then walk over groups of changes between equal lines: one "-" and one "+" may become a "~". Then count, shorten and write.',
    solution: py`
def compare(old, new):
    n, m = len(old), len(new)
    d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            d[i][j] = d[i + 1][j + 1] + 1 if old[i] == new[j] else max(d[i + 1][j], d[i][j + 1])
    out, i, j = [], 0, 0
    while i < n or j < m:
        if i < n and j < m and old[i] == new[j]:
            out.append((" ", old[i]))
            i, j = i + 1, j + 1
        elif j == m or i < n and d[i + 1][j] >= d[i][j + 1]:
            out.append(("-", old[i]))
            i += 1
        else:
            out.append(("+", new[j]))
            j += 1
    return out

def trim(old, new):
    short, start, end = min(len(old), len(new)), 0, 0
    while start < short and old[start] == new[start]:
        start += 1
    while start + end < short and old[-1 - end] == new[-1 - end]:
        end += 1
    return start, end

def shorten(steps, around):
    keep = set()
    for i, (sign, _) in enumerate(steps):
        if sign != " ":
            keep.update(range(i - around, i + around + 1))
    out, hidden = [], 0
    for i, step in enumerate([*steps, None]):
        if i in keep or step is None:
            if hidden:
                out.append(("…", f"{hidden} line" + "s" * (hidden > 1)))
                hidden = 0
            if step:
                out.append(step)
        else:
            hidden += 1
    return out

def words(old, new):
    steps = compare(old.split(), new.split())
    if all(sign != " " for sign, _ in steps):
        return None
    form = {" ": "{}", "-": "[-{}-]", "+": "{{+{}+}}"}
    return " ".join(form[sign].format(w) for sign, w in steps)

def report(old, new, around=1):
    old, new = old.splitlines(), new.splitlines()
    if old == new:
        return "no changes"
    start, end = trim(old, new)
    middle = compare(old[start:len(old) - end], new[start:len(new) - end])
    steps, group = [(" ", x) for x in old[:start]], []
    for step in [*middle, (" ", None)]:
        if step[0] != " ":
            group.append(step)
            continue
        if [s for s, _ in group] == ["-", "+"] and (both := words(group[0][1], group[1][1])):
            group = [("~", both)]
        steps += group
        group = []
        if step[1] is not None:
            steps.append(step)
    steps += [(" ", x) for x in old[len(old) - end:]]
    n = {s: sum(sign == s for sign, _ in steps) for s in "+-~"}
    lines = [f"{sign} {text}" for sign, text in shorten(steps, around)]
    return "\n".join(lines + [f"{n['+']} in, {n['-']} out, {n['~']} changed"])

print(report("milk\nred tea\neggs", "milk\ngreen tea\neggs\njam"))
`,
    tests: py`
@test("Changed words and a new line")
def _(): assert_equal(report("milk\nred tea\neggs", "milk\ngreen tea\neggs\njam"), "  milk\n~ [-red-] {+green+} tea\n  eggs\n+ jam\n1 in, 0 out, 1 changed")
@test("Nothing changed")
def _(): assert_equal([report("a\nb", "a\nb"), report("", "")], ["no changes"] * 2)
@test("Hidden lines")
def _(): assert_equal(report("a\nb\nc\nd\ne\nf", "a\nb\nc\nx\ne\nf"), "… 2 lines\n  c\n- d\n+ x\n  e\n… 1 line\n1 in, 1 out, 0 changed")
@test("Two for one stays - and +")
def _(): assert_equal(report("red tea", "red tee\nred tea bag"), "- red tea\n+ red tee\n+ red tea bag\n2 in, 1 out, 0 changed")
@test("From nothing")
def _(): assert_equal(report("", "a\nb"), "+ a\n+ b\n2 in, 0 out, 0 changed")
@test("Long texts")
def _(): a = [f"line {i}" for i in range(5000)]; b = a[:]; b[2500] = "row 2500"; assert_equal(report("\n".join(a), "\n".join(b), 0), "… 2500 lines\n~ [-line-] {+row+} 2500\n… 2499 lines\n0 in, 0 out, 1 changed")
`
  }
});
