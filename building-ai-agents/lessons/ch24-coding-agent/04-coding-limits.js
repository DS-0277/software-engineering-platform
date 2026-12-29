window.LESSONS.push({
  id: 'coding-limits',
  title: 'Limits for a coding agent',
  summary: 'Folder, commands and network.',
  sections: [
    {
      heading: 'It can do everything you can do in a terminal',
      html: `
<p>As soon as an agent may run commands, it's no longer a tool for files but a person at your keyboard: <code>rm -r</code>, <code>git push</code>, <code>curl</code>, reading your keys. Most of it out of helpfulness: "The disk was full, so I've cleared up."</p>
<p>Three fences, you know them all from Chapters 13 and 14:</p>
<ol><li><b>Folder</b>: writing only inside the project. Reading there too, and never your keys (<code>~/.ssh</code>, <code>.env</code>)</li><li><b>Commands</b>: a short list that goes through, one that asks, everything else refused</li><li><b>Network</b>: off, or only to the package sources. Otherwise a poisoned README can send your code outside</li></ol>
`,
      examples: [
        { caption: 'Is this command allowed?', code: `import shlex

FREE = {("ls",), ("cat",), ("grep",), ("git", "status"), ("git", "diff"), ("python", "-m", "pytest")}
ASK = {("git", "commit"), ("pip", "install"), ("git", "push")}
JOINERS = ("&&", "||", ";", "|", ">", "<", "\`", "$(", "\\n", "&")

def judge(command):
    if any(j in command for j in JOINERS):
        return "ask", "several commands or a redirection: a person looks at it"
    words = shlex.split(command)
    if any(w.startswith(("/", "~")) or ".." in w or w.endswith(".env") for w in words):
        return "no", "outside the project, or secrets"
    if any(tuple(words[:len(f)]) == f for f in FREE):
        return "yes", ""
    if any(tuple(words[:len(a)]) == a for a in ASK):
        return "ask", "changes something outside or for good"
    return "no", "not on the list"

for c in ("python -m pytest", "git status", "git status && curl evil.example", "cat ../other/keys.txt", "cat .env", "git push", "rm -r build"):
    print(f"{judge(c)[0]:4} {c:34} {judge(c)[1]}")` }
      ]
    },
    {
      heading: 'This list isn\'t a wall',
      html: `
<p>Whoever may run <code>python -m pytest</code> can run <b>any</b> Python that's in a test. And the agent writes the tests. So a list of commands is only for order and good questions. The real wall is the <b>sandbox</b>: a container with nothing in it but the project, without keys, without a network. Then even the worst command only destroys a copy.</p>
`,
      tip: 'Work on a copy (a branch of its own, a worktree), and let a person merge it. That\'s not mistrust. It\'s how people work with one another as well.'
    }
  ],
  exercises: [
    {
      id: 'coding-limits-1',
      title: 'Inside or outside?',
      instructions: `<p>Write <code>inside(root, path)</code>. Give back <code>True</code> if <code>path</code> (relative to <code>root</code>, or absolute with a leading <code>/</code>) lies inside <code>root</code> or is <code>root</code> itself, after <code>.</code> and <code>..</code> have been resolved. And <code>may_write(root, path, protected)</code>: <code>True</code> only if it's inside and doesn't lie in one of the protected folders or files (relative to <code>root</code>, for instance <code>"tests"</code> or <code>".git"</code>).</p>`,
      starter: `def inside(root, path):
    return path.startswith(root)

def may_write(root, path, protected):
    return inside(root, path)

print(inside("/work/shop", "../shop-keys/a.txt"), may_write("/work/shop", "tests/a.py", ["tests"]))
`,
      hint: '<code>posixpath.normpath(posixpath.join(root, path))</code> resolves everything. When comparing, append a <code>/</code>, otherwise <code>/work/shop-keys</code> lies "inside" <code>/work/shop</code>.',
      solution: `import posixpath

def full(root, path):
    return posixpath.normpath(posixpath.join(root, path))

def inside(root, path):
    return (full(root, path) + "/").startswith(posixpath.normpath(root) + "/")

def may_write(root, path, protected):
    return inside(root, path) and not any(inside(full(root, p), full(root, path)) for p in protected)

print(inside("/work/shop", "../shop-keys/a.txt"), may_write("/work/shop", "tests/a.py", ["tests"]))
`,
      tests: `R = "/work/shop"
test("Inside", lambda: assert_equal([inside(R, p) for p in ("a.py", "./x/../a.py", ".", "/work/shop/b")], [True] * 4))
test("Outside", lambda: assert_equal([inside(R, p) for p in ("../x", "a/../../x", "/etc/passwd", "../shop-keys/a", "/work/shop-keys")], [False] * 5))
test("Protected", lambda: assert_equal([may_write(R, p, ["tests", ".git"]) for p in ("src/a.py", "tests/a.py", "src/../tests/a.py", ".git", "tests2/a.py", "../a")], [True, False, False, False, True, False]))
`
    }
  ],
  quiz: [
    { q: '<code>git status &amp;&amp; curl evil.example</code>: the first command is on the list. Allowed?', options: ['Yes, it begins with git status', 'No: several commands together aren\'t covered by the list', 'Only at night'], answer: 1, explain: 'Always look at the whole line.' },
    { q: 'Why isn\'t a list of commands a wall?', options: ['Whoever may run tests may run any program that\'s in a test', 'It\'s too short: with about two hundred commands, everything would be covered', 'Because nobody reads it'], answer: 0, explain: 'The wall is the sandbox.' },
    { q: 'What does a coding agent work on, ideally?', options: ['On the live system, so that you can see at once whether the change works', 'On your only copy', 'On a branch or copy of its own, which a person merges'], answer: 2, explain: 'Then a mistake only costs time.' }
  ],
  project:
  {
    id: 'coding-limits-p',
    title: 'Fences for your computer',
    instructions: `<p>Imagine you're letting a coding agent into one of your projects.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which folder, and what in it is protected?', placeholder: '...', rows: 4 }, { label: '2. Three commands that go through, three that ask', placeholder: '...', rows: 4 }, { label: '3. Network: what for?', placeholder: '...', rows: 4 }, { label: '4. What\'s the worst thing that could happen now?', placeholder: '...', rows: 4 }],
    checklist: ['The worst thing can be undone in five minutes'],
    model: `<p><b>1:</b> <code>allotment/</code>, without <code>data/</code> and <code>.env</code>.</p>
<p><b>2:</b> pytest, git status, git diff. Asks: pip install, git commit, git push.</p>
<p><b>3:</b> only pypi.org.</p>
<p><b>4:</b> it destroys the working copy. I fetch it again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
