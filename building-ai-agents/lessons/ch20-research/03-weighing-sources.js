window.LESSONS.push({
  id: 'weighing-sources',
  title: 'Weighing sources',
  summary: 'Age, origin, interest, disagreement.',
  sections: [
    {
      heading: 'Not every page counts the same',
      html: `
<p>Four questions for every source:</p>
<ol><li><b>Who's saying it, and what do they want?</b> The maker wants to sell. That doesn't make it wrong, but it isn't a proof</li><li><b>How do they know?</b> Measured, experienced, copied, claimed?</li><li><b>When?</b> A test from 2019 doesn't know the EverChain</li><li><b>Does it fit our case?</b> Dry road in the lab, or salt in January?</li></ol>
`
    },
    {
      heading: 'What if they contradict each other?',
      html: `
<p>The lab says 5,100 km, somebody in the forum 2,900. Weak agents take the average (4,000) or the one they read last. Good ones ask <b>why</b>: the lab tested on dry roads, the forum rider rode through winter with salt. Both are right!</p>
<p>So into the report goes not a number but the difference: "5,100 km on dry roads (test). In salty winters clearly less, a rider reports 2,900 (one single case)." With this, Rosa can do something.</p>
`,
      examples: [
        { caption: 'Weigh and compare', code: `SOURCES = [
    {"who": "maker", "km": 9000, "how": "claimed", "year": 2026, "sells": True},
    {"who": "lab test", "km": 5100, "how": "measured", "year": 2026, "sells": False},
    {"who": "forum rider", "km": 2900, "how": "experienced", "year": 2026, "sells": False},
    {"who": "blog", "km": 9000, "how": "copied", "year": 2026, "sells": False},
]
HOW = {"measured": 3, "experienced": 2, "claimed": 1, "copied": 0}

def weight(s, year=2027):
    return HOW[s["how"]] * (0.3 if s["sells"] else 1) * (1 if year - s["year"] <= 2 else 0.4)

for s in sorted(SOURCES, key=weight, reverse=True):
    print(f"{s['who']:12} {s['km']:6} km   weight {weight(s):.1f}")
print("simple average:", sum(s["km"] for s in SOURCES) // len(SOURCES), "km. Nobody has ever measured that.")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'weighing-sources-1',
      title: 'Agreement, or a reason',
      instructions: `<p>Write <code>summary(claims, spread=0.2)</code>. <code>claims</code> is a list of dictionaries with <code>value</code>, <code>weight</code>, <code>condition</code> (text). Leave out claims with the weight 0. Then:</p>
<ul><li>Nothing left: <code>{"kind": "nothing"}</code></li><li>The largest value is at most <code>spread</code> (as a share) above the smallest: <code>{"kind": "agree", "value": v}</code> with the value of the heaviest claim</li><li>They differ, and <b>all</b> have different conditions: <code>{"kind": "depends", "by": {condition: value, ...}}</code></li><li>otherwise <code>{"kind": "conflict", "values": [...]}</code>, sorted ascending</li></ul>`,
      starter: `def summary(claims, spread=0.2):
    return {"kind": "agree", "value": claims[0]["value"]}

print(summary([{"value": 5100, "weight": 3, "condition": "dry"}, {"value": 2900, "weight": 2, "condition": "salt"}]))
`,
      hint: '<code>max(values) &lt;= min(values) * (1 + spread)</code>. Different conditions: compare the length of a set.',
      solution: `def summary(claims, spread=0.2):
    claims = [c for c in claims if c["weight"]]
    if not claims:
        return {"kind": "nothing"}
    values = [c["value"] for c in claims]
    if max(values) <= min(values) * (1 + spread):
        return {"kind": "agree", "value": max(claims, key=lambda c: c["weight"])["value"]}
    if len({c["condition"] for c in claims}) == len(claims):
        return {"kind": "depends", "by": {c["condition"]: c["value"] for c in claims}}
    return {"kind": "conflict", "values": sorted(values)}

print(summary([{"value": 5100, "weight": 3, "condition": "dry"}, {"value": 2900, "weight": 2, "condition": "salt"}]))
`,
      tests: `C = lambda v, w=1, c="dry": {"value": v, "weight": w, "condition": c}
test("It depends", lambda: assert_equal(summary([C(5100, 3), C(2900, 2, "salt")]), {"kind": "depends", "by": {"dry": 5100, "salt": 2900}}))
test("Close together: the heaviest", lambda: assert_equal(summary([C(5000), C(5200, 3)]), {"kind": "agree", "value": 5200}))
test("The same condition, very different", lambda: assert_equal(summary([C(9000), C(5000, 3)]), {"kind": "conflict", "values": [5000, 9000]}))
test("Copied doesn't count", lambda: assert_equal((summary([C(9000, 0), C(5000)]), summary([C(9000, 0)])), ({"kind": "agree", "value": 5000}, {"kind": "nothing"})))
`
    }
  ],
  quiz: [
    { q: 'Lab: 5,100 km. Forum: 2,900 km. What goes into the report?', options: ['4,000 km', 'Only the lab\'s number, because it was measured under the best conditions', 'Both, with the reason for the difference: dry road, and winter with salt'], answer: 2, explain: 'Often the contradiction is the most interesting part.' },
    { q: 'A maker says its product lasts three times as long. How do you treat that?', options: ['As a claim, until somebody without an interest has measured it', 'As a lie', 'As a proof'], answer: 0, explain: 'Interest doesn\'t make it wrong, but it isn\'t a proof either.' },
    { q: 'When does an old source still count?', options: ['Never', 'When what it says doesn\'t age', 'Always'], answer: 1, explain: 'The rules of physics don\'t, prices and products do.' }
  ],
  project:
  {
    id: 'weighing-sources-p',
    title: 'Two that disagree',
    instructions: `<p>Find two sources that say different things about your question.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does each one say?', placeholder: '...', rows: 4 }, { label: '2. Who\'s saying it, and how do they know?', placeholder: '...', rows: 4 }, { label: '3. Why do they differ?', placeholder: '...', rows: 4 }, { label: '4. What sentence goes into the report?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t take the average'],
    model: `<p><b>1:</b> 600 litres a week; 180 litres a week.</p>
<p><b>2:</b> a barrel seller; the weather service's table times our roof.</p>
<p><b>3:</b> the seller takes a house roof of 100 m², our shed has 10.</p>
<p><b>4:</b> "About 180 litres in an average week in July, with our 10 m² roof."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
