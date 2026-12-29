window.LESSONS.push({
  id: 'live-parts',
  title: 'The parts of a live agent',
  summary: 'Front door, worker, store, model, sandbox.',
  sections: [
    {
      heading: 'What\'s behind the website',
      html: `
<p>On your computer, Pip is <b>one</b> program. If it runs, it runs. In daily life, you separate it into parts, because they have to be able to do different things:</p>
<div class="tbl"><table><tr><th>Part</th><th>Its job</th><th>If it's down</th></tr><tr><td><b>Front door</b></td><td>Takes questions, checks who it is, answers at once with a run number</td><td>Nobody gets in</td></tr><tr><td><b>Queue</b></td><td>Holds what's waiting</td><td>Rush hours overwhelm everything</td></tr><tr><td><b>Worker</b></td><td>Runs the loop. There can be many</td><td>Work stays in the queue</td></tr><tr><td><b>Store</b></td><td>Conversations, trails, records</td><td>Nobody knows where things were</td></tr><tr><td><b>Model</b></td><td>Thinks. Mostly belongs to somebody else</td><td>No free answers. Forms still work</td></tr><tr><td><b>Tools and sandbox</b></td><td>Calendar, stock, files</td><td>Some things can't be done</td></tr></table></div>
`
    },
    {
      heading: 'The most important cut',
      html: `
<p><b>The front door doesn't do the work.</b> It writes the job into the queue and says: "R-77, I'm on it." A worker takes it from there. That way:</p>
<ul><li>a restart of the worker loses nothing (Lesson 11.2)</li><li>ten workers can stand side by side</li><li>a new version can be put in while people are writing</li></ul>
<p>A worker <b>remembers nothing</b>. Everything it needs is in the store. Then it doesn't matter which one takes over the next step.</p>
`,
      examples: [
        { caption: 'A front door that doesn\'t wait', code: `from collections import deque

queue, store = deque(), {}

def front_door(who, text):
    if not text.strip():
        return {"status": 400, "message": "Please write something."}
    run = f"R-{len(store) + 77}"
    store[run] = {"who": who, "text": text, "state": "waiting", "answer": None}
    queue.append(run)
    return {"status": 202, "run": run}                              # accepted, not finished

def worker(name):
    if queue:
        run = queue.popleft()
        store[run].update(state="done", answer=f"Hello {store[run]['who']}!", by=name)

print(front_door("Noor", "Is my bike ready?"), front_door("Felix", "Free on Friday?"), front_door("Lin", " "))
worker("worker 1"); print(store["R-77"]); print(store["R-78"])` }
      ],
      tip: 'For one workshop, a single small server with a database is enough: front door, queue and worker as three processes on it. It\'s the <b>cut</b> that matters, not the number of machines.'
    }
  ],
  exercises: [
    {
      id: 'live-parts-1',
      title: 'What still works?',
      instructions: `<p>Write <code>still_works(needs, down)</code>. <code>needs</code> goes from name to a list of the names that it needs directly, for features and parts alike. <code>down</code> is a set of failed parts. Give back a sorted list of all the names in <code>needs</code> that still work: that aren't down themselves, and nothing that they need, directly or by way of others, is down. There are no circles.</p>`,
      starter: `def still_works(needs, down):
    return sorted(n for n in needs if n not in down)

N = {"chat": ["worker", "model"], "booking form": ["calendar"], "calendar": ["store"], "worker": ["store"], "model": [], "store": []}
print(still_works(N, {"model"}))
`,
      hint: 'A function that calls itself: <code>ok(name)</code> is true if it isn\'t down and <code>all(ok(x) for x in needs.get(name, []))</code>.',
      solution: `def still_works(needs, down):
    def ok(name):
        return name not in down and all(ok(x) for x in needs.get(name, []))
    return sorted(n for n in needs if ok(n))

N = {"chat": ["worker", "model"], "booking form": ["calendar"], "calendar": ["store"], "worker": ["store"], "model": [], "store": []}
print(still_works(N, {"model"}))
`,
      tests: `N2 = {"chat": ["worker", "model"], "form": ["calendar"], "calendar": ["store"], "worker": ["store"], "model": [], "store": [], "page": ["cdn"]}
test("Without a model, the form still works", lambda: assert_equal(still_works(N2, {"model"}), ["calendar", "form", "page", "store", "worker"]))
test("Without a store, hardly anything", lambda: assert_equal(still_works(N2, {"store"}), ["model", "page"]))
test("Something outside can be down too", lambda: assert_equal("page" in still_works(N2, {"cdn"}), False))
test("Everything's fine", lambda: assert_equal(len(still_works(N2, set())), 7))
`
    }
  ],
  quiz: [
    { q: 'Why doesn\'t the front door do the work itself?', options: ['So that it answers at once, and a restart or rush doesn\'t lose anything', 'It isn\'t allowed to', 'Because of the costs: a front door that computes is more expensive than a worker'], answer: 0, explain: 'It gives a run number, the worker does the rest.' },
    { q: 'What does a worker remember between two steps?', options: ['Everything that has happened since it was started, until it\'s switched off', 'Nothing: it\'s all in the store', 'The last customer'], answer: 1, explain: 'Then any other one can carry on.' },
    { q: 'The model provider is down. What should still work?', options: ['Nothing, of course', 'The chat, because the model has already learned the most frequent answers', 'Whatever needs no model: form, calendar, looking up a job'], answer: 2, explain: 'Think about it while everything\'s still running.' }
  ],
  project:
  {
    id: 'live-parts-p',
    title: 'Your parts',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which part takes the questions, which does the work?', placeholder: '...', rows: 4 }, { label: '2. What does a worker remember that belongs in the store?', placeholder: '...', rows: 4 }, { label: '3. What still works if the model\'s down?', placeholder: '...', rows: 4 }, { label: '4. How do you put in a new version without interrupting anybody?', placeholder: '...', rows: 4 }],
    checklist: ['I can switch off a worker in the middle of a run, and nothing\'s lost'],
    model: `<p><b>1:</b> a small web page takes the photo. A program that starts every minute reads it.</p>
<p><b>2:</b> the last reading of each plot. At the moment it's in a variable!</p>
<p><b>3:</b> the form with plot and number.</p>
<p><b>4:</b> let the program finish its photo, then exchange it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
