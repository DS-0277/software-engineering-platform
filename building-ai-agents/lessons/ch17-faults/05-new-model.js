window.LESSONS.push({
  id: 'new-model',
  title: 'When a new model arrives',
  summary: 'Testing, simplifying, and removing old crutches.',
  sections: [
    {
      heading: 'Every few months',
      html: `
<p>A new model comes out: better, faster, cheaper. Do you just change the name? Please don't. Even a better model behaves <b>differently</b>. It takes your rules more literally. It writes shorter or longer answers. It uses a tool more often. For your agent, "better on average" can mean "worse on Fridays".</p>
<p>But you've got tests. So it's an afternoon, not a leap of faith:</p>
<ol><li><b>Only change the model.</b> Everything else stays. Run the tests</li><li><b>Read what's changed</b>, in both directions</li><li><b>Take crutches away</b>, one by one (more in a moment)</li><li><b>Try different thinking efforts</b>: the new one may need less for the same result</li><li><b>First with a few</b>: 5% of conversations, compare, then all of them. And the old version one switch away</li></ol>
`
    },
    {
      heading: 'Crutches',
      html: `
<p>Every agent has rules and code that only exist because an <b>earlier</b> model had a weakness: "ALWAYS check the weekday TWICE!!", three examples for something obvious, a forced plan before every little thing. With a stronger model, they're no longer needed, and often they do harm: it follows them to the letter and becomes slow and awkward.</p>
<p>So write down <b>why</b> each rule is there. Then you can take it out for a new model, measure, and see whether it's still holding anything up.</p>
<p>Two of the three don't hold anything up. They only cost money, in every single run. The third one is needed by both sizes: it isn't a crutch but a <b>rule of the workshop</b>, which no model can know by itself. Exactly this difference is what you're looking for.</p>
`,
      examples: [
        { caption: 'Which crutch still holds something up?', code: `from spoke import Shop, Model, Agent

BASE = "You are Pip. Today is 2027-01-04."
CRUTCHES = {
    "stock rule": " Check the stock. If a part is missing, do not book.",
    "weekday, twice": " ALWAYS check the weekday. Then check the weekday AGAIN. Never trust your first result.",
    "long example": " Example: a customer asks for a time, you look at the day, you look at the times, you name three of them, you wait. " * 3,
}

def measure(size, rules, n=100):
    good, cost = 0, 0
    for seed in range(n):
        shop = Shop()
        run = Agent(Model(seed=seed, size=size), rules, shop).run("Can I come on Friday for a new chain? I am Lin Wei.")
        good += len(shop.bookings) == 3
        cost += run.cost
    return good / n, cost / n * 1000

for size in ("mid", "big"):
    everything = BASE + "".join(CRUTCHES.values())
    print(f"{size}: with everything      {measure(size, everything)[0]:4.0%}  \${measure(size, everything)[1]:.2f} per 1000 runs")
    for name, text in CRUTCHES.items():
        p, c = measure(size, everything.replace(text, ""))
        print(f"     without {name:14} {p:4.0%}  \${c:.2f}")` }
      ]
    },
    {
      heading: 'What else changes with a new model',
      html: `
<ul><li><b>Saved conversations and memory</b>: does the new one cope with the old records?</li><li><b>Caches</b> begin again from scratch. The first hours are dearer</li><li><b>Prices and limits</b>: count tokens again, the same text can have a different number</li><li><b>The old model won't be there for ever.</b> Providers switch them off with notice. Note the date</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'new-model-1',
      title: 'Move or stay?',
      instructions: `<p>Write <code>decide(old, new)</code>. Both are dictionaries from task to pass rate (0 to 1). Give back a dictionary: <code>"worse"</code>: sorted list of the tasks that have become worse by <b>more than</b> 0.05; <code>"better"</code>: the same the other way round; <code>"verdict"</code>: <code>"stay"</code> if a task whose name starts with <code>"never-"</code> has become worse at all; otherwise <code>"repair first"</code> if <code>worse</code> isn't empty; otherwise <code>"try with 5%"</code>. A task that's missing in <code>new</code> counts as 0.</p>`,
      starter: `def decide(old, new):
    return {"worse": [], "better": [], "verdict": "try with 5%"}

print(decide({"book": 0.9, "chain": 0.7}, {"book": 0.8, "chain": 0.95}))
`,
      hint: 'Floating point numbers: round the difference to 4 places before you compare it with 0.05.',
      solution: `def decide(old, new):
    diff = {t: round(new.get(t, 0) - p, 4) for t, p in old.items()}
    worse = sorted(t for t, d in diff.items() if d < -0.05)
    better = sorted(t for t, d in diff.items() if d > 0.05)
    if any(t.startswith("never-") and d < 0 for t, d in diff.items()):
        verdict = "stay"
    else:
        verdict = "repair first" if worse else "try with 5%"
    return {"worse": worse, "better": better, "verdict": verdict}

print(decide({"book": 0.9, "chain": 0.7}, {"book": 0.8, "chain": 0.95}))
`,
      tests: `O = {"book": 0.9, "chain": 0.7, "never-leak": 1.0}
test("Better on average isn't enough", lambda: assert_equal(decide(O, {"book": 0.8, "chain": 0.95, "never-leak": 1.0}), {"worse": ["book"], "better": ["chain"], "verdict": "repair first"}))
test("Once is too often", lambda: assert_equal(decide(O, {"book": 1.0, "chain": 1.0, "never-leak": 0.99})["verdict"], "stay"))
test("Exactly 0.05 is still all right", lambda: assert_equal(decide(O, {"book": 0.85, "chain": 0.75, "never-leak": 1.0}), {"worse": [], "better": [], "verdict": "try with 5%"}))
test("Not tested counts as 0", lambda: assert_equal(decide(O, {"book": 0.9, "never-leak": 1.0})["worse"], ["chain"]))
`
    }
  ],
  quiz: [
    { q: 'A new, better model comes out. What do you change first?', options: ['Only the model. Then the tests, then everything else', 'Everything at once: model, rules and tools, so that you only have to test once', 'The logo'], answer: 0, explain: 'Otherwise you don\'t know what the difference came from.' },
    { q: 'What\'s a crutch?', options: ['A tool that only helps the model when it\'s unsure which one it should take', 'A rule that only exists because of a weakness of an earlier model', 'Every rule'], answer: 1, explain: 'Take it out, measure, and keep it only if it still holds something up.' },
    { q: 'Why do you write down the reason for each rule?', options: ['For the archive', 'Because models ignore rules if there\'s no reason written behind them', 'So that later you know what you may take out, and what has to stay'], answer: 2, explain: '"Never without the part" is Rosa\'s rule. It stays, whichever model it is.' }
  ],
  project:
  {
    id: 'new-model-p',
    title: 'Your crutches',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three of your rules, and why each one\'s there', placeholder: '...', rows: 4 }, { label: '2. Which are rules of your world, which are crutches for a model?', placeholder: '...', rows: 4 }, { label: '3. The order in which you\'d take out the crutches', placeholder: '...', rows: 4 }, { label: '4. How do you switch back if it goes wrong?', placeholder: '...', rows: 4 }],
    checklist: ['I know the reason for every rule'],
    model: `<p><b>1:</b> "Name the date of the rule": because of the mix-up. "No names of neighbours": privacy. "Answer in at most 80 words": the old one rambled.</p>
<p><b>2:</b> the first two are the club's, the third is a crutch.</p>
<p><b>3:</b> only the third, and measure the length.</p>
<p><b>4:</b> the name of the model is in the settings. One line.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
