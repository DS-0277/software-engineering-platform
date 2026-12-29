window.LESSONS.push({
  id: 'pretend-customer',
  title: 'A pretend customer',
  summary: 'Testing whole conversations.',
  sections: [
    {
      heading: 'Real customers don\'t stop after one sentence',
      html: `
<p>"I'd like an appointment." "What for?" "Oh, the brakes. Or no, wait, it's the wheel." "On Friday?" "I work on Fridays."</p>
<p>One message, one answer: that's not enough to test such conversations. So a second model plays the customer. It gets a <b>role</b>: who it is, what it wants, what it knows, how it talks, and when it's satisfied. Then the two talk to each other, and the grader looks at the calendar at the end.</p>
`
    },
    {
      heading: 'A good role',
      html: `
<ul><li><b>What it wants</b>: "Brake service, any day but Friday"</li><li><b>What it knows</b>, and only says <b>when asked</b>: the phone number</li><li><b>What it doesn't know</b>: what a part's called</li><li><b>How it is</b>: short of time, changes its mind once</li><li><b>When it's over</b>: booked, or after 8 messages</li></ul>
<p>Careful, there are two judges here. If a conversation goes wrong, it could be the <b>pretend customer's</b> fault: it forgets its role, gives everything away at once, or is far more patient than any real person. So read a few of these conversations yourself, always.</p>
`,
      examples: [
        { caption: 'A conversation between two scripts', code: `from spoke import Shop, Model, Agent

class Customer:
    """A pretend customer. Only says things when asked. Here a small script, in real life a second model."""
    def __init__(self, name, wish, patience=5):
        self.name, self.wish, self.patience, self.said = name, wish, patience, 0

    def say(self, answer):
        self.said += 1
        if self.said > self.patience:
            return None                                              # hangs up
        if answer is None:
            return self.wish
        if "name" in answer.lower() or "phone number" in answer.lower():
            return f"I am {self.name}."
        return None                                                  # satisfied, or nothing left to say

shop = Shop()
pip = Agent(Model(seed=2), "You are Pip. Today is 2027-01-04.", shop)
customer, messages, answer = Customer("Felix Brandt", "Is my bike ready?"), [], None
while (text := customer.say(answer)) is not None:
    print("customer:", text)
    run = pip.run(text, before=messages)
    messages, answer = run.messages, run.text
    print("Pip:     ", answer)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'pretend-customer-1',
      title: 'The conductor',
      instructions: `<p>Write <code>converse(agent, customer, most=8)</code>. <code>customer(answer)</code> gives back the next message or <code>None</code> (over). The first time, it's called with <code>None</code>. <code>agent(history)</code> gets the list of all messages so far, pairs such as <code>("customer", text)</code> and <code>("agent", text)</code>, and gives back a text. Give back a dictionary with <code>"history"</code> and <code>"end"</code>: <code>"over"</code> if the customer ended it, <code>"too long"</code> if there have been <code>most</code> messages from the customer and they'd still go on.</p>`,
      starter: `def converse(agent, customer, most=8):
    return {"history": [], "end": "over"}

lines = iter(["Hello", "Friday", None])
print(converse(lambda h: f"answer {len(h)}", lambda a: next(lines)))
`,
      hint: 'In a loop: get the customer\'s text. <code>None</code>? Over. Already <code>most</code> messages from the customer? Too long. Otherwise append it, ask the agent, append the answer.',
      solution: `def converse(agent, customer, most=8):
    history, answer, n = [], None, 0
    while True:
        text = customer(answer)
        if text is None:
            return {"history": history, "end": "over"}
        if n == most:
            return {"history": history, "end": "too long"}
        n += 1
        history.append(("customer", text))
        answer = agent(history)
        history.append(("agent", answer))

lines = iter(["Hello", "Friday", None])
print(converse(lambda h: f"answer {len(h)}", lambda a: next(lines)))
`,
      tests: `def script(*L):
    it = iter(L); got = []
    def c(a): got.append(a); return next(it, None)
    return c, got
def normal():
    c, got = script("Hello", "Friday"); r = converse(lambda h: f"a{len(h)}", c)
    assert_equal(r, {"history": [("customer", "Hello"), ("agent", "a1"), ("customer", "Friday"), ("agent", "a3")], "end": "over"}); assert_equal(got, [None, "a1", "a3"])
test("Two messages, then over", normal)
def long():
    r = converse(lambda h: "?", lambda a: "again", most=3); assert_equal((r["end"], len(r["history"])), ("too long", 6))
test("Somebody who never stops", long)
test("Over at once", lambda: assert_equal(converse(lambda h: "?", lambda a: None), {"history": [], "end": "over"}))
`
    }
  ],
  quiz: [
    { q: 'What\'s a pretend customer for?', options: ['For testing whole conversations, with questions back and changes of mind', 'For getting more real customers, because the workshop looks busier with them', 'For answering the phone'], answer: 0, explain: 'One question and one answer aren\'t a conversation.' },
    { q: 'A conversation fails. Whose fault can it be?', options: ['Always the agent\'s', 'Nobody\'s', 'The agent\'s, or the pretend customer\'s: it may have left its role'], answer: 2, explain: 'So read some of them yourself.' },
    { q: 'What belongs in the role?', options: ['Only the name', 'What it wants, what it only says when asked, how it is, and when it\'s over', 'The solution, so that it can help the agent if the agent gets stuck'], answer: 1, explain: 'Otherwise it\'s a patient machine that gives everything away.' }
  ],
  project:
  {
    id: 'pretend-customer-p',
    title: 'A role for your pretend customer',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who is it, and what do they want?', placeholder: '...', rows: 4 }, { label: '2. What does it only say when asked?', placeholder: '...', rows: 4 }, { label: '3. What does it get wrong or change on the way?', placeholder: '...', rows: 4 }, { label: '4. When does it give up?', placeholder: '...', rows: 4 }, { label: '5. What does the grader check at the end?', placeholder: '...', rows: 4 }],
    checklist: ['The role is difficult, but fair'],
    model: `<p><b>1:</b> Omar, plot 22, wants to know whether a pond is allowed.</p>
<p><b>2:</b> how big and how deep.</p>
<p><b>3:</b> says "pool" first.</p>
<p><b>4:</b> after six messages, or if the same question comes twice.</p>
<p><b>5:</b> the right paragraph is named, and the depth was asked about.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
