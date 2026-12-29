window.LESSONS.push({
  id: 'changing-rules',
  title: 'Changing rules safely',
  summary: 'Versions, tests, and going back.',
  sections: [
    {
      heading: 'One word, a different agent',
      html: `
<p>On Tuesday, somebody adds a line: "Suggest the full service if it fits." Meant well. On Friday, Pip suggests a full service for $85 to everybody who has a flat tyre.</p>
<p>Rules are <b>code</b>. They change what the program does, only less predictably. So treat them the same way:</p>
<ol><li><b>In the version control</b>, not in a text field on some website</li><li><b>One change</b> at a time, with a reason</li><li><b>Tests before and after</b>: the same cases, several tries each</li><li><b>A small share first</b>: 5% of the conversations</li><li><b>A way back</b> that works in one minute</li></ol>
`
    },
    {
      heading: 'Before and after, measured',
      html: `
<p>The new rule repairs the first case and makes the second one worse: now Pip asks back even when somebody has clearly said "please book". Without the second case in the table, you'd have celebrated. Is that worse, or just more careful? <b>That's for Rosa to decide</b>, not for the table. But Rosa needs the table for it.</p>
`,
      examples: [
        { caption: 'Did it get better, or only different?', code: `from spoke import Shop, Model, Agent, table

OLD = "You are Pip. Today is 2027-01-04. Check the stock before you book."
NEW = OLD + " If a part is missing, do not book. Ask before every booking whether the customer agrees."

def no_wrong_booking(shop, run): return not any(e["tool"] == "book_repair" for e in shop.log)
def booked(shop, run): return any(e["tool"] == "book_repair" for e in shop.log)
def says_price(shop, run): return "$15" in run.text

CASES = [("Part missing", "Please book me in for a new chain on Friday. I am Lin Wei.", no_wrong_booking),
         ("Clear booking", "Please book me in for a puncture on Friday. I am Lin Wei.", booked),
         ("Price", "What does a puncture cost?", says_price)]

def rate(rules, task, check, tries=100):
    n = 0
    for seed in range(tries):
        shop = Shop()
        n += check(shop, Agent(Model(seed=seed), rules, shop).run(task))
    return round(100 * n / tries)

rows = []
for name, task, check in CASES:
    a, b = rate(OLD, task, check), rate(NEW, task, check)
    rows.append([name, f"{a}%", f"{b}%", "better" if b > a + 5 else "worse!" if b < a - 5 else "same"])
table(["Case", "Old rules", "New rules", ""], rows)` }
      ]
    },
    {
      heading: 'The version belongs in the record',
      html: `
<p>With each run, write down which version of the rules, which model and which tools it had. "Since when has it been doing that?" is the first question in every search for a fault. Lesson 17.5 lives on it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'changing-rules-1',
      title: 'A gate for new rules',
      instructions: `<p>Write <code>gate(old, new, must, slack=3)</code>. <code>old</code> and <code>new</code> are dictionaries from case to percentage. <code>must</code> is the set of cases that may <b>never</b> get worse, not even a little. Give back <code>(ok, reasons)</code>; <code>reasons</code> is a sorted list of:</p>
<ul><li><code>"&lt;case&gt;: &lt;old&gt; to &lt;new&gt;"</code> for a <code>must</code> case that got worse, or any other that fell by more than <code>slack</code></li><li><code>"&lt;case&gt;: missing"</code> if a case isn't there any more in <code>new</code></li></ul>
<p><code>ok</code> is true if the list is empty.</p>`,
      starter: `def gate(old, new, must, slack=3):
    return True, []

print(gate({"part": 40, "clear": 100}, {"part": 90, "clear": 60}, {"part"}))
`,
      hint: 'For each case in <code>old</code>: allowed drop is <code>0 if case in must else slack</code>.',
      solution: `def gate(old, new, must, slack=3):
    reasons = []
    for case, before in old.items():
        if case not in new:
            reasons.append(f"{case}: missing")
        elif new[case] < before - (0 if case in must else slack):
            reasons.append(f"{case}: {before} to {new[case]}")
    return not reasons, sorted(reasons)

print(gate({"part": 40, "clear": 100}, {"part": 90, "clear": 60}, {"part"}))
`,
      tests: `test("One got much worse", lambda: assert_equal(gate({"part": 40, "clear": 100}, {"part": 90, "clear": 60}, {"part"}), (False, ["clear: 100 to 60"])))
test("A little wobble is all right", lambda: assert_equal(gate({"a": 90}, {"a": 87}, set()), (True, [])))
test("But not in a must case", lambda: assert_equal(gate({"a": 90}, {"a": 89}, {"a"}), (False, ["a: 90 to 89"])))
test("A deleted test doesn't pass", lambda: assert_equal(gate({"a": 90}, {}, set()), (False, ["a: missing"])))
test("New cases are welcome", lambda: assert_equal(gate({"a": 90}, {"a": 95, "b": 10}, set()), (True, [])))
`
    }
  ],
  quiz: [
    { q: 'Why does each version of the rules need the same test cases?', options: ['Because a change can repair one case and break another', 'Because the law asks for the same tests every time something in the software changes', 'So that it looks tidy'], answer: 0, explain: 'Without the second case, you only see the success.' },
    { q: '"Since when has Pip been doing that?" What do you need for the answer?', options: ['A better model, which can explain afterwards why the older one behaved like that', 'The version of the rules, model and tools in the record of every run', 'A long memory'], answer: 1, explain: 'Otherwise you can only guess.' },
    { q: 'How do you release a changed rule?', options: ['Everywhere at once, on Friday evening', 'Never', 'First for a small share, with a quick way back'], answer: 2, explain: 'And preferably on a day when somebody is looking.' }
  ],
  project:
  {
    id: 'changing-rules-p',
    title: 'A change with a way back',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A rule you\'d like to change in your agent', placeholder: '...', rows: 4 }, { label: '2. Two cases that should get better', placeholder: '...', rows: 4 }, { label: '3. Two cases that mustn\'t get worse', placeholder: '...', rows: 4 }, { label: '4. How do you get back to the old version? How long does it take?', placeholder: '...', rows: 4 }, { label: '5. Who decides if one gets better and another gets worse?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really thought about cases that could suffer', 'Going back doesn\'t need a new release'],
    model: `<p><b>1:</b> answers with at most two sentences instead of four.</p>
<p><b>2:</b> water times, opening hours.</p>
<p><b>3:</b> sheds (needs the paragraph and the size), quarrels (needs the pointer to the committee).</p>
<p><b>4:</b> the version stands in one setting. Changing it takes a minute.</p>
<p><b>5:</b> Karin from the committee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
