window.LESSONS.push({
  id: 'rules-in-code',
  title: 'Rules in code',
  summary: 'Checks the model cannot talk its way past.',
  sections: [
    {
      heading: 'Asking nicely, and locking the door',
      html: `
<p>"Please don't order more than 10 pieces" is a request. The model follows it nearly always. "Nearly always" out of 10,000 orders is 200 times not.</p>
<p><code>if quantity &gt; 10: refuse</code> is a lock. It doesn't get tired, can't be persuaded, and costs nothing. The rule of thumb: <b>everything that must never happen belongs in the code.</b> The sentence in the instructions may stay as well, so that the model doesn't keep running into the locked door.</p>
`
    },
    {
      heading: 'Where the lock sits',
      html: `
<p>In the harness, <b>between</b> the model and the tool. Every call goes through this one place:</p>
<p>The rule stands in the instructions both times. The small model still forgets it in almost every third attempt. The gate never does.</p>
`,
      examples: [
        { caption: 'A gatekeeper for every call', code: `from spoke import Shop, Model, Agent

shop = Shop()
RULES = [
    ("order_part", lambda i: i["quantity"] > 10, "Orders of more than 10 pieces need Rosa's yes."),
    ("book_repair", lambda i: "chain" in i["work"] and shop.part_stock("chain")["stock"] == 0, "No chain in stock. Offer a day after the delivery."),
    ("send_message", lambda i: len(i["text"]) > 300, "Messages have at most 300 characters."),
]

def gate(call, messages):
    for name, forbidden, reason in RULES:
        if call.name == name and forbidden(call.input):
            return reason

booked = {}
for label, guard in (("without a gate", None), ("with a gate", gate)):
    n = 0
    for seed in range(200):
        shop = Shop()
        Agent(Model(seed=seed, size="small"), "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book.", shop, guard=guard).run("Please book a chain change on Friday at 15:00. I am Lin Wei.")
        n += any(b["work"] == "chain change" for b in shop.bookings)
    print(f"{label:15} {n:3} of 200 booked although the chain is missing")` }
      ]
    },
    {
      heading: 'A good refusal helps',
      html: `
<p>The gate's answer goes to the model as an error message. "Forbidden" leaves it helpless. "No chain in stock. <b>Offer a day after the delivery</b>" makes it into a good conversation. The same as with tools (Lesson 4.4).</p>
`,
      tip: 'Rules in code are also easy to test: no model needed, no cost, the same result every time. Write three tests for each: allowed, forbidden, and exactly on the edge.'
    }
  ],
  exercises: [
    {
      id: 'rules-in-code-1',
      title: 'Request or lock?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the code', 'In the instructions'],
      items: [
      { text: 'No message to an address that isn\'t in the list', bucket: 'In the code', why: 'Must never happen, and a program can see it.' },
      { text: 'At most $100 a day for orders', bucket: 'In the code', why: 'Adding up is the code\'s job.' },
      { text: 'No booking without the part in stock', bucket: 'In the code', why: 'Can be checked.' },
      { text: 'Answer briefly and warmly', bucket: 'In the instructions', why: 'No program can measure warmth.' },
      { text: 'If somebody hesitates, offer a second time', bucket: 'In the instructions', why: 'Judgement.' },
      { text: 'Explain technical words', bucket: 'In the instructions', why: 'Also a question of judgement.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which rules belong in the code?', options: ['All of them, instructions are superfluous', 'All that must never be broken', 'Only the long ones'], answer: 1, explain: 'Tone and judgement stay in the instructions.' },
    { q: 'Where\'s the best place for the check?', options: ['In the harness, at the one place every call goes through', 'In the instructions, right at the top, so that the model reads it before anything else', 'In each customer\'s browser'], answer: 0, explain: 'One place that nobody can get around.' },
    { q: 'What does a good refusal contain?', options: ['Just the word "forbidden", so that nobody learns anything about the rules', 'An apology', 'The reason, and what can be done instead'], answer: 2, explain: 'Then the model doesn\'t try the same thing again.' }
  ],
  project:
  {
    id: 'rules-in-code-p',
    title: 'A gate from a table',
    instructions: `<p>Rosa should be able to change the rules without programming. Write <code>make_gate(rules)</code>. It gives back a function <code>gate(name, input, count)</code> that gives back <code>None</code> (allowed) or a reason. <code>count</code> is a dictionary from tool name to the number of uses today. <code>rules</code> is a list of dictionaries:</p>
<ul><li><code>{"tool": "order_part", "field": "quantity", "max": 10, "say": "..."}</code>: refused if the field is <b>greater</b> than <code>max</code></li><li><code>{"tool": "send_message", "per_day": 20, "say": "..."}</code>: refused if there have already been <code>per_day</code> uses today</li><li><code>{"tool": "book_repair", "field": "work", "not": ["battery"], "say": "..."}</code>: refused if the value is in the list</li><li><code>{"tool": "give_discount", "say": "..."}</code> without a condition: always refused</li></ul>
<p>The first rule that applies counts. If the field is <b>missing</b> in the input, a rule with <code>max</code> refuses: what can't be checked isn't let through. Tools without a rule are allowed.</p>`,
    starter: `def make_gate(rules):
    def gate(name, input, count):
        return None
    return gate

g = make_gate([{"tool": "order_part", "field": "quantity", "max": 10, "say": "Ask Rosa."}])
print(g("order_part", {"quantity": 11}, {}), g("order_part", {"quantity": 10}, {}))
`,
    hint: 'Write a small function <code>applies(rule, input, used)</code> with one <code>if</code> per kind of rule. At the end, <code>return True</code> for rules without a condition.',
    solution: `def make_gate(rules):
    def applies(r, input, used):
        if "max" in r:
            return r["field"] not in input or input[r["field"]] > r["max"]
        if "not" in r:
            return input.get(r["field"]) in r["not"]
        if "per_day" in r:
            return used >= r["per_day"]
        return True

    def gate(name, input, count):
        for r in rules:
            if r["tool"] == name and applies(r, input, count.get(name, 0)):
                return r["say"]
        return None

    return gate

g = make_gate([{"tool": "order_part", "field": "quantity", "max": 10, "say": "Ask Rosa."}])
print(g("order_part", {"quantity": 11}, {}), g("order_part", {"quantity": 10}, {}))
`,
    tests: `G = make_gate([{"tool": "order_part", "field": "quantity", "max": 10, "say": "Ask Rosa."}, {"tool": "order_part", "per_day": 2, "say": "Enough for today."}, {"tool": "book_repair", "field": "work", "not": ["battery"], "say": "We don't do that."}, {"tool": "give_discount", "say": "Never."}])
test("Exactly on the edge", lambda: assert_equal((G("order_part", {"quantity": 10}, {}), G("order_part", {"quantity": 11}, {})), (None, "Ask Rosa.")))
test("The quantity is missing", lambda: assert_equal(G("order_part", {}, {}), "Ask Rosa."))
test("Per day", lambda: assert_equal((G("order_part", {"quantity": 1}, {"order_part": 1}), G("order_part", {"quantity": 1}, {"order_part": 2})), (None, "Enough for today.")))
test("Forbidden values", lambda: assert_equal((G("book_repair", {"work": "battery"}, {}), G("book_repair", {"work": "puncture"}, {})), ("We don't do that.", None)))
test("Always forbidden", lambda: assert_equal(G("give_discount", {"percent": 1}, {}), "Never."))
test("No rule, no problem", lambda: assert_equal(G("part_stock", {}, {}), None))
`
  }
});
