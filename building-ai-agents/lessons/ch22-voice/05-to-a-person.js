window.LESSONS.push({
  id: 'to-a-person',
  title: 'Passing the call to a person',
  summary: 'A warm handover with a summary.',
  sections: [
    {
      heading: 'The worst sentence on the phone',
      html: `
<p>> "Please hold, I'll connect you." <i>(Music. Four minutes.)</i> "Hello, what's it about?"</p>
<p>You know the handover slip from Lesson 12.4. On the phone, there's something else: the caller is <b>waiting live</b>, and the person who's to take over may not be free. So there are three kinds:</p>
<ul><li><b>Cold</b>: connect and hang up. Fast, and annoying</li><li><b>Warm</b>: the agent first tells Idris what it's about, <b>then</b> connects. "Lin Wei, tyre flat again after a week, a bit annoyed. Nothing promised yet."</li><li><b>Call back</b>: nobody's free. "Idris will ring you before four. Is this number right?"</li></ul>
`
    },
    {
      heading: 'When?',
      html: `
<ul><li>When the caller asks for it, <b>at once</b>. No "but perhaps I can help you after all"</li><li>When it's about an accident, an injury, a threat</li><li>After two misunderstandings</li><li>When money, blame or a complaint is involved</li><li>When the caller sounds upset. A model that listens to sound can notice it, one that only reads text can't</li></ul>
`,
      examples: [
        { caption: 'Who\'s free, and what does the caller hear?', code: `def connect(staff, reason, waiting_limit=20):
    """Ask one after the other. Each is told in one sentence. Nobody waits longer than the limit."""
    waited = 0
    for name, free, answers_after in staff:
        if not free:
            continue
        waited += answers_after
        if waited > waiting_limit:
            break
        return f"{name} hears: '{reason}' and takes over after {waited} s"
    return f"Nobody within {waiting_limit} s. Caller hears: 'Somebody will ring you before four. Is this number right?'"

REASON = "Lin Wei, tyre flat again after a week, annoyed, nothing promised"
print(connect([("Rosa", False, 0), ("Idris", True, 9)], REASON))
print(connect([("Rosa", True, 15), ("Idris", True, 9)], REASON))
print(connect([("Rosa", True, 25), ("Juno", True, 5)], REASON))` }
      ]
    },
    {
      heading: 'A promised call back is a promise',
      html: `
<p>"Somebody will ring you" is an entry in a list, with a name, a deadline, and a reminder to Rosa if nobody has rung. Otherwise the agent is a friendly machine for breaking promises. You built the technique for it in Chapter 11: a clock that wakes you.</p>
`
    }
  ],
  exercises: [
    {
      id: 'to-a-person-1',
      title: 'Rosa\'s busy, and the caller says: "Your repair made me fall, I hurt my hand."',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Finish the form for complaints first', why: 'Somebody is hurt.' },
      { text: 'Ask whether help is needed right now, fetch a person at once, promise nothing and blame nobody', why: 'An injury is always a case for people.' },
      { text: '"I\'m sorry, we\'ll pay for that"', why: 'An agent can\'t decide that.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What makes a handover "warm"?', options: ['The person is told what it\'s about before being connected', 'Kind music', 'It goes quickly'], answer: 0, explain: 'The caller doesn\'t have to begin again from scratch.' },
    { q: 'Nobody\'s free. What does the agent say?', options: ['"I\'m afraid nobody\'s free right now. Please simply ring again a little later."', '"Somebody will ring you before four", and it enters that as a task with a deadline', 'Nothing'], answer: 1, explain: 'A promise without an entry is worth nothing.' },
    { q: '"I want to talk to a person!" What does Pip do?', options: ['It asks why', 'It offers its help once more', 'It connects, at once'], answer: 2, explain: 'Everything else makes it worse.' }
  ],
  project:
  {
    id: 'to-a-person-p',
    title: 'The call-back list',
    instructions: `<p>Write the class <code>CallBacks()</code>. The times are numbers (minutes since midnight).</p>
<ul><li><code>promise(phone, reason, by)</code>: adds an entry and gives back its number (from 1). If there's already an open one for this phone number, don't add a second: append the reason with <code>"; "</code>, take the <b>earlier</b> deadline, and give back the old number</li><li><code>take(who)</code>: gives back the open entry with the earliest deadline that nobody has taken yet (as a dictionary with <code>id</code>, <code>phone</code>, <code>reason</code>, <code>by</code>), and notes who's taken it. <code>None</code> if there isn't one</li><li><code>done(id)</code>: finished</li><li><code>late(now)</code>: sorted list of the numbers that are open and whose deadline has passed (<code>now &gt; by</code>), taken or not</li></ul>`,
    starter: `class CallBacks:
    def __init__(self):
        self.items = []

    def promise(self, phone, reason, by):
        return 1

    def take(self, who):
        return None

    def done(self, id):
        pass

    def late(self, now):
        return []

c = CallBacks()
print(c.promise("0104", "tyre flat again", 960), c.late(970))
`,
    hint: 'Keep a list of dictionaries with the additional fields <code>who</code> and <code>open</code>. The number is <code>len(self.items) + 1</code>.',
    solution: `class CallBacks:
    def __init__(self):
        self.items = []

    def promise(self, phone, reason, by):
        for i in self.items:
            if i["open"] and i["phone"] == phone:
                i["reason"] += "; " + reason
                i["by"] = min(i["by"], by)
                return i["id"]
        self.items.append({"id": len(self.items) + 1, "phone": phone, "reason": reason, "by": by, "who": None, "open": True})
        return len(self.items)

    def take(self, who):
        free = [i for i in self.items if i["open"] and i["who"] is None]
        if not free:
            return None
        first = min(free, key=lambda i: i["by"])
        first["who"] = who
        return {k: first[k] for k in ("id", "phone", "reason", "by")}

    def done(self, id):
        self.items[id - 1]["open"] = False

    def late(self, now):
        return [i["id"] for i in self.items if i["open"] and now > i["by"]]

c = CallBacks()
print(c.promise("0104", "tyre flat again", 960), c.late(970))
`,
    tests: `def order():
    c = CallBacks(); c.promise("a", "x", 900); c.promise("b", "y", 800); assert_equal([c.take("Idris"), c.take("Juno")["id"], c.take("Rosa")], [{"id": 2, "phone": "b", "reason": "y", "by": 800}, 1, None])
test("The most urgent first, each only once", order)
def twice():
    c = CallBacks(); assert_equal((c.promise("a", "x", 900), c.promise("a", "y", 850)), (1, 1)); assert_equal(c.take("Idris"), {"id": 1, "phone": "a", "reason": "x; y", "by": 850})
test("Rings twice: one entry", twice)
def late():
    c = CallBacks(); c.promise("a", "x", 900); c.promise("b", "y", 900); c.take("Idris"); c.done(2); assert_equal((c.late(900), c.late(901)), ([], [1]))
test("Taken isn't finished", late)
def again():
    c = CallBacks(); c.promise("a", "x", 900); c.done(1); assert_equal(c.promise("a", "z", 950), 2)
test("After it's finished, a new one", again)
`
  }
});
