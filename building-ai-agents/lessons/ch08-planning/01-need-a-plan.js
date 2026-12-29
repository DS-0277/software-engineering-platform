window.LESSONS.push({
  id: 'need-a-plan',
  title: 'Does this need a plan?',
  summary: 'Short tasks, long tasks, wasted plans.',
  sections: [
    {
      heading: 'Nobody plans making tea',
      html: `
<p>"Is my bike ready?" needs two lookups. A plan for that would be a third step that helps nobody. "Prepare the workshop for the spring rush" is something else: parts, people, calendar, messages, and they depend on each other.</p>
<p>A plan is worth it when at least one of these is true:</p>
<ul><li><b>More than about eight steps</b></li><li>The <b>order</b> matters: something late depends on something early</li><li>Somebody should <b>say yes</b> before it starts</li><li>Several could <b>work at the same time</b></li><li>The job might be <b>interrupted</b>, and somebody else goes on</li></ul>
<p>And it's a waste when each step shows what the next one is. Looking for a fault, for instance: after the first look, every plan is out of date.</p>
`
    },
    {
      heading: 'What a plan costs',
      html: `
<p>A plan isn't free: it takes tokens, it takes time, and it can <b>hold on to things</b>. An agent with a plan likes to follow it even when step 2 has shown that step 4 makes no sense. So: as short as possible, and with permission to change it (Lesson 8.4).</p>
`,
      examples: [
        { caption: 'Two ways through the same job', code: `from spoke import Script, Shop, Agent, tokens

CALL = lambda tool, **i: {"name": tool, "input": i}
direct = [CALL("find_customer", name="Noor Haddad"), CALL("repair_status", customer="C-1"), "It is ready. $85."]
planned = ["Plan: 1. find the customer 2. check the repair 3. check the price 4. answer politely"] + direct

def cost(replies):
    messages, total = [{"role": "user", "content": "Is my bike ready? I am Noor Haddad."}], 0
    for r in replies:
        messages.append({"role": "assistant", "content": r if isinstance(r, str) else str(r)})
        total += tokens(messages)
    return total

print("straight away:", cost(direct), "tokens,", len(direct), "steps")
print("with a plan:  ", cost(planned), "tokens,", len(planned), "steps, same answer")` }
      ],
      tip: 'Newer models plan by themselves when it\'s worth it. Before you write "Always make a plan first" into the rules, try what happens without it. Often it only makes the short jobs slower.'
    }
  ],
  exercises: [
    {
      id: 'need-a-plan-1',
      title: 'Which job deserves a plan?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What does a brake service cost?"', why: 'One lookup.' },
      { text: '"Why has nobody been able to book online since this morning?"', why: 'Looking for a fault: the first finding decides on the next step. Begin, and write down what you\'ve ruled out.' },
      { text: '"Move all appointments from next week, because Idris is on holiday"', why: 'Many customers, an order (first find new times, then ask, then change), and Rosa should see it before anything goes out.' }
    ],
      answer: 2
    },
    {
      id: 'need-a-plan-2',
      title: 'A quick rule for the harness',
      instructions: `<p>Write <code>needs_plan(job)</code>. <code>job</code> is a dictionary with <code>steps</code> (an estimate), <code>order</code> (does the order matter?), <code>approval</code> (does somebody have to say yes?), <code>known</code> (can the steps be known in advance at all?). It gives back <code>True</code> if the steps can be known <b>and</b> at least one of these holds: 8 steps or more, approval, or order with 4 steps or more. Missing entries count as 0 or <code>False</code>, but <code>known</code> is <code>True</code> if it's missing.</p>`,
      starter: `def needs_plan(job):
    return True

print(needs_plan({"steps": 2}), needs_plan({"steps": 12, "order": True}))
`,
      hint: '<code>job.get("known", True) and (... or ... or ...)</code>. Give back a real <code>True</code> or <code>False</code> with <code>bool(...)</code>.',
      solution: `def needs_plan(job):
    steps = job.get("steps", 0)
    reasons = steps >= 8 or job.get("approval", False) or (job.get("order", False) and steps >= 4)
    return bool(job.get("known", True) and reasons)

print(needs_plan({"steps": 2}), needs_plan({"steps": 12, "order": True}))
`,
      tests: `test("A lookup", lambda: assert_equal(needs_plan({"steps": 2}), False))
test("A long job", lambda: assert_equal(needs_plan({"steps": 8}), True))
test("Short, but with a yes", lambda: assert_equal(needs_plan({"steps": 3, "approval": True}), True))
test("Short, with an order", lambda: assert_equal((needs_plan({"steps": 3, "order": True}), needs_plan({"steps": 4, "order": True})), (False, True)))
test("Looking for a fault", lambda: assert_equal(needs_plan({"steps": 20, "known": False}), False))
`
    }
  ],
  quiz: [
    { q: 'When is a plan worth it?', options: ['Always, because a plan can\'t do any harm and shows that the agent has understood', 'With many steps, a fixed order, or when somebody should agree first', 'Only for programming'], answer: 1, explain: 'For two lookups, it\'s only a third step.' },
    { q: 'Why is a plan of little use when looking for a fault?', options: ['After the first finding, it\'s out of date', 'Models can\'t look for faults', 'It would be too long, since every possible cause needs a line of its own'], answer: 0, explain: 'Here, notes about what\'s been ruled out help more.' },
    { q: 'What\'s the danger of a plan?', options: ['It costs nothing', 'It\'s always too short', 'The agent holds on to it although something has changed'], answer: 2, explain: 'So it needs permission to change it.' }
  ],
  project:
  {
    id: 'need-a-plan-p',
    title: 'Plan or begin?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two jobs of your agent that need no plan', placeholder: '...', rows: 4 }, { label: '2. One that needs one, and why', placeholder: '...', rows: 4 }, { label: '3. One where a plan would even do harm', placeholder: '...', rows: 4 }],
    checklist: ['In 2, I can name one of the five reasons'],
    model: `<p><b>1:</b> "When is the water on?" "Which plot is free?"</p>
<p><b>2:</b> organising the work day: tools, people, food, weather. Thirty steps, and the committee has to agree to the costs.</p>
<p><b>3:</b> "Why is there no water on plot 22?" Look first, then think again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
