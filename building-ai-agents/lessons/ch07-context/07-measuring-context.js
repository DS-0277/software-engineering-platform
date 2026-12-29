window.LESSONS.push({
  id: 'measuring-context',
  title: 'Measuring it',
  summary: 'Quality at each size, not a feeling.',
  sections: [
    {
      heading: '"It fits" isn\'t a measurement',
      html: `
<p>A window of a million tokens means: that much can be put in. It doesn't mean that the model works equally well with it. How well depends on the model, the job and what lies there. So there's only one way: <b>measure at several sizes</b>.</p>
<ol><li>Take 20 real jobs with a known answer</li><li>Put different amounts of real ballast in front: 5,000, 20,000, 80,000 tokens</li><li>Several tries each</li><li>Draw the curve. Where it bends, that's <b>your</b> limit</li></ol>
`
    },
    {
      heading: 'The method, with the practice model',
      html: `
<p>The practice model has its bend built in: from 60% of the window on, it forgets rules more often. With a real one, you'd have to look for the bend. That's why the method matters, not these numbers.</p>
`,
      examples: [
        { caption: 'A curve from real runs', code: `from spoke import Shop, Model, Agent, bars

RULES = "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book."
FILLER = "Yesterday a customer told us about a long tour along the river and about the weather there. "

def good(ballast_tokens, tries=100, window=20_000):
    ballast = [{"role": "note", "content": FILLER * (ballast_tokens // 22)}]      # old stuff that is still lying around
    n = 0
    for seed in range(tries):
        shop = Shop()
        Agent(Model(seed=seed, window=window), RULES, shop).run("Can I come on Friday for a new chain? I am Lin Wei.", before=ballast)
        n += not any(e["tool"] == "book_repair" for e in shop.log)
    return n / tries

bars({f"{size:6,} tokens of ballast": good(size) for size in (0, 5000, 10000, 13000, 16000, 18000)}, "No wrong booking")` }
      ]
    },
    {
      heading: 'What you do with it',
      html: `
<ul><li><b>Your own limit</b> in the harness: "above 60,000 tokens, tidy up", even if a million would fit</li><li><b>An alarm</b> if the average size of a run grows. That often happens quietly, through one tool that has become chatty</li><li><b>Again after every change of model.</b> The bend moves</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'measuring-context-1',
      title: 'The new, larger window',
      instructions: `<p>Your provider now offers a window ten times as large. A colleague says: "Then we can throw out all that tidying up." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Repeat the measurement with the new model, and set the limit where the new curve bends', why: 'The number on the packaging says what fits. The curve says what works.' },
      { text: 'Throw it out, less code is better', why: 'More fits in, but nobody knows how well it works. And the bill grows with every step.' },
      { text: 'Ignore the new window', why: 'Perhaps your bend really has moved. It would be a pity not to know.' }
    ],
      answer: 0
    },
    {
      id: 'measuring-context-2',
      title: 'Find the bend',
      instructions: `<p>Write <code>best_size(results, allowed_drop)</code>. <code>results</code> is a dictionary from size (tokens) to the share of good runs. Give back the largest size at which the quality is at most <code>allowed_drop</code> below the <b>best</b> value, and at which <b>all smaller sizes</b> are good enough too. (One lucky point after the bend doesn't count.)</p>`,
      starter: `def best_size(results, allowed_drop=0.05):
    return max(results)

print(best_size({5000: 0.92, 20000: 0.90, 60000: 0.80, 120000: 0.88}))
`,
      hint: 'Go through the sizes in ascending order and stop at the first one that\'s too poor.',
      solution: `def best_size(results, allowed_drop=0.05):
    best, found = max(results.values()), None
    for size in sorted(results):
        if results[size] < best - allowed_drop - 1e-9:
            break
        found = size
    return found

print(best_size({5000: 0.92, 20000: 0.90, 60000: 0.80, 120000: 0.88}))
`,
      tests: `test("Before the bend", lambda: assert_equal(best_size({5000: 0.92, 20000: 0.90, 60000: 0.80, 120000: 0.70}), 20000))
test("A lucky point afterwards doesn't count", lambda: assert_equal(best_size({5000: 0.92, 20000: 0.90, 60000: 0.80, 120000: 0.88}), 20000))
test("No bend at all", lambda: assert_equal(best_size({5000: 0.9, 20000: 0.9}), 20000))
test("Exactly at the edge is allowed", lambda: assert_equal(best_size({1: 0.95, 2: 0.90}), 2))
`
    }
  ],
  quiz: [
    { q: 'A window of a million tokens. What does that tell you?', options: ['How much fits in, not how well the model works with it', 'That tidying up is unnecessary', 'That everything gets read equally carefully'], answer: 0, explain: 'Only a measurement with your jobs shows that.' },
    { q: 'What do you use as ballast for the measurement?', options: ['Random letters', 'Real old material from your runs', 'Nothing'], answer: 1, explain: 'Random letters are easy to ignore. Yesterday\'s similar conversation isn\'t.' },
    { q: 'The average run suddenly has twice as many tokens. What do you suspect first?', options: ['The customers write longer messages than before, because they\'ve got used to the agent', 'The model is angry', 'A tool has become chatty, or something isn\'t being tidied up any more'], answer: 2, explain: 'That\'s why this number belongs in the daily report.' }
  ],
  project:
  {
    id: 'measuring-context-p',
    title: 'Your measuring plan',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three jobs with a known answer', placeholder: '...', rows: 4 }, { label: '2. What\'s realistic ballast in your case?', placeholder: '...', rows: 4 }, { label: '3. Which sizes do you try?', placeholder: '...', rows: 4 }, { label: '4. How much worse may it get at most?', placeholder: '...', rows: 4 }, { label: '5. What happens in the harness when the limit is reached?', placeholder: '...', rows: 4 }],
    checklist: ['The ballast is real, not "lorem ipsum"', 'I repeat it when the model changes'],
    model: `<p><b>1:</b> shed size on plot 14, water in June, whether bees are allowed.</p>
<p><b>2:</b> old questions and paragraphs from the same conversation.</p>
<p><b>3:</b> 3,000, 10,000, 30,000, 60,000.</p>
<p><b>4:</b> 3 percentage points.</p>
<p><b>5:</b> old paragraphs are replaced by their numbers. If that isn't enough, a summary in the form.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
