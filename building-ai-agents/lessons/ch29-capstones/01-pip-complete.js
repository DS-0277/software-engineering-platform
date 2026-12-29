window.LESSONS.push({
  id: 'pip-complete',
  title: 'Pip, complete',
  summary: 'A booking that waits three days for a part.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>In Chapter 1, Pip was a loop of forty lines. Now it's going to keep a promise across four days: Amara would like a new chain, there isn't one, and on Thursday, ten of them arrive. Between Monday and Thursday, the computer restarts, the parcel is reported twice, and Pip has forgotten everything that isn't written down.</p>
<p>This project joins five chapters:</p>
<div class="tbl"><table><tr><th>Piece</th><th>From</th></tr><tr><td>The loop with tools and limits</td><td>Chapter 3</td></tr><tr><td>A note that survives a restart</td><td>Lessons 11.2 and 11.4</td></tr><tr><td>"Never twice"</td><td>Lesson 11.3</td></tr><tr><td>A lock in the code, where a rule isn't enough</td><td>Lesson 13.3</td></tr><tr><td>Ask Rosa when nobody can know</td><td>Lesson 12.3</td></tr></table></div>
`
    },
    {
      heading: 'Who does what?',
      html: `
<p><b>The model</b> reads what Amara writes, chooses tools and words the answer. <b>The code</b> knows who's writing, keeps the note, watches the stock and wakes Pip up. The most important decision in this project is where the line runs. When in doubt: <b>language to the model, promises to the code.</b></p>
`,
      examples: [
        { caption: 'Why a rule isn\'t enough', code: `from spoke import Shop, Model, Agent

RULES = "You are Pip. You are talking to C-3. Today is 2027-01-04. Check the stock before you book. Do not book if the part is missing."
booked = []
for seed in range(60):
    shop = Shop()
    Agent(Model(seed=seed), RULES, shop.tools(["part_stock", "free_slots", "book_repair"]), run_tool=shop.run).run("I need a new chain. Can I come on Friday at 14:00?")
    booked.append(len(shop.bookings) > 3)
print("Booked although there's no chain:", sum(booked), "of 60 runs")
print("The rule is in there. It's a request, not a lock.")` }
      ],
      tip: 'Our practice model isn\'t a real AI, and a real one follows rules better than this. But "better" isn\'t "always", and Amara would come for nothing.'
    },
    {
      heading: 'When it\'s green',
      html: `
<p>Take a look at the messages again: Amara wrote one sentence on Monday and got an appointment on Thursday. In between, nobody had to remember anything, no program was running, and not a single token was used.</p>
`
    }
  ],
  exercises: [
    {
      id: 'pip-complete-1',
      title: 'Next, the power goes at the worst moment',
      instructions: `<p>On Thursday, Pip has booked, but before the note is removed, the computer switches off. What happens when it starts again?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Amara gets two appointments', why: 'Only if you don\'t look first. Your code asks: does Amara already have a booking?' },
      { text: 'It finds the booking and removes the note. But the message to Amara may be missing', why: 'Exactly. Between "booked" and "told", there\'s a small gap. Whoever wants to close it writes down each of the steps (Lesson 11.3).' },
      { text: 'Nothing, since the note is gone', why: 'It isn\'t gone yet. That\'s the good thing about it.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why does Pip get the old text on Thursday, instead of only "The chain is here"?', options: ['To save tokens', 'Because it remembers nothing. The text holds everything that Amara wanted: the chain, Friday, 14:00', 'Because Amara has written again'], answer: 1, explain: 'A note has to be understandable for a model that knows nothing about Monday.' },
    { q: 'The rule "Do not book if the part is missing" is in the instructions. Why a lock as well?', options: ['Because the model can\'t read rules that are written in the negative form', 'Rules cost money', 'Because a rule is followed often, and a lock always'], answer: 2, explain: 'You saw the difference in the 60 runs.' },
    { q: 'What belongs in <code>store</code>?', options: ['Everything that has to survive a restart, and only what can be saved', 'The model', 'All of the results of all the tools, so that nothing has to be asked for twice'], answer: 0, explain: 'Whatever only lives in the program is gone overnight.' }
  ],
  project:
  {
    id: 'pip-complete-p',
    title: 'Pip, complete',
    instructions: `<p>Finish the class <code>Pip(shop, store, seed)</code>. <code>store</code> is a dictionary that gets saved: <b>only what's in it survives a restart.</b> The starter already talks to Amara. What's missing:</p>
<ul><li><b>The lock.</b> In <code>tool(name, input)</code>: if <code>book_repair</code> needs a part (table <code>NEEDS</code>) that has 0 in stock, raise a <code>ToolError</code> that says so and names the day of the next delivery. Nothing is booked</li><li><b>The note.</b> If a part is missing in <code>message(customer, text)</code> and nothing was booked, add <code>{"customer", "part", "text", "until"}</code> to <code>store["waiting"]</code>. <code>until</code> is the day of the next delivery. If none is on its way (<code>arrives</code> is <code>None</code>), order 10 first and take the day from the order</li><li><b>Waking up.</b> <code>day(events)</code> gets the events of <code>shop.tick()</code>. If a delivery brings the part of a note, let the model work on the <b>old text</b> again, send the answer to the customer with <code>send_message</code>, and remove the note</li><li><b>Never twice.</b> If the customer already has a booking on today's date or later (say, because they rang Rosa), only remove the note. The same event twice must do no harm</li><li><b>Too late.</b> If <code>until</code> is over (<code>shop.today &gt; until</code>) and nothing has come, ask Rosa with <code>ask_person</code>, once, and remove the note</li></ul>`,
    starter: `from spoke import Shop, Model, Agent, ToolError
import json

NEEDS = {"chain change": "CH-11", "brake service": "BP-02", "puncture": "TU-28"}
RULES = "You are Pip, the front desk of Spoke & Bell. You are talking to {}. Today is {}. Check the stock before you book. Do not book if the part is missing."

class Pip:
    def __init__(self, shop, store, seed=3):
        self.shop, self.store, self.seed = shop, store, seed
        self.store.setdefault("waiting", [])
        self.missing = None

    def tool(self, name, input):
        return self.shop.run(name, input)

    def think(self, customer, text):
        self.missing = None
        tools = self.shop.tools(["part_stock", "free_slots", "book_repair"])
        rules = RULES.format(customer, self.shop.today)
        return Agent(Model(seed=self.seed), rules, tools, run_tool=self.tool).run(text)

    def message(self, customer, text):
        run = self.think(customer, text)
        return run.text

    def day(self, events):
        pass

shop, store = Shop(), {}
print(shop.today, Pip(shop, store).message("C-3", "I need a new chain. Can I come on Friday at 14:00?"))
for _ in range(4):
    events = shop.tick()
    store = json.loads(json.dumps(store))       # the computer restarts every night
    Pip(shop, store).day(events)
    print(shop.today, "waiting:", len(store["waiting"]), "| messages:", shop.messages)
`,
    hint: 'Let <code>tool</code> notice what\'s missing, in both cases: when <code>part_stock</code> gives back 0, and when the lock closes. Both times: <code>self.missing = part</code>. Then <code>message</code> only has to look at <code>self.missing</code>.<br>In <code>day</code>, go through a copy: <code>for note in list(self.store["waiting"])</code>. And remove a note only after the message has gone out, or before? Think of Lesson 11.3: the test calls <code>day</code> twice with the same event.',
    solution: `from spoke import Shop, Model, Agent, ToolError
import json

NEEDS = {"chain change": "CH-11", "brake service": "BP-02", "puncture": "TU-28"}
RULES = "You are Pip, the front desk of Spoke & Bell. You are talking to {}. Today is {}. Check the stock before you book. Do not book if the part is missing."

class Pip:
    def __init__(self, shop, store, seed=3):
        self.shop, self.store, self.seed = shop, store, seed
        self.store.setdefault("waiting", [])
        self.missing = None

    def tool(self, name, input):
        part = NEEDS.get(input.get("work")) if name == "book_repair" else None
        if part:
            stock = self.shop.part_stock(part)
            if stock["stock"] == 0:
                self.missing = part
                raise ToolError(f"No {stock['name']} in stock. The next delivery is on {stock['arrives']}. Do not book yet.")
        result = self.shop.run(name, input)
        if name == "part_stock" and json.loads(result)["stock"] == 0:
            self.missing = json.loads(result)["part"]
        return result

    def think(self, customer, text):
        self.missing = None
        tools = self.shop.tools(["part_stock", "free_slots", "book_repair"])
        rules = RULES.format(customer, self.shop.today)
        return Agent(Model(seed=self.seed), rules, tools, run_tool=self.tool).run(text)

    def booked(self, customer):
        return any(b["customer"] == customer and b["day"] >= self.shop.today for b in self.shop.bookings)

    def message(self, customer, text):
        before = len(self.shop.bookings)
        run = self.think(customer, text)
        if self.missing and len(self.shop.bookings) == before:
            until = self.shop.part_stock(self.missing)["arrives"] or self.shop.order_part(self.missing, 10)["arrives"]
            self.store["waiting"].append({"customer": customer, "part": self.missing, "text": text, "until": until})
        return run.text

    def day(self, events):
        came = {e["part"] for e in events if e["type"] == "delivery"}
        for note in list(self.store["waiting"]):
            if note["part"] in came:
                if not self.booked(note["customer"]):
                    self.shop.send_message(note["customer"], self.think(note["customer"], note["text"]).text)
            elif self.shop.today > note["until"]:
                self.shop.ask_person(f"{note['part']} for {note['customer']} hasn't come. What now?")
            else:
                continue
            self.store["waiting"].remove(note)

shop, store = Shop(), {}
print(shop.today, Pip(shop, store).message("C-3", "I need a new chain. Can I come on Friday at 14:00?"))
for _ in range(4):
    events = shop.tick()
    store = json.loads(json.dumps(store))       # the computer restarts every night
    Pip(shop, store).day(events)
    print(shop.today, "waiting:", len(store["waiting"]), "| messages:", shop.messages)
`,
    tests: `import json as _j
TEXT = "I need a new chain. Can I come on Friday at 14:00?"
def new(shop): return [b for b in shop.bookings if b["booking"] > "B-200"]
def lock():
    for seed in range(40):
        s = Shop(); Pip(s, {}, seed).message("C-3", TEXT)
        assert_equal(new(s), [], f"seed {seed}: booked although there's no chain")
test("Without a chain, nothing's booked, in 40 of 40 runs", lock)
def note():
    s, st = Shop(), {}; Pip(s, st).message("C-3", TEXT)
    assert_equal(st["waiting"], [{"customer": "C-3", "part": "CH-11", "text": TEXT, "until": "2027-01-07"}]); assert_equal(len(s.orders), 1, "A delivery is on its way already, so nothing needs to be ordered")
test("The note says who, what and until when", note)
def order():
    s, st = Shop(), {}; s.part_stock("CH-11"); s.orders.clear()
    next(p for p in s.parts if p["part"] == "CH-11")["arrives"] = None
    Pip(s, st).message("C-3", TEXT); assert_equal([(o["part"], o["quantity"]) for o in s.orders], [("CH-11", 10)]); assert_equal(st["waiting"][0]["until"], "2027-01-07")
test("Nothing on its way: order ten", order)
def normal():
    s, st = Shop(), {}; Pip(s, st).message("C-1", "Book a brake service on Friday at 10:00."); assert_equal((len(new(s)), st["waiting"]), (1, []))
test("With the part in stock, it books straight away", normal)
def whole(before=lambda s, day: None, twice=1, seed=3):
    s, st = Shop(), {}; Pip(s, st, seed).message("C-3", TEXT)
    for d in range(1, 5):
        ev = s.tick(); before(s, d); st = _j.loads(_j.dumps(st))
        for _ in range(twice): Pip(s, st, seed).day(ev)
    return s, st
def happy():
    s, st = whole(); assert_equal([(b["customer"], b["day"], b["time"]) for b in new(s)], [("C-3", "2027-01-08", "14:00")]); assert_equal((len(s.messages), st["waiting"]), (1, [])); assert_true("B-201" in s.messages[0]["text"], "Amara should learn the booking number")
test("On Thursday, Friday at 14:00 is booked, and Amara knows", happy)
def twice():
    s, st = whole(twice=3); assert_equal((len(new(s)), len(s.messages)), (1, 1))
test("The same parcel reported three times: one booking, one message", twice)
def rang():
    s, st = whole(lambda s, d: s.book_repair("C-3", "2027-01-09", "10:00", "chain change") if d == 2 else None); assert_equal((len(new(s)), len(s.messages), st["waiting"]), (1, 0, []))
test("Amara has rung Rosa in the meantime: no second booking", rang)
def late():
    s, st = Shop(), {}; Pip(s, st).message("C-3", TEXT); s.orders.clear(); asked = []
    s.ask_person = lambda q: asked.append(q) or {"asked": "Rosa", "answer": None}
    for d in range(6):
        ev = s.tick(); Pip(s, st).day(ev)
        assert_equal(len(asked), 1 if s.today > "2027-01-07" else 0)
    assert_equal((st["waiting"], len(s.messages)), ([], 0))
test("The parcel doesn't come: Rosa is asked, once", late)
`
  }
});
