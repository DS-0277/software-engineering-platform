window.LESSONS.push({
  id: 'agent-or-workflow',
  title: 'Agent, workflow or plain code',
  summary: 'Choosing the simplest thing that works.',
  sections: [
    {
      heading: 'Three kinds of machine',
      html: `
<p>Before you build an agent, ask whether you need one. There are three kinds, from simple to free:</p>
<ul><li><b>Plain code</b>: every step is written down. "If the bike is ready, send this message." Cheap, quick, always the same.</li><li><b>A workflow with a model in it</b>: the steps are fixed, but a model does one of them. "Read the message, let the model sort it into repair, price or complaint, then go on with the right piece of code."</li><li><b>An agent</b>: the model chooses the steps. Needed when you can't write the steps down, because each case takes another path.</li></ul>
<p>The further down, the more it can handle, and the more it costs, the slower it is, and the harder it is to test. So the rule is: <b>take the simplest one that does the job.</b></p>
`
    },
    {
      heading: 'The same job three times',
      html: `
<p>The job: customers ask when their bike is ready. Look at what happens when the question changes a little.</p>
<p>Plain code wins the first row: it's instant, free and never wrong. From the second row on, it's out of its depth. If all your customers pressed a button with "Status", you wouldn't need an agent.</p>
`,
      examples: [
        { caption: 'Plain code, a fixed path, and an agent', code: `from spoke import Shop, Model, Agent, table

shop = Shop()

def plain(message):
    """Only knows one sentence, but knows it perfectly."""
    if message.startswith("Status "):
        job = shop.repair_status(message[7:])
        return job["status"] + ", $" + str(job["price"])
    return "I only understand: Status C-1"

def agent(message):
    rules = "You are Pip, the front desk agent of Spoke & Bell. Today is 2027-01-04. If you do not know something, say so."
    return Agent(Model(seed=4), rules, shop).run(message).text

questions = [
    "Status C-1",
    "Is my bike ready? I am Noor Haddad.",
    "Is my bike ready, and do you have a loan bike? I am Felix Brandt.",
]
table(["Question", "Plain code", "Agent"], [[q, plain(q), agent(q)] for q in questions])` }
      ]
    },
    {
      heading: 'Four signs that you need an agent',
      html: `
<ol><li>You can't list the steps beforehand, because they depend on what is found</li><li>Words come in as people write them, and mean many different things</li><li>The result can be <b>checked</b>, by a test, a rule or a person</li><li>A mistake can be afforded, or stopped in time</li></ol>
<p>If the first one is missing, build a workflow. If the third or fourth is missing, don't build it yet.</p>
`
    }
  ],
  exercises: [
    {
      id: 'agent-or-workflow-1',
      title: 'Rosa wants a reminder',
      instructions: `<p>Every evening, everyone with an appointment tomorrow should get a message with the time. What do you build?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Plain code: read tomorrow\'s bookings, fill in a sentence, send', why: 'The steps are always the same. Ten lines, no model, and easy to test.' },
      { text: 'A workflow in which a model writes every message', why: 'It works, but the sentence is the same for everyone. A template does that.' },
      { text: 'An agent that thinks about who should be reminded', why: 'There\'s nothing to think about. It\'d be slower, cost money every evening, and might forget Petra.' }
    ],
      answer: 0
    },
    {
      id: 'agent-or-workflow-2',
      title: 'Sort before you build',
      instructions: `<p>Write <code>machine(job)</code>. It gets a dictionary with three answers and gives back <code>"code"</code>, <code>"workflow"</code> or <code>"agent"</code>:</p>
<ul><li>if <code>steps_known</code> is true and <code>free_text</code> is false: <code>"code"</code></li><li>if <code>steps_known</code> is true and <code>free_text</code> is true: <code>"workflow"</code></li><li>if <code>steps_known</code> is false and <code>can_check</code> is true: <code>"agent"</code></li><li>otherwise: <code>"not yet"</code></li></ul>`,
      starter: `def machine(job):
    # job has the keys: steps_known, free_text, can_check
    return "agent"

print(machine({"steps_known": True, "free_text": False, "can_check": True}))
`,
      hint: 'Ask about <code>steps_known</code> first. Inside that branch, <code>free_text</code> decides.',
      solution: `def machine(job):
    if job["steps_known"]:
        return "workflow" if job["free_text"] else "code"
    return "agent" if job["can_check"] else "not yet"

print(machine({"steps_known": True, "free_text": False, "can_check": True}))
`,
      tests: `def j(s, f, c): return {"steps_known": s, "free_text": f, "can_check": c}
test("A reminder is plain code", lambda: assert_equal(machine(j(True, False, True)), "code"))
test("Sorting messages is a workflow", lambda: assert_equal(machine(j(True, True, True)), "workflow"))
test("Open steps with a check are an agent", lambda: assert_equal(machine(j(False, True, True)), "agent"))
test("Without a check: not yet", lambda: assert_equal(machine(j(False, True, False)), "not yet"))
`
    }
  ],
  quiz: [
    { q: 'Which one should you try first?', options: ['The simplest one that can do the job', 'The agent, because it can do the most', 'The workflow, as a compromise'], answer: 0, explain: 'Freedom costs money, time and test work. Buy only as much as you need.' },
    { q: 'The steps are always the same, but one of them is "understand what the customer wants". What fits?', options: ['Plain code', 'A workflow with a model in that one step', 'An agent'], answer: 1, explain: 'The model does what code can\'t, and the code keeps the rest in order.' },
    { q: 'Which sign speaks against building an agent now?', options: ['The steps depend on what is found', 'Customers write in their own words, with typing errors, and often ask two things at once', 'Nobody can tell whether a result is right'], answer: 2, explain: 'Without a check, you\'ll never know whether it works, and neither will it.' }
  ],
  project:
  {
    id: 'agent-or-workflow-p',
    title: 'Three jobs, three machines',
    instructions: `<p>Find three real jobs around you: one for plain code, one for a workflow, one for an agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For plain code, and why', placeholder: '...', rows: 4 }, { label: '2. For a workflow with one model step, and which step that is', placeholder: '...', rows: 4 }, { label: '3. For an agent, and why the steps can\'t be written down', placeholder: '...', rows: 4 }, { label: '4. How would you check the agent\'s result?', placeholder: '...', rows: 4 }],
    checklist: ['For the agent, I can say how a result is checked', 'I tried honestly to turn the agent into a workflow first'],
    model: `<p><b>Code:</b> the bill for the choir's coffee money. Number of people times two.</p>
<p><b>Workflow:</b> letters to our club. A model sorts them into "joining", "leaving" and "other". The rest is fixed.</p>
<p><b>Agent:</b> finding out why the heating bill is higher than last year. Depending on what I find, I look at the weather, the readings or the price.</p>
<p><b>Check:</b> the reasons it finds have to add up to the difference, within ten dollars.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
