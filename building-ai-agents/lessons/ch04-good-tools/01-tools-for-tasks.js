window.LESSONS.push({
  id: 'tools-for-tasks',
  title: 'Tools for tasks, not for endpoints',
  summary: 'Starting from the job, not from your API.',
  sections: [
    {
      heading: 'Two kinds of users',
      html: `
<p>Your program's interface was made for programmers. They read the manual once, write twenty lines, and never think about it again. An agent reads everything <b>anew, each time</b>, and it pays for every word.</p>
<p>So don't simply turn every endpoint into a tool. Start from the job: what does Pip want to <i>get done</i>, and what's the shortest honest way there?</p>
`
    },
    {
      heading: 'From the job to the tool',
      html: `
<ol><li>Write down the five questions that come up most</li><li>Do each one <b>by hand</b>, with paper. What did you look up? What did you decide?</li><li>What was always looked up together becomes <b>one</b> tool</li><li>What was decided stays with the model</li><li>What must never go wrong goes into the tool as a check</li></ol>
<p>Now a tool that's cut to the question "can this customer come on that day?":</p>
<p>One call instead of three, and the rule "look at the stock first" can't be forgotten any more: it sits in the code.</p>
`,
      examples: [
        { caption: 'Before: three tools and three steps', code: `from spoke import Shop, Agent, Model, show

shop = Shop()
run = Agent(Model(seed=1, size="big"), "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book.",
            shop).run("Can I come on Friday for a new chain? I am Lin Wei.")
print(run.steps, "steps,", run.tokens, "tokens")
show(run)` },
        { caption: 'After: one tool that knows the job', code: `from spoke import Shop, Agent, Model, tool, show, ToolError

shop = Shop()

@tool
def check_appointment(name: str, day: str, work: str):
    """Check whether a customer can come on a day: finds the customer, the stock of the part that is needed, and the free slots. Changes nothing.
    name: Name of the customer
    day: Date, like 2027-01-08
    work: Kind of work, like chain change or puncture"""
    customer = shop.find_customer(name=name)["customer"]
    part = {"chain change": "chain", "puncture": "inner tube", "brake service": "brake pads"}.get(work)
    stock = shop.part_stock(part) if part else {"stock": 1}
    free = shop.free_slots(day)["free"]
    if not stock["stock"]:
        return {"possible": False, "why": f"No {part} in stock. More arrive on {stock['arrives']}.", "customer": customer}
    return {"possible": bool(free), "customer": customer, "free": free[:3]}

print(check_appointment["run"]("Lin Wei", "2027-01-08", "chain change"))
print(check_appointment["run"]("Petra Novak", "2027-01-08", "puncture"))` }
      ],
      tip: 'Don\'t go too far. A tool <code>do_everything(request)</code> only moves the problem: then somebody inside has to understand the request again.'
    }
  ],
  exercises: [
    {
      id: 'tools-for-tasks-1',
      title: 'The supplier\'s interface',
      instructions: `<p>Northwheel has 46 endpoints. Pip should be able to answer "When will my part come?" What do you build first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One tool: delivery_date(part), which makes the two or three calls inside', why: 'It\'s called like the question, needs one input, and gives one answer.' },
      { text: 'All 46, then nothing\'s missing', why: '46 descriptions in every request, and most of them are for accountants.' },
      { text: 'One tool call_api(path, body), then everything works', why: 'Now the model has to know the manual by heart. It\'ll guess paths.' }
    ],
      answer: 0
    },
    {
      id: 'tools-for-tasks-2',
      title: 'One tool for one question',
      instructions: `<p>Write the tool <code>job_summary(name)</code>. It answers the question "What's up with my bike?" with one call: <code>{"customer": ..., "status": ..., "price": ..., "next": ...}</code>. <code>next</code> is</p>
<ul><li><code>"collect"</code> if the job is <code>ready</code></li><li><code>"wait"</code> otherwise</li><li>If there's no job, everything stays short: <code>{"customer": ..., "status": "no job"}</code></li></ul>
<p>An unknown customer may go on raising its <code>ToolError</code>.</p>`,
      starter: `from spoke import Shop, tool, ToolError

shop = Shop()

@tool
def job_summary(name: str):
    """..."""
    return {}

print(job_summary["run"]("Noor"))
print(job_summary["run"]("Lin"))
`,
      hint: '<code>shop.repair_status(id)</code> raises a <code>ToolError</code> if there\'s no job. Catch only this one.',
      solution: `from spoke import Shop, tool, ToolError

shop = Shop()

@tool
def job_summary(name: str):
    """Everything about the repair of one customer: status, price, and what happens next.
    name: Name of the customer"""
    customer = shop.find_customer(name=name)["customer"]
    try:
        job = shop.repair_status(customer)
    except ToolError:
        return {"customer": customer, "status": "no job"}
    return {"customer": customer, "status": job["status"], "price": job["price"], "next": "collect" if job["status"] == "ready" else "wait"}

print(job_summary["run"]("Noor"))
print(job_summary["run"]("Lin"))
`,
      tests: `test("Noor can collect the bike", lambda: assert_equal(job_summary["run"]("Noor"), {"customer": "C-1", "status": "ready", "price": 85, "next": "collect"}))
test("Amara has to wait", lambda: assert_equal(job_summary["run"]("Amara")["next"], "wait"))
test("Lin has no job", lambda: assert_equal(job_summary["run"]("Lin"), {"customer": "C-4", "status": "no job"}))
test("An unknown name is still an error", lambda: assert_raises(ToolError, lambda: job_summary["run"]("Zoe")))
`
    }
  ],
  quiz: [
    { q: 'What do you start from when you cut a tool?', options: ['From the job that has to get done', 'From the endpoints you already have', 'From the tables in the database'], answer: 0, explain: 'Endpoints are made for programmers who read the manual once.' },
    { q: 'What\'s good about putting a check into the tool?', options: ['It saves a file', 'It can\'t be forgotten, whatever the model does', 'The model learns the check with time and later does it by itself'], answer: 1, explain: 'Rules guide, code guarantees.' },
    { q: 'When is a tool too big?', options: ['When it makes more than one call to a database inside, even if nobody sees that', 'When its name has two words', 'When it has to interpret the request itself'], answer: 2, explain: 'Then you\'ve hidden an agent in a tool.' }
  ],
  project:
  {
    id: 'tools-for-tasks-p',
    title: 'Five questions, five ways',
    instructions: `<p>For your own agent:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five questions that come up most', placeholder: '...', rows: 4 }, { label: '2. Pick one and write down everything you look up for it by hand', placeholder: '...', rows: 4 }, { label: '3. What of this always belongs together?', placeholder: '...', rows: 4 }, { label: '4. The tool you make out of it: name, inputs, result', placeholder: '...', rows: 4 }],
    checklist: ['The tool is called like the job, not like the database', 'What has to be decided stays with the model'],
    model: `<p><b>1:</b> water, sheds, bonfires, fees, waiting list.</p>
<p><b>2:</b> shed: the size that's allowed (rules, paragraph 8), the size of the plot (list), whether there's one already (list).</p>
<p><b>3:</b> plot size and existing shed.</p>
<p><b>4:</b> <code>plot_info(plot)</code>: size, shed yes or no, member. The rule stays in <code>search_rules</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
