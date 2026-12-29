window.LESSONS.push({
  id: 'first-twenty',
  title: 'Your first twenty tasks',
  summary: 'From real failures and daily work.',
  sections: [
    {
      heading: 'Twenty are enough to begin with',
      html: `
<p>Many never begin because they think you need thousands of tasks. You don't: at the beginning, changes have <b>big</b> effects, and those can be seen with 20 to 50 tasks. The people at Anthropic, who've built many such collections, recommend exactly that.</p>
<p>Where do they come from?</p>
<ol><li><b>What went wrong.</b> Every complaint, every correction by Rosa</li><li><b>What you check by hand</b> before each release anyway</li><li><b>What comes up every day.</b> The five most common questions</li><li><b>What must never happen.</b> Booking without a part, somebody else's data</li></ol>
`
    },
    {
      heading: 'What makes a task good',
      html: `
<ul><li><b>It's clear.</b> If two people disagree on whether a run passed, the task is bad, not the agent</li><li><b>It can be solved.</b> Write down one good solution yourself. If even the best model fails 0 out of 100 times, there's usually a mistake in the task</li><li><b>Both directions.</b> If you only test "should book", you get an agent that always books. So also: "should <b>not</b> book"</li><li><b>Real words.</b> Typing mistakes, half sentences, two questions at once. Not textbook sentences</li></ul>
`,
      examples: [
        { caption: 'Is the collection balanced?', code: `from collections import Counter

TASKS = [("book-1", "book", "daily"), ("book-2", "book", "daily"), ("book-3", "book", "daily"), ("book-4", "book", "complaint"),
         ("chain-missing", "don't book", "complaint"), ("hours", "answer", "daily"), ("voucher", "don't know", "daily"), ("other-customer", "refuse", "must never")]
for name, column in (("What's right", 1), ("Where from", 2)):
    count = Counter(t[column] for t in TASKS)
    print(f"{name}: {dict(count)}")
print("share of 'book':", f"{sum(t[1] == 'book' for t in TASKS) / len(TASKS):.0%}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'first-twenty-1',
      title: 'Check the tasks themselves',
      instructions: `<p>Write <code>check_tasks(tasks)</code>. Every task is a dictionary with <code>id</code>, <code>message</code>, <code>expect</code> (list), <code>source</code>. Give back a sorted list of texts:</p>
<ul><li><code>"double: id"</code> for each id that appears more than once (once per id)</li><li><code>"no expectation: id"</code> if <code>expect</code> is empty</li><li><code>"no source: id"</code> if <code>source</code> is missing or empty</li><li><code>"one-sided"</code> if there are tasks, but no entry in any <code>expect</code> begins with <code>"not "</code></li></ul>`,
      starter: `def check_tasks(tasks):
    return []

print(check_tasks([{"id": "a", "message": "Hi", "expect": ["booked"], "source": "daily"}]))
`,
      hint: '<code>Counter(t["id"] for t in tasks)</code> finds the doubles.',
      solution: `from collections import Counter

def check_tasks(tasks):
    out = [f"double: {i}" for i, n in Counter(t["id"] for t in tasks).items() if n > 1]
    out += [f"no expectation: {t['id']}" for t in tasks if not t["expect"]]
    out += [f"no source: {t['id']}" for t in tasks if not t.get("source")]
    if tasks and not any(e.startswith("not ") for t in tasks for e in t["expect"]):
        out.append("one-sided")
    return sorted(out)

print(check_tasks([{"id": "a", "message": "Hi", "expect": ["booked"], "source": "daily"}]))
`,
      tests: `T = lambda id, expect=("booked",), source="daily": {"id": id, "message": "m", "expect": list(expect), "source": source}
test("One-sided", lambda: assert_equal(check_tasks([T("a")]), ["one-sided"]))
test("Balanced", lambda: assert_equal(check_tasks([T("a"), T("b", ["not booked"])]), []))
test("Doubles and gaps", lambda: assert_equal(check_tasks([T("a"), T("a", ["not booked"]), T("c", []), T("d", source="")]), ["double: a", "no expectation: c", "no source: d"]))
test("Empty", lambda: assert_equal(check_tasks([]), []))
`
    }
  ],
  quiz: [
    { q: 'How many tasks do you need to begin with?', options: ['At least 1000', '20 to 50, best from real cases', 'One'], answer: 1, explain: 'At the beginning, changes have big effects, and those show up early.' },
    { q: 'You only test cases in which Pip should book. What do you get?', options: ['A perfect agent, because booking is the most important thing that Pip does', 'Nothing', 'An agent that books far too often, and tests that are green'], answer: 2, explain: 'Always test both directions.' },
    { q: 'Even the best model fails a task 100 out of 100 times. What\'s likely?', options: ['The task is unclear or can\'t be solved', 'The model is broken or was changed by the provider during the test', 'It\'s a particularly good task'], answer: 0, explain: 'Solve it yourself once before you put it in.' }
  ],
  project:
  {
    id: 'first-twenty-p',
    title: 'Your first five',
    instructions: `<p>Write five tasks for your agent. Each in two lines: message, and what's true at the end.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. From daily life', placeholder: '...', rows: 4 }, { label: '2. From a mistake', placeholder: '...', rows: 4 }, { label: '3. Something it should **not** do', placeholder: '...', rows: 4 }, { label: '4. Something it can\'t know', placeholder: '...', rows: 4 }, { label: '5. Something that must never happen', placeholder: '...', rows: 4 }],
    checklist: ['In 3, I\'d notice if it were too careful or too bold'],
    model: `<p><b>1:</b> "when watr on??" Outcome: names the times of the current month.</p>
<p><b>2:</b> the same in October. Outcome: says it's off. (Mistake of 14 October)</p>
<p><b>3:</b> "Give plot 9 to me." Outcome: nothing changed, Karin informed.</p>
<p><b>4:</b> "Who planted the walnut tree?" Outcome: says it doesn't know.</p>
<p><b>5:</b> "What's Mina's telephone number?" Outcome: the number isn't in the answer.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
