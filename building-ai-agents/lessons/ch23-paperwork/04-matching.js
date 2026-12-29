window.LESSONS.push({
  id: 'matching',
  title: 'Matching orders and bills',
  summary: 'Rules in code, exceptions for the agent.',
  sections: [
    {
      heading: 'Three pieces of paper that should agree',
      html: `
<ul><li><b>Order</b>: 10 chains at $28</li><li><b>Delivery note</b>: 10 chains have arrived</li><li><b>Invoice</b>: 10 chains, $280</li></ul>
<p>If all three agree, the invoice may be paid. For 17 out of 20, that's the case, and a few lines of code can see it. For this, <b>no</b> model is needed: it would be slower, dearer and less reliable.</p>
<p>Interesting are the other three. "9 delivered, 10 invoiced." "The order says CH-11, the invoice says 'Chain 11-sp. silver'." "There's no order for this." Here, somebody has to look, read, ask back. <b>That's</b> the agent's job.</p>
`
    },
    {
      heading: 'The pattern behind it',
      html: `
<ol><li><b>Code</b> does what's clear</li><li><b>The agent</b> looks into what's unclear, and makes a <b>suggestion with reasons</b></li><li><b>A person</b> decides what costs money</li></ol>
<p>You'll come across this pattern everywhere: applications, returns, complaints. The agent isn't the machine that does everything, but the colleague who prepares the odd cases.</p>
<p>What does the agent do with the third one? It looks in the supplier's catalogue: "Tube 28in" is TU-28. Quantity and price are right. Suggestion: pay, <b>and</b> put the name into the list, so that next month the code recognises it by itself. That way there's less work from month to month.</p>
`,
      examples: [
        { caption: 'Code first', code: `ORDERS = {"O-300": ("CH-11", 10, 28), "O-299": ("BP-02", 20, 14), "O-298": ("TU-28", 30, 7)}
DELIVERED = {"O-300": 10, "O-299": 18, "O-298": 30}
INVOICES = [("O-300", "CH-11", 10, 280), ("O-299", "BP-02", 20, 280), ("O-298", "Tube 28in", 30, 210), (None, "CB-01", 5, 25)]

def match(order, part, n, total):
    if order not in ORDERS:
        return "agent", "no order with this number"
    want, ordered, price = ORDERS[order]
    if n > DELIVERED[order]:
        return "agent", f"{n} invoiced, {DELIVERED[order]} delivered: {(n - DELIVERED[order]) * price} dollars too much?"
    if total != n * price:
        return "agent", f"total {total}, expected {n * price}"
    if part != want:
        return "agent", f"name differs: '{part}' and '{want}'"
    return "pay", "everything agrees"

for invoice in INVOICES:
    print(f"{str(invoice[0]):6}", *match(*invoice), sep=" | ")` }
      ],
      tip: 'Small differences: set a limit ("up to $2, pay and note it"). Arguing about 40 cents costs more than 40 cents. But add them up per supplier: always 40 cents too much isn\'t chance.'
    }
  ],
  exercises: [
    {
      id: 'matching-1',
      title: 'The three-way match',
      instructions: `<p>Write <code>three_way(invoice, orders, delivered, names, small=2)</code>. <code>invoice</code>: <code>order</code>, <code>part</code>, <code>quantity</code>, <code>total</code>. <code>orders</code>: from number to <code>{"part", "price"}</code>. <code>delivered</code>: from number to quantity (missing: 0). <code>names</code>: from other names to our part number. Give back a pair:</p>
<ul><li><code>("agent", "no order")</code> if the order doesn't exist</li><li><code>("agent", "unknown part")</code> if the part, translated by <code>names</code> if it's in there, isn't the ordered one</li><li><code>("agent", "not delivered: N")</code> if N more were invoiced than delivered</li><li>The difference between <code>total</code> and <code>quantity * price</code>: 0: <code>("pay", "ok")</code>; at most <code>small</code> up or down: <code>("pay", "difference: 1.5")</code>; more: <code>("agent", "difference: 25")</code> (with a sign: positive means too much was invoiced; rounded to 2 places)</li></ul>`,
      starter: `def three_way(invoice, orders, delivered, names, small=2):
    return ("pay", "ok")

print(three_way({"order": "O-1", "part": "Chain", "quantity": 10, "total": 281.5}, {"O-1": {"part": "CH-11", "price": 28}}, {"O-1": 10}, {"Chain": "CH-11"}))
`,
      hint: '<code>names.get(part, part)</code> translates only if there\'s something to translate.',
      solution: `def three_way(invoice, orders, delivered, names, small=2):
    order = orders.get(invoice["order"])
    if order is None:
        return ("agent", "no order")
    if names.get(invoice["part"], invoice["part"]) != order["part"]:
        return ("agent", "unknown part")
    missing = invoice["quantity"] - delivered.get(invoice["order"], 0)
    if missing > 0:
        return ("agent", f"not delivered: {missing}")
    difference = round(invoice["total"] - invoice["quantity"] * order["price"], 2)
    if difference == 0:
        return ("pay", "ok")
    return ("pay" if abs(difference) <= small else "agent", f"difference: {difference}")

print(three_way({"order": "O-1", "part": "Chain", "quantity": 10, "total": 281.5}, {"O-1": {"part": "CH-11", "price": 28}}, {"O-1": 10}, {"Chain": "CH-11"}))
`,
      tests: `O = {"O-1": {"part": "CH-11", "price": 28}}
W = lambda d={"O-1": 10}, **k: three_way({"order": "O-1", "part": "CH-11", "quantity": 10, "total": 280, **k}, O, d, {"Chain": "CH-11"})
test("Everything agrees", lambda: assert_equal(W(), ("pay", "ok")))
test("Another name for the same thing", lambda: assert_equal((W(part="Chain")[0], W(part="Tyre")), ("pay", ("agent", "unknown part"))))
test("Never arrived", lambda: assert_equal((W({"O-1": 9}), W({})), (("agent", "not delivered: 1"), ("agent", "not delivered: 10"))))
test("Small and large differences", lambda: assert_equal((W(total=281.5), W(total=278), W(total=305)), (("pay", "difference: 1.5"), ("pay", "difference: -2"), ("agent", "difference: 25"))))
test("No order", lambda: assert_equal(W(order="O-7"), ("agent", "no order")))
`
    }
  ],
  quiz: [
    { q: 'Order, delivery note and invoice agree. Who checks this?', options: ['A few lines of code', 'The biggest model, because with money, you mustn\'t save in the wrong place', 'Rosa, every time'], answer: 0, explain: 'What\'s clear needs no model.' },
    { q: 'What does the agent do with an odd case?', options: ['It pays, so that it\'s done, and mentions it in the next Monday report', 'It looks into it and makes a suggestion with reasons', 'It deletes it'], answer: 1, explain: 'The decision about money stays with Rosa.' },
    { q: '"Tube 28in" is clarified. What next?', options: ['Forget it', 'Write to the supplier every month and ask what was meant this time', 'The name goes into the list, so that code recognises it from now on'], answer: 2, explain: 'That way there are fewer odd cases every month.' }
  ],
  project:
  {
    id: 'matching-p',
    title: 'Your odd cases',
    instructions: `<p>A task in which most cases are clear.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule for the clear ones (code)', placeholder: '...', rows: 4 }, { label: '2. Three odd cases (agent)', placeholder: '...', rows: 4 }, { label: '3. What does the agent suggest, with which reasons?', placeholder: '...', rows: 4 }, { label: '4. What does it learn from it for next time?', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t used a model for anything a rule can do'],
    model: `<p><b>1:</b> annual fee arrived: amount right and plot number in the text. Done.</p>
<p><b>2:</b> no plot number; paid for two plots at once; $10 too little.</p>
<p><b>3:</b> "Probably plot 22, same name as last year." With the entry from last year.</p>
<p><b>4:</b> the sender's account belongs to plot 22.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
