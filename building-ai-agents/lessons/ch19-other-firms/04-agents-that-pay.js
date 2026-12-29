window.LESSONS.push({
  id: 'agents-that-pay',
  title: 'Agents that pay',
  summary: 'Proof of consent, limits, and open questions.',
  sections: [
    {
      heading: 'Who actually bought that?',
      html: `
<p>A person with a card in their hand is simple: they've pressed "Buy". When an agent buys, three questions come up that the payment system was never built for:</p>
<ol><li><b>Did the person want it?</b> Exactly this, at this price?</li><li><b>Is it really their agent</b>, or a stranger's?</li><li><b>Who pays if it goes wrong?</b> The person, the shop, the maker of the agent?</li></ol>
<p>An answer to the first two is a <b>signed consent</b>: a small document that says what has been agreed to, and that nobody can change afterwards.</p>
`
    },
    {
      heading: 'Which standards are there?',
      html: `
<p>Several, and it isn't clear yet which will win through (checked in December 2026):</p>
<ul><li><b>AP2</b> (Agent Payments Protocol), started by Google with many payment companies. At its heart are signed consents, which it calls <b>mandates</b>: one for the purchase and one for the payment. <b>Open</b> mandates contain only conditions ("up to $30 each, by 15 February"), <b>closed</b> ones a precise purchase</li><li><b>ACP</b> (Agentic Commerce Protocol) from OpenAI and Stripe, for buying inside a chat. Still marked as a beta</li><li><b>x402</b>: small amounts from program to program, using a web status code that lay idle for a long time: 402, "Payment Required"</li></ul>
<p>You don't need to know any of them in detail today. The idea behind them stays the same, and you can build it into your own agent straight away.</p>
`,
      examples: [
        { caption: 'A consent that can be checked', code: `import hashlib, hmac, json

ROSA_KEY = b"only rosa's phone has this"

def seal(consent):
    text = json.dumps(consent, sort_keys=True)
    return hmac.new(ROSA_KEY, text.encode(), hashlib.sha256).hexdigest()[:16]

consent = {"who": "Rosa", "what": "CH-11", "most_each": 27, "most_total": 1200, "shops": ["northwheel.example", "velo-direct.example"], "until": "2027-02-01", "times": 1}
stamp = seal(consent)

def may_buy(purchase, consent, stamp, used, today):
    if not hmac.compare_digest(stamp, seal(consent)):
        return "consent was changed"
    checks = {"wrong part": purchase["part"] == consent["what"], "too dear each": purchase["price"] <= consent["most_each"],
              "too dear in all": purchase["price"] * purchase["quantity"] <= consent["most_total"], "wrong shop": purchase["shop"] in consent["shops"],
              "expired": today <= consent["until"], "already used": used < consent["times"]}
    return next((name for name, ok in checks.items() if not ok), "yes")

buy = {"part": "CH-11", "price": 26, "quantity": 45, "shop": "northwheel.example"}
print("45 at $26:            ", may_buy(buy, consent, stamp, 0, "2027-01-05"))
print("50 at $26:            ", may_buy({**buy, "quantity": 50}, consent, stamp, 0, "2027-01-05"))
print("a second time:        ", may_buy(buy, consent, stamp, 1, "2027-01-05"))
print("limit raised by hand: ", may_buy({**buy, "quantity": 50}, {**consent, "most_total": 9999}, stamp, 0, "2027-01-05"))` }
      ]
    },
    {
      heading: 'Rules for an agent with a purse',
      html: `
<ul><li><b>A limit in the code</b>, or better still at the bank: a card of its own with $200 on it. Never the firm's main card</li><li><b>For one purpose, once, until a date.</b> Not "may buy"</li><li><b>The card number never gets into the context.</b> The payment service holds it, the agent has only a token</li><li><b>A receipt for everything</b>, and a way to give things back</li><li>For the first weeks: a person presses the button every time (Lesson 12.6)</li></ul>
`,
      tip: 'The third question, who pays in the end, isn\'t something that technology can answer. The rules differ from country to country, and much is still open. Ask before you let an agent spend other people\'s money.'
    }
  ],
  exercises: [
    {
      id: 'agents-that-pay-1',
      title: 'The purse',
      instructions: `<p>Write the class <code>Purse(limit_day, limit_each)</code>. <code>pay(shop, cents, key, day)</code> gives back:</p>
<ul><li>if the <code>key</code> has been used before: exactly the same answer as the first time, without paying again</li><li><code>"no: too much at once"</code> if <code>cents &gt; limit_each</code></li><li><code>"no: daily limit"</code> if the paid amounts of this day plus <code>cents</code> would exceed <code>limit_day</code></li><li>otherwise <code>"paid"</code></li></ul>
<p><code>spent(day)</code> gives back the sum paid on this day. Refusals are remembered under their key as well.</p>`,
      starter: `class Purse:
    def __init__(self, limit_day, limit_each):
        pass

    def pay(self, shop, cents, key, day):
        return "paid"

    def spent(self, day):
        return 0

p = Purse(20000, 10000)
print(p.pay("n", 9000, "k1", "Mon"), p.spent("Mon"))
`,
      hint: '<code>self.answers = {}</code> for the keys, <code>self.days = {}</code> for the sums.',
      solution: `class Purse:
    def __init__(self, limit_day, limit_each):
        self.limit_day, self.limit_each, self.answers, self.days = limit_day, limit_each, {}, {}

    def pay(self, shop, cents, key, day):
        if key not in self.answers:
            if cents > self.limit_each:
                self.answers[key] = "no: too much at once"
            elif self.spent(day) + cents > self.limit_day:
                self.answers[key] = "no: daily limit"
            else:
                self.days[day] = self.spent(day) + cents
                self.answers[key] = "paid"
        return self.answers[key]

    def spent(self, day):
        return self.days.get(day, 0)

p = Purse(20000, 10000)
print(p.pay("n", 9000, "k1", "Mon"), p.spent("Mon"))
`,
      tests: `def run():
    p = Purse(20000, 10000); r = [p.pay("n", 9000, "a", "Mon"), p.pay("n", 9000, "a", "Mon"), p.pay("n", 9000, "b", "Mon"), p.pay("n", 9000, "c", "Mon"), p.pay("n", 10001, "d", "Mon")]
    assert_equal(r, ["paid", "paid", "paid", "no: daily limit", "no: too much at once"]); assert_equal(p.spent("Mon"), 18000)
test("Limits, and no double payment", run)
def days():
    p = Purse(10000, 10000); p.pay("n", 10000, "a", "Mon"); assert_equal((p.pay("n", 10000, "b", "Tue"), p.spent("Tue"), p.spent("Wed")), ("paid", 10000, 0))
test("A new day", days)
def again():
    p = Purse(100, 100); p.pay("n", 100, "a", "Mon"); assert_equal((p.pay("n", 50, "b", "Mon"), p.pay("n", 50, "b", "Tue")), ("no: daily limit",) * 2)
test("The same key, the same answer", again)
`
    }
  ],
  quiz: [
    { q: 'What\'s an open mandate?', options: ['A blank cheque', 'A signed consent with conditions, but without the precise purchase', 'An unsigned consent'], answer: 1, explain: 'Within the conditions, the agent may choose. Outside, not.' },
    { q: 'Where does the card number belong?', options: ['Into the rules', 'Into the memory, so that the customer only has to type it in once', 'To the payment service. The agent only has a token'], answer: 2, explain: 'What isn\'t in the context can\'t get out.' },
    { q: 'Why should a purchase carry a key?', options: ['So that a repetition after a network failure doesn\'t pay twice', 'So that it\'s encrypted and nobody can read the amount on the way', 'For the tax'], answer: 0, explain: 'Exactly the same as with orders in Lesson 11.3.' }
  ],
  project:
  {
    id: 'agents-that-pay-p',
    title: 'A consent in plain words',
    instructions: `<p>Something that an agent might buy for you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What exactly, and at most how dear (each and in all)?', placeholder: '...', rows: 4 }, { label: '2. Where, until when, how many times?', placeholder: '...', rows: 4 }, { label: '3. What would have to happen for it to ask you after all?', placeholder: '...', rows: 4 }, { label: '4. How do you get your money back?', placeholder: '...', rows: 4 }],
    checklist: ['A stranger could decide with this text whether a purchase is covered'],
    model: `<p><b>1:</b> a garden hose, 50 metres, half an inch, at most $40 with delivery.</p>
<p><b>2:</b> from the two garden centres we know, until 1 March, once.</p>
<p><b>3:</b> if it's a different length, or used.</p>
<p><b>4:</b> only from shops with 30 days' return.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
