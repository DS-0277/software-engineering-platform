window.LESSONS.push({
  id: 'plan-meets-reality',
  title: 'When reality disagrees',
  summary: 'Changing the plan after a surprise.',
  sections: [
    {
      heading: 'Plans are made in advance, unfortunately',
      html: `
<p>"Order chains on Monday, they'll be here on Thursday, change them on Friday." On Thursday, there are no chains. Now the interesting question is what happens to the <b>rest</b> of the plan.</p>
<p>Weak agents do one of two things: they go on as if nothing had happened, or they throw everything away and start over. A good one asks three questions:</p>
<ol><li><b>What does this change?</b> Only the steps that depend on it</li><li><b>Is the goal still reachable?</b> By another way? Later?</li><li><b>Does somebody have to know?</b> If time, money or a promise is affected: yes</li></ol>
`
    },
    {
      heading: 'What the code can do',
      html: `
<p>Give every step its <b>conditions</b>: what has to be true so that it can begin? "Chain change Lin: needs CH-11 in stock." The harness checks that right before the step. Then a surprise is noticed at the first possible moment, and not when Lin is standing there.</p>
`,
      examples: [
        { caption: 'Check right before the step', code: `from spoke import Shop

shop = Shop()
plan = [("Brake service Felix", lambda: shop.part_stock("brake pads")["stock"] >= 1),
        ("Chain change Lin", lambda: shop.part_stock("chain")["stock"] >= 1),
        ("Tell customers who are ready", lambda: any(j["status"] == "ready" for j in shop.jobs))]

for day in range(4):
    blocked = [name for name, holds in plan if not holds()]
    print(shop.today, "blocked:", blocked or "nothing")
    shop.tick(1)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'plan-meets-reality-1',
      title: 'What does the surprise touch?',
      instructions: `<p>Write <code>affected(steps, broken)</code>. <code>steps</code> is a dictionary from name to the names it needs. <code>broken</code> is a step that has failed. Give back a sorted list of <b>all</b> steps that depend on it, directly or via others (without <code>broken</code> itself). The rest of the plan may stay.</p>`,
      starter: `def affected(steps, broken):
    return []

S = {"delivery": [], "chain Lin": ["delivery"], "test ride": ["chain Lin"], "brakes Felix": []}
print(affected(S, "delivery"))
`,
      hint: 'Start with the set <code>{broken}</code>. Keep going through all the steps and add those that need something from the set, until nothing changes any more.',
      solution: `def affected(steps, broken):
    hit = {broken}
    while True:
        more = {s for s, needs in steps.items() if s not in hit and hit & set(needs)}
        if not more:
            return sorted(hit - {broken})
        hit |= more

S = {"delivery": [], "chain Lin": ["delivery"], "test ride": ["chain Lin"], "brakes Felix": []}
print(affected(S, "delivery"))
`,
      tests: `K = {"delivery": [], "chain Lin": ["delivery"], "test ride": ["chain Lin"], "brakes Felix": [], "bill": ["test ride", "brakes Felix"]}
test("Directly and further on", lambda: assert_equal(affected(K, "delivery"), ["bill", "chain Lin", "test ride"]))
test("Felix's brakes only touch the bill", lambda: assert_equal(affected(K, "brakes Felix"), ["bill"]))
test("Nothing depends on it", lambda: assert_equal(affected(K, "bill"), []))
`
    }
  ],
  quiz: [
    { q: 'A step fails. What does a good agent do with the rest of the plan?', options: ['Go on as if nothing had happened', 'Throw everything away', 'Change only what depends on it'], answer: 2, explain: 'And tell people if time, money or a promise is affected.' },
    { q: 'When does somebody have to be asked?', options: ['When it\'s about money, a deadline or something that was promised', 'With every surprise, however small, since the person knows the job better', 'Never'], answer: 0, explain: 'A repeated lookup doesn\'t need anybody\'s yes.' },
    { q: 'Why does the harness check the condition right before the step?', options: ['That\'s cheaper', 'Since the plan was made, the world may have changed', 'Because the model isn\'t able to check conditions while it\'s making a plan'], answer: 1, explain: 'The stock on Monday isn\'t the stock on Thursday.' }
  ],
  project:
  {
    id: 'plan-meets-reality-p',
    title: 'A surprise in your plan',
    instructions: `<p>Take the job you cut up in Lesson 8.3.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The most likely surprise', placeholder: '...', rows: 4 }, { label: '2. Which steps does it touch? Which not?', placeholder: '...', rows: 4 }, { label: '3. The second way', placeholder: '...', rows: 4 }, { label: '4. Who has to know, and with what question?', placeholder: '...', rows: 4 }, { label: '5. How is it noticed as early as possible?', placeholder: '...', rows: 4 }],
    checklist: ['The question can be answered with yes or no'],
    model: `<p><b>1:</b> the wood doesn't arrive in time.</p>
<p><b>2:</b> the fence. Not: weeding, the gate, the food.</p>
<p><b>3:</b> repair the old posts, and build the fence in April.</p>
<p><b>4:</b> Karin: "The wood is coming a week late. Shall we do the gate and the beds on the 20th, and the fence on the 27th?"</p>
<p><b>5:</b> ask the timber yard on the Monday before, not on the Friday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
