window.LESSONS.push({
  id: 'microsoft-agent-framework',
  title: 'Microsoft Agent Framework',
  summary: 'The successor to AutoGen and Semantic Kernel.',
  sections: [
    {
      heading: 'Two became one',
      html: `
<p>Microsoft had two: <b>AutoGen</b> (from research, teams of agents that talk to one another) and <b>Semantic Kernel</b> (for companies, above all in C#). In 2026, the <b>Microsoft Agent Framework</b> became their successor, for Python and .NET. Much on the internet still describes AutoGen, but its project is archived: nothing new comes. For something new, take the successor.</p>
`
    },
    {
      heading: 'What stands out',
      html: `
<ul><li><b>The model is an object of its own</b> (<code>client</code>). There's one for OpenAI, Azure, Anthropic, Ollama and others. Exchanging it changes one line</li><li><b>Approval</b> is an option on the tool: <code>approval_mode="always_require"</code>. The answer goes back as a message, along with the session</li><li><b>Workflows</b> as a graph, with save points, as in LangGraph</li><li>It's the only one here with full support for <b>C#</b></li><li><b>OpenTelemetry</b> is built in for traces (Lesson 27.3)</li></ul>
<p>That's a skill in its own right: <b>recognising outdated instructions.</b> Models write old code too, because there's more of it on the internet. So always give a coding agent the current documentation along with the task.</p>
`,
      examples: [
        { caption: 'Old code or new?', code: `import re

SIGNS = {"AutoGen (old)": r"\\bautogen|AssistantAgent|UserProxyAgent|GroupChat", "Semantic Kernel (old)": r"semantic_kernel|KernelFunction", "Agent Framework": r"agent_framework"}
EXAMPLES = ["from autogen import AssistantAgent, UserProxyAgent", "import semantic_kernel as sk", "from agent_framework import Agent, tool"]
for code in EXAMPLES:
    print(f"{next(n for n, r in SIGNS.items() if re.search(r, code)):24} {code}")` }
      ],
      tip: 'In December 2026, manipulated versions of this package were on PyPI for a short time. That\'s not a reason against Microsoft, it happens to everybody. But it\'s a good reason for a lock file with exact versions and checksums.'
    },
    {
      heading: 'Compare approval',
      html: `
<p>You've now seen the same thing five times. It always consists of the same four parts, whatever they're called:</p>
<div class="tbl"><table><tr><th></th><th>Marked on the tool</th><th>The run stops with</th><th>The answer</th></tr><tr><td><b>Yours</b></td><td>in the guard</td><td>a question</td><td>yes or no</td></tr><tr><td><b>Claude Agent SDK</b></td><td>not in <code>allowed_tools</code></td><td><code>can_use_tool</code></td><td>Allow or Deny</td></tr><tr><td><b>OpenAI Agents SDK</b></td><td><code>needs_approval=True</code></td><td><code>interruptions</code></td><td><code>state.approve(...)</code></td></tr><tr><td><b>LangGraph</b></td><td>a box of its own</td><td><code>interrupt(...)</code></td><td><code>Command(resume=...)</code></td></tr><tr><td><b>ADK</b></td><td><code>require_confirmation=True</code></td><td>a confirmation request</td><td>a confirmation</td></tr><tr><td><b>Agent Framework</b></td><td><code>approval_mode="always_require"</code></td><td><code>user_input_requests</code></td><td>a message with the response</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'microsoft-agent-framework-1',
      title: 'One face for all of them',
      instructions: `<p>To be able to change later, you write your own thin layer. Write <code>ApprovedAgent(run, ask)</code>. <code>run(message, answers)</code> stands for any framework: it gives back a dictionary, either <code>{"text": "..."}</code> or <code>{"wishes": [{"id": ..., "tool": ..., "input": ...}]}</code>. <code>ApprovedAgent(...).send(message)</code> calls <code>run(message, None)</code> first. As long as there are wishes, it calls <code>ask(tool, input)</code> for each one (<code>True</code> or <code>False</code>), collects the answers in a dictionary from id to <code>True</code>/<code>False</code> and goes on with <code>run(None, answers)</code>. It gives back the text. After 5 rounds of questions: <code>RuntimeError("too many questions")</code>. <code>agent.log</code> contains <code>(tool, input, answer)</code> for each question ever asked.</p>`,
      starter: `class ApprovedAgent:
    def __init__(self, run, ask):
        self.run, self.ask, self.log = run, ask, []

    def send(self, message):
        return self.run(message, None)["text"]

def fake(message, answers):
    if answers is None:
        return {"wishes": [{"id": "w1", "tool": "book_repair", "input": {"day": "Friday"}}]}
    return {"text": "Booked." if answers["w1"] else "Not booked."}

print(ApprovedAgent(fake, lambda tool, i: True).send("Friday, please"))
`,
      hint: '<code>for _ in range(5):</code> with a <code>return</code> as soon as there\'s a text, and the exception after the loop.',
      solution: `class ApprovedAgent:
    def __init__(self, run, ask):
        self.run, self.ask, self.log = run, ask, []

    def send(self, message):
        result = self.run(message, None)
        for _ in range(5):
            if not result.get("wishes"):
                return result["text"]
            answers = {}
            for w in result["wishes"]:
                answers[w["id"]] = yes = self.ask(w["tool"], w["input"])
                self.log.append((w["tool"], w["input"], yes))
            result = self.run(None, answers)
        if not result.get("wishes"):
            return result["text"]
        raise RuntimeError("too many questions")

def fake(message, answers):
    if answers is None:
        return {"wishes": [{"id": "w1", "tool": "book_repair", "input": {"day": "Friday"}}]}
    return {"text": "Booked." if answers["w1"] else "Not booked."}

print(ApprovedAgent(fake, lambda tool, i: True).send("Friday, please"))
`,
      tests: `def F(m, a):
    if a is None: return {"wishes": [{"id": 1, "tool": "book", "input": "Fri"}, {"id": 2, "tool": "mail", "input": "hi"}]} if m == "do" else {"text": "Hello"}
    return {"text": str(a)}
test("Without questions", lambda: assert_equal(ApprovedAgent(F, None).send("hi"), "Hello"))
def two():
    g = ApprovedAgent(F, lambda t, i: t == "book"); assert_equal((g.send("do"), g.log), ("{1: True, 2: False}", [("book", "Fri", True), ("mail", "hi", False)]))
test("Two wishes, two answers, all in the log", two)
def endless():
    n = []; g = ApprovedAgent(lambda m, a: n.append(1) or {"wishes": [{"id": 1, "tool": "x", "input": 0}]}, lambda t, i: False); assert_raises(RuntimeError, lambda: g.send("do")); assert_equal((len(g.log), len(n)), (5, 6))
test("At some point it's enough", endless)
`
    }
  ],
  quiz: [
    { q: 'What\'s the relationship between AutoGen and the Microsoft Agent Framework?', options: ['They\'re competitors: one of them is by Microsoft, the other by a university', 'The Agent Framework is the successor of AutoGen and Semantic Kernel', 'AutoGen is newer'], answer: 1, explain: 'For something new, take the successor.' },
    { q: 'Why do models often write outdated framework code?', options: ['There\'s more old code than new on the internet', 'Out of malice', 'Because of the temperature'], answer: 0, explain: 'Give them the current documentation.' },
    { q: 'Five frameworks, five kinds of approval. What do they have in common?', options: ['Nothing', 'The name', 'A mark on the tool, a stop, a question, an answer'], answer: 2, explain: 'Whoever knows the pattern finds it everywhere.' }
  ],
  project:
  {
    id: 'microsoft-agent-framework-p',
    title: 'A layer of your own',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which three functions does the rest of your program need from an agent?', placeholder: '...', rows: 4 }, { label: '2. What would you change if you exchanged the framework?', placeholder: '...', rows: 4 }, { label: '3. Where do you keep rules and tool descriptions, so that they move with you?', placeholder: '...', rows: 4 }, { label: '4. How do you recognise outdated instructions on the internet?', placeholder: '...', rows: 4 }],
    checklist: ['The rest of my program doesn\'t know which framework it is'],
    model: `<p><b>1:</b> send, approve, history.</p>
<p><b>2:</b> one file, <code>agent.py</code>.</p>
<p><b>3:</b> in files of their own: <code>rules.md</code>, <code>tools.py</code> with plain functions.</p>
<p><b>4:</b> date, version in the imports, and a look at the project's own page.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
