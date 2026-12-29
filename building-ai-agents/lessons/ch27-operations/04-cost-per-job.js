window.LESSONS.push({
  id: 'cost-per-job',
  title: 'Cost per finished job',
  summary: 'Caching, smaller models, shorter runs.',
  sections: [
    {
      heading: 'The wrong number',
      html: `
<p>"A call costs 0.8 cents." That says little. A job needs eight calls, one in five jobs has to be done again, and for one in ten, Rosa steps in. What counts is:</p>
<p><b>cost per finished job = everything spent ÷ the jobs that were really finished</b></p>
<p>"Everything" includes Rosa's minutes. They're nearly always the largest item.</p>
`
    },
    {
      heading: 'The levers, in this order',
      html: `
<ol><li><b>Caching.</b> Rules and tools are at the front and the same every time. Providers charge a fraction for a beginning they've already read: with Claude, around a twentieth in December 2026. The condition: <b>not a single character</b> at the front may change. A time of day in the first line costs you the whole discount</li><li><b>Shorter runs.</b> Two steps fewer save more than any other model. Better tools, clearer results (Chapter 4)</li><li><b>Less ballast.</b> Shorten long tool results, clear away old ones (Chapter 7)</li><li><b>A smaller model for simple jobs</b>, and a big one for the rest (Lesson 8.4). Only if your tests confirm it!</li></ol>
<p>Look at the last line. The small model costs next to nothing, and the finished job is the dearest of all. (Prices of December 2026; success rates invented.) The model isn't where the money goes here: it's Rosa's six minutes.</p>
`,
      examples: [
        { caption: 'Work it out honestly', code: `PRICE = {"big": (4.00, 20.00, 0.20), "mid": (2.00, 10.00, 0.10), "small": (0.10, 0.50, 0.01)}      # dollars per million: in, out, in from the cache

def job(model, steps, front=6000, growth=700, out=150, cache=True):
    price_in, price_out, price_cached = PRICE[model]
    total = 0
    for n in range(steps):
        known = front + growth * (n - 1) if n else 0                                             # already read in the step before
        new = growth if n else front
        total += (new * price_in + known * (price_cached if cache else price_in) + out * price_out) / 1e6
    return total

def per_finished(cost, good, person_share, minutes=6, wage=30):
    return (cost + person_share * minutes / 60 * wage) / good

for name, model, steps, good, person, cache in (("mid, no cache", "mid", 8, 0.95, 0.10, False), ("mid, with cache", "mid", 8, 0.95, 0.10, True), ("mid, better tools", "mid", 5, 0.96, 0.06, True), ("small", "small", 14, 0.85, 0.25, True)):
    c = job(model, steps, cache=cache)
    print(f"{name:18} model {c * 100:5.2f} cents   finished job, with Rosa's time {per_finished(c, good, person) * 100:5.1f} cents")` }
      ],
      tip: 'The cheapest model isn\'t automatically the cheapest agent. If it needs three times as many steps and Rosa has to step in twice as often, it\'s the most expensive one.'
    }
  ],
  exercises: [
    {
      id: 'cost-per-job-1',
      title: 'Cost per finished job',
      instructions: `<p>Write <code>per_job(runs, minute=0.5)</code>. <code>runs</code> is a list of <code>{"job", "cost", "minutes", "ok"}</code>: attempts, several of which may belong to the same <code>job</code>. <code>minutes</code> is a person's time, <code>minute</code> its price. A job is finished if <b>at least one</b> attempt was <code>ok</code>. Give back a dictionary:</p>
<ul><li><code>"jobs"</code>: different jobs, <code>"finished"</code>: how many of them</li><li><code>"per_finished"</code>: all costs including people's time, divided by <code>finished</code>, rounded to 4 places (<code>None</code> if none's finished)</li><li><code>"wasted"</code>: share of the total costs that went into attempts that weren't <code>ok</code>, rounded to 2 places (0 if there were no costs)</li></ul>`,
      starter: `def per_job(runs, minute=0.5):
    return {"per_finished": sum(r["cost"] for r in runs) / len(runs)}

print(per_job([{"job": 1, "cost": 0.02, "minutes": 0, "ok": False}, {"job": 1, "cost": 0.03, "minutes": 0, "ok": True}, {"job": 2, "cost": 0.01, "minutes": 6, "ok": True}]))
`,
      hint: 'First give each attempt its full price: <code>r["cost"] + r["minutes"] * minute</code>.',
      solution: `def per_job(runs, minute=0.5):
    price = lambda r: r["cost"] + r["minutes"] * minute
    total = sum(price(r) for r in runs)
    finished = len({r["job"] for r in runs if r["ok"]})
    return {"jobs": len({r["job"] for r in runs}), "finished": finished,
            "per_finished": round(total / finished, 4) if finished else None,
            "wasted": round(sum(price(r) for r in runs if not r["ok"]) / total, 2) if total else 0}

print(per_job([{"job": 1, "cost": 0.02, "minutes": 0, "ok": False}, {"job": 1, "cost": 0.03, "minutes": 0, "ok": True}, {"job": 2, "cost": 0.01, "minutes": 6, "ok": True}]))
`,
      tests: `R = lambda j, c, m, ok: {"job": j, "cost": c, "minutes": m, "ok": ok}
test("Attempts and people's time", lambda: assert_equal(per_job([R(1, .02, 0, False), R(1, .03, 0, True), R(2, .01, 6, True)]), {"jobs": 2, "finished": 2, "per_finished": 1.53, "wasted": 0.01}))
test("One is never finished", lambda: assert_equal(per_job([R(1, .1, 0, True), R(2, .1, 0, False), R(2, .1, 0, False)]), {"jobs": 2, "finished": 1, "per_finished": 0.3, "wasted": 0.67}))
test("None finished, none paid", lambda: assert_equal((per_job([R(1, 1, 0, False)])["per_finished"], per_job([])["wasted"]), (None, 0)))
`
    }
  ],
  quiz: [
    { q: 'What\'s the number that counts?', options: ['Price per call', 'The price per token, because it\'s the only one that the provider guarantees', 'Everything spent, divided by the jobs that were really finished'], answer: 2, explain: 'Including repeats and people\'s time.' },
    { q: 'A time of day stands in the first line of the rules. What does that do to the cache?', options: ['The beginning is different every time, and the discount\'s gone', 'Nothing', 'It makes it quicker'], answer: 0, explain: 'What changes belongs at the end.' },
    { q: 'The small model costs a twentieth. Is the agent then cheaper?', options: ['Yes, always, because no agent takes twenty times as many steps for one job', 'Only if it finishes the jobs as well, without more steps and more help', 'No, never'], answer: 1, explain: 'Your tests decide.' }
  ],
  project:
  {
    id: 'cost-per-job-p',
    title: 'Your job, worked out honestly',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Steps, tokens and price of one run', placeholder: '...', rows: 4 }, { label: '2. How often does it work the first time?', placeholder: '...', rows: 4 }, { label: '3. How many minutes of a person\'s time per job?', placeholder: '...', rows: 4 }, { label: '4. The lever with the greatest effect', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve worked it out per finished job, not per call'],
    model: `<p><b>1:</b> 4 steps, 9,000 tokens, half a cent.</p>
<p><b>2:</b> 93 out of 100 photos.</p>
<p><b>3:</b> for the 7 others, two minutes each.</p>
<p><b>4:</b> better photos: a hint "hold the light from the side".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
