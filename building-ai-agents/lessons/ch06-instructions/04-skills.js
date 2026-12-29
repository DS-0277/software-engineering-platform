window.LESSONS.push({
  id: 'skills',
  title: 'Skills loaded when needed',
  summary: 'Instructions kept outside until useful.',
  sections: [
    {
      heading: 'Not everybody needs the whole folder',
      html: `
<p>Pip should know how warranty cases are handled: two pages. How bikes for a club are registered: three pages. What to do after an accident: one page. Ten such folders, and they'd lie in every request, even for "When do you open?"</p>
<p>A <b>skill</b> is such a folder: instructions for one kind of job, perhaps with a form or a small script. In the rules there's only <b>its name and one sentence</b>. If a job comes up that fits, the agent opens it.</p>
<ol><li>Always there: name and one line (about 30 tokens each)</li><li>When needed: the whole instructions</li><li>Only if the instructions say so: further files</li></ol>
<p>It's like a good shelf of folders. You read the labels on the spines, and take one out.</p>
`
    },
    {
      heading: 'A folder looks like this',
      html: `
<p>The form is the same almost everywhere by now: a file called <code>SKILL.md</code>, at the top a name and a description, below it the instructions. Claude, Codex and many frameworks read it (checked in December 2026).</p>
<p>The most important line is the description. It decides whether the folder is opened. It's exactly the same skill as with tools: what, when, and when not.</p>
`,
      examples: [
        { caption: 'skills/insurance/SKILL.md', noRun: true, lang: 'text', code: `---
name: insurance
description: Write a damage report for an insurance company. Use it after accidents
  and falls, not for wear and tear or warranty.
---
1. Ask for: day, place, what happened, photos.
2. Look up the bike and the last repair (find_customer, repair_status).
3. Fill in the form in form.md. Only what we have seen ourselves.
4. Never write who is to blame. That is not for us to judge.
5. Show the report to Rosa before it goes out.` }
      ]
    }
  ],
  exercises: [
    {
      id: 'skills-1',
      title: 'Folders on demand',
      instructions: `<p>Write <code>labels(skills)</code> and <code>open_skill(skills, name)</code>. <code>skills</code> is a dictionary from name to the text of a <code>SKILL.md</code>.</p>
<ul><li><code>labels</code>: one line <code>- name: description</code> for each, sorted by name. The description may run over several lines, in which case the next ones are indented; join them with a space</li><li><code>open_skill</code>: the text <b>below</b> the second <code>---</code>, without empty space at the ends. Unknown name: a <code>ValueError</code> that lists the names there are</li></ul>`,
      starter: `def labels(skills):
    return ""

def open_skill(skills, name):
    return skills[name]

S = {"insurance": "---\\nname: insurance\\ndescription: Write a damage report.\\n  Not for warranty.\\n---\\n1. Ask for the day.\\n"}
print(labels(S))
print(open_skill(S, "insurance"))
`,
      hint: '<code>text.split("---")</code> gives three parts: nothing, the head, the body. (Use <code>split("---", 2)</code>, in case there\'s another one further down.) In the head, take everything after <code>description:</code>, up to the next line that isn\'t indented.',
      solution: `import re

def labels(skills):
    out = []
    for name in sorted(skills):
        head = skills[name].split("---", 2)[1]
        found = re.search(r"^description:(.*(?:\\n[ \\t]+.*)*)", head, re.M)
        out.append(f"- {name}: " + " ".join(found.group(1).split()))
    return "\\n".join(out)

def open_skill(skills, name):
    if name not in skills:
        raise ValueError(f"No skill called {name}. There are: " + ", ".join(sorted(skills)))
    return skills[name].split("---", 2)[2].strip()

S = {"insurance": "---\\nname: insurance\\ndescription: Write a damage report.\\n  Not for warranty.\\n---\\n1. Ask for the day.\\n"}
print(labels(S))
print(open_skill(S, "insurance"))
`,
      tests: `K = {"b": "---\\nname: b\\ndescription: Second one.\\n---\\nDo b.\\n---\\nand more", "a": "---\\ndescription: First\\n  one.\\nname: a\\n---\\n\\nDo a.\\n"}
test("Labels, sorted, joined", lambda: assert_equal(labels(K), "- a: First one.\\n- b: Second one."))
test("Only the body", lambda: assert_equal(open_skill(K, "a"), "Do a."))
test("A line in the body stays", lambda: assert_equal(open_skill(K, "b"), "Do b.\\n---\\nand more"))
def err():
    try: open_skill(K, "zebra")
    except ValueError as e: assert_true("a, b" in str(e), "list the names"); return
    raise AssertionError("raise a ValueError")
test("An unknown name helps along", err)
`
    }
  ],
  quiz: [
    { q: 'What of a skill is always in the context?', options: ['Its name and one line', 'Everything', 'Nothing'], answer: 0, explain: 'It opens the rest when a job fits.' },
    { q: 'What decides whether a skill is opened at the right moment?', options: ['Its length: short skills get opened more often than long ones', 'Its description', 'The date'], answer: 1, explain: 'The same craft as with the description of a tool.' },
    { q: 'When does a skill pay off compared to the rules?', options: ['With things that always hold, such as the opening hours and the tone of the answers', 'With very short instructions', 'With detailed instructions for jobs that rarely come up'], answer: 2, explain: 'What always holds belongs in the rules.' }
  ],
  project:
  {
    id: 'skills-p',
    title: 'Your first folder',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A job in your agent that rarely comes up but has many details', placeholder: '...', rows: 4 }, { label: '2. Name and description (what, when, when not)', placeholder: '...', rows: 4 }, { label: '3. The instructions, five lines', placeholder: '...', rows: 4 }, { label: '4. How do you find out whether the folder is opened at the right moment?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody could work with the instructions without asking back', 'The description says when it does *not* fit'],
    model: `<p><b>1:</b> handing over a plot when somebody leaves the club.</p>
<p><b>2:</b> <code>handover</code>: "Hand over a plot to a new member. For leaving or swapping, not for lending out a plot for the holidays."</p>
<p><b>3:</b> 1. Look up both plots. 2. Photos of shed and fence. 3. Read the meters. 4. Fill in the form. 5. The committee signs.</p>
<p><b>4:</b> ten questions, five of which need it. I look whether it was opened exactly then.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
