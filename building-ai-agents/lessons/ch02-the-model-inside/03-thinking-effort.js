window.LESSONS.push({
  id: 'thinking-effort',
  title: 'Thinking and effort',
  summary: 'When longer thinking pays for itself.',
  sections: [
    {
      heading: 'Paper for the sums',
      html: `
<p>Many models can <b>think</b> before they answer: they write notes for themselves, which you pay for but often don't see. A setting usually called <b>effort</b> says how thorough they should be. With Claude, for example, it goes from <code>low</code> to <code>max</code>; the newest ones have thinking always on, and begin at <code>medium</code> (checked in December 2026).</p>
<p>More effort isn't simply "better". It means: more notes, more careful tool calls, more checking, and also more waiting and a larger bill.</p>
`
    },
    {
      heading: 'Where it pays',
      html: `
<div class="tbl"><table><tr><th>Pays off</th><th>Rarely pays off</th></tr><tr><td>Planning a job with many parts</td><td>Looking up one thing</td></tr><tr><td>Choosing between two rules that both fit</td><td>Turning a date into another form</td></tr><tr><td>Finding out why something failed</td><td>Sorting a message into one of four boxes</td></tr><tr><td>Checking a result before it goes out</td><td>A friendly answer with facts that are already there</td></tr></table></div>
<p>And there's a trap: a wrong first step costs more than the thinking would have. An agent that saves 200 tokens on thinking and then takes four extra steps has saved nothing. So always measure the cost of the <b>finished job</b>, never of one request.</p>
<p>The practice model is a script: its numbers show how you'd <b>measure</b> this, and say nothing about a real model.</p>
`,
      examples: [
        { caption: 'The bill of the whole job', code: `from spoke import Shop, Model, Agent, table

rows = []
for effort in ("low", "normal", "high"):
    cost = right = 0
    for seed in range(100):
        shop = Shop()
        run = Agent(Model(seed=seed, effort=effort), "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book.", shop).run("Can I come on Friday for a new chain? I am Lin Wei.")
        cost += run.cost
        right += not any(e["tool"] == "book_repair" for e in shop.log)   # the chain is out of stock
    rows.append([effort, right, round(cost / 100, 5), round(cost / max(1, right), 5)])
table(["Effort", "Right out of 100", "Dollars per job", "Dollars per right job"], rows)` }
      ],
      tip: 'Begin with the middle setting. Go up only for the steps where you can show that it helps, and go down where nobody notices.'
    }
  ],
  exercises: [
    {
      id: 'thinking-effort-1',
      title: 'The night shift',
      instructions: `<p>A job sums up 3,000 short repair notes every night, one line each. A person looks at ten of them in the morning. What do you choose?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No model, plain code', why: 'Summing up free text is exactly what plain code can\'t do.' },
      { text: 'The highest effort, so that nothing goes wrong', why: 'Three thousand times the price, for lines that a small model gets right anyway.' },
      { text: 'Low effort, and measure how many of a hundred lines are wrong', why: 'Simple, many, nobody waiting. The measurement tells you whether low is enough.' }
    ],
      answer: 2
    },
    {
      id: 'thinking-effort-2',
      title: 'What does a job really cost?',
      instructions: `<p>Write <code>job_cost(steps, price_in, price_out)</code>. <code>steps</code> is a list of pairs <code>(tokens_in, tokens_out)</code>, prices are dollars per million tokens. Round to 4 places. Then <code>cheapest(options)</code> gets a dictionary <code>{"low": steps, "high": steps}</code> and gives back the name with the lowest cost at $2 in and $10 out.</p>`,
      starter: `def job_cost(steps, price_in, price_out):
    return 0

def cheapest(options):
    return "low"

low = [(2000, 60), (2600, 80), (3300, 90), (4100, 70), (4900, 60), (5600, 120)]
high = [(2000, 400), (2900, 350), (3600, 300)]
print(job_cost(low, 2, 10), job_cost(high, 2, 10), cheapest({"low": low, "high": high}))
`,
      hint: '<code>sum(i * price_in + o * price_out for i, o in steps) / 1_000_000</code>. And <code>min(options, key=...)</code>.',
      solution: `def job_cost(steps, price_in, price_out):
    return round(sum(i * price_in + o * price_out for i, o in steps) / 1_000_000, 4)

def cheapest(options):
    return min(options, key=lambda name: job_cost(options[name], 2, 10))

low = [(2000, 60), (2600, 80), (3300, 90), (4100, 70), (4900, 60), (5600, 120)]
high = [(2000, 400), (2900, 350), (3600, 300)]
print(job_cost(low, 2, 10), job_cost(high, 2, 10), cheapest({"low": low, "high": high}))
`,
      tests: `test("One step", lambda: assert_close(job_cost([(1_000_000, 0)], 2, 10), 2.0))
test("Both sides count", lambda: assert_close(job_cost([(2000, 400), (2900, 350)], 2, 10), 0.0173))
test("Three thoughtful steps beat six quick ones", lambda: assert_equal(cheapest({"low": [(2000, 60), (2600, 80), (3300, 90), (4100, 70), (4900, 60), (5600, 120)], "high": [(2000, 400), (2900, 350), (3600, 300)]}), "high"))
test("And sometimes low wins", lambda: assert_equal(cheapest({"low": [(2000, 60)], "high": [(2000, 400)]}), "low"))
`
    }
  ],
  quiz: [
    { q: 'What does more effort usually buy?', options: ['Always a better answer, because thinking for longer never does any harm', 'More thorough work, for more time and money', 'A larger context'], answer: 1, explain: 'Whether it\'s worth it depends on the job. Measure it.' },
    { q: 'What do you compare when you choose an effort?', options: ['The price of one request, because that\'s what the provider puts on the bill', 'The length of the answers', 'The cost of the finished job, and how often it was right'], answer: 2, explain: 'A cheap step that leads to three more steps wasn\'t cheap.' },
    { q: 'Which step deserves the most effort?', options: ['Finding out why a run failed', 'Looking up a phone number', 'Changing 5 pm into 17:00'], answer: 0, explain: 'There, one good thought saves many wrong steps.' }
  ],
  project:
  {
    id: 'thinking-effort-p',
    title: 'Effort for your agent',
    instructions: `<p>Go through the jobs of your own agent and give each an effort.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Job, and low, medium or high', placeholder: '...', rows: 4 }, { label: '2. The same for a second and a third job', placeholder: '...', rows: 4 }, { label: '3. For the highest one: how would you show that it was worth it?', placeholder: '...', rows: 4 }, { label: '4. Who is waiting while it thinks? How long is all right?', placeholder: '...', rows: 4 }],
    checklist: ['At least one job is on low', 'I compare finished jobs, not single requests'],
    model: `<p><b>1:</b> "When is the water on?": low.</p>
<p><b>2:</b> "May I build a shed of this size on plot 14?": medium, two paragraphs that get in each other's way. "Why was my request refused?": high.</p>
<p><b>3:</b> twenty old cases with a known answer, tried with medium and with high. How many right, and what did each cost?</p>
<p><b>4:</b> people on a phone in the garden. Five seconds, then something has to move on the screen.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
