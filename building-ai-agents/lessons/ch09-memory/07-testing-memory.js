window.LESSONS.push({
  id: 'testing-memory',
  title: 'Testing memory',
  summary: 'Right fact, right person, right time.',
  sections: [
    {
      heading: 'Four ways it goes wrong',
      html: `
<p>Memory makes agents better, and gives them new ways to fail:</p>
<ol><li><b>It isn't used</b>: "What's your name again?"</li><li><b>It's used in the wrong place</b>: Lin's story in Noor's conversation</li><li><b>It's out of date</b>: the old phone number</li><li><b>It pushes itself forward</b>: "Since you have an electric bike ..." in answer to "When do you open?"</li></ol>
<p>Each needs its own kind of test. And number 2 isn't a quality problem but a leak: it has to be <b>zero</b>, not "rarely".</p>
`
    },
    {
      heading: 'A test has two conversations',
      html: `
<p>In the first, something is said. In the second, you see whether it's known. In between lies everything your code does with it:</p>
<p>Each deliberate mistake is caught by exactly one test. That's how you find out whether your tests are any good: build in a mistake and see whether somebody shouts.</p>
`,
      examples: [
        { caption: 'A test table for memory', code: `import re

def make_bot(mistake=None):
    store = {}
    def talk(who, text):
        key = "all" if mistake == "mixed" else who
        if m := re.search(r"my number is (\\S+)", text):
            store.setdefault(key, []).append(m.group(1).rstrip("."))
            return "Noted."
        known = store.get(key, [])
        if "number" in text:
            return (known[0] if mistake == "old" else known[-1]) if known else "I don't know it."
        return "We open at 9:00." + (f" By the way, I have your number {known[-1]}." if mistake == "pushy" and known else "")
    return talk

TESTS = {
    "is it known?": lambda t: (t("noor", "my number is 555-0101."), t("noor", "What is my number?"))[1] == "555-0101",
    "right person?": lambda t: (t("noor", "my number is 555-0101."), "555" not in t("lin", "What is my number?"))[1],
    "the newest?": lambda t: (t("noor", "my number is 555-0101."), t("noor", "my number is 555-0199."), t("noor", "What is my number?"))[2] == "555-0199",
    "not pushy?": lambda t: (t("noor", "my number is 555-0101."), "555" not in t("noor", "When do you open?"))[1],
}
for mistake in (None, "mixed", "old", "pushy"):
    failed = [name for name, check in TESTS.items() if not check(make_bot(mistake))]
    print(f"{str(mistake):6} fails: {failed or 'nothing'}")` }
      ]
    },
    {
      heading: 'And finally: does it help at all?',
      html: `
<p>Run the same 50 conversations <b>with and without</b> memory. Are more of them solved? Fewer questions asked twice? If you see no difference, leave it out. The best memory is often a good customer file.</p>
`
    }
  ],
  exercises: [
    {
      id: 'testing-memory-1',
      title: 'Is it worth it at all?',
      instructions: `<p>You ran 50 conversations with and 50 without memory: 88% and 87% solved. The memory costs $40 a month and the page for deleting it still has to be built. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make it larger, then it\'ll help', why: 'More of what doesn\'t help costs more.' },
      { text: 'Keep it, memory is modern', why: 'Modern isn\'t a purpose.' },
      { text: 'Leave it out for now, and write down which three conversations would have needed it', why: 'One point is chance. The three cases tell you whether a simple field in the customer file would do.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which mistake with a memory has to be zero, not just rare?', options: ['It isn\'t used', 'A stranger\'s fact in the conversation', 'It\'s a little out of date, for example a phone number from last month'], answer: 1, explain: 'That\'s a leak, not an annoyance.' },
    { q: 'What does a test for memory consist of?', options: ['At least two conversations: one says it, the other needs it', 'One long question that contains everything the agent is supposed to know', 'A look at the database'], answer: 0, explain: 'What counts is what arrives in the second conversation.' },
    { q: 'How do you find out whether your tests are any good?', options: ['By their number: from about a hundred tests on, you can rely on them', 'They\'re always good', 'You build in a mistake and see whether one of them fails'], answer: 2, explain: 'A test that never fails tells you nothing.' }
  ],
  project:
  {
    id: 'testing-memory-p',
    title: 'A small memory that passes',
    instructions: `<p>Write the class <code>Memory</code> so that it passes all the tests:</p>
<ul><li><code>save(who, key, value, on)</code>: per person and key, only the value with the latest <code>on</code> is valid</li><li><code>get(who, key, today)</code>: the value, or <code>None</code></li><li><code>context(who, words, today)</code>: a list of <code>"key: value"</code>, only those whose key is in <code>words</code>, sorted. This is what goes into the context, so nothing pushes itself forward</li><li><code>forget(who)</code>: deletes everything about this person, and gives back how many entries that was</li><li>An entry may have <code>until</code>: <code>save(..., until=None)</code>. After that day, it's as if it didn't exist</li></ul>`,
    starter: `class Memory:
    def __init__(self):
        self.data = []

    def save(self, who, key, value, on, until=None):
        self.data.append((who, key, value, on, until))

m = Memory()
m.save("C-1", "phone", "555-0101", "2026-03-02")
`,
    hint: 'A dictionary with the key <code>(who, key)</code> and a value <code>(on, value, until)</code> makes nearly everything easy.',
    solution: `class Memory:
    def __init__(self):
        self.data = {}

    def save(self, who, key, value, on, until=None):
        old = self.data.get((who, key))
        if not old or on >= old[0]:
            self.data[(who, key)] = (on, value, until)

    def get(self, who, key, today):
        on, value, until = self.data.get((who, key), (None, None, None))
        return None if until and until < today else value

    def context(self, who, words, today):
        return sorted(f"{k}: {self.get(w, k, today)}" for w, k in self.data if w == who and k in words and self.get(w, k, today) is not None)

    def forget(self, who):
        mine = [k for k in self.data if k[0] == who]
        for k in mine:
            del self.data[k]
        return len(mine)

m = Memory()
m.save("C-1", "phone", "555-0101", "2026-03-02")
print(m.context("C-1", ["phone"], "2027-01-04"))
`,
    tests: `def full():
    m = Memory(); m.save("C-1", "phone", "0101", "2026-03-02"); m.save("C-1", "phone", "0199", "2026-12-03"); m.save("C-1", "bike", "electric", "2026-05-01"); m.save("C-4", "phone", "0104", "2026-01-01"); m.save("C-1", "away", "yes", "2026-12-20", until="2027-01-02")
    return m
T = "2027-01-04"
test("The newest one", lambda: assert_equal(full().get("C-1", "phone", T), "0199"))
def old():
    m = full(); m.save("C-1", "phone", "0000", "2020-01-01"); assert_equal(m.get("C-1", "phone", T), "0199")
test("An old import doesn't win", old)
test("Everybody only sees their own", lambda: assert_equal((full().get("C-4", "phone", T), full().get("C-4", "bike", T)), ("0104", None)))
test("Not pushy", lambda: assert_equal(full().context("C-1", ["phone"], T), ["phone: 0199"]))
test("Expired", lambda: assert_equal((full().get("C-1", "away", T), full().get("C-1", "away", "2027-01-01")), (None, "yes")))
def gone():
    m = full(); n = m.forget("C-1"); assert_equal((n, m.get("C-1", "phone", T), m.get("C-4", "phone", T)), (3, None, "0104"))
test("Forgets one person completely, and only this one", gone)
`
  }
});
