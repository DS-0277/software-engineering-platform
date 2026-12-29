window.LESSONS.push({
  id: 'small-team',
  title: 'A small team',
  summary: 'A lead, two helpers and a checker, within a budget.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>Before the spring rush, Rosa would like to have a call list: how far is each repair, what's missing, what does it cost? Five customers, five small questions. That can be done one after another, or by a team: <b>a lead</b> hands out, <b>two helpers</b> look things up, <b>a checker</b> checks. And there's a budget, because a team quickly costs many times as much as a single agent (Lesson 18.8).</p>
<p>First plan it at the board. Then program the lead.</p>
`
    },
    {
      heading: 'What the lead does in code',
      html: `
<p>Two agents were enough: the lead did most of it, and the helper checked. Everybody else would only have cost a briefing. In code, the parts stay the same, however many join in.</p>
<p>A lead isn't a model that "coordinates". Most of it is ordinary code: hand out, collect, have it checked, send back <b>once</b> with the reason, and stop in good time when the money runs out. The models sit in the helpers.</p>
`,
      examples: [
        { caption: 'Two helpers, five questions', code: `from spoke import Shop, Model, Agent

def helper(job, note=""):
    shop = Shop()
    rules = "You look up repairs. If you do not know something, say so. " + note
    run = Agent(Model(seed=len(job + note), size="small"), rules, shop.tools(["find_customer", "repair_status"]), run_tool=shop.run).run(job)
    return {"text": run.text, "tokens": run.tokens}

for name in ("Noor Haddad", "Felix Brandt", "Amara Obi"):
    print(helper(f"What is the status of the bike of {name}?"))` }
      ]
    },
    {
      heading: 'Would one agent have been enough?',
      html: `
<p>Ask that at the end of every team project, honestly. For five short questions that a single agent answers in six steps: yes. The team is worth it when the questions are <b>long</b> and independent, when a second pair of eyes saves real money, or when time counts. What you've built here will still be right then. It just gets more to do.</p>
`
    }
  ],
  exercises: [
    {
      id: 'small-team-1',
      title: 'The checker always says yes',
      instructions: `<p>In 200 runs, your checker has never sent anything back. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Be pleased', why: 'Perhaps the helpers are perfect. Perhaps the checker isn\'t looking.' },
      { text: 'Slip ten faults in deliberately, and count how many it finds', why: 'That\'s how you test a checker (Lesson 18.6). If it finds none, you can save yourself its tokens.' },
      { text: 'Take a second checker', why: 'Then two of them don\'t look.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why does the failed job get the reason along with it?', options: ['Without the reason, the helper tries the same thing again and probably makes the same mistake', 'So that it feels sorry', 'Because the budget demands that each attempt costs more than the one before'], answer: 0, explain: 'A second attempt without new information is a coin toss.' },
    { q: 'Why does the lead stop before the budget is used up, and not after?', options: ['Because of rounding', 'The next run could go beyond it, and money that\'s been spent can\'t be fetched back', 'Because half a run is cheaper than a whole one, and mostly just as good'], answer: 1, explain: 'It reckons with the most expensive run so far. That\'s cautious, and it\'s meant to be.' },
    { q: 'What should Rosa see at the end if two of five jobs are still open?', options: ['Only the three that are finished, so that the list doesn\'t look incomplete', '"Error"', 'The three finished ones, and the two open ones with the reason'], answer: 2, explain: 'A list that conceals gaps is more dangerous than one that shows them.' }
  ],
  project:
  {
    id: 'small-team-p',
    title: 'The lead',
    instructions: `<p>Write <code>lead(jobs, helper, check, budget)</code>.</p>
<ul><li><code>helper(job, note)</code> gives back <code>{"text", "tokens"}</code>. <code>check(job, text)</code> gives back <code>""</code> if it's right, otherwise a reason</li><li>First, every job once, in order, with the note <code>""</code>. After that, in a <b>second round</b>, every job that failed the check once more, with the reason as the note. There isn't a third round</li><li><b>Before</b> every run: if what's been used so far plus the <b>most expensive run so far</b> goes above <code>budget</code>, no more runs are started. (Before the first run, you know nothing yet: it always starts, unless <code>budget</code> is 0)</li><li>Give back <code>{"done": {job: text}, "open": {job: reason}, "tokens": used}</code>. <code>open</code> holds the last reason of the check, or <code>"not started"</code></li><li>If <code>helper</code> raises an exception, that counts as a failed run with 0 tokens. The reason is the text of the exception</li></ul>`,
    starter: `def lead(jobs, helper, check, budget):
    done = {}
    for job in jobs:
        done[job] = helper(job, "")["text"]
    return {"done": done, "open": {}, "tokens": 0}

def helper(job, note):
    return {"text": job.upper() if note else job, "tokens": 100}

print(lead(["a", "b"], helper, lambda job, text: "" if text.isupper() else "in capital letters, please", 1000))
`,
    hint: 'One function <code>attempt(job, note)</code> that checks the budget, calls the helper, counts and has it checked. Then two loops: one over <code>jobs</code>, one over what\'s left.',
    solution: `def lead(jobs, helper, check, budget):
    done, left, used, most = {}, {job: "not started" for job in jobs}, 0, 0

    def attempt(job, note):
        nonlocal used, most
        if budget <= 0 or used + most > budget:
            return False
        try:
            result = helper(job, note)
        except Exception as error:
            left[job] = str(error)
            return True
        used += result["tokens"]
        most = max(most, result["tokens"])
        reason = check(job, result["text"])
        if reason:
            left[job] = reason
        else:
            done[job] = result["text"]
            del left[job]
        return True

    for job in jobs:
        if not attempt(job, ""):
            break
    for job, reason in list(left.items()):
        if reason == "not started" or not attempt(job, reason):
            break
    return {"done": done, "open": left, "tokens": used}

def helper(job, note):
    return {"text": job.upper() if note else job, "tokens": 100}

print(lead(["a", "b"], helper, lambda job, text: "" if text.isupper() else "in capital letters, please", 1000))
`,
    tests: `def H(log, cost=100, fail=(), up=True):
    def h(job, note):
        log.append((job, note))
        if job in fail: raise RuntimeError("no answer")
        return {"text": job.upper() if note and up else job, "tokens": cost}
    return h
good = lambda j, t: ""; caps = lambda j, t: "" if t.isupper() else "too small"
def plain(): L = []; assert_equal(lead(["a", "b"], H(L), good, 1000), {"done": {"a": "a", "b": "b"}, "open": {}, "tokens": 200}); assert_equal(L, [("a", ""), ("b", "")])
test("All right on the first go", plain)
def second(): L = []; assert_equal(lead(["a", "b"], H(L), caps, 1000), {"done": {"a": "A", "b": "B"}, "open": {}, "tokens": 400}); assert_equal(L, [("a", ""), ("b", ""), ("a", "too small"), ("b", "too small")])
test("Back once, with the reason, and only after the first round", second)
def third(): L = []; assert_equal(lead(["a"], H(L, up=False), caps, 9999), {"done": {}, "open": {"a": "too small"}, "tokens": 200}); assert_equal(len(L), 2)
test("There isn't a third round", third)
def money(): L = []; assert_equal(lead(["a", "b", "c", "d"], H(L), good, 250), {"done": {"a": "a", "b": "b"}, "open": {"c": "not started", "d": "not started"}, "tokens": 200})
test("Stop before the budget is exceeded", money)
def exact(): assert_equal(lead(["a", "b"], H([]), good, 200)["tokens"], 200)
test("Exactly up to the edge is fine", exact)
def zero(): L = []; assert_equal(lead(["a"], H(L), good, 0), {"done": {}, "open": {"a": "not started"}, "tokens": 0}); assert_equal(L, [])
test("Without a budget, nothing begins", zero)
def broken(): L = []; r = lead(["a", "b"], H(L, fail=("a",)), good, 1000); assert_equal(r, {"done": {"b": "b"}, "open": {"a": "no answer"}, "tokens": 100}); assert_equal(L[-1], ("a", "no answer"))
test("One helper falls over, the others go on", broken)
def partly(): r = lead(["a", "b"], H([]), caps, 300); assert_equal(r, {"done": {"a": "A"}, "open": {"b": "too small"}, "tokens": 300})
test("The money is enough for only one second attempt", partly)
`
  }
});
