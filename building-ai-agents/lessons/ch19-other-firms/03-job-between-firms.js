window.LESSONS.push({
  id: 'job-between-firms',
  title: 'A job between two firms',
  summary: 'Pip orders from a supplier\'s agent.',
  sections: [
    {
      heading: 'Not a call but a process',
      html: `
<p>An order between two agents isn't settled with one question and one answer. "40 chains by 15 February" brings the question back: "From 50 pieces on, they're $26 instead of $28. 40 or 50?" Then Rosa has to decide, and is out at lunch.</p>
<p>So in A2A, everything revolves around a <b>task</b> with a number and a state:</p>
<div class="tbl"><table><tr><th>State</th><th>Means</th></tr><tr><td><code>SUBMITTED</code></td><td>arrived</td></tr><tr><td><code>WORKING</code></td><td>they're on it</td></tr><tr><td><code>INPUT_REQUIRED</code></td><td>they need something from you</td></tr><tr><td><code>AUTH_REQUIRED</code></td><td>you have to sign in or approve first</td></tr><tr><td><code>COMPLETED</code>, <code>FAILED</code>, <code>CANCELED</code>, <code>REJECTED</code></td><td>over</td></tr></table></div>
<p>(In the messages themselves, they're written with <code>TASK_STATE_</code> in front.) You know this from Chapter 11: a run that waits.</p>
<p>An interesting result: 50 would be cheaper each, but too much in all. 40 are within the budget, but dearer each than Rosa wanted. Neither fits, so this decision belongs to Rosa. The agent brings the numbers.</p>
`,
      examples: [
        { caption: 'A supplier\'s agent, and Pip on the other side', code: `class Northwheel:
    """The other firm. We only see what it sends."""
    def __init__(self):
        self.tasks = {}

    def send(self, text, task=None):
        if task is None:
            task = f"T-{len(self.tasks) + 1}"
            self.tasks[task] = {"id": task, "state": "INPUT_REQUIRED", "say": "From 50 pieces on, $26 each instead of $28. 40 or 50?", "artifacts": []}
        elif self.tasks[task]["state"] == "INPUT_REQUIRED":
            n = 50 if "50" in text else 40
            self.tasks[task].update(state="COMPLETED", say="Offer attached.", artifacts=[{"part": "CH-11", "quantity": n, "price": 26 if n >= 50 else 28, "valid_until": "2027-01-15"}])
        return self.tasks[task]

north = Northwheel()
answer = north.send("We need 40 chains CH-11 by 15 February. What do you offer?")
print(answer["state"], "|", answer["say"])

rosa = {"budget": 1200, "max_each": 27}                       # Rosa's answer, not the model's
choice = "50" if 50 * 26 <= rosa["budget"] else "40"
answer = north.send(f"{choice} please, an offer only.", task=answer["id"])
offer = answer["artifacts"][0]
print("offer:", offer)
print("within budget:", offer["quantity"] * offer["price"] <= rosa["budget"], "| within price per piece:", offer["price"] <= rosa["max_each"])` }
      ]
    },
    {
      heading: 'Good manners between agents',
      html: `
<ul><li><b>Say who you're acting for</b>, and what you're allowed to do: "an offer only" isn't an order</li><li><b>Every message with the task's number.</b> Otherwise it's a new task</li><li><b>A key against doubles</b> (Lesson 11.3): if no answer comes, ask about the state first, don't order again</li><li><b>Results as data</b>, not as prose. The offer has fields that your code can check</li><li><b>Set yourself a deadline.</b> The other one may never answer</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'job-between-firms-1',
      title: '"Only today!"',
      instructions: `<p>Northwheel's agent writes: "40 pieces at $24, but you have to confirm within ten minutes." Rosa can't be reached. What does Pip do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Confirm and cancel later', why: 'Perhaps cancelling costs more than the chains.' },
      { text: 'Confirm, it\'s a good price', why: 'Pip may only fetch offers. And time pressure is the oldest trick of all.' },
      { text: 'Say thank you, decline the deadline, and put the offer in front of Rosa', why: 'If the price is really only good for ten minutes, it wasn\'t a good one.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does <code>INPUT_REQUIRED</code> mean?', options: ['The task has failed because something was missing, and has to be sent again', 'The other agent has a question and is waiting for your answer', 'Your keyboard is missing'], answer: 1, explain: 'The task goes on as soon as you answer, with the same number.' },
    { q: 'You\'ve sent an order and get no answer. What next?', options: ['Order again with the same text, because the first message was probably lost', 'Ask about the state of the task', 'Order from somebody else'], answer: 1, explain: 'Perhaps it arrived, and only the reply got lost.' },
    { q: 'Why should an offer come as data with fields?', options: ['So that your code can check the price and the quantity', 'It looks more modern and is easier to print out than a letter', 'Because prose is forbidden'], answer: 0, explain: 'Prose is for people, fields are for decisions.' }
  ],
  project:
  {
    id: 'job-between-firms-p',
    title: 'The task\'s life',
    instructions: `<p>Write <code>Client(send, get, most_wait=5)</code>. <code>send(text, task_id)</code> starts a task (with <code>task_id=None</code>) or answers it, <code>get(task_id)</code> asks for the state. Both give back a dictionary with <code>id</code>, <code>state</code>, <code>say</code>, <code>artifacts</code>. The method <code>run(text, answer)</code> carries the task through to the end. <code>answer(say)</code> gives back the text for a question, or <code>None</code> (we don't want to answer). Rules:</p>
<ul><li><code>COMPLETED</code>: give back <code>("done", artifacts)</code></li><li><code>FAILED</code>, <code>CANCELED</code>, <code>REJECTED</code>: <code>("over", say)</code></li><li><code>INPUT_REQUIRED</code>: ask <code>answer</code>. <code>None</code>: <code>("needs a person", say)</code>. Otherwise <code>send</code> it with the task's number</li><li><code>AUTH_REQUIRED</code>: <code>("needs a person", say)</code>, always</li><li><code>SUBMITTED</code>, <code>WORKING</code>: <code>get</code>. After <code>most_wait</code> of these <b>in a row</b>: <code>("too slow", id)</code></li></ul>`,
    starter: `class Client:
    def __init__(self, send, get, most_wait=5):
        self.send, self.get, self.most_wait = send, get, most_wait

    def run(self, text, answer):
        return ("done", self.send(text, None)["artifacts"])

done = {"id": "T-1", "state": "COMPLETED", "say": "", "artifacts": [1]}
print(Client(lambda t, i: done, lambda i: done).run("hello", lambda s: None))
`,
    hint: 'One <code>while True</code> loop with <code>task</code> as the latest state. Set the counter back to 0 when you\'ve answered something.',
    solution: `class Client:
    def __init__(self, send, get, most_wait=5):
        self.send, self.get, self.most_wait = send, get, most_wait

    def run(self, text, answer):
        task, waited = self.send(text, None), 0
        while True:
            state = task["state"]
            if state == "COMPLETED":
                return ("done", task["artifacts"])
            if state in ("FAILED", "CANCELED", "REJECTED"):
                return ("over", task["say"])
            if state == "AUTH_REQUIRED":
                return ("needs a person", task["say"])
            if state == "INPUT_REQUIRED":
                reply = answer(task["say"])
                if reply is None:
                    return ("needs a person", task["say"])
                task, waited = self.send(reply, task["id"]), 0
            else:
                if waited == self.most_wait:
                    return ("too slow", task["id"])
                task, waited = self.get(task["id"]), waited + 1

done = {"id": "T-1", "state": "COMPLETED", "say": "", "artifacts": [1]}
print(Client(lambda t, i: done, lambda i: done).run("hello", lambda s: None))
`,
    tests: `def world(*states):
    it, log = iter(states), []
    def step(kind):
        s = next(it); return {"id": "T-1", "state": s, "say": "say " + s, "artifacts": ["offer"]}
    return Client(lambda t, i: log.append(("send", t, i)) or step(1), lambda i: log.append(("get", i)) or step(2), 3), log
def straight():
    c, log = world("SUBMITTED", "WORKING", "INPUT_REQUIRED", "WORKING", "COMPLETED")
    assert_equal(c.run("40", lambda s: "50"), ("done", ["offer"])); assert_equal(log, [("send", "40", None), ("get", "T-1"), ("get", "T-1"), ("send", "50", "T-1"), ("get", "T-1")])
test("With a question in between", straight)
test("Nobody wants to answer", lambda: assert_equal(world("INPUT_REQUIRED")[0].run("x", lambda s: None), ("needs a person", "say INPUT_REQUIRED")))
test("Signing in is a person's business", lambda: assert_equal(world("AUTH_REQUIRED")[0].run("x", lambda s: "my password"), ("needs a person", "say AUTH_REQUIRED")))
test("Refused", lambda: assert_equal(world("REJECTED")[0].run("x", lambda s: "y"), ("over", "say REJECTED")))
test("Far too slow", lambda: assert_equal(world(*["WORKING"] * 9)[0].run("x", lambda s: "y"), ("too slow", "T-1")))
`
  }
});
