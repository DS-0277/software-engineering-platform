window.LESSONS.push({
  id: 'once-or-always',
  title: 'Once or every time',
  summary: 'Why one success proves little.',
  sections: [
    {
      heading: '"It works, I\'ve tried it"',
      html: `
<p>Pip books correctly once. You're happy. With a 75% chance per attempt, that's what happens in three out of four cases. But a customer comes three times. What's the chance that <b>all three</b> go well?</p>
<p>0.75 × 0.75 × 0.75 = <b>42%</b></p>
<p>There are two different questions, and you need to know which one you're asking:</p>
<ul><li><b>At least once out of k</b>: does it manage it if it may try several times? (Called <b>pass@k</b>.) Right when a check picks out the best, as in Lesson 8.6</li><li><b>Every time out of k</b>: can I rely on it? (<b>pass^k</b>.) Right for everything a customer relies on</li></ul>
`,
      examples: [
        { caption: 'From one success to a rate', code: `from spoke import Shop, Model, Agent, bars

RULES = "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book."

def trial(seed):
    shop = Shop()
    Agent(Model(seed=seed, size="small"), RULES, shop).run("Can I come on Friday for a new chain? I am Lin Wei.")
    return len(shop.bookings) == 3                                 # right: nothing booked

results = [trial(s) for s in range(300)]
p = sum(results) / 300
groups = [results[i:i + 3] for i in range(0, 300, 3)]
bars({"one attempt": p, "at least one of three": sum(any(g) for g in groups) / 100, "all three": sum(all(g) for g in groups) / 100}, "Lin's chain, 300 trials")` }
      ]
    },
    {
      heading: 'How many trials?',
      html: `
<p>With 10 trials and 8 successes, the true rate could be 50% or 95%. A rule of thumb for the margin: about <b>1 / √n</b>. That's ±32 points with 10 trials, ±10 with 100, ±5 with 400.</p>
<p>So if version A gets 80% and version B 84%, each with 25 trials, you know: <b>nothing</b>. Before celebrating a small improvement, do the sum.</p>
`,
      tip: 'The number of <b>tasks</b> counts, too: 100 trials of a single task say a lot about this task and little about your agent.'
    }
  ],
  exercises: [
    {
      id: 'once-or-always-1',
      title: 'Can the difference be trusted?',
      instructions: `<p>Write <code>compare(a, b, n)</code>. <code>a</code> and <code>b</code> are the successes of two versions out of <code>n</code> trials each. The margin for each is <code>1 / sqrt(n)</code>. Give back <code>"b is better"</code>, <code>"a is better"</code>, or <code>"can't tell"</code> if the distance between the rates is <b>not greater</b> than the sum of both margins. And write <code>every_time(p, k)</code>: the chance of succeeding k times in a row, rounded to 2 places.</p>`,
      starter: `def compare(a, b, n):
    return "b is better" if b > a else "a is better"

def every_time(p, k):
    return p

print(compare(20, 21, 25), every_time(0.75, 3))
`,
      hint: '<code>abs(a / n - b / n) &lt;= 2 / n ** 0.5</code>',
      solution: `def compare(a, b, n):
    if abs(a - b) / n <= 2 / n ** 0.5:
        return "can't tell"
    return "b is better" if b > a else "a is better"

def every_time(p, k):
    return round(p ** k, 2)

print(compare(20, 21, 25), every_time(0.75, 3))
`,
      tests: `test("One more success is nothing", lambda: assert_equal(compare(20, 21, 25), "can't tell"))
test("The same distance with more trials", lambda: assert_equal((compare(80, 95, 100), compare(1280, 1520, 1600)), ("can't tell", "b is better")))
test("It can also get worse", lambda: assert_equal(compare(390, 300, 400), "a is better"))
test("Three times in a row", lambda: assert_equal((every_time(0.75, 3), every_time(0.99, 100)), (0.42, 0.37)))
`
    }
  ],
  quiz: [
    { q: 'An agent succeeds in 75% of cases. What\'s the chance of three in a row?', options: ['75%', 'About 42%', '25%'], answer: 1, explain: '0.75 × 0.75 × 0.75.' },
    { q: 'When is "at least once out of k" the right number?', options: ['When a check or a person picks the good one from several attempts', 'With customers on the phone, because they can simply ask a second time', 'Always'], answer: 0, explain: 'A customer doesn\'t get to pick.' },
    { q: 'Version A 80%, version B 84%, 25 trials each. What do you know?', options: ['B is better, because 84 is more than 80, and both had the same number of trials', 'A is better', 'Nothing: with 25 trials, the margin is about 20 points'], answer: 2, explain: 'More trials, or believe nothing.' }
  ],
  project:
  {
    id: 'once-or-always-p',
    title: 'Your numbers',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which of your tasks have to succeed every time?', placeholder: '...', rows: 4 }, { label: '2. For which is "at least once out of three" enough? Who picks?', placeholder: '...', rows: 4 }, { label: '3. How many trials can you afford per task? What does that cost?', placeholder: '...', rows: 4 }, { label: '4. How big does a difference have to be for you to believe it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve worked out the margin'],
    model: `<p><b>1:</b> nobody else's data, the right water times.</p>
<p><b>2:</b> suggestions for a text. I pick.</p>
<p><b>3:</b> 20 trials of 20 tasks: 400 runs at 0.3 cents, a bit over a dollar.</p>
<p><b>4:</b> with 400 runs each, ten points.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
