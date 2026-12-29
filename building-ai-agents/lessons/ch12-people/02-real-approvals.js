window.LESSONS.push({
  id: 'real-approvals',
  title: 'Approvals people really read',
  summary: 'The exact action, its reason and its effect.',
  sections: [
    {
      heading: '"Allow? Yes / No"',
      html: `
<p>In the first week, Rosa read every request. In the third week, Rosa pressed "Yes" while making coffee. That's not carelessness: it was the 200th question, and 199 of them were fine. An approval that nobody reads is worse than none, because everybody <b>believes</b> somebody has checked.</p>
<p>Two things help: ask <b>less often</b> (Lesson 12.1), and ask <b>so that one glance is enough</b>.</p>
`
    },
    {
      heading: 'What belongs on the screen',
      html: `
<ol><li><b>The exact action</b>, not a description of it: "Order 100 × CH-11, $2800, Northwheel". Built by the <b>code</b> from the real call, never written by the model. Otherwise it could say one thing and do another</li><li><b>The reason</b>, in one sentence</li><li><b>The effect</b>: what's different afterwards, and can it be undone?</li><li><b>What's unusual</b>: "Ten times as much as usual"</li><li><b>Three buttons</b>: yes, no, change</li></ol>
<p>Ten chain changes, a hundred chains. On this screen, you see it at first glance.</p>
`,
      examples: [
        { caption: 'Build the screen from the call', code: `from spoke import Shop

shop = Shop()
USUAL = {"order_part": 10}

def screen(call, reason):
    p = shop.part_stock(call["input"]["part"])
    n = call["input"]["quantity"]
    lines = [f"ORDER {n} x {p['name']} ({p['part']}) for \${n * p['price']}",
             f"Reason: {reason}",
             f"After that: {p['stock']} + {n} in stock. Can be cancelled until 18:00."]
    if n >= 3 * USUAL["order_part"]:
        lines.append(f"UNUSUAL: {n / USUAL['order_part']:.0f} times the usual quantity")
    return "\\n".join(lines + ["[ Yes ]  [ No ]  [ Change ]"])

print(screen({"name": "order_part", "input": {"part": "CH-11", "quantity": 100}}, "10 chain changes booked for next week"))` }
      ]
    },
    {
      heading: 'A yes is for exactly this',
      html: `
<p>Between the question and the yes, an hour may pass. If the call has changed in the meantime (a different quantity, a different price), the yes doesn't apply any more. So the harness <b>ties the yes to the exact call</b>: name and inputs, unchanged. And it runs out after a while.</p>
`
    }
  ],
  exercises: [
    {
      id: 'real-approvals-1',
      title: 'A yes that can\'t be stretched',
      instructions: `<p>Write the class <code>Approvals(minutes=60)</code>:</p>
<ul><li><code>ask(call, now)</code>: remembers the call and gives back a number, starting with 1</li><li><code>answer(number, yes)</code>: enters the answer</li><li><code>may_run(call, number, now)</code>: <code>True</code> only if the answer to this number is yes, <code>call</code> is <b>exactly</b> the same as when asked, no more than <code>minutes</code> minutes have passed since the question, and the approval <b>hasn't been used yet</b>. A <code>True</code> uses it up</li></ul>`,
      starter: `class Approvals:
    def __init__(self, minutes=60):
        self.minutes = minutes

    def ask(self, call, now):
        return 1

    def answer(self, number, yes):
        pass

    def may_run(self, call, number, now):
        return True

a = Approvals()
c = {"name": "order_part", "input": {"part": "CH-11", "quantity": 10}}
n = a.ask(c, now=0)
a.answer(n, True)
print(a.may_run(c, n, now=5), a.may_run(c, n, now=6))
`,
      hint: 'Keep a copy of the call, for example with <code>json.dumps(call, sort_keys=True)</code>. Otherwise a later change to the dictionary would change your memory of it as well.',
      solution: `import json

class Approvals:
    def __init__(self, minutes=60):
        self.minutes, self.items = minutes, []

    def ask(self, call, now):
        self.items.append({"call": json.dumps(call, sort_keys=True), "at": now, "yes": None})
        return len(self.items)

    def answer(self, number, yes):
        self.items[number - 1]["yes"] = yes

    def may_run(self, call, number, now):
        if not 1 <= number <= len(self.items):
            return False
        i = self.items[number - 1]
        ok = i["yes"] is True and i["call"] == json.dumps(call, sort_keys=True) and now - i["at"] <= self.minutes
        if ok:
            i["yes"] = "used"
        return ok

a = Approvals()
c = {"name": "order_part", "input": {"part": "CH-11", "quantity": 10}}
n = a.ask(c, now=0)
a.answer(n, True)
print(a.may_run(c, n, now=5), a.may_run(c, n, now=6))
`,
      tests: `def go(yes=True, now=5, change=False, times=1):
    a, c = Approvals(), {"name": "order_part", "input": {"quantity": 10}}
    n = a.ask(c, 0)
    if yes is not None: a.answer(n, yes)
    if change: c["input"]["quantity"] = 100
    return [a.may_run(c, n, now) for _ in range(times)]
test("A yes counts once", lambda: assert_equal(go(times=2), [True, False]))
test("A no is a no, and no answer too", lambda: assert_equal(go(yes=False) + go(yes=None), [False, False]))
test("10 has become 100", lambda: assert_equal(go(change=True), [False]))
test("Expired", lambda: assert_equal(go(now=61) + go(now=60), [False, True]))
test("An unknown number", lambda: assert_equal(Approvals().may_run({}, 7, 0), False))
`
    }
  ],
  quiz: [
    { q: 'Why does the code write the first line of the screen?', options: ['The model can\'t format text for screens and often forgets the line breaks', 'It shows the real call. The model could describe it differently from what it does', 'To save tokens'], answer: 1, explain: 'What you read must be what happens.' },
    { q: 'Rosa has said yes to 10 chains. The agent now wants to order 12. What applies?', options: ['The yes counts, it\'s nearly the same', 'Round it', 'The yes no longer applies, ask again'], answer: 2, explain: 'A yes is for exactly one action.' },
    { q: 'In the third week, nobody reads the requests any more. What helps most?', options: ['Ask less often, and make unusual things visible', 'Bigger letters and a red frame around each request, so that it catches the eye', 'Ask twice'], answer: 0, explain: 'Attention is limited. Spend it on what matters.' }
  ],
  project:
  {
    id: 'real-approvals-p',
    title: 'Your approval screen',
    instructions: `<p>Take an action from the box "ask first".</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The exact action, with numbers', placeholder: '...', rows: 4 }, { label: '2. The reason, one sentence', placeholder: '...', rows: 4 }, { label: '3. What\'s different afterwards? Until when can it be undone?', placeholder: '...', rows: 4 }, { label: '4. What would be unusual, and how does the code notice it?', placeholder: '...', rows: 4 }, { label: '5. Who\'s asked, and what if nobody answers within a day?', placeholder: '...', rows: 4 }],
    checklist: ['One glance is enough', 'The first line comes from the code, not from the model'],
    model: `<p><b>1:</b> "MAIL to 60 members: Water off on Saturday 8:00 to 12:00".</p>
<p><b>2:</b> "The water company has announced work (letter of 3 May)."</p>
<p><b>3:</b> 60 people read it. It can't be taken back.</p>
<p><b>4:</b> more than 10 recipients, or a second mail within a week.</p>
<p><b>5:</b> Karin. After a day, a reminder. Without a yes, the mail isn't sent.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
