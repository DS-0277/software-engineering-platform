window.LESSONS.push({
  id: 'fewer-tools',
  title: 'Fewer, stronger tools',
  summary: 'Merging calls that always go together.',
  sections: [
    {
      heading: 'Every tool costs twice',
      html: `
<p>A tool costs <b>tokens</b> in every single request, whether it's used or not. And it costs <b>attention</b>: each one that looks similar makes the choice harder. Nine tools that are clearly different are fine. Four that overlap aren't.</p>
<p>Signs that you should merge:</p>
<ul><li>Two tools are always called one after the other</li><li>The result of the first is only there to feed the second</li><li>People ask: "What's the difference between <code>get_job</code> and <code>job_info</code>?"</li></ul>
<p>Signs that you should split:</p>
<ul><li>One tool only reads <i>and</i> changes, depending on an input. Then you can't give a permission for reading alone</li><li>The description needs the word "or" more than twice</li></ul>
`
    },
    {
      heading: 'What the descriptions cost',
      html: `
<p>Eleven small tools aren't expensive. But connect five servers with thirty tools each, and you easily have 50,000 tokens in front of you before the customer has said a word. Lesson 4.5 is about that.</p>
`,
      examples: [
        { caption: 'The price of having tools', code: `from spoke import Shop, tokens, table

shop = Shop()
all_tools = shop.tools()
rows = sorted(([t["name"], tokens(t)] for t in all_tools), key=lambda r: -r[1])
table(["Tool", "Tokens"], rows)
total = sum(r[1] for r in rows)
print(f"All {len(rows)} together: {total} tokens, in every step.")
print(f"1,000 conversations with 6 steps, at $2 per million: \${total * 6 * 1000 * 2 / 1e6:.2f}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fewer-tools-1',
      title: 'Find the doubles',
      instructions: `<p>Write <code>overlap(tools)</code>. It gets a list of tools (<code>name</code>, <code>description</code>) and gives back all pairs of names whose descriptions share more than half of their words. Words: lower case, more than three letters. Measure: common words divided by all different words of both. Sort the pairs as they come in the list.</p>`,
      starter: `import re

def overlap(tools):
    return []

TOOLS = [
    {"name": "get_job", "description": "Get the status of a repair job for a customer"},
    {"name": "job_info", "description": "Get status and price of a repair job for one customer"},
    {"name": "free_slots", "description": "Free times in the calendar on one day"},
]
print(overlap(TOOLS))
`,
      hint: '<code>set(re.findall(r"[a-z]{4,}", text.lower()))</code> gives the words. For the pairs, <code>itertools.combinations(tools, 2)</code> helps.',
      solution: `import re
from itertools import combinations

def overlap(tools):
    words = {t["name"]: set(re.findall(r"[a-z]{4,}", t["description"].lower())) for t in tools}
    pairs = []
    for a, b in combinations(words, 2):
        both = words[a] | words[b]
        if both and len(words[a] & words[b]) / len(both) > 0.5:
            pairs.append((a, b))
    return pairs

print(overlap(TOOLS := [
    {"name": "get_job", "description": "Get the status of a repair job for a customer"},
    {"name": "job_info", "description": "Get status and price of a repair job for one customer"},
    {"name": "free_slots", "description": "Free times in the calendar on one day"},
]))
`,
      tests: `T = lambda n, d: {"name": n, "description": d}
test("The double is found", lambda: assert_equal(overlap([T("get_job", "Get the status of a repair job for a customer"), T("job_info", "Get status and price of a repair job for one customer"), T("free", "Free times in the calendar")]), [("get_job", "job_info")]))
test("Exactly half isn't enough", lambda: assert_equal(overlap([T("a", "alpha beta gamma"), T("b", "alpha beta delta")]), []) )
test("Empty descriptions don't crash", lambda: assert_equal(overlap([T("a", ""), T("b", "")]), []))
`
    }
  ],
  quiz: [
    { q: 'What does a tool cost that\'s never used?', options: ['Nothing', 'Tokens in every request, and it makes choosing harder', 'Only something when it\'s called'], answer: 1, explain: 'The descriptions always go along.' },
    { q: 'Why shouldn\'t one tool both read and change things?', options: ['It gets too long, and functions with more than twenty lines are hard to test', 'Models don\'t understand that', 'You can\'t give a permission for reading alone any more'], answer: 2, explain: 'Chapter 13 depends on this being separate.' },
    { q: 'Which sign says "merge"?', options: ['The second is always called right after the first', 'Both have short names and stand next to each other in the list of tools', 'Both are quick'], answer: 0, explain: 'Then the step in between is only cost and an extra chance for mistakes.' }
  ],
  project:
  {
    id: 'fewer-tools-p',
    title: 'Tidy up your tools',
    instructions: `<p>Look at the tools of your own agent, or at those of a tool you use anyway (an MCP server, for example).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The list of names', placeholder: '...', rows: 4 }, { label: '2. Which two are called one after the other almost every time?', placeholder: '...', rows: 4 }, { label: '3. Which two could be mistaken for each other?', placeholder: '...', rows: 4 }, { label: '4. Your new list', placeholder: '...', rows: 4 }],
    checklist: ['No tool in the new list both reads and changes', 'The new list is shorter, or I can say why not'],
    model: `<p><b>1:</b> <code>list_plots</code>, <code>get_plot</code>, <code>get_member</code>, <code>search_rules</code>, <code>water_days</code>, <code>send_mail</code>.</p>
<p><b>2:</b> <code>get_plot</code> and <code>get_member</code>.</p>
<p><b>3:</b> <code>list_plots</code> and <code>get_plot</code>.</p>
<p><b>4:</b> <code>plot_info</code> (with member), <code>search_rules</code>, <code>water_days</code>, <code>send_mail</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
