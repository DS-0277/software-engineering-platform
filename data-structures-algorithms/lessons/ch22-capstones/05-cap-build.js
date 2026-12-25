window.LESSONS.push({
  id: 'cap-build',
  title: 'Build System',
  summary: 'One file changed. What must be made again, and in which order?',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A program is made of many parts. The finished app needs the logic and the pictures, the logic needs its source file. When <b>one</b> file changes, only the parts that depend on it should be made again. Tools such as <code>make</code>, Gradle and Bazel do exactly this.</p>`,
      examples: [
        { caption: 'A build file', noRun: true, lang: 'text', code: py`
app: logic pictures
logic: logic.src rules.txt
pictures: logo.png
` }
      ]
    },
    {
      heading: 'The plan',
      html: `
        <ol><li><b>Read</b> the rules: a target and what it needs.</li><li><b>Order</b>: a depth-first search that puts a target in the list after all its needs (topological sort, Chapter 14). A circle is an error, and the message should show it.</li><li><b>What is old?</b> Dates of files can lie. Better: the <b>content</b>. For each target we remember a hash (Chapter 6) of everything that went into it. If the hash is the same as last time, we skip the work.</li></ol>`
    },
    {
      heading: 'Stop early',
      html: `
        <p>There is a nice effect. Somebody adds only a comment to <code>logic.src</code>. <code>logic</code> is made again, but the result is the <b>same</b> as before. Then the hash of <code>app</code> does not change, and <code>app</code> is not made again. This is called <b>early cutoff</b>.</p>`,
      tip: 'Notice how small the pieces are: one search, one dictionary, one hash. Most big tools are made of such simple parts.'
    }
  ],
  exercises: [
    {
      id: 'cap-build-1',
      title: 'Milestone 1: read the rules',
      instructions: `<p>Write <code>read_rules(text)</code>: a dictionary target to list of needs. Empty lines and lines with <code>#</code> at the beginning are skipped. A target may have no needs. If a target appears twice, raise a <code>ValueError</code> with its name in the message.</p>`,
      starter: py`
def read_rules(text):
    pass

print(read_rules("app: logic pictures\nlogic: logic.src"))
`,
      hint: 'target, _, needs = line.partition(":"), then needs.split()',
      solution: py`
def read_rules(text):
    rules = {}
    for line in text.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        target, _, needs = line.partition(":")
        target = target.strip()
        if target in rules:
            raise ValueError(f"two rules for {target}")
        rules[target] = needs.split()
    return rules

print(read_rules("app: logic pictures\nlogic: logic.src"))
`,
      tests: py`
@test("Rules")
def _(): assert_equal(read_rules("# my app\napp: logic pictures\n\nlogic:  logic.src\nclean:"), {"app": ["logic", "pictures"], "logic": ["logic.src"], "clean": []})
@test("The same target twice")
def _():
    try: read_rules("a: b\na: c")
    except ValueError as e: assert_true("a" in str(e))
    else: assert_true(False, "A ValueError was expected.")
`
    },
    {
      id: 'cap-build-2',
      title: 'Milestone 2: the right order',
      instructions: `<p>Write <code>order(rules, target)</code>: a list of all <b>targets</b> (not files) that are needed for <code>target</code>, each one after its needs, <code>target</code> last. Go through the needs in the order in which they are written. Names without a rule are files and are left out. If there is a circle, raise a <code>ValueError</code> with the message <code>circle: a &gt; b &gt; a</code>.</p>`,
      starter: py`
def order(rules, target):
    pass

print(order({"app": ["logic", "pictures"], "logic": ["x"], "pictures": ["logic"]}, "app"))
`,
      hint: 'A list "way" of the targets that are open now. If you meet a name that is in it, the circle is way[way.index(name):] + [name].',
      solution: py`
def order(rules, target):
    done, way = [], []
    def visit(name):
        if name in done or name not in rules:
            return
        if name in way:
            raise ValueError("circle: " + " > ".join([*way[way.index(name):], name]))
        way.append(name)
        for need in rules[name]:
            visit(need)
        way.pop()
        done.append(name)
    visit(target)
    return done

print(order({"app": ["logic", "pictures"], "logic": ["x"], "pictures": ["logic"]}, "app"))
`,
      tests: py`
@test("Needs first")
def _(): assert_equal(order({"app": ["logic", "pictures"], "logic": ["x"], "pictures": ["logic"], "other": []}, "app"), ["logic", "pictures", "app"]); assert_equal([order({"a": []}, "a"), order({}, "file")], [["a"], []])
@test("A circle is shown")
def _():
    for r, t, m in (({"a": ["b"], "b": ["a"]}, "a", "circle: a > b > a"), ({"a": ["b"], "b": ["c"], "c": ["b"]}, "a", "circle: b > c > b"), ({"a": ["a"]}, "a", "circle: a > a")):
        try: order(r, t)
        except ValueError as e: assert_equal(str(e), m)
        else: assert_true(False, "A ValueError was expected.")
@test("Each one only once")
def _(): r = {f"t{i}": [f"t{i - 1}", f"t{i - 2}"] if i > 1 else [] for i in range(60)}; assert_equal(len(order(r, "t59")), 60)
`
    },
    {
      id: 'cap-build-3',
      title: 'Milestone 3: who is touched?',
      instructions: `<p>Write <code>touched(rules, changed)</code>: the set of all targets that depend on one of the <code>changed</code> files, directly or through other targets.</p>`,
      starter: py`
def touched(rules, changed):
    pass
`,
      hint: 'Turn the arrows round: need to targets that use it. Then a search from the changed files.',
      solution: py`
def touched(rules, changed):
    used_by = {}
    for target, needs in rules.items():
        for need in needs:
            used_by.setdefault(need, []).append(target)
    found, stack = set(), list(changed)
    while stack:
        for target in used_by.get(stack.pop(), []):
            if target not in found:
                found.add(target)
                stack.append(target)
    return found
`,
      tests: py`
test('touched({"app": ["logic", "pics"], "logic": ["x"], "pics": ["y"]}, ["x"]) gives {"logic", "app"}', lambda: assert_equal(touched({"app": ["logic", "pics"], "logic": ["x"], "pics": ["y"]}, ["x"]), {"logic", "app"}))
test('touched({"app": ["logic", "pics"], "logic": ["x"], "pics": ["y"]}, ["x", "y"]) gives {"logic", "pics", "app"}', lambda: assert_equal(touched({"app": ["logic", "pics"], "logic": ["x"], "pics": ["y"]}, ["x", "y"]), {"logic", "pics", "app"}))
test('touched({"app": ["x"]}, ["z"]) gives set()', lambda: assert_equal(touched({"app": ["x"]}, ["z"]), set()))
test('touched({}, []) gives set()', lambda: assert_equal(touched({}, []), set()))
test('touched({f"t{i}": [f"t{i - 1}"] for i in range(1, 3000)}, ["t0"]) == {f"t{i}" for i in range(1, 3000)} give...', lambda: assert_equal(touched({f"t{i}": [f"t{i - 1}"] for i in range(1, 3000)}, ["t0"]) == {f"t{i}" for i in range(1, 3000)}, True))
`
    }
  ],
  quiz: [
    { q: 'Why is a hash of the content better than the date of a file?', options: ['Hashes are shorter', 'A new date does not mean that the content is new', 'Dates cannot be compared'], answer: 1, explain: 'Copying a file or switching branches changes dates, but not the content.' },
    { q: 'What is early cutoff?', options: ['The build stops at the first error', 'Old targets are deleted', 'A target was made again, but the result is the same, so nothing above it is made'], answer: 2, explain: 'It works only if you compare results, not dates.' },
    { q: 'Why does a build system need a topological order?', options: ['Everything that a target needs must be ready first', 'To save memory', 'The rules must be in alphabetical order'], answer: 0, explain: 'And if there is a circle, no order exists.' }
  ],
  project: {
    id: 'cap-build-p',
    title: 'The build system',
    instructions: `<p>Write the class <code>Builder(rules, make)</code>:</p>
      <ul><li><code>rules</code> as in milestone 2. <code>make(target, parts)</code> does the work: <code>parts</code> is the list of contents of the needs, in order. It returns the content of the target (a text).</li><li><code>build(target, files)</code>: <code>files</code> is a dictionary file name to content (texts). Returns the list of targets that were really <b>made</b> in this call, in order.</li><li><code>content[target]</code> holds the result of each target.</li><li>A target is made only if the contents of its needs are not the same as the last time it was made. Keep the results of older versions too: if somebody undoes a change, nothing is made again.</li><li>A need that is neither a rule nor a file: <code>ValueError("missing: name")</code>. A circle: as in milestone 2.</li></ul>`,
    starter: py`
class Builder:
    def __init__(self, rules, make):
        pass

    def build(self, target, files):
        pass
`,
    hint: 'cache[(target, key)] = result, where key is a hash of the parts, or simply tuple(parts). Go through order(rules, target). After each target set content[target].',
    solution: py`
import hashlib

def order(rules, target):
    done, way = [], []
    def visit(name):
        if name in done or name not in rules:
            return
        if name in way:
            raise ValueError("circle: " + " > ".join([*way[way.index(name):], name]))
        way.append(name)
        for need in rules[name]:
            visit(need)
        way.pop()
        done.append(name)
    visit(target)
    return done

class Builder:
    def __init__(self, rules, make):
        self.rules, self.make = rules, make
        self.cache, self.content = {}, {}

    def build(self, target, files):
        made = []
        for name in order(self.rules, target):
            parts = []
            for need in self.rules[name]:
                if need in self.rules:
                    parts.append(self.content[need])
                elif need in files:
                    parts.append(files[need])
                else:
                    raise ValueError(f"missing: {need}")
            key = name, hashlib.sha256(repr(parts).encode()).hexdigest()
            if key not in self.cache:
                self.cache[key] = self.make(name, parts)
                made.append(name)
            self.content[name] = self.cache[key]
        return made
`,
    tests: py`
R = {"app": ["logic", "pics"], "logic": ["logic.src", "rules.txt"], "pics": ["logo.png"]}
F = {"logic.src": "a+b", "rules.txt": "r", "logo.png": "L"}
def make(t, parts): return t + "(" + ",".join(p.split("#")[0] for p in parts) + ")"
@test("Everything the first time, nothing the second time")
def _(): b = Builder(R, make); assert_equal([b.build("app", F), b.build("app", F)], [["logic", "pics", "app"], []]); assert_equal(b.content["app"], "app(logic(a+b,r),pics(L))")
@test("Only what is touched")
def _(): b = Builder(R, make); b.build("app", F); assert_equal(b.build("app", {**F, "logo.png": "M"}), ["pics", "app"]); assert_equal(b.content["app"], "app(logic(a+b,r),pics(M))")
@test("Early cutoff")
def _(): b = Builder(R, make); b.build("app", F); assert_equal(b.build("app", {**F, "logic.src": "a+b# a note"}), ["logic"])
@test("Undo")
def _(): b = Builder(R, make); b.build("app", F); b.build("app", {**F, "logo.png": "M"}); assert_equal(b.build("app", F), []); assert_equal(b.content["app"], "app(logic(a+b,r),pics(L))")
@test("Errors")
def _():
    for r, m in (({"a": ["x"]}, "missing: x"), ({"a": ["b"], "b": ["a"]}, "circle: a > b > a")):
        try: Builder(r, make).build("a", {})
        except ValueError as e: assert_equal(str(e), m)
        else: assert_true(False, "A ValueError was expected.")
@test("Only a part")
def _(): b = Builder(R, make); assert_equal([b.build("pics", F), b.build("app", F)], [["pics"], ["logic", "app"]])
`
  }
});
