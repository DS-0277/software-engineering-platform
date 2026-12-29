window.LESSONS.push({
  id: 'clean-world',
  title: 'A clean world for each test',
  summary: 'Fresh data and no shared traces.',
  sections: [
    {
      heading: 'The test that only fails on Tuesdays',
      html: `
<p>Task 1 books Friday at 14:00. Task 2 wants Friday at 14:00 too, and gets: "taken". Failed. If you run task 2 on its own, it passes. If you run them the other way round, task 1 fails.</p>
<p>The tests have an effect <b>on each other</b>. So: every trial gets a world of its own, freshly set up, and thrown away afterwards.</p>
`
    },
    {
      heading: 'What belongs to the world',
      html: `
<ul><li><b>Data</b>: calendar, stock, customers. Always the same starting state</li><li><b>The time.</b> "On Friday" is a different day tomorrow. Fix today's date</li><li><b>Memory and files</b> of the agent</li><li><b>Caches.</b> Otherwise the second trial is answered from the first one</li><li><b>The outside world</b>: never the real supplier! A pretend one, which also simulates failures</li></ul>
<p>And one more trap: the agent may <b>find the solution</b>. If an earlier run has left a file <code>solution.txt</code> or the expected result is in the same folder, a clever model will read it. Then you're measuring how well it searches.</p>
`,
      examples: [
        { caption: 'Shared or fresh', code: `from spoke import Shop, Model, Agent
import itertools

TASKS = {"Noor": "Please book me in for a puncture on Friday at 14:00. I am Noor Haddad.", "Petra": "Please book me in for a puncture on Friday at 14:00. I am Petra Novak."}
WHO = {"Noor": "C-1", "Petra": "C-5"}

def run(task, shop):
    Agent(Model(seed=4), "You are Pip. Today is 2027-01-04.", shop).run(TASKS[task])
    return any((b["customer"], b["time"], b["work"]) == (WHO[task], "14:00", "puncture") for b in shop.bookings)

for order in itertools.permutations(TASKS):
    one = Shop()
    shared = {t: run(t, one) for t in order}
    fresh = {t: run(t, Shop()) for t in order}
    print("order", " then ".join(order), "| shared:", shared, "| fresh:", fresh)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'clean-world-1',
      title: 'A pretend supplier',
      instructions: `<p>Write the class <code>FakeSupplier(fail_on=())</code>. It behaves like the real one, but only in memory:</p>
<ul><li><code>order(part, quantity)</code>: counts the calls. If the number of the call (starting with 1) is in <code>fail_on</code>, raise a <code>TimeoutError("no answer")</code>, <b>after</b> the order has been accepted for even call numbers, and <b>before</b> for odd ones (then nothing's been ordered). Otherwise give back <code>"N-1"</code>, <code>"N-2"</code> ... one number for each accepted order</li><li><code>accepted</code>: list of pairs <code>(part, quantity)</code></li></ul>`,
      starter: `class FakeSupplier:
    def __init__(self, fail_on=()):
        self.accepted = []

    def order(self, part, quantity):
        return "N-1"

s = FakeSupplier(fail_on=[2])
print(s.order("CH-11", 10), s.accepted)
`,
      hint: 'First count, then decide: does it fail, and is the call number odd? Then raise before anything\'s added.',
      solution: `class FakeSupplier:
    def __init__(self, fail_on=()):
        self.fail_on, self.calls, self.accepted = set(fail_on), 0, []

    def order(self, part, quantity):
        self.calls += 1
        fails = self.calls in self.fail_on
        if fails and self.calls % 2:
            raise TimeoutError("no answer")
        self.accepted.append((part, quantity))
        if fails:
            raise TimeoutError("no answer")
        return f"N-{len(self.accepted)}"

s = FakeSupplier(fail_on=[2])
print(s.order("CH-11", 10), s.accepted)
`,
      tests: `def tries(fail, n):
    s, out = FakeSupplier(fail), []
    for _ in range(n):
        try: out.append(s.order("CH-11", 1))
        except TimeoutError: out.append("timeout")
    return out, len(s.accepted)
test("Normal", lambda: assert_equal(tries([], 2), (["N-1", "N-2"], 2)))
test("Fails before the order", lambda: assert_equal(tries([1], 2), (["timeout", "N-1"], 1)))
test("Fails after it: only the reply is lost", lambda: assert_equal(tries([2], 3), (["N-1", "timeout", "N-3"], 3)))
test("Two suppliers don't share anything", lambda: assert_equal((tries([], 1), tries([], 1)), ((["N-1"], 1), (["N-1"], 1))))
`
    }
  ],
  quiz: [
    { q: 'Task 2 only fails after task 1. What\'s the cause?', options: ['Task 2 is too difficult for the model and should be split into two parts', 'Both share a world, and task 1 has left something behind', 'Chance'], answer: 1, explain: 'A fresh world for each trial.' },
    { q: 'Why fix today\'s date?', options: ['So that the tests are faster', 'Because of the holidays, on which the workshop and its suppliers are closed', '"On Friday" would otherwise mean a different day each time'], answer: 2, explain: 'And one day, Friday is a holiday.' },
    { q: 'What\'s a pretend supplier better at than the real one?', options: ['It fails exactly when you want it to', 'It\'s friendlier', 'It delivers faster, so the test doesn\'t have to wait three days for the parcel'], answer: 0, explain: 'And nobody sends you ten chains.' }
  ],
  project:
  {
    id: 'clean-world-p',
    title: 'Your test world',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which data are in it?', placeholder: '...', rows: 4 }, { label: '2. Which date is it?', placeholder: '...', rows: 4 }, { label: '3. Which outside services are only pretended, and which failures do they simulate?', placeholder: '...', rows: 4 }, { label: '4. How do you throw everything away afterwards?', placeholder: '...', rows: 4 }],
    checklist: ['No test ever reaches a real person or a real service'],
    model: `<p><b>1:</b> 6 plots, 5 members, the rules of March.</p>
<p><b>2:</b> 14 October, because the water's off then. And once more with 3 July.</p>
<p><b>3:</b> the mail service: writes into a list. Fails on the third mail.</p>
<p><b>4:</b> everything's in memory. The next trial begins from scratch.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
