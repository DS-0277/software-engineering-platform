window.LESSONS.push({
  id: 'choosing-sandbox',
  title: 'Choosing a sandbox',
  summary: 'Your own, or a hosted one.',
  sections: [
    {
      heading: 'Build or rent?',
      html: `
<p>Nobody has to build these rooms by hand any more. There are three ways (checked in December 2026):</p>
<ol><li><b>With the model's provider.</b> Some offer a tool "run code" that runs in a room of theirs. Quickest start, hardly any choice</li><li><b>Rented rooms.</b> Services such as E2B, Modal, Daytona, Vercel Sandbox or Cloudflare Sandbox. A few lines of code, a room in under a second, billed by the second</li><li><b>Your own.</b> Containers or small virtual machines on your computers. The most work, but the data never leaves the building</li></ol>
`
    },
    {
      heading: 'What to compare',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Why</th></tr><tr><td><b>Which wall?</b> Container, gVisor or virtual machine</td><td>Lesson 14.2. Look closely: with some, a container is the default and a virtual machine the option</td></tr><tr><td><b>Network rules</b></td><td>Can you close it, except for a list?</td></tr><tr><td><b>What survives?</b> Files, memory, nothing</td><td>For runs that wait for days (Chapter 11)</td></tr><tr><td><b>How long</b> may a room live?</td><td>From 45 minutes to unlimited</td></tr><tr><td><b>What's billed</b>: time, or only computing time?</td><td>An agent waits for the model most of the time</td></tr><tr><td><b>Where</b> is it?</td><td>Data protection</td></tr></table></div>
<p>Prices change every few months, and so do the companies: one of the services of 2026 announced its end within the year, and another no longer maintains its open version. So: hide the sandbox behind <b>one</b> small function of your own, <code>run_in_room(program, files)</code>. Then changing it is an afternoon's work.</p>
<p>The one that looks more than twice as expensive costs a third here, because the agent thinks for 8 seconds and computes for one. With heavy calculations, it would be the other way round.</p>
`,
      examples: [
        { caption: 'What waiting costs', code: `def cost(seconds_thinking, seconds_computing, rounds, per_hour, pays_waiting):
    busy = rounds * (seconds_computing + (seconds_thinking if pays_waiting else 0))
    return busy / 3600 * per_hour

for name, per_hour, waiting in [("bills the whole time, $0.05 an hour", 0.05, True), ("bills computing only, $0.13 an hour", 0.13, False)]:
    print(f"{name:38} 1000 runs: \${1000 * cost(8, 1, 20, per_hour, waiting):.2f}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'choosing-sandbox-1',
      title: 'One door for all rooms',
      instructions: `<p>Write <code>make_runner(rooms, order)</code>. <code>rooms</code> is a dictionary from name to a function <code>room(program)</code> that gives back a text or raises a <code>ConnectionError</code> if the service is down. It gives back a function <code>run(program)</code>: try the rooms in the order of <code>order</code>, and give back <code>(name, text)</code> from the first one that works. If none works: <code>RuntimeError("no room available")</code>. <b>Other</b> errors go straight up: then the program is wrong, not the room.</p>`,
      starter: `def make_runner(rooms, order):
    def run(program):
        return order[0], rooms[order[0]](program)
    return run

print(make_runner({"rented": lambda p: "72"}, ["rented"])("print(24 + 48)"))
`,
      hint: '<code>try: return name, rooms[name](program)</code> and <code>except ConnectionError: continue</code>.',
      solution: `def make_runner(rooms, order):
    def run(program):
        for name in order:
            try:
                return name, rooms[name](program)
            except ConnectionError:
                continue
        raise RuntimeError("no room available")
    return run

print(make_runner({"rented": lambda p: "72"}, ["rented"])("print(24 + 48)"))
`,
      tests: `def down(p): raise ConnectionError("down")
def wrong(p): raise ValueError("bad program")
test("The first one works", lambda: assert_equal(make_runner({"a": lambda p: p, "b": down}, ["a", "b"])("x"), ("a", "x")))
test("The second one steps in", lambda: assert_equal(make_runner({"a": down, "b": lambda p: p}, ["a", "b"])("x"), ("b", "x")))
test("All of them down", lambda: assert_raises(RuntimeError, lambda: make_runner({"a": down}, ["a"])("x")))
test("A wrong program isn't tried again", lambda: assert_raises(ValueError, lambda: make_runner({"a": wrong, "b": lambda p: p}, ["a", "b"])("x")))
`
    }
  ],
  quiz: [
    { q: 'What do you compare first with a rented room?', options: ['The logo', 'Which wall separates it from the others, and whether the network can be closed', 'The number of customers, because the largest provider is also the safest one'], answer: 1, explain: 'After that: what survives, how long, what it costs.' },
    { q: 'An agent thinks for 8 seconds and computes for one. Which bill suits it?', options: ['One that only counts computing time', 'One for the whole time', 'A monthly fee, always'], answer: 0, explain: 'Most of the time, the room is waiting.' },
    { q: 'Why hide the sandbox behind a function of your own?', options: ['For secrecy, so that nobody can see which provider you\'ve decided on', 'Because it\'s shorter', 'Services disappear and prices change. Then only one place has to be changed'], answer: 2, explain: 'One door, several rooms behind it.' }
  ],
  project:
  {
    id: 'choosing-sandbox-p',
    title: 'Your choice',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. May the data leave the building?', placeholder: '...', rows: 4 }, { label: '2. How often, and how long does code run?', placeholder: '...', rows: 4 }, { label: '3. Your choice and the second choice', placeholder: '...', rows: 4 }, { label: '4. What would you have to change to switch?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve looked up the current prices and limits'],
    model: `<p><b>1:</b> the water lists, yes. Addresses of members, no.</p>
<p><b>2:</b> once a month, for two seconds.</p>
<p><b>3:</b> a container on my own computer. Second choice: the provider's own tool.</p>
<p><b>4:</b> one function.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
