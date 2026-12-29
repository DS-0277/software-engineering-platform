window.LESSONS.push({
  id: 'undo',
  title: 'Undo',
  summary: 'Reversible actions and waiting periods.',
  sections: [
    {
      heading: 'Better than asking: being able to go back',
      html: `
<p>Approvals cost attention. Often there's something better: do it, but <b>so that it can be undone</b>. Then a mistake isn't a disaster but a click.</p>
<p>Four ways to do that:</p>
<ul><li><b>The waiting period.</b> The message goes out in 60 seconds, not at once. Until then there's a button: "Stop"</li><li><b>The counter-action.</b> For each <code>book_repair</code> there's a <code>cancel_booking</code>. For an order, cancelling until 18:00</li><li><b>The draft.</b> The agent writes, a person sends</li><li><b>The wastebasket.</b> Don't delete, mark as deleted, and really delete after 30 days</li></ul>
`
    },
    {
      heading: 'Write down how it goes back',
      html: `
<p>Before every action that changes something, the harness writes into a list <b>what the way back looks like</b>. If a run goes wrong in the middle, it goes through the list <b>from back to front</b>:</p>
<p>Look at the messages: there are two now. A sent message can't be taken back, only <b>corrected</b>. That's why it's a good idea to do what can't be undone <b>last</b>.</p>
`,
      examples: [
        { caption: 'Three steps forward, three steps back', code: `from spoke import Shop, ToolError

shop, back = Shop(), []

def book(customer, day, time, work):
    b = shop.book_repair(customer, day, time, work)["booking"]
    back.append((f"cancel {b}", lambda: shop.cancel_booking(b)))
    return b

def message(customer, text):
    shop.send_message(customer, text)
    back.append((f"write a correction to {customer}", lambda: shop.send_message(customer, "Sorry, please ignore the last message.")))

print("bookings before:", len(shop.bookings))
try:
    book("C-4", "2027-01-08", "10:00", "puncture")
    message("C-4", "See you on Friday at 10:00!")
    book("C-5", "2027-01-08", "10:00", "puncture")               # taken: fails
except ToolError as e:
    print("failed:", e)
    for name, undo in reversed(back):
        print("  back:", name)
        undo()
print("bookings after: ", len(shop.bookings), "| messages:", len(shop.messages))` }
      ],
      tip: 'A waiting period only helps if somebody\'s looking. For messages at night, 60 seconds are of no use. Then let them wait until 8:00 in the morning.'
    }
  ],
  exercises: [
    {
      id: 'undo-1',
      title: 'A waiting period for orders?',
      instructions: `<p>Northwheel sends the goods off at 18:00. Pip orders during the day. What's the best way to undo?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Collect all orders of the day, show the list to Rosa at 17:00, send it at 17:45', why: 'One look at one list, at a time when Rosa is there anyway.' },
      { text: 'Order at once, and complain if it\'s wrong', why: 'The parcel costs postage twice.' },
      { text: 'Wait 60 seconds before each order', why: 'Nobody notices a wrong quantity within a minute.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s often better than an approval?', options: ['No check at all', 'Doing it so that it can be undone', 'Two approvals'], answer: 1, explain: 'It costs no attention as long as nothing goes wrong.' },
    { q: 'In which order do you go back?', options: ['From back to front', 'From front to back', 'It doesn\'t matter'], answer: 0, explain: 'The last step rests on the earlier ones.' },
    { q: 'Which step comes last if possible?', options: ['The cheapest one', 'The longest one, so that the others are already finished while it\'s running', 'The one that can\'t be undone'], answer: 2, explain: 'If something fails before it, everything can still be taken back.' }
  ],
  project:
  {
    id: 'undo-p',
    title: 'An outbox with a stop button',
    instructions: `<p>Write the class <code>Outbox(send, wait=60)</code>. <code>send(to, text)</code> really sends.</p>
<ul><li><code>put(to, text, now)</code>: puts a message in, gives back its number, starting with 1</li><li><code>stop(number, now)</code>: takes it out if it hasn't been sent yet. Gives back <code>True</code> if that worked</li><li><code>tick(now)</code>: really sends everything that's been waiting for at least <code>wait</code> seconds, in the order it was put in, each only once. Gives back how many were sent</li><li><code>waiting()</code>: the list of the numbers that are still waiting</li></ul>`,
    starter: `class Outbox:
    def __init__(self, send, wait=60):
        self.send, self.wait = send, wait

    def put(self, to, text, now):
        self.send(to, text)
        return 1

    def stop(self, number, now):
        return False

    def tick(self, now):
        return 0

    def waiting(self):
        return []

o = Outbox(lambda to, text: print("sent to", to, text))
n = o.put("C-1", "Your bike is ready.", now=0)
print(o.stop(n, now=30), o.tick(now=60))
`,
    hint: 'A dictionary from number to <code>(to, text, at)</code>. Sending and stopping both take the entry out.',
    solution: `class Outbox:
    def __init__(self, send, wait=60):
        self.send, self.wait = send, wait
        self.items, self.count = {}, 0

    def put(self, to, text, now):
        self.count += 1
        self.items[self.count] = (to, text, now)
        return self.count

    def stop(self, number, now):
        return self.items.pop(number, None) is not None

    def tick(self, now):
        due = [n for n, (_, _, at) in self.items.items() if now - at >= self.wait]
        for n in due:
            to, text, _ = self.items.pop(n)
            self.send(to, text)
        return len(due)

    def waiting(self):
        return list(self.items)

o = Outbox(lambda to, text: print("sent to", to, text))
n = o.put("C-1", "Your bike is ready.", now=0)
print(o.stop(n, now=30), o.tick(now=60))
`,
    tests: `def box():
    sent = []; return Outbox(lambda to, text: sent.append((to, text))), sent
def wait():
    o, s = box(); o.put("a", "x", 0); assert_equal((o.tick(59), list(s), o.tick(60), s), (0, [], 1, [("a", "x")]))
test("Nothing goes out too early", wait)
def stopped():
    o, s = box(); n = o.put("a", "x", 0); assert_equal((o.stop(n, 30), o.tick(100), s), (True, 0, []))
test("Stopped in time", stopped)
def late():
    o, s = box(); n = o.put("a", "x", 0); o.tick(60); assert_equal((o.stop(n, 61), o.tick(200), len(s)), (False, 0, 1))
test("Too late, and never twice", late)
def order():
    o, s = box(); o.put("a", "x", 0); b = o.put("b", "y", 5); o.put("c", "z", 50); assert_equal((o.waiting(), o.tick(70), [t for t, _ in s], o.waiting()), ([1, 2, 3], 2, ["a", "b"], [3]))
test("In order, and the rest keeps waiting", order)
`
  }
});
