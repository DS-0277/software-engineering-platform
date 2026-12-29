window.LESSONS.push({
  id: 'careful-launch',
  title: 'A careful launch',
  summary: 'Watching silently first, then a few customers.',
  sections: [
    {
      heading: 'Not everybody at once',
      html: `
<p>Your tests are green. All the same, reality is different from the tests: people write strangely, ask for things you haven't thought of, send photos of their dog. So you let the agent out <b>step by step</b>:</p>
<ol><li><b>Shadow.</b> It reads real questions and writes answers, but <b>nobody sees them</b>. You compare with what Rosa really answered</li><li><b>Suggestion.</b> Rosa sees its answer and sends it, changes it or throws it away</li><li><b>A few.</b> 5% of customers get answers directly</li><li><b>More</b>: 25%, 50%, 100%, each time only if the numbers are good</li><li><b>And always the way back</b>: one switch, and everything's as it was yesterday</li></ol>
`
    },
    {
      heading: 'The arithmetic behind it',
      html: `
<p>If a mistake affects 1 out of 50 customers and you begin with 5% of 200 a day, that's 10 customers. On average you meet the mistake after five days, and <b>one</b> customer is affected. With 100% from the start, there'd be 20 in the same five days.</p>
<p>You also learn from it how long to wait: long enough to be able to <b>see</b> the mistakes you're afraid of. "Quiet for an hour" says nothing if there have been eight customers.</p>
`
    },
    {
      heading: 'Always the same customer on the same side',
      html: `
<p>If Noor gets the new Pip today and the old one tomorrow, nobody understands anything, Noor least of all. So don't throw dice, but <b>calculate the side from the customer number</b>. Then it's always the same one, and if you go from 5% to 25%, the first 5% remain in it.</p>
<p>The word in <code>salt</code> is important: take a different one for each launch. Otherwise it's always the same 5% who are the first to stumble over your mistakes.</p>
`,
      examples: [
        { caption: 'Same customer, same side', code: `import hashlib

def bucket(customer, salt="pip-7"):
    return int(hashlib.sha256(f"{salt}:{customer}".encode()).hexdigest(), 16) % 100

people = [f"C-{n}" for n in range(1, 1001)]
for percent in (5, 25, 50):
    inside = {c for c in people if bucket(c) < percent}
    print(f"{percent:3}%: {len(inside):3} of 1,000 customers, C-1 has the {'new' if 'C-1' in inside else 'old'} one")
small, large = ({c for c in people if bucket(c) < p} for p in (5, 25))
print("everybody from the 5% is also in the 25%:", small <= large)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'careful-launch-1',
      title: 'Forward, stay or back?',
      instructions: `<p>Write <code>next_step(now, new, old, seen)</code>. <code>now</code> is the current percentage from the steps <code>[0, 5, 25, 50, 100]</code>. <code>new</code> and <code>old</code> are dictionaries with <code>"ok"</code> (share of successful jobs) and <code>"bad"</code> (number of serious incidents). <code>seen</code> is the number of customers who have had the new version at this step. In this order:</p>
<ul><li>at least one serious incident in the new version: <code>(0, "back: serious incident")</code></li><li><code>seen</code> under 50: <code>(now, "wait: only N customers")</code> (exception: at 0% you're allowed to begin, whatever <code>seen</code> is)</li><li><code>new["ok"]</code> more than 0.03 below <code>old["ok"]</code>: one step back, <code>"back: worse"</code></li><li>otherwise one step forward, <code>"forward"</code>; at 100: <code>(100, "done")</code></li></ul>`,
      starter: `def next_step(now, new, old, seen):
    return 100, "forward"

print(next_step(5, {"ok": 0.94, "bad": 0}, {"ok": 0.95, "bad": 0}, 60))
`,
      hint: '<code>STEPS.index(now)</code> and one place further or back. Round the difference (<code>round(..., 6)</code>), otherwise 0.95 - 0.92 is a tiny bit more than 0.03.',
      solution: `STEPS = [0, 5, 25, 50, 100]

def next_step(now, new, old, seen):
    i = STEPS.index(now)
    if new["bad"]:
        return 0, "back: serious incident"
    if seen < 50 and now:
        return now, f"wait: only {seen} customers"
    if now and round(old["ok"] - new["ok"], 6) > 0.03:
        return STEPS[i - 1], "back: worse"
    return (100, "done") if now == 100 else (STEPS[i + 1], "forward")

print(next_step(5, {"ok": 0.94, "bad": 0}, {"ok": 0.95, "bad": 0}, 60))
`,
      tests: `N = lambda now, ok=.95, bad=0, seen=99: next_step(now, {"ok": ok, "bad": bad}, {"ok": .95, "bad": 0}, seen)
test("Forward", lambda: assert_equal([N(0, 0, 0, 0), N(5), N(50), N(100)], [(5, "forward"), (25, "forward"), (100, "forward"), (100, "done")]))
test("Too few to say anything", lambda: assert_equal(N(5, seen=8), (5, "wait: only 8 customers")))
test("Worse", lambda: assert_equal([N(25, .91), N(25, .92), N(5, .5)], [(5, "back: worse"), (50, "forward"), (0, "back: worse")]))
test("Serious: at once, even with few customers", lambda: assert_equal(N(50, 1, 1, 3), (0, "back: serious incident")))
`
    }
  ],
  quiz: [
    { q: 'What\'s a shadow launch?', options: ['The agent answers real questions, but nobody sees the answers', 'A launch at night', 'A launch without tests'], answer: 0, explain: 'You compare with what people really answered.' },
    { q: 'Why do you calculate the side from the customer number instead of throwing dice?', options: ['It\'s quicker', 'So that the same customer always gets the same version', 'For data protection, because then nobody\'s name goes into the calculation'], answer: 1, explain: 'And so that the first 5% remain in the 25%.' },
    { q: 'After an hour with eight customers, everything\'s quiet. Up to 100%?', options: ['Yes', 'Only on Fridays', 'No: with eight customers, you couldn\'t even have seen most mistakes'], answer: 2, explain: 'Wait long enough to be able to see something.' }
  ],
  project:
  {
    id: 'careful-launch-p',
    title: 'Your launch plan',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Shadow: with what do you compare, for how long?', placeholder: '...', rows: 4 }, { label: '2. The first group', placeholder: '...', rows: 4 }, { label: '3. Your steps, and the condition for each', placeholder: '...', rows: 4 }, { label: '4. How do you switch it off, and who may do it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried out the way back'],
    model: `<p><b>1:</b> two weeks, against the numbers that Karin typed in.</p>
<p><b>2:</b> six members who know about it.</p>
<p><b>3:</b> 6, then 20, then all. Condition: no wrong entry, and at most 1 in 10 goes to Karin.</p>
<p><b>4:</b> a switch on the club's page. Karin, Mina, Omar.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
