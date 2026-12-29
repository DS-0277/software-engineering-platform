window.LESSONS.push({
  id: 'big-and-small',
  title: 'Big, small and mixed',
  summary: 'Different models for different steps.',
  sections: [
    {
      heading: 'A workshop has more than one pair of hands',
      html: `
<p>Every maker sells several sizes. A big one costs forty times as much as a small one, and for many steps you can't tell the difference. As an example, Claude in December 2026, in dollars for a million tokens:</p>
<div class="tbl"><table><tr><th>Model</th><th>In</th><th>Out</th><th>Typical step</th></tr><tr><td>Haiku 5.5</td><td>$0.10</td><td>$0.50</td><td>sort a message, pull out a date</td></tr><tr><td>Sonnet 5.6</td><td>$2</td><td>$10</td><td>run the front desk</td></tr><tr><td>Opus 5.6</td><td>$4</td><td>$20</td><td>plan, look into a fault</td></tr><tr><td>Fable 5.2</td><td>$8</td><td>$40</td><td>the hardest, longest jobs</td></tr></table></div>
<p>An agent reads much more than it writes. So the price for <b>input</b> often decides the bill.</p>
`
    },
    {
      heading: 'Three ways to mix',
      html: `
<ul><li><b>Sort first</b>: a small model reads the message and decides which path it takes. The easy ones stay small</li><li><b>Small does, big plans</b>: the big one makes the plan, small ones carry out the steps</li><li><b>Small first, big if needed</b>: the small one tries. If the check fails, the big one gets the job</li></ul>
<p>The third one only works <b>if you have a check</b>. Without it, you'd never know when to call the big one.</p>
<p>The third row is the interesting one: nearly the quality of the big one, for a fraction of the price. The check made it possible, not the model.</p>
`,
      examples: [
        { caption: 'Small first, big if needed', code: `from spoke import Shop, Model, Agent

RULES = "You are Pip. Today is 2027-01-04. Check the stock before you book. If a part is missing, do not book."
TASK = "Please book me in for a new chain on Friday. I am Lin Wei."

def good(shop):
    """The check: no booking for a part that isn't there."""
    return not any(e["tool"] == "book_repair" for e in shop.log)

def mixed(seed):
    cost = 0
    for size in ("small", "big"):
        shop = Shop()
        run = Agent(Model(seed=seed, size=size), RULES, shop).run(TASK)
        cost += run.cost
        if good(shop):
            return True, cost
    return False, cost

for name, sizes in {"small only": ["small"], "big only": ["big"], "small, then big": None}.items():
    right = cost = 0
    for seed in range(100):
        if sizes:
            shop = Shop()
            run = Agent(Model(seed=seed, size=sizes[0]), RULES, shop).run(TASK)
            ok, c = good(shop), run.cost
        else:
            ok, c = mixed(seed)
        right += ok
        cost += c
    print(f"{name:16} {right:3} of 100 right, \${cost / 100:.4f} per job")` }
      ],
      tip: 'Don\'t mix on the first day. Build with one good model until your tests are green. Then replace steps with a smaller one, and let the tests tell you whether it holds.'
    }
  ],
  exercises: [
    {
      id: 'big-and-small-1',
      title: 'Send it down the right path',
      instructions: `<p>Write <code>route(message, kind)</code>. <code>kind(message)</code> is a small model that says what it's about: <code>"status"</code>, <code>"price"</code>, <code>"complaint"</code> or something else. Give back <code>(model, reason)</code>:</p>
<ul><li><code>status</code> and <code>price</code>: <code>("small", "simple")</code></li><li><code>complaint</code>: <code>("person", "complaint")</code></li><li>anything else: <code>("big", "unclear")</code></li><li>If <code>kind</code> raises an error, the message goes to the big one too: <code>("big", "sorting failed")</code></li></ul>`,
      starter: `def route(message, kind):
    return ("big", "unclear")

print(route("Is it ready?", lambda m: "status"))
`,
      hint: 'Put the call of <code>kind(message)</code> into a <code>try</code>. A dictionary can hold the fixed answers.',
      solution: `def route(message, kind):
    try:
        what = kind(message)
    except Exception:
        return ("big", "sorting failed")
    paths = {"status": ("small", "simple"), "price": ("small", "simple"), "complaint": ("person", "complaint")}
    return paths.get(what, ("big", "unclear"))

print(route("Is it ready?", lambda m: "status"))
`,
      tests: `test("Status is simple", lambda: assert_equal(route("ready?", lambda m: "status"), ("small", "simple")))
test("A complaint goes to a person", lambda: assert_equal(route("I'm angry", lambda m: "complaint"), ("person", "complaint")))
test("Unknown kinds go to the big one", lambda: assert_equal(route("hm", lambda m: "poem"), ("big", "unclear")))
def broken(m): raise TimeoutError("no answer")
test("The sorter may fail", lambda: assert_equal(route("hm", broken), ("big", "sorting failed")))
`
    }
  ],
  quiz: [
    { q: 'What usually decides the bill of an agent?', options: ['The output, because long answers take the model more time than short questions', 'The input, because everything is sent again at each step', 'The number of tools'], answer: 1, explain: 'Chapter 7 is about keeping it small.' },
    { q: '"Small first, big if needed." What do you need for that?', options: ['Two accounts', 'Two agents that talk to each other and agree on which of them should do the job', 'A check that says whether the small one\'s result is good'], answer: 2, explain: 'Without a check, you\'d keep the small one\'s mistakes.' },
    { q: 'When is a good time to begin mixing models?', options: ['When your tests are green with one good model', 'On the first day', 'Never'], answer: 0, explain: 'Then you know what you may lose, and notice when you do.' }
  ],
  project:
  {
    id: 'big-and-small-p',
    title: 'A price list for one day',
    instructions: `<p>Estimate what your own agent would cost on a normal day.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many conversations, with how many steps each?', placeholder: '...', rows: 4 }, { label: '2. How many tokens go into a step, roughly? (A page of text is about 700)', placeholder: '...', rows: 4 }, { label: '3. The bill with one middle model', placeholder: '...', rows: 4 }, { label: '4. Which step could a small one do? How would you notice if it can\'t?', placeholder: '...', rows: 4 }],
    checklist: ['I calculated with input and output separately', 'For the small model, I named a check'],
    model: `<p><b>1:</b> 15 questions a day, four steps each: 60 requests.</p>
<p><b>2:</b> 2,500 in, 150 out.</p>
<p><b>3:</b> 60 times 2,500 is 150,000 in, 30 cents. 60 times 150 is 9,000 out, 9 cents. About 40 cents a day.</p>
<p><b>4:</b> "Is this about water, building or money?" I'd compare it with my own sorting of 50 old questions.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
