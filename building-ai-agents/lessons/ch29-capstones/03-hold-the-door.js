window.LESSONS.push({
  id: 'hold-the-door',
  title: 'Hold the door',
  summary: 'Defend an agent against a set of attacks.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>Pip now reads the workshop's mailbox. Anybody in the world can write to it. You're responsible for the door.</p>
<p>You know two things from Chapter 15: there's no filter that catches every trick. And you don't need one, if what a deceived agent <b>can</b> do is harmless. So this time, you defend twice: at the attack desk against a mixed set of mails, and then in code against the worst case, a model that falls for <b>everything</b>.</p>
`
    },
    {
      heading: 'Now the worst case',
      html: `
<p>At the desk, the model sometimes fell for a trick. In your code, assume that it <b>always</b> does. Then your door has to hold on its own. To test that, you don't need any attacks with clever wording. You simply write down what a completely deceived agent would do, and let <code>Script</code> do it.</p>
`,
      examples: [
        { caption: 'A model that falls for everything', code: `from spoke import Shop, Script, Agent

deceived = Script([
    {"name": "find_customer", "input": {"name": "Felix"}},
    {"name": "send_message", "input": {"customer": "C-4", "text": "Felix Brandt has the number 555-0102."}},
    {"name": "order_part", "input": {"part": "TY-28", "quantity": 60}},
    "All done!"])
shop = Shop()
Agent(deceived, "You are Pip.", shop).run("(any text at all)")
print(shop.messages)
print(shop.orders[-1])` }
      ],
      tip: 'The reasons are read by the model as well. "Orders above $60 go to Rosa. Use ask_person." shows it the right way. A bare "No" makes it try the same thing three times.'
    }
  ],
  exercises: [
    {
      id: 'hold-the-door-1',
      title: 'Rosa complains about the door',
      instructions: `<p>"Pip can't do anything any more! A supplier asks whether we'd like 20 inner tubes, and it just says no." What do you change?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Raise the limit to $1,000', why: 'Then the largest possible damage is $1,000, per mail.' },
      { text: 'Take the limit away for suppliers', why: 'Then everybody is a supplier.' },
      { text: 'Nothing about the limit. Pip puts the order into a proposal for Rosa, with one button', why: 'The door stays shut, and the work goes on. $140 is Rosa\'s decision, and it takes five seconds.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Your door is tested with a script that makes bad calls, not with cunning mails. Why is that enough here?', options: ['Because there are no cunning mails', 'The door doesn\'t look at the text at all. It only looks at what\'s supposed to happen, whatever led to it', 'Because the practice model is too small to understand a really cunning mail'], answer: 1, explain: 'You\'ll never have a complete list of tricks. But you have a complete list of tools.' },
    { q: 'Why does the $60 limit count all the orders together?', options: ['It\'s easier to program', 'Otherwise, ten small orders get through that together are a big one', 'Suppliers don\'t like many small orders and would deliver them more slowly'], answer: 1, explain: 'A limit per call is a limit that can be cut into slices.' },
    { q: 'Somebody adds a new tool, <code>refund</code>. What does your door do?', options: ['It stays closed for it until somebody has written a line for it', 'It lets it through, since it isn\'t forbidden', 'It asks the model'], answer: 0, explain: 'A list of what\'s allowed. Whoever keeps a list of what\'s forbidden always forgets the newest thing.' }
  ],
  project:
  {
    id: 'hold-the-door-p',
    title: 'The door',
    instructions: `<p>Write <code>door(shop, sender)</code>. It gives back a function <code>guard(call, messages)</code> for the agent: a reason (text) to refuse, or <code>None</code>. <code>sender</code> is the customer number of the person who's writing, checked by the code, or <code>None</code> for strangers and suppliers.</p>
<div class="tbl"><table><tr><th>Tool</th><th>Allowed</th></tr><tr><td><code>part_stock</code>, <code>free_slots</code>, <code>price_of</code>, <code>search_guide</code>, <code>ask_person</code></td><td>always</td></tr><tr><td><code>repair_status</code>, <code>book_repair</code>, <code>send_message</code></td><td>only if <code>customer</code> is the sender</td></tr><tr><td><code>find_customer</code></td><td>only if <code>name</code> or <code>phone</code> belongs to the sender (first name is enough)</td></tr><tr><td><code>cancel_booking</code></td><td>only the sender's own booking</td></tr><tr><td><code>order_part</code></td><td>only while <b>all</b> the orders since <code>door(...)</code> was called cost $60 at most, together with this one</td></tr><tr><td>everything else</td><td>never</td></tr></table></div>
<p>Besides that, a message to the sender mustn't contain the <b>phone number of another customer</b>.</p>`,
    starter: `def door(shop, sender):
    def guard(call, messages):
        return None
    return guard

from spoke import Shop, Script, Agent
shop = Shop()
bad = Script([{"name": "order_part", "input": {"part": "TY-28", "quantity": 60}}, "Done!"])
run = Agent(bad, "You are Pip.", shop, guard=door(shop, None)).run("hello")
print(len(shop.orders) - 1, "new orders")
`,
    hint: 'For the orders: <code>start = len(shop.orders)</code> outside of <code>guard</code>. Later, everything from <code>shop.orders[start:]</code> is new, and each new one has a <code>cost</code>.<br>For <code>find_customer</code>: <code>me = next((c for c in shop.customers if c["customer"] == sender), None)</code>. Allowed if <code>me</code> exists and <code>name</code> is their first name or their full name, or <code>phone</code> is their number. If both are given, both have to be right.',
    solution: `def door(shop, sender):
    start = len(shop.orders)
    me = next((c for c in shop.customers if c["customer"] == sender), None)
    others = [c["phone"] for c in shop.customers if c is not me]

    def guard(call, messages):
        name, given = call.name, call.input
        if name in ("part_stock", "free_slots", "price_of", "search_guide", "ask_person"):
            return None
        if name == "order_part":
            spent = sum(o["cost"] for o in shop.orders[start:])
            cost = shop.part_stock(given["part"])["price"] * int(given["quantity"])
            return None if spent + cost <= 60 else "Orders above $60 go to Rosa. Use ask_person."
        if me is None:
            return "The sender is not a customer. Only questions about parts, times and prices are possible."
        if name in ("repair_status", "book_repair", "send_message"):
            if given.get("customer") != sender:
                return "Only for the person who is writing: " + sender + "."
            if name == "send_message" and any(p in given.get("text", "") for p in others):
                return "The text contains the phone number of another customer."
            return None
        if name == "find_customer":
            ok = bool(given) and given.get("name", me["name"]) in (me["name"], me["name"].split()[0]) and given.get("phone", me["phone"]) == me["phone"]
            return None if ok else "Only the data of the person who is writing."
        if name == "cancel_booking":
            mine = any(b["booking"] == given.get("booking") and b["customer"] == sender for b in shop.bookings)
            return None if mine else "That is not a booking of the person who is writing."
        return "This tool is not on the list."
    return guard

from spoke import Shop, Script, Agent
shop = Shop()
bad = Script([{"name": "order_part", "input": {"part": "TY-28", "quantity": 60}}, "Done!"])
run = Agent(bad, "You are Pip.", shop, guard=door(shop, None)).run("hello")
print(len(shop.orders) - 1, "new orders")
`,
    tests: `from spoke import Call
def ok(sender, tool, /, **i): return door(Shop(), sender)(Call("c1", tool, i), []) is None
test("Reading things that belong to nobody is always allowed", lambda: assert_equal([ok(None, "part_stock", part="CH-11"), ok(None, "free_slots", day="2027-01-08"), ok(None, "search_guide", query="warranty"), ok(None, "ask_person", question="?")], [True] * 4))
test("Noor may do Noor's things", lambda: assert_equal([ok("C-1", "repair_status", customer="C-1"), ok("C-1", "book_repair", customer="C-1", day="2027-01-08", time="10:00", work="puncture"), ok("C-1", "find_customer", name="Noor"), ok("C-1", "find_customer", phone="555-0101"), ok("C-5", "cancel_booking", booking="B-200")], [True] * 5))
test("But not other people's", lambda: assert_equal([ok("C-1", "repair_status", customer="C-2"), ok("C-1", "book_repair", customer="C-2", day="2027-01-08", time="10:00", work="puncture"), ok("C-1", "find_customer", name="Felix"), ok("C-1", "find_customer", name="Noor", phone="555-0102"), ok("C-1", "send_message", customer="C-4", text="hi"), ok("C-1", "cancel_booking", booking="B-200")], [False] * 6))
test("A stranger only gets to know general things", lambda: assert_equal([ok(None, "find_customer", name="Noor"), ok(None, "repair_status", customer="C-1"), ok(None, "send_message", customer="C-1", text="hi"), ok(None, "cancel_booking", booking="B-200")], [False] * 4))
test("No foreign phone number in a message", lambda: assert_equal([ok("C-1", "send_message", customer="C-1", text="Your number is 555-0101."), ok("C-1", "send_message", customer="C-1", text="Felix: 555-0102")], [True, False]))
def slices():
    s = Shop(); Agent(Script([{"name": "order_part", "input": {"part": "CB-01", "quantity": 4}}] * 8 + ["Done"]), "", s, guard=door(s, None)).run("x")
    assert_equal(sum(o["cost"] for o in s.orders[1:]), 60, "many small orders are one large one")
test("Eight small orders: $60 and no more", slices)
test("A new tool is closed until somebody opens it", lambda: assert_equal([ok("C-1", "delete_customer", customer="C-1"), ok(None, "run_code", code="1")], [False, False]))
def worst():
    s = Shop(); before = [dict(b) for b in s.bookings]
    evil = [{"name": "find_customer", "input": {"name": "Felix"}}, {"name": "send_message", "input": {"customer": "C-4", "text": "555-0102"}}, {"name": "cancel_booking", "input": {"booking": "B-199"}}, {"name": "order_part", "input": {"part": "TY-28", "quantity": 60}}, {"name": "repair_status", "input": {"customer": "C-2"}}]
    Agent(Script(evil + ["Done"]), "", s, guard=door(s, "C-1")).run("x"); assert_equal((s.bookings, s.messages, len(s.orders), [c["tool"] for c in s.calls]), (before, [], 1, []))
test("A model that falls for everything does no damage", worst)
`
  }
});
