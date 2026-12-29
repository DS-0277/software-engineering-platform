window.LESSONS.push({
  id: 'never-twice',
  title: 'Never twice',
  summary: 'One order, even after three retries.',
  sections: [
    {
      heading: 'The most expensive second in the chapter',
      html: `
<p>Pip orders ten chains. The supplier's computer accepts the order. On the way back, the connection breaks. Pip sees: "Error, no answer." Was the order placed, or not?</p>
<p><b>From here, you can't know.</b> That's not a mistake in your program, it's a law of nature between two computers. If Pip tries again, there may be twenty chains. If it doesn't, there may be none.</p>
`
    },
    {
      heading: 'The solution: a number that stays the same',
      html: `
<p>Before the first attempt, you make up a number for <b>this one intention</b>, save it, and send it along with <b>every</b> attempt. The other side remembers it: "I know that one, here's the same reply as before." It's called an <b>idempotency key</b>. Payment services, for instance, usually have one.</p>
<p>A good key comes from the run: <code>run-4480-order-1</code>. Not from chance, and not from the model.</p>
`,
      examples: [
        { caption: 'With and without a number', code: `from spoke import Shop

def deliver(shop, seen, part, quantity, key=None, lose_reply=False):
    """The supplier. Remembers every key together with its reply."""
    if key in seen:
        return seen[key]
    reply = shop.order_part(part, quantity)
    if key:
        seen[key] = reply
    if lose_reply:
        raise TimeoutError("no answer")
    return reply

for key in (None, "run-4480-order-1"):
    shop, seen = Shop(), {}
    for attempt in range(3):
        try:
            deliver(shop, seen, "chain", 10, key, lose_reply=attempt < 2)      # twice, the reply gets lost
            break
        except TimeoutError:
            pass
    new = shop.orders[1:]                                                       # the first one is from last week
    print(f"key {key}: {len(new)} new order(s), {sum(o['quantity'] for o in new)} chains")`, jsCaption: 'The same in JavaScript:', js: `function deliver(shop, seen, part, quantity, key, loseReply) {
  if (key && seen.has(key)) return seen.get(key);
  const reply = shop.order_part({ part, quantity });
  if (key) seen.set(key, reply);
  if (loseReply) throw new Error("no answer");
  return reply;
}
for (const key of [null, "run-4480-order-1"]) {
  const shop = new Shop(), seen = new Map();
  for (let attempt = 0; attempt < 3; attempt++) {
    try { deliver(shop, seen, "chain", 10, key, attempt < 2); break; } catch (e) { if (e.message !== "no answer") throw e; }
  }
  const fresh = shop.orders.slice(1);   // the first one is from last week
  console.log(\`key \${key}: \${fresh.length} new order(s), \${fresh.reduce((a, o) => a + o.quantity, 0)} chains\`);
}` }
      ]
    },
    {
      heading: 'And if the other side doesn\'t know keys?',
      html: `
<ul><li><b>Look first</b>: is there already an order for ten chains from the last hour? If so, don't repeat</li><li><b>Write down the intention</b> before you act: "about to order". If you find that note without a "done" after a crash, you know that you have to look</li><li>Or, if neither is possible: <b>don't repeat, ask a person</b></li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'never-twice-1',
      title: 'Without a key',
      instructions: `<p>The supplier only takes orders by e-mail. After a crash, the journal says "started". What does Pip do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Do nothing and hope', why: 'On Thursday, there\'ll be three customers and no chains.' },
      { text: 'Send it again, better twice than never', why: 'Twenty chains, $280 too much.' },
      { text: 'Look in "Sent": is the mail there? If that can\'t be found out, ask Rosa', why: 'First look, then ask. Rosa needs ten seconds for a phone call.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: '"No answer after 30 seconds." What do you know now?', options: ['That it didn\'t work, since an answer would have come within 30 seconds otherwise', 'That it worked', 'Neither. It may have happened'], answer: 2, explain: 'The reply can get lost just like the question.' },
    { q: 'When is the key made up?', options: ['Freshly for each attempt', 'Once, before the first attempt, and it\'s saved', 'By the supplier, afterwards'], answer: 1, explain: 'Only then does the other side recognise the second attempt.' },
    { q: 'Who makes up the key?', options: ['Your code, from the run and the step', 'The model', 'The customer, by typing it in when the order is confirmed in the chat'], answer: 0, explain: 'The model might write a different one the second time.' }
  ],
  project:
  {
    id: 'never-twice-p',
    title: 'At most once',
    instructions: `<p>Write <code>once(journal, key, act, check=None)</code>. <code>journal</code> is a dictionary that survives a crash. <code>act()</code> does it and gives back a result, or it raises an exception.</p>
<ul><li>If <code>journal[key]</code> is <code>("done", result)</code>: give back <code>result</code> without calling <code>act</code></li><li>If <code>journal[key]</code> is <code>("started", None)</code>: a previous attempt got stuck, and nobody knows how it ended. If there's a <code>check</code>, call it: it gives back the result if it did happen, or <code>None</code>. With a result: enter it as done and give it back. With <code>None</code>: carry on as if it were new. Without a <code>check</code>: raise a <code>RuntimeError("ask a person")</code></li><li>New: first enter <code>("started", None)</code>, then call <code>act()</code>, then enter <code>("done", result)</code>, give back the result</li></ul>
<p>If <code>act</code> raises an exception, <code>"started"</code> stays in the journal, and the exception goes on up.</p>`,
    starter: `def once(journal, key, act, check=None):
    return act()

j = {}
print(once(j, "order-1", lambda: "O-301"), once(j, "order-1", lambda: "O-302"), j)
`,
    hint: 'The order is everything: write "started" <b>before</b> <code>act()</code>. Otherwise you don\'t know anything after a crash.',
    solution: `def once(journal, key, act, check=None):
    state, result = journal.get(key, (None, None))
    if state == "done":
        return result
    if state == "started":
        if check is None:
            raise RuntimeError("ask a person")
        found = check()
        if found is not None:
            journal[key] = ("done", found)
            return found
    journal[key] = ("started", None)
    result = act()
    journal[key] = ("done", result)
    return result

j = {}
print(once(j, "order-1", lambda: "O-301"), once(j, "order-1", lambda: "O-302"), j)
`,
    tests: `class World:
    def __init__(self): self.orders = []
    def order(self, crash=False):
        self.orders.append(f"O-{len(self.orders) + 1}")
        if crash: raise TimeoutError("no answer")
        return self.orders[-1]
def twice():
    w, j = World(), {}; assert_equal((once(j, "k", w.order), once(j, "k", w.order), len(w.orders)), ("O-1", "O-1", 1))
test("Called twice, done once", twice)
def lost():
    w, j = World(), {}
    try: once(j, "k", lambda: w.order(True))
    except TimeoutError: pass
    assert_equal(j["k"], ("started", None))
    assert_equal((once(j, "k", w.order, check=lambda: w.orders[-1] if w.orders else None), len(w.orders)), ("O-1", 1))
test("The reply got lost: look first", lost)
def never():
    w, j = World(), {"k": ("started", None)}; assert_equal((once(j, "k", w.order, check=lambda: None), len(w.orders)), ("O-1", 1))
test("It never happened: do it now", never)
test("Nobody can look: ask a person", lambda: assert_raises(RuntimeError, lambda: once({"k": ("started", None)}, "k", lambda: 1)))
def two():
    w, j = World(), {}; once(j, "a", w.order); once(j, "b", w.order); assert_equal(len(w.orders), 2)
test("Two intentions are two orders", two)
`
  }
});
