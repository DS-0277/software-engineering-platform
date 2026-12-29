window.LESSONS.push({
  id: 'beside-the-real-ones',
  title: 'Yours beside the real ones',
  summary: 'What professional tools add.',
  sections: [
    {
      heading: 'A hundred lines, and what\'s missing',
      html: `
<p>Yours can search, read, change, test and keep to limits. That's really the core of Claude Code, Codex, Cursor and all the others. What do they have on top?</p>
`
    },
    {
      heading: 'The difference is in the harness',
      html: `
<p>The model is the same one that you can use as well. What distinguishes the good tools has been the subject of this course:</p>
<ul><li><b>Context</b>: summarising, clearing, files with notes (Chapter 7)</li><li><b>Permissions</b>, asking, sandbox (Chapters 12 to 14)</li><li><b>Helpers</b> for searching, so that the main desk stays empty (Chapter 18)</li><li><b>Thousands of tests</b> of the harness itself (Chapter 16)</li><li><b>Small things in the tools</b> that have taken months: what if a file has Windows line ends? What if the test hangs? What if somebody presses Ctrl-C?</li></ul>
<p>Public comparisons such as Terminal-Bench list the same model several times, each time with a different harness around it. The results differ clearly. (Checked in December 2026.)</p>
`,
      examples: [
        { caption: 'Count your lines', code: `PARTS = {"loop with limit": 15, "list, read, search": 20, "exact edits": 15, "run tests": 10, "guard for folder and commands": 20, "events and a log": 15}
LARGE = {"summarising long runs": 7, "asking a person": 12, "helpers": 18, "skills": 6, "MCP servers": 5, "saving and going on": 11, "sandbox": 14}

print("your agent:", sum(PARTS.values()), "lines")
for name, chapter in sorted(LARGE.items(), key=lambda x: x[1]):
    print(f"  to add: {name:24} chapter {chapter}")` }
      ]
    },
    {
      heading: 'Build or take?',
      html: `
<p><b>Don't</b> build a coding agent for daily work: the ready-made ones are better, and that's the subject of the Agentic Coding course. But two things you now know that others don't:</p>
<ul><li><b>What's going on inside</b> when it gets stuck. "It's lost the file from its context" is a diagnosis, not a riddle</li><li><b>That you can use the engine.</b> The Claude Agent SDK, for example, is the harness of Claude Code as a library: files, commands, permissions and helpers come with it, and you give it your own tools and your own task (Lesson 25.2). It doesn't have to have anything to do with programming</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'beside-the-real-ones-1',
      title: 'Who fits?',
      instructions: `<p>The bicycle workshop wants an agent that sorts 300 photos of repairs into folders each month and writes a table about them.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take a ready-made harness such as an agent SDK, with two tools of your own and a clear folder limit', why: 'Files, permissions and long runs are already solved there.' },
      { text: 'A person with a mouse', why: 'Possible, but Juno would rather repair bicycles.' },
      { text: 'Extend your own agent from this chapter by 40 features', why: 'You\'d rebuild for months what already exists.' }
    ],
      answer: 0
    },
    {
      id: 'beside-the-real-ones-2',
      title: 'Which chapter helps?',
      instructions: `<p>Write <code>diagnose(symptoms)</code>. It gets a list of texts and gives back a sorted list of chapter numbers without doubles, according to these words (upper and lower case doesn't matter; a text can contain several, none is ignored): <code>forgot</code> 7, <code>loop</code> 3, <code>deleted</code> 14, <code>without asking</code> 12, <code>wrong file</code> 4, <code>slow</code> 18, <code>tests changed</code> 24.</p>`,
      starter: `def diagnose(symptoms):
    return []

print(diagnose(["It forgot what I said", "It's going round in a loop, very slow"]))
`,
      hint: 'A dictionary from word to number, and a set.',
      solution: `WORDS = {"forgot": 7, "loop": 3, "deleted": 14, "without asking": 12, "wrong file": 4, "slow": 18, "tests changed": 24}

def diagnose(symptoms):
    return sorted({n for s in symptoms for w, n in WORDS.items() if w in s.lower()})

print(diagnose(["It forgot what I said", "It's going round in a loop, very slow"]))
`,
      tests: `test("Several in one", lambda: assert_equal(diagnose(["It forgot what I said", "It's going round in a LOOP, very slow"]), [3, 7, 18]))
test("No doubles", lambda: assert_equal(diagnose(["Deleted a file without asking", "deleted again"]), [12, 14]))
test("All well", lambda: assert_equal(diagnose(["Wonderful"]), []))
`
    }
  ],
  quiz: [
    { q: 'What distinguishes professional coding agents most from yours?', options: ['A secret model that the makers use themselves and don\'t offer to anybody', 'The harness: context, permissions, helpers, tests, and hundreds of small things', 'The colour'], answer: 1, explain: 'The model is often the same.' },
    { q: 'When do you build a coding agent yourself for daily work?', options: ['Always', 'Hardly ever: the ready-made ones are better. But understanding it helps every day', 'Once a week'], answer: 1, explain: 'Whoever knows the inside finds the cause when it gets stuck.' },
    { q: 'What\'s an agent SDK such as Claude\'s good for?', options: ['You get a ready-made harness and add your own tools and your own task', 'Only for programming, since the tools in it can\'t do anything with other things', 'For drawing'], answer: 0, explain: 'More in Chapter 25.' }
  ],
  project:
  {
    id: 'beside-the-real-ones-p',
    title: 'A look inside',
    instructions: `<p>Watch a ready-made coding agent (or a video of one) for ten minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which tools does it use?', placeholder: '...', rows: 4 }, { label: '2. Where does it check its own work?', placeholder: '...', rows: 4 }, { label: '3. When does it ask?', placeholder: '...', rows: 4 }, { label: '4. What can yours do as well by now?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve recognised at least three things from this course'],
    model: `<p><b>1:</b> search, read, edit, terminal, a list of steps.</p>
<p><b>2:</b> it runs the tests after each edit.</p>
<p><b>3:</b> before installing something.</p>
<p><b>4:</b> everything but the helpers and the summarising.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
