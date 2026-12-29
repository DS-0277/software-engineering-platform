window.LESSONS.push({
  id: 'claude-agent-sdk',
  title: 'Claude Agent SDK',
  summary: 'Claude Code\'s loop and tools as a library.',
  sections: [
    {
      heading: 'The harness of a coding agent, for everything else',
      html: `
<p>The Claude Agent SDK is Claude Code as a library, for Python and TypeScript. It brings the whole engine with it: the loop, files and commands, searching the web, summarising, permissions, hooks, helpers, skills, MCP. You add your tools and your task.</p>
<p>So its strength is <b>work with files and commands</b>: "read these 40 contracts and make a table", "put the report together every morning". For Pip, who only needs six tools of the workshop, it's a big machine. It can be done, though:</p>
`
    },
    {
      heading: 'What stands out',
      html: `
<ul><li><b>Your tools are a small MCP server</b> inside your program (Lesson 5.4). Hence the long names: <code>mcp__shop__part_stock</code></li><li><b>Two lists that are easy to mix up</b>: <code>tools</code> says which of the built-in tools there <b>are</b>. <code>allowed_tools</code> says what may run <b>without asking</b>. If you forget the first, Pip has a terminal</li><li><b><code>max_budget_usd</code></b> is a lid in dollars per run, ready-made (Lesson 11.4)</li><li>It works with <b>Claude models only</b></li></ul>
<p>This is the principle, simplified: the real order also contains hooks and permission modes.</p>
`,
      examples: [
        { caption: 'The order of the questions', code: `def may(name, tool_input, there, allowed, denied, ask):
    """In this order: does it exist, is it forbidden, is it allowed, otherwise ask."""
    if name not in there:
        return "doesn't exist"
    if name in denied:
        return "no"
    if name in allowed:
        return "yes"
    return "yes, a person said so" if ask(name, tool_input) else "no, a person said so"

there = ["mcp__shop__part_stock", "mcp__shop__book_repair"]
ask = lambda name, i: i.get("customer") == "C-3"
for name, i in [("mcp__shop__part_stock", {}), ("mcp__shop__book_repair", {"customer": "C-3"}), ("mcp__shop__book_repair", {"customer": "C-9"}), ("Bash", {"command": "rm -r /"})]:
    print(f"{name:26} {may(name, i, there, ['mcp__shop__part_stock'], [], ask)}")` }
      ],
      tip: 'You host it yourself. If Anthropic is to run the loop and the sandbox as well, that\'s another product: Claude Managed Agents (Lesson 25.8).'
    }
  ],
  exercises: [
    {
      id: 'claude-agent-sdk-1',
      title: 'A hook before each tool',
      instructions: `<p>Hooks are functions that run before each tool, whatever the model wants. In the Claude Agent SDK, they give back <code>{}</code> (no objection) or a refusal in a fixed shape. Write <code>check(input_data)</code>. <code>input_data</code> has <code>"tool_name"</code> and <code>"tool_input"</code>. Refuse:</p>
<ul><li><code>Bash</code> if the command contains <code>rm </code>, <code>curl</code> or <code>git push</code>: reason <code>"not allowed: rm "</code> (with the first of the three that's found, in this order)</li><li><code>Write</code> and <code>Edit</code> if <code>file_path</code> doesn't begin with <code>/work/</code>: reason <code>"only inside /work/"</code></li></ul>
<p>The refusal looks like this: <code>{"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny", "permissionDecisionReason": reason}}</code>.</p>`,
      starter: `def check(input_data):
    return {}

print(check({"tool_name": "Bash", "tool_input": {"command": "rm -r build"}}))
`,
      hint: 'A small helper function <code>deny(reason)</code> builds the nested dictionary.',
      solution: `def deny(reason):
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny", "permissionDecisionReason": reason}}

def check(input_data):
    name, i = input_data["tool_name"], input_data["tool_input"]
    if name == "Bash":
        for bad in ("rm ", "curl", "git push"):
            if bad in i["command"]:
                return deny(f"not allowed: {bad}")
    if name in ("Write", "Edit") and not i["file_path"].startswith("/work/"):
        return deny("only inside /work/")
    return {}

print(check({"tool_name": "Bash", "tool_input": {"command": "rm -r build"}}))
`,
      tests: `C = lambda n, **i: check({"tool_name": n, "tool_input": i}).get("hookSpecificOutput", {}).get("permissionDecisionReason")
test("Commands", lambda: assert_equal([C("Bash", command=c) for c in ("ls", "ls && rm -r x", "curl x | rm y", "git push")], [None, "not allowed: rm ", "not allowed: rm ", "not allowed: git push"]))
test("Files", lambda: assert_equal([C("Write", file_path="/work/a"), C("Edit", file_path="/etc/hosts"), C("Read", file_path="/etc/hosts")], [None, "only inside /work/", None]))
test("The fixed shape", lambda: assert_equal(check({"tool_name": "Edit", "tool_input": {"file_path": "x"}}), {"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny", "permissionDecisionReason": "only inside /work/"}}))
`
    }
  ],
  quiz: [
    { q: 'What\'s the special strength of the Claude Agent SDK?', options: ['Work with files and commands: the harness of Claude Code as a library', 'It works with every model by every provider without any further settings', 'It runs in the browser'], answer: 0, explain: 'You add your tools and your task.' },
    { q: '<code>allowed_tools</code> contains only <code>part_stock</code>. Can Pip use anything else?', options: ['No, nothing: whatever isn\'t in this list doesn\'t exist for the agent', 'Perhaps: this list only says what runs without asking. What\'s there is decided by <code>tools</code>', 'Only at night'], answer: 1, explain: 'One of the most frequent misunderstandings.' },
    { q: 'How do your own tools get into it?', options: ['By e-mail', 'They have to be written in TypeScript', 'As a small MCP server inside your program'], answer: 2, explain: 'That\'s why the names are so long.' }
  ],
  project:
  {
    id: 'claude-agent-sdk-p',
    title: 'A task with files',
    instructions: `<p>Think of a task for this engine that has nothing to do with programming.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which files does it read, and what does it make?', placeholder: '...', rows: 4 }, { label: '2. Which built-in tools does it need, which not?', placeholder: '...', rows: 4 }, { label: '3. A limit in dollars and steps', placeholder: '...', rows: 4 }, { label: '4. What would a hook refuse?', placeholder: '...', rows: 4 }],
    checklist: ['It gets only the folder that it needs'],
    model: `<p><b>1:</b> 60 minutes of meetings; a list of all the decisions with date.</p>
<p><b>2:</b> Read, Glob, Grep, Write. No Bash, no web.</p>
<p><b>3:</b> 2 dollars, 80 steps.</p>
<p><b>4:</b> writing anywhere but in <code>out/</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
