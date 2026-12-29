window.LESSONS.push({
  id: 'asking-back',
  title: 'Asking back and long jobs',
  summary: 'Requests for more input, and tasks to check later.',
  sections: [
    {
      heading: '"Which Friday do you mean?"',
      html: `
<p>In the middle of a call, the server notices that something's missing: a yes from the customer, a choice between two dates. How does it ask, if it isn't allowed to call back by itself?</p>
<p>It answers with <b>"I need something more"</b>. The result isn't <code>complete</code> but <code>input_required</code>, with a question inside. The client shows it to the person and then sends <b>the same request again</b>, this time with the answer.</p>
<p>Note the field <code>requestState</code>: a piece of text only the server understands. The client simply sends it back. That's how a server without a memory finds its place again.</p>
`
    },
    {
      heading: '"It\'ll take twenty minutes"',
      html: `
<p>Some jobs take too long to wait for: a large export, an order that somebody has to approve. For that there's the extension <b>tasks</b>: the server answers at once with a number, and the client looks in from time to time with <code>tasks/get</code>. A task is <code>working</code>, <code>input_required</code>, <code>completed</code>, <code>failed</code> or <code>cancelled</code>.</p>
`,
      examples: [
        { caption: 'Looking in from time to time', code: `import random

class Server:
    def __init__(self):
        self.tasks, self.clock = {}, 0

    def start(self, minutes):
        id = f"t-{len(self.tasks) + 1}"
        self.tasks[id] = self.clock + minutes
        return {"taskId": id, "status": "working"}

    def get(self, id):
        return {"taskId": id, "status": "completed" if self.clock >= self.tasks[id] else "working"}

server = Server()
task = server.start(minutes=20)
wait, asked = 1, 0
while task["status"] == "working":
    server.clock += wait                             # in reality: wait
    asked += 1
    task = server.get(task["taskId"])
    print(f"minute {server.clock:3}: {task['status']}")
    wait = min(wait * 2, 10)                         # ask less and less often, but at least every 10 minutes
print("asked", asked, "times instead of 20")` }
      ]
    },
    {
      heading: 'What the agent does in the meantime',
      html: `
<p>Not wait. A model that asks "is it done?" every ten seconds costs money with every question. Let your <b>code</b> ask, and wake the model only when there's something new. Chapter 11 is about exactly this.</p>
`
    }
  ],
  exercises: [
    {
      id: 'asking-back-1',
      title: 'One booking that needs a yes',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The client calls book_time for Friday', 'The server answers input_required, with the question "The chain arrives on Thursday. Book anyway?"', 'The client shows the question to the person', 'The person says yes', 'The client sends the same call again, with the answer and the requestState', 'The server books and answers complete']
    },
    {
      id: 'asking-back-2',
      title: 'A tool that asks back',
      instructions: `<p>Write <code>book(args, responses=None)</code>. If the stock of <code>args["part"]</code> is 0 and there's no answer yet, give back <code>{"resultType": "input_required", "inputRequests": {"ok": &lt;question as text&gt;}, "requestState": &lt;text&gt;}</code>. The state contains the <code>args</code> as JSON. If <code>responses</code> is there, it's <code>{"requestState": ..., "ok": True or False}</code>:</p>
<ul><li>State and <code>args</code> don't match: raise a <code>ValueError</code></li><li><code>ok</code> is true: <code>{"resultType": "complete", "booked": True}</code></li><li><code>ok</code> is false: <code>{"resultType": "complete", "booked": False}</code></li></ul>
<p>If the part is in stock, book straight away.</p>`,
      starter: `import json

STOCK = {"chain": 0, "tube": 20}

def book(args, responses=None):
    return {"resultType": "complete", "booked": True}

print(book({"part": "chain", "day": "2027-01-08"}))
`,
      hint: 'Compare <code>json.loads(responses["requestState"]) != args</code>. Why check at all? Because the client could have changed the call after the person said yes.',
      solution: `import json

STOCK = {"chain": 0, "tube": 20}

def book(args, responses=None):
    if STOCK[args["part"]] > 0:
        return {"resultType": "complete", "booked": True}
    if responses is None:
        question = f"No {args['part']} in stock at the moment. Book {args['day']} anyway?"
        return {"resultType": "input_required", "inputRequests": {"ok": question}, "requestState": json.dumps(args)}
    if json.loads(responses["requestState"]) != args:
        raise ValueError("The answer belongs to another booking.")
    return {"resultType": "complete", "booked": bool(responses["ok"])}

print(book({"part": "chain", "day": "2027-01-08"}))
`,
      tests: `A = {"part": "chain", "day": "2027-01-08"}
test("In stock: no question", lambda: assert_equal(book({"part": "tube", "day": "x"}), {"resultType": "complete", "booked": True}))
def ask():
    r = book(A); assert_equal(r["resultType"], "input_required"); assert_true("chain" in r["inputRequests"]["ok"], "say what is missing"); return r
test("Not in stock: it asks", ask)
test("Yes", lambda: assert_equal(book(A, {"requestState": ask()["requestState"], "ok": True})["booked"], True))
test("No is an answer too", lambda: assert_equal(book(A, {"requestState": ask()["requestState"], "ok": False}), {"resultType": "complete", "booked": False}))
test("A yes for Friday isn't a yes for Monday", lambda: assert_raises(ValueError, lambda: book({"part": "chain", "day": "2027-01-11"}, {"requestState": ask()["requestState"], "ok": True})))
`
    }
  ],
  quiz: [
    { q: 'How does a server ask back since the 2026 version?', options: ['It calls the client over a second connection that has to stay open the whole time', 'It answers with <code>input_required</code>, and the client repeats the call with the answer', 'It waits until somebody asks'], answer: 1, explain: 'All exchanges start with the client.' },
    { q: 'What\'s <code>requestState</code> for?', options: ['The server finds its place again without having remembered anything', 'For the client to read, so that it can show the person how far the job has got', 'For the bill'], answer: 0, explain: 'The client passes it back unopened.' },
    { q: 'A job takes twenty minutes. Who asks whether it\'s finished?', options: ['The model, every ten seconds', 'Nobody', 'Your code, less and less often, and it wakes the model at the end'], answer: 2, explain: 'Every question by the model costs a whole step.' }
  ],
  project:
  {
    id: 'asking-back-p',
    title: 'Your server asks',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. When does one of your tools need a yes or a choice?', placeholder: '...', rows: 4 }, { label: '2. The question, word for word', placeholder: '...', rows: 4 }, { label: '3. What does it do with a no?', placeholder: '...', rows: 4 }, { label: '4. Which of your jobs takes longer than a minute? How often do you look in?', placeholder: '...', rows: 4 }],
    checklist: ['The question can be answered without knowing the technical side'],
    model: `<p><b>1:</b> when somebody wants to borrow the shredder and it's reserved for the next day.</p>
<p><b>2:</b> "The shredder has to be back by 9:00 tomorrow. Do you want it anyway?"</p>
<p><b>3:</b> suggest the next free day.</p>
<p><b>4:</b> the yearly report as a PDF, about three minutes. After 30 seconds, then every minute.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
