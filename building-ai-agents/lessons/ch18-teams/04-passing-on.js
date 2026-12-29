window.LESSONS.push({
  id: 'passing-on',
  title: 'Passing the customer on',
  summary: 'Handing a conversation to a specialist.',
  sections: [
    {
      heading: 'Two different things',
      html: `
<ul><li><b>Asking a helper</b>: the lead stays in charge. The helper works in the background, and the customer doesn't notice it. (The last two lessons)</li><li><b>Passing on</b> (a "handoff"): from now on, <b>another agent speaks</b>. Pip gives the conversation to an agent for warranty cases, which has other rules, other tools and perhaps a bigger model</li></ul>
<p>Passing on fits when the rest of the conversation is a different profession. It doesn't fit when only one fact is needed.</p>
`
    },
    {
      heading: 'What has to go with it',
      html: `
<p>Everything from Lesson 12.4 applies here too: who, what, what's been tried, what's been promised. And three things that are particular to agents:</p>
<ul><li><b>The conversation itself</b>: all of it, or a summary? All of it is safe, but contains Pip's calls that the new one doesn't know. The usual thing: the last messages in full, before that a slip</li><li><b>Who's signed in.</b> That comes from the harness, never from the text of the slip</li><li><b>The way back.</b> What if the customer then asks about the opening hours? Either the specialist may pass back, or it can answer simple questions itself</li></ul>
<p>The limit of three isn't there for show: two agents who both think "that isn't my job" will otherwise pass a customer back and forth all afternoon.</p>
`,
      examples: [
        { caption: 'Passing on is only a change of settings', code: `from spoke import Shop, Model, Agent, tool, ToolError

AGENTS = {
    "front": {"rules": "You are Pip, front desk.", "size": "small", "tools": ["find_customer", "free_slots", "repair_status"], "may_go_to": ["warranty"]},
    "warranty": {"rules": "You handle warranty cases. Read the slip first.", "size": "big", "tools": ["repair_status", "search_guide"], "may_go_to": ["front"]},
}

class Conversation:
    def __init__(self):
        self.active, self.slips, self.passed = "front", [], 0

    def hand_over(self, to, slip):
        if to not in AGENTS[self.active]["may_go_to"]:
            raise ToolError(f"{self.active} can only pass on to {AGENTS[self.active]['may_go_to']}")
        if self.passed == 3:
            raise ToolError("Passed on three times already. Ask a person.")
        self.active, self.passed = to, self.passed + 1
        self.slips.append(slip)
        return f"now speaking: {to}, tools: {AGENTS[to]['tools']}"

talk = Conversation()
print(talk.hand_over("warranty", "Lin Wei, folding bike, tyre flat again after 6 days. Nothing promised."))
try:
    talk.hand_over("sales", "?")
except ToolError as e:
    print("error:", e)
print(talk.hand_over("front", "Settled: free repair on Friday at 15:00. Please only book it."))
print(talk.hand_over("warranty", "?"))
try:
    talk.hand_over("front", "?")
except ToolError as e:
    print("error:", e)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'passing-on-1',
      title: 'The switchboard',
      instructions: `<p>Write <code>route(talk, to, slip, agents, most=3)</code>. <code>talk</code> is a dictionary with <code>active</code>, <code>path</code> (list of the agents so far, the current one last), <code>slips</code>. <code>agents</code> goes from name to the list of names it may pass on to. Rules, in this order:</p>
<ul><li>Not allowed: <code>"no: not allowed"</code></li><li>An empty slip (or only spaces): <code>"no: slip missing"</code></li><li>There have already been <code>most</code> handovers (<code>len(path) - 1</code>): the conversation goes to <code>"person"</code>, however the slip is added</li><li>Otherwise it goes to <code>to</code></li></ul>
<p>In the last two cases, change <code>talk</code> (all three fields) and give back the name of the new one.</p>`,
      starter: `def route(talk, to, slip, agents, most=3):
    talk["active"] = to
    return to

talk = {"active": "front", "path": ["front"], "slips": []}
print(route(talk, "warranty", "Lin, tyre", {"front": ["warranty"]}), talk)
`,
      hint: 'Only decide the name in the third case (<code>to = "person"</code>). What follows is the same for both.',
      solution: `def route(talk, to, slip, agents, most=3):
    if to not in agents.get(talk["active"], []):
        return "no: not allowed"
    if not slip.strip():
        return "no: slip missing"
    if len(talk["path"]) - 1 >= most:
        to = "person"
    talk["active"] = to
    talk["path"].append(to)
    talk["slips"].append(slip)
    return to

talk = {"active": "front", "path": ["front"], "slips": []}
print(route(talk, "warranty", "Lin, tyre", {"front": ["warranty"]}), talk)
`,
      tests: `A = {"front": ["warranty"], "warranty": ["front"]}
N = lambda: {"active": "front", "path": ["front"], "slips": []}
def ok():
    t = N(); assert_equal(route(t, "warranty", "Lin", A), "warranty"); assert_equal(t, {"active": "warranty", "path": ["front", "warranty"], "slips": ["Lin"]})
test("Passed on with a slip", ok)
def no():
    t = N(); assert_equal((route(t, "sales", "x", A), route(t, "warranty", "  ", A)), ("no: not allowed", "no: slip missing")); assert_equal(t, N())
test("Refused, and nothing changed", no)
def pingpong():
    t = N(); r = [route(t, x, "?", A) for x in ("warranty", "front", "warranty", "front")]; assert_equal(r, ["warranty", "front", "warranty", "person"]); assert_equal(len(t["slips"]), 4)
test("After three times, a person", pingpong)
`
    }
  ],
  quiz: [
    { q: 'What distinguishes passing on from asking a helper?', options: ['After passing on, the other agent speaks with the customer', 'Nothing', 'Passing on is cheaper, because the other agent doesn\'t need the conversation'], answer: 0, explain: 'With a helper, the lead stays in charge.' },
    { q: 'Why limit the number of handovers?', options: ['To save slips, because each handover has to be written down and filed', 'Two agents could otherwise pass a customer back and forth for ever', 'It\'s a rule of the internet'], answer: 1, explain: 'After the third time: a person.' },
    { q: 'Where does the new agent learn who\'s signed in?', options: ['From the slip', 'It asks', 'From the harness'], answer: 2, explain: 'Text can be wrong, or forged.' }
  ],
  project:
  {
    id: 'passing-on-p',
    title: 'Who takes over?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A case in which another agent should really take over the conversation', placeholder: '...', rows: 4 }, { label: '2. A case in which asking in the background is enough', placeholder: '...', rows: 4 }, { label: '3. What\'s on the slip?', placeholder: '...', rows: 4 }, { label: '4. How does it get back?', placeholder: '...', rows: 4 }],
    checklist: ['The customer never has to tell anything twice'],
    model: `<p><b>1:</b> somebody wants to give up their plot: contract, deadline, handover. Different rules.</p>
<p><b>2:</b> "Is a pond allowed?"</p>
<p><b>3:</b> who, which plot, since when, what's been said about the deadline.</p>
<p><b>4:</b> when the date is fixed, or for any question about something else.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
