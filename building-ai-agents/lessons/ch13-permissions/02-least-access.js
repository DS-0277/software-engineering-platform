window.LESSONS.push({
  id: 'least-access',
  title: 'The smallest access',
  summary: 'Narrow, short-lived rights.',
  sections: [
    {
      heading: 'As if it had already gone wrong',
      html: `
<p>Security people ask a gloomy question: "Assume somebody has talked the agent into doing whatever they like. What can they do now?" The answer is exactly what you've given it rights for. Nothing more, and nothing less.</p>
<p>So: give it as little as possible. In four directions:</p>
<ul><li><b>What</b>: reading instead of writing, one table instead of the database</li><li><b>Whose</b>: this customer, not all</li><li><b>How much</b>: 10 pieces, $100, 20 messages an hour</li><li><b>How long</b>: 15 minutes, not forever</li></ul>
`
    },
    {
      heading: '"It might need it one day"',
      html: `
<p>That's how big key rings come about. Turn it round: <b>begin with nothing</b>, let the agent work, and look at which refusals were justified. After a week, you know what it really needs. And once a month, look at the list: what hasn't been used for four weeks is taken away.</p>
<p>Three out of eight rights weren't used even once. Two of them (<code>delete:customers</code>, <code>write:prices</code>) would've been the worst ones in the wrong hands.</p>
`,
      examples: [
        { caption: 'What was given, what was used', code: `from collections import Counter

GIVEN = {"read:jobs", "read:stock", "write:bookings", "write:orders", "send:message", "read:invoices", "delete:customers", "write:prices"}
LOG = ["read:jobs"] * 412 + ["read:stock"] * 230 + ["write:bookings"] * 96 + ["send:message"] * 61 + ["write:orders"] * 7

used = Counter(LOG)
for right in sorted(GIVEN, key=lambda r: -used[r]):
    print(f"{right:18} {used[right]:4}  {'keep' if used[right] else 'TAKE AWAY'}")` }
      ]
    },
    {
      heading: 'Short-lived is better than secret',
      html: `
<p>A key that's valid forever will be found one day: in a record, in an old copy, in a screenshot. A key that's worth nothing after 15 minutes doesn't have to be guarded so anxiously. So the code fetches a <b>fresh pass for each run</b>, with exactly the rights of this task.</p>
`
    }
  ],
  exercises: [
    {
      id: 'least-access-1',
      title: 'A pass with limits',
      instructions: `<p>Write the class <code>Pass(rights, until, limits=None)</code>. <code>limits</code> is a dictionary from right to the greatest number of uses. The method <code>use(right, now)</code> gives back <code>"ok"</code> and counts the use, or a reason:</p>
<ul><li><code>now &gt;= until</code>: <code>"expired"</code></li><li>right not included: <code>"not included"</code></li><li>the limit has been reached: <code>"used up"</code></li></ul>
<p>Check in this order. Refused attempts don't count. Rights without a limit can be used as often as you like.</p>`,
      starter: `class Pass:
    def __init__(self, rights, until, limits=None):
        self.rights, self.until = rights, until

    def use(self, right, now):
        return "ok"

p = Pass({"send:message"}, until=15, limits={"send:message": 2})
print([p.use("send:message", n) for n in (1, 2, 3)], p.use("write:prices", 4), p.use("send:message", 15))
`,
      hint: 'Count in a dictionary: <code>self.used[right] = self.used.get(right, 0) + 1</code>.',
      solution: `class Pass:
    def __init__(self, rights, until, limits=None):
        self.rights, self.until, self.limits, self.used = set(rights), until, limits or {}, {}

    def use(self, right, now):
        if now >= self.until:
            return "expired"
        if right not in self.rights:
            return "not included"
        n = self.used.get(right, 0)
        if n >= self.limits.get(right, float("inf")):
            return "used up"
        self.used[right] = n + 1
        return "ok"

p = Pass({"send:message"}, until=15, limits={"send:message": 2})
print([p.use("send:message", n) for n in (1, 2, 3)], p.use("write:prices", 4), p.use("send:message", 15))
`,
      tests: `def go(*uses, **k):
    p = Pass({"a", "b"}, 15, k.get("limits")); return [p.use(r, n) for r, n in uses]
test("In time and included", lambda: assert_equal(go(("a", 0), ("b", 14)), ["ok", "ok"]))
test("Expired", lambda: assert_equal(go(("a", 15)), ["expired"]))
test("Not included", lambda: assert_equal(go(("c", 1)), ["not included"]))
test("Limit only for a", lambda: assert_equal(go(("a", 1), ("a", 2), ("b", 3), ("b", 4), limits={"a": 1}), ["ok", "used up", "ok", "ok"]))
test("Not allowed at all is a limit too", lambda: assert_equal(go(("a", 1), limits={"a": 0}), ["used up"]))
`
    }
  ],
  quiz: [
    { q: 'Which question helps when granting rights?', options: ['What might it need one day?', 'If somebody misuses the agent, what can they do with it?', 'What do others have?'], answer: 1, explain: 'Assume it has already gone wrong.' },
    { q: 'A right hasn\'t been used for four weeks. What do you do?', options: ['Take it away', 'Leave it, it doesn\'t bother anybody', 'Give two more'], answer: 0, explain: 'In the wrong hands, it bothers a lot.' },
    { q: 'Why passes for 15 minutes?', options: ['To annoy the agent', 'Because they\'re cheaper than passes that are valid for a whole month', 'So that a stolen one is worth nothing soon'], answer: 2, explain: 'Short-lived beats well hidden.' }
  ],
  project:
  {
    id: 'least-access-p',
    title: 'Your key ring',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Every right your agent has at the moment', placeholder: '...', rows: 4 }, { label: '2. Which of them did it use last week?', placeholder: '...', rows: 4 }, { label: '3. The worst thing somebody could do with the rest', placeholder: '...', rows: 4 }, { label: '4. For one right: what, whose, how much, how long?', placeholder: '...', rows: 4 }],
    checklist: ['What isn\'t used is taken away'],
    model: `<p><b>1:</b> read rules, read plots, write wishes, send mail, read the list of contributions.</p>
<p><b>2:</b> all but the last one.</p>
<p><b>3:</b> find out who's behind with paying.</p>
<p><b>4:</b> send mail: only to the member who's asking, at most 3 a day, the pass is valid for 10 minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
