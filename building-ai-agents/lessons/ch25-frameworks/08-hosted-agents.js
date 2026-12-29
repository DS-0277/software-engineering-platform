window.LESSONS.push({
  id: 'hosted-agents',
  title: 'Hosted agents and visual builders',
  summary: 'Letting someone else run it, and the way out.',
  sections: [
    {
      heading: 'Three storeys',
      html: `
<p>Up to now, <b>you</b> ran everything. You can hand it over, storey by storey:</p>
<ol><li><b>A framework, your server.</b> You keep everything, and you get woken at night</li><li><b>Your code, their machines.</b> Services that run agents: Amazon Bedrock AgentCore, Google's Agent Runtime, hosted agents in Microsoft Foundry, LangSmith. They look after waiting, saving, scaling. You pay for computing time</li><li><b>Their loop, their sandbox.</b> You only describe the agent: model, rules, tools. Claude Managed Agents and OpenAI's Agents API work like this. You pay for the running time of the sandbox and for the tokens</li></ol>
`
    },
    {
      heading: 'Clicking instead of writing',
      html: `
<p>Visual builders (n8n, Zapier, Microsoft Copilot Studio and many more) let you put agents together with the mouse. That's excellent for a trial in an afternoon, and for people who don't program. It gets difficult when you want to <b>test, compare versions, or move</b>.</p>
<p>How quickly that can happen: OpenAI launched its visual <b>Agent Builder</b> in October 2025. On 30 November 2026, it was switched off, after about 13 months. Whoever had their agents only there had to move. (Checked in December 2026.)</p>
<p>$0.08 per hour of running time is what Claude Managed Agents costs, without tokens (December 2026). Waiting isn't charged there. With others, it is in part. So always ask <b>what counts as running</b>. And tokens usually cost many times more than the machine.</p>
`,
      examples: [
        { caption: 'What\'s cheaper?', code: `def monthly(runs, minutes_active, minutes_waiting):
    hours = runs * minutes_active / 60
    waiting = runs * minutes_waiting / 60
    return {"own server, always on": 40 + 60,                                         # rent, plus an hour of your work
            "hosted, waiting is free": round(hours * 0.08, 2),
            "hosted, waiting costs": round((hours + waiting) * 0.08, 2)}

for name, load in {"Pip: 900 runs, 1 minute": (900, 1, 0), "waits 2 days for parts": (60, 2, 2880), "research: 5,000 runs, 20 minutes": (5000, 20, 0)}.items():
    print(name, monthly(*load))` }
      ],
      tip: 'Always ask before you begin: <b>how do I get out again?</b> Can I export rules, tools, conversations, tests? In which format? If the answer\'s "as a picture", it\'s a demo, not a home.'
    }
  ],
  exercises: [
    {
      id: 'hosted-agents-1',
      title: 'Which storey for whom?',
      instructions: `<p>Rosa's nephew wants to have a small agent for the club: once a week, collect the dates from ten websites and send a mail. The nephew can't program.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A visual builder, with a copy of the texts and settings in a file of their own', why: 'Built in an afternoon, and if the service closes, it\'s rebuilt in an afternoon.' },
      { text: 'Program a harness from scratch', why: 'Good for learning, not for the club.' },
      { text: 'Own server with LangGraph and Postgres', why: 'Too much for one mail a week.' }
    ],
      answer: 0
    },
    {
      id: 'hosted-agents-2',
      title: 'The way out',
      instructions: `<p>Write <code>portable(export, needed)</code>. <code>export</code> is what a service hands over: a dictionary from name to content (a text, list, dictionary or <code>None</code>). <code>needed</code> is a list of names. Give back a dictionary: <code>"missing"</code>: names from <code>needed</code> that aren't in it or are empty (<code>None</code>, <code>""</code>, <code>[]</code>, <code>{}</code>), in the order of <code>needed</code>; <code>"locked"</code>: names from <code>needed</code> whose content is a text that begins with <code>"http"</code> or <code>"data:image"</code> (only a link or a picture); <code>"ok"</code>: <code>True</code> if both lists are empty.</p>`,
      starter: `def portable(export, needed):
    return {"missing": [], "locked": [], "ok": True}

print(portable({"rules": "You're Pip ...", "flow": "data:image/png;base64,...", "tests": []}, ["rules", "flow", "tests", "tools"]))
`,
      hint: '<code>not export.get(name)</code> covers missing and empty.',
      solution: `def portable(export, needed):
    missing = [n for n in needed if not export.get(n)]
    locked = [n for n in needed if isinstance(export.get(n), str) and export[n].startswith(("http", "data:image"))]
    return {"missing": missing, "locked": locked, "ok": not missing and not locked}

print(portable({"rules": "You're Pip ...", "flow": "data:image/png;base64,...", "tests": []}, ["rules", "flow", "tests", "tools"]))
`,
      tests: `X = {"rules": "You're Pip", "flow": "data:image/png;base64,x", "tests": [], "tools": [{"name": "a"}], "talks": "https://x.example/a"}
test("Everything there", lambda: assert_equal(portable(X, ["rules", "tools"]), {"missing": [], "locked": [], "ok": True}))
test("Empty and missing", lambda: assert_equal(portable(X, ["tests", "memory", "rules"])["missing"], ["tests", "memory"]))
test("Only a picture or a link", lambda: assert_equal(portable(X, ["flow", "talks", "tools"]), {"missing": [], "locked": ["flow", "talks"], "ok": False}))
`
    }
  ],
  quiz: [
    { q: 'With "their loop, their sandbox", what remains with you?', options: ['Describing the agent: rules, tools, tests, permissions', 'Nothing', 'The loop'], answer: 0, explain: 'The machine is theirs. The responsibility is yours.' },
    { q: 'What do you ask before you begin with a visual builder?', options: ['How many boxes you can draw before the free version comes to an end', 'How you get out again: export of rules, tools and tests', 'Who invented it'], answer: 1, explain: 'Services close. OpenAI\'s Agent Builder lasted about 13 months.' },
    { q: 'An agent waits for two days for a delivery. What do you look at in the price list?', options: ['The number of agents', 'The colour of the button', 'Whether waiting counts as running time'], answer: 2, explain: 'With some it\'s free, with others it isn\'t.' }
  ],
  project:
  {
    id: 'hosted-agents-p',
    title: 'Your storey',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which storey fits your agent, and why?', placeholder: '...', rows: 4 }, { label: '2. What do you pay for there?', placeholder: '...', rows: 4 }, { label: '3. What would you lose if the service closed tomorrow?', placeholder: '...', rows: 4 }, { label: '4. What do you keep outside, from the beginning?', placeholder: '...', rows: 4 }],
    checklist: ['I know how I\'d get out again'],
    model: `<p><b>1:</b> hosted, because nobody in the club wants to look after a server.</p>
<p><b>2:</b> running time and tokens, about 4 dollars a month.</p>
<p><b>3:</b> the conversations of the last weeks.</p>
<p><b>4:</b> rules, tool descriptions, 30 test tasks, in the club's folder.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
