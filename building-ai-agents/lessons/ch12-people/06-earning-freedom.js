window.LESSONS.push({
  id: 'earning-freedom',
  title: 'Earning more freedom',
  summary: 'Widening limits when the results justify it.',
  sections: [
    {
      heading: 'Like with a new colleague',
      html: `
<p>On the first day, Juno wasn't allowed to do full services alone. After three months, yes: because Idris had seen that it works. Agents deserve the same: <b>begin tightly, count, and then open up one step at a time.</b></p>
<p>Four levels, per kind of action:</p>
<ol><li><b>Watch</b>: Pip suggests, a person does it. Nobody notices anything of the mistakes</li><li><b>Approve</b>: Pip does it after a yes</li><li><b>Do and tell</b>: Pip does it, a person looks at a list in the evening</li><li><b>Alone</b>: spot checks</li></ol>
`
    },
    {
      heading: 'What has to be true for the next level',
      html: `
<ul><li><b>Enough cases.</b> 10 out of 10 sounds perfect, and proves little: an agent that's wrong in one of ten cases manages that in every third attempt. Take 50 or 100</li><li><b>Few corrections.</b> How often did the person say "no" or "change"?</li><li><b>No bad mistake.</b> One order for $2800 weighs more than 99 good ones</li><li><b>A way back.</b> If the numbers get worse, or a new model comes: <b>down</b> a level, automatically</li></ul>
<p>With 10 cases, luck is still well possible. With 50, hardly any more.</p>
`,
      examples: [
        { caption: 'How sure are 10 out of 10?', code: `print("cases   an agent with 10% mistakes makes none at all")
for n in (10, 20, 50, 100):
    print(f"{n:4}    {0.9 ** n:6.1%}")` }
      ],
      tip: 'Raise the level for <b>one</b> kind of action, not for "Pip". "May book alone" says nothing about orders. And write down who decided it and why. In half a year, somebody will ask.'
    }
  ],
  exercises: [
    {
      id: 'earning-freedom-1',
      title: 'Up or down?',
      instructions: `<p>Write <code>next_level(level, record)</code>. <code>level</code> is 1 to 4. <code>record</code> is a dictionary with <code>cases</code>, <code>corrected</code>, <code>bad</code> (serious mistakes), <code>new_model</code> (<code>True</code> or <code>False</code>). Give back the new level:</p>
<ul><li>a serious mistake: <code>1</code></li><li>a new model: at most <code>2</code></li><li>more than 10% corrected (with at least 10 cases): one down, but not below 1</li><li>at least 50 cases and at most 2% corrected: one up, but not above 4</li><li>otherwise unchanged</li></ul>
<p>Check in this order.</p>`,
      starter: `def next_level(level, record):
    return level

print(next_level(2, {"cases": 60, "corrected": 1, "bad": 0, "new_model": False}))
`,
      hint: '<code>min(level, 2)</code> for the new model.',
      solution: `def next_level(level, record):
    n, wrong = record["cases"], record["corrected"]
    if record["bad"]:
        return 1
    if record["new_model"]:
        return min(level, 2)
    if n >= 10 and wrong / n > 0.10:
        return max(1, level - 1)
    if n >= 50 and wrong / n <= 0.02:
        return min(4, level + 1)
    return level

print(next_level(2, {"cases": 60, "corrected": 1, "bad": 0, "new_model": False}))
`,
      tests: `R = lambda cases, corrected, bad=0, new=False: {"cases": cases, "corrected": corrected, "bad": bad, "new_model": new}
test("One up", lambda: assert_equal((next_level(2, R(60, 1)), next_level(4, R(500, 0))), (3, 4)))
test("10 out of 10 isn't enough", lambda: assert_equal(next_level(2, R(10, 0)), 2))
test("Too many corrections", lambda: assert_equal((next_level(3, R(40, 6)), next_level(1, R(40, 20))), (2, 1)))
test("A bad mistake: right down to the bottom", lambda: assert_equal(next_level(4, R(1000, 0, bad=1)), 1))
test("A new model has to prove itself", lambda: assert_equal((next_level(4, R(500, 0, new=True)), next_level(1, R(500, 0, new=True))), (2, 1)))
`
    }
  ],
  quiz: [
    { q: '10 out of 10 cases went well. May Pip do it alone now?', options: ['Yes, because 100% is 100%, and it can\'t get any better than that', 'Not yet. That can be luck, 50 cases say more', 'Never'], answer: 1, explain: 'With 10% mistakes, ten in a row go well in every third attempt.' },
    { q: 'A new model is coming. What happens to the levels?', options: ['Back to "with a yes", until the numbers are there again', 'They stay', 'They go up by one, because a new model is better than the old one'], answer: 0, explain: 'What was measured was the old model.' },
    { q: 'For what do you raise a level?', options: ['For the whole agent', 'For a customer', 'For one kind of action'], answer: 2, explain: 'Booking well says nothing about ordering.' }
  ],
  project:
  {
    id: 'earning-freedom-p',
    title: 'A plan for more trust',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One kind of action, and its level on the first day', placeholder: '...', rows: 4 }, { label: '2. What do you count?', placeholder: '...', rows: 4 }, { label: '3. What has to be true for the next level? With numbers', placeholder: '...', rows: 4 }, { label: '4. What sends it back down at once?', placeholder: '...', rows: 4 }, { label: '5. Who decides, and where is it written down?', placeholder: '...', rows: 4 }],
    checklist: ['The level is for one kind of action, not for the whole agent'],
    model: `<p><b>1:</b> answering questions about the rules by mail. Level 1: draft for Karin.</p>
<p><b>2:</b> drafts sent unchanged, changed, thrown away.</p>
<p><b>3:</b> 50 drafts, at most one of them changed in substance.</p>
<p><b>4:</b> a wrong answer about giving notice or money.</p>
<p><b>5:</b> the committee, in the minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
