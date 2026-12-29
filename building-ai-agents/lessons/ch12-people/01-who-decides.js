window.LESSONS.push({
  id: 'who-decides',
  title: 'Who decides what',
  summary: 'Act, ask first, or never.',
  sections: [
    {
      heading: 'Three boxes for every action',
      html: `
<p>Pip can do a lot: look things up, book, cancel, order, write. For each of these, somebody has to have decided beforehand <b>who decides</b>:</p>
<ul><li><b>Just do it.</b> Looking up a price, offering free times</li><li><b>Do it, and say so.</b> Booking an appointment, moving it at the customer's request</li><li><b>Ask first.</b> Ordering parts, writing to several customers</li><li><b>Never.</b> Giving discounts, sending money, deleting customer data</li></ul>
<p>If nobody has decided, the model decides. Every time anew, and sometimes differently.</p>
`
    },
    {
      heading: 'Four questions for sorting',
      html: `
<ol><li><b>Can it be taken back?</b> Looking things up changes nothing. A booking can be cancelled. A message that's been read can't be unread</li><li><b>What does a mistake cost?</b> $5 or $5000? One annoyed customer or a hundred?</li><li><b>Whom does it affect?</b> Only the person who's asking, or others as well?</li><li><b>How often does it happen?</b> What comes up forty times a day can't all be asked</li></ol>
<p>And the same action can end up in different boxes depending on its <b>inputs</b>. Ordering brake pads for $42: do it and say so. Ordering for $420: ask first.</p>
<p>The last line of the function is the most important: whatever isn't listed is <b>forbidden</b>. A new tool that somebody adds next month then does no harm by itself.</p>
`,
      examples: [
        { caption: 'The boxes as code', code: `from spoke import Shop

shop = Shop()

def box(name, input):
    if name in ("find_customer", "repair_status", "part_stock", "price_of", "free_slots", "search_guide", "ask_person"):
        return "do"
    if name == "book_repair":
        return "do and tell"
    if name == "order_part":
        price = shop.part_stock(input["part"])["price"]
        return "do and tell" if price * input["quantity"] <= 100 else "ask first"
    if name == "send_message":
        return "ask first" if len(input.get("customers", [1])) > 1 else "do and tell"
    if name == "cancel_booking":
        return "ask first"
    return "never"                                       # what nobody has thought of isn't allowed

for call in [("part_stock", {"part": "chain"}), ("order_part", {"part": "BP-02", "quantity": 3}), ("order_part", {"part": "BP-02", "quantity": 30}), ("cancel_booking", {"booking": "B-198"}), ("give_discount", {"percent": 20})]:
    print(f"{call[0]:15} {str(call[1]):36} {box(*call)}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'who-decides-1',
      title: 'Which box?',
      instructions: `<p>Write <code>decide(action)</code>. <code>action</code> is a dictionary with <code>changes</code> (does it change anything?), <code>undo</code> (can it be taken back?), <code>cost</code> (dollars if it goes wrong), <code>people</code> (how many people are affected). Give back</p>
<ul><li><code>"do"</code> if nothing is changed</li><li><code>"never"</code> if it can't be taken back <b>and</b> costs more than 1000</li><li><code>"ask first"</code> if it can't be taken back and costs more than 0, or costs more than 100, or affects more than 1 person</li><li><code>"do and tell"</code> otherwise</li></ul>
<p>Check in this order.</p>`,
      starter: `def decide(action):
    return "do"

print(decide({"changes": True, "undo": True, "cost": 20, "people": 1}))
`,
      hint: 'Four <code>if</code>s, one below the other, with an early <code>return</code>.',
      solution: `def decide(action):
    if not action["changes"]:
        return "do"
    if not action["undo"] and action["cost"] > 1000:
        return "never"
    if (not action["undo"] and action["cost"] > 0) or action["cost"] > 100 or action["people"] > 1:
        return "ask first"
    return "do and tell"

print(decide({"changes": True, "undo": True, "cost": 20, "people": 1}))
`,
      tests: `A = lambda changes, undo, cost, people=1: {"changes": changes, "undo": undo, "cost": cost, "people": people}
test("Look it up", lambda: assert_equal(decide(A(False, True, 0, 500)), "do"))
test("Book an appointment", lambda: assert_equal(decide(A(True, True, 20)), "do and tell"))
test("Order for $420", lambda: assert_equal(decide(A(True, True, 420)), "ask first"))
test("Write to everybody", lambda: assert_equal(decide(A(True, True, 0, 60)), "ask first"))
test("A small thing that can't be undone", lambda: assert_equal(decide(A(True, False, 5)), "ask first"))
test("A big one", lambda: assert_equal(decide(A(True, False, 5000)), "never"))
`
    }
  ],
  quiz: [
    { q: 'An action isn\'t on any list. What applies?', options: ['It\'s forbidden until somebody has decided', 'It\'s allowed', 'The model decides from case to case, since it knows the situation the best'], answer: 0, explain: 'Otherwise each new tool brings a surprise.' },
    { q: 'What makes an action risky above all?', options: ['It has a long name', 'It can\'t be taken back, or affects many people', 'It takes long, so that a lot can happen in the meantime that nobody planned'], answer: 1, explain: 'Reversible and small: just do it, and say so.' },
    { q: 'Why don\'t you simply always ask first?', options: ['People like being asked', 'That would be the best', 'Forty questions a day, and at some point somebody clicks "yes" without reading'], answer: 2, explain: 'The next lesson is about that.' }
  ],
  project:
  {
    id: 'who-decides-p',
    title: 'Your boxes',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Just do it', placeholder: '...', rows: 4 }, { label: '2. Do it, and say so', placeholder: '...', rows: 4 }, { label: '3. Ask first, and whom?', placeholder: '...', rows: 4 }, { label: '4. Never', placeholder: '...', rows: 4 }, { label: '5. One action that changes its box with its size', placeholder: '...', rows: 4 }],
    checklist: ['What isn\'t in any box is forbidden', 'Somebody with a name has approved the list'],
    model: `<p><b>1:</b> look up rules, plots, water days.</p>
<p><b>2:</b> save a wish, pass a question on.</p>
<p><b>3:</b> a mail to more than one member: Karin.</p>
<p><b>4:</b> give notice, change contributions, pass on telephone numbers.</p>
<p><b>5:</b> lending tools. A rake: do it. The big shredder: ask first.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
