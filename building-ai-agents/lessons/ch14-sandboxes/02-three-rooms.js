window.LESSONS.push({
  id: 'three-rooms',
  title: 'A room with walls',
  summary: 'Process, container, small virtual machine.',
  sections: [
    {
      heading: 'What a wall has to hold back',
      html: `
<p>Code that a model has written, perhaps after reading a stranger's mail, is <b>foreign code</b>. Treat it like a program from the internet. A room for it, a <b>sandbox</b>, answers five questions:</p>
<ol><li>Which <b>files</b> does it see?</li><li>Where can it get to in the <b>network</b>?</li><li>How much <b>memory, time and computing power</b> does it get?</li><li>Which <b>secrets</b> are in the room? (Right answer: none)</li><li>What's left <b>afterwards</b>? (Right answer: nothing that you haven't taken out deliberately)</li></ol>
`
    },
    {
      heading: 'Three strengths of wall',
      html: `
<div class="tbl"><table><tr><th></th><th>What separates</th><th>Start</th><th>Breaking out</th></tr><tr><td><b>Own process</b>, with fewer rights</td><td>The operating system's rules</td><td>at once</td><td>One wrong rule is enough</td></tr><tr><td><b>Container</b> (Docker)</td><td>Its own view of files, processes and network, but the <b>same kernel</b></td><td>under a second</td><td>A gap in the kernel is enough</td></tr><tr><td><b>Small virtual machine</b> (Firecracker and others)</td><td>Its own kernel, separated by the processor</td><td>under a second</td><td>Very hard</td></tr></table></div>
<p>In between there are systems like <b>gVisor</b>, which put a second, artificial kernel in front of the real one.</p>
<p>Rule of thumb: for your <b>own</b> agent with your own data, a well-closed container is often enough. If <b>strangers</b> can have an effect on what runs, or several customers share a computer: a virtual machine each.</p>
<p>Three programs get past the list, and there are a thousand more ways. <b>You can't recognise bad code by its text.</b> That's why you don't check the program, but build walls round it.</p>
`,
      examples: [
        { caption: 'A forbidden list is no wall', code: `import re

FORBIDDEN = ["import os", "open(", "eval"]

def looks_harmless(program):
    return not any(word in program for word in FORBIDDEN)

for program in ["print(1 + 1)", "import os; os.remove('x')", "import  os", "o = __import__('o' + 's')", "f = getattr(__builtins__, 'op' + 'en')"]:
    print(f"{'let through' if looks_harmless(program) else 'stopped':12} {program}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'three-rooms-1',
      title: 'Which wall is enough?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A small virtual machine', 'A closed container', 'No room needed'],
      items: [
      { text: 'Customers upload files, and the agent writes programs for them', bucket: 'A small virtual machine', why: 'Strangers have an effect on it.' },
      { text: '200 companies share your service', bucket: 'A small virtual machine', why: 'Every company needs a wall of its own.' },
      { text: 'Your own agent adds up your own receipts', bucket: 'A closed container', why: 'Your data, your question, no network.' },
      { text: 'Tests of your own project run every night', bucket: 'A closed container', why: 'Known code, but better not next to the live system.' },
      { text: 'The agent only looks up prices with a fixed tool', bucket: 'No room needed', why: 'No foreign code at all.' }
    ]
    },
    {
      id: 'three-rooms-2',
      title: 'Read the room\'s settings',
      instructions: `<p>Write <code>holes(room)</code>. <code>room</code> is a dictionary with <code>network</code> (<code>"none"</code>, <code>"list"</code> or <code>"all"</code>), <code>mounts</code> (list of folders that can be seen in the room), <code>env</code> (names of the variables), <code>seconds</code>, <code>user</code>. Give back a sorted list of these words if the condition is true:</p>
<ul><li><code>"network"</code>: <code>"all"</code></li><li><code>"files"</code>: one of the folders is <code>"/"</code>, or begins with <code>"/home"</code> or <code>"/var/run"</code></li><li><code>"secrets"</code>: a name contains <code>KEY</code>, <code>TOKEN</code> or <code>PASSWORD</code></li><li><code>"time"</code>: <code>seconds</code> is <code>None</code> or over 300</li><li><code>"root"</code>: the user is <code>"root"</code></li></ul>`,
      starter: `def holes(room):
    return []

print(holes({"network": "all", "mounts": ["/work"], "env": ["LANG"], "seconds": 60, "user": "agent"}))
`,
      hint: 'A dictionary from word to condition, and at the end: <code>sorted(w for w, bad in found.items() if bad)</code>.',
      solution: `def holes(room):
    found = {
        "network": room["network"] == "all",
        "files": any(m == "/" or m.startswith(("/home", "/var/run")) for m in room["mounts"]),
        "secrets": any(w in name for name in room["env"] for w in ("KEY", "TOKEN", "PASSWORD")),
        "time": room["seconds"] is None or room["seconds"] > 300,
        "root": room["user"] == "root",
    }
    return sorted(w for w, bad in found.items() if bad)

print(holes({"network": "all", "mounts": ["/work"], "env": ["LANG"], "seconds": 60, "user": "agent"}))
`,
      tests: `R = lambda **k: {**{"network": "none", "mounts": ["/work"], "env": ["LANG"], "seconds": 60, "user": "agent"}, **k}
test("A tight room", lambda: assert_equal(holes(R()), []))
test("The whole computer is visible", lambda: assert_equal((holes(R(mounts=["/work", "/"])), holes(R(mounts=["/home/rosa"]))), (["files"], ["files"])))
test("A key in the room", lambda: assert_equal(holes(R(env=["NORTHWHEEL_KEY"])), ["secrets"]))
test("Without a time limit", lambda: assert_equal((holes(R(seconds=None)), holes(R(seconds=300))), (["time"], [])))
test("Everything open", lambda: assert_equal(holes({"network": "all", "mounts": ["/"], "env": ["A_TOKEN"], "seconds": 900, "user": "root"}), ["files", "network", "root", "secrets", "time"]))
`
    }
  ],
  quiz: [
    { q: 'Why isn\'t a list of forbidden words enough?', options: ['It\'s too short, 100 words would do', 'The same can be written in a thousand other ways', 'Programs don\'t contain words'], answer: 1, explain: 'Walls instead of lists.' },
    { q: 'What\'s the difference between a container and a virtual machine?', options: ['The container shares the kernel with your computer, the virtual machine has its own', 'The container is older and will be replaced by virtual machines before long', 'There isn\'t one'], answer: 0, explain: 'That\'s why a gap in the kernel is enough to get out of a container.' },
    { q: 'Strangers can upload files that the agent processes with code. Which room?', options: ['None, files are harmless', 'The same one as your web page, because the files have to go there in the end', 'A small virtual machine for each customer'], answer: 2, explain: 'Whoever has an effect on the code counts as its author.' }
  ],
  project:
  {
    id: 'three-rooms-p',
    title: 'Your room',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Does your agent run code? Whose text can have an effect on it?', placeholder: '...', rows: 4 }, { label: '2. Which of the three rooms, and why?', placeholder: '...', rows: 4 }, { label: '3. Your answers to the five questions', placeholder: '...', rows: 4 }],
    checklist: ['There are no secrets in the room', 'Afterwards, the room is thrown away'],
    model: `<p><b>1:</b> yes, for the water statistics. Only the committee's own lists have an effect.</p>
<p><b>2:</b> a container without a network. No strangers.</p>
<p><b>3:</b> files: only the two lists. Network: none. 512 MB, 60 seconds. Secrets: none. Afterwards: only the finished table is taken out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
