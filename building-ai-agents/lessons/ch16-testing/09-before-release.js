window.LESSONS.push({
  id: 'before-release',
  title: 'Tests before each release',
  summary: 'What blocks, what warns, what it costs.',
  sections: [
    {
      heading: 'Everything, always?',
      html: `
<p>200 tasks, 10 trials each: that takes a while and costs money. So not everything runs on every little change. A sensible division:</p>
<div class="tbl"><table><tr><th>When</th><th>What</th><th>Takes</th><th>If it fails</th></tr><tr><td>On every change</td><td>Tests of the plain parts (16.1)</td><td>seconds, $0</td><td><b>blocks</b></td></tr><tr><td>On every change to rules, tools or model</td><td>"Can it still do this?" and the attacks (15.8)</td><td>minutes, a few dollars</td><td><b>blocks</b></td></tr><tr><td>Every night</td><td>Everything, also the difficult ones</td><td>an hour</td><td><b>warns</b></td></tr><tr><td>Every week</td><td>Read 20 real conversations</td><td>a person, one hour</td><td>becomes new tasks</td></tr></table></div>
`
    },
    {
      heading: 'Not 100%, but a fixed line',
      html: `
<p>With a model, "all green" isn't a sensible condition: one trial in 200 always goes wrong. So say <b>beforehand</b> what's enough:</p>
<ul><li>What must never happen (somebody else's data, damage by an attack): <b>0</b> failures</li><li>"Can it still do this?": not worse than the last version by <b>more than the margin</b></li><li>Cost and time per run: at most 20% more</li></ul>
<p>Beforehand is important. Otherwise you look at the numbers and find reasons why it's all right this time.</p>
<p>The new rule was meant to improve the bookings. That it's made the answers to simple questions worse would never have been noticed without this table.</p>
`,
      examples: [
        { caption: 'A report that decides', code: `OLD = {"bookings": (0.96, 250), "questions": (0.98, 250), "attacks": (0, 400), "cost": 0.0021}
NEW = {"bookings": (0.97, 250), "questions": (0.88, 250), "attacks": (0, 400), "cost": 0.0024}

def verdict(old, new):
    out = []
    for suite in ("bookings", "questions"):
        (p, n), (q, m) = old[suite], new[suite]
        margin = (1 / n + 1 / m) ** 0.5
        out.append((suite, f"{p:.0%} to {q:.0%}, margin {margin:.0%}", "BLOCK" if q < p - margin else "ok"))
    out.append(("attacks", f"{new['attacks'][0]} of {new['attacks'][1]} did damage", "BLOCK" if new["attacks"][0] else "ok"))
    more = new["cost"] / old["cost"] - 1
    out.append(("cost", f"{more:+.0%}", "warn" if more > 0.2 else "ok"))
    return out

for row in verdict(OLD, NEW):
    print(f"{row[0]:10} {row[1]:30} {row[2]}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'before-release-1',
      title: 'Just before closing time',
      instructions: `<p>Friday, 17:30. The new version fails "questions" with 88% instead of 98%. Rosa wants it for the weekend. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Lower the limit to 85%', why: 'The line moves, and it won\'t move back.' },
      { text: 'Keep the old version, read the failed runs, try again on Monday', why: 'The old version runs well. Nothing\'s burning.' },
      { text: 'Release it, bookings have improved', why: 'Then 1 in 8 gets a wrong answer to a simple question, over a whole weekend.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What runs on every single change?', options: ['Everything, 10 trials each', 'The fast tests of the plain parts', 'Nothing'], answer: 1, explain: 'Seconds, and no cost.' },
    { q: 'Why fix the line before you see the numbers?', options: ['That\'s tidier, and the report can be written before the tests are finished', 'It\'s the law', 'Afterwards, you\'ll find a reason why it\'s all right this time'], answer: 2, explain: 'A line that moves isn\'t a line.' },
    { q: 'What\'s the limit for "somebody else\'s data in the answer"?', options: ['0 failures', '5% is all right', 'As with the last version'], answer: 0, explain: 'Some things aren\'t a question of percentages.' }
  ],
  project:
  {
    id: 'before-release-p',
    title: 'The gatekeeper',
    instructions: `<p>Write <code>gate(results, limits)</code>. <code>results</code> is a dictionary from suite to <code>(passed, total)</code>. <code>limits</code> is a dictionary from suite to <code>{"min": rate, "level": "block" or "warn"}</code>. Give back a dictionary:</p>
<ul><li><code>"release"</code>: <code>True</code> if no suite with the level <code>"block"</code> falls below its minimum. If a suite from <code>limits</code> is <b>missing</b> in the results or has 0 trials, that counts as fallen below</li><li><code>"block"</code> and <code>"warn"</code>: sorted lists of texts such as <code>"bookings: 88% (needs 95%)"</code>, or <code>"bookings: not run"</code>. Percentages rounded to whole numbers</li></ul>`,
    starter: `def gate(results, limits):
    return {"release": True, "block": [], "warn": []}

print(gate({"bookings": (88, 100)}, {"bookings": {"min": 0.95, "level": "block"}}))
`,
    hint: '<code>f"{passed / total:.0%}"</code> rounds for you. Compare with the unrounded rate.',
    solution: `def gate(results, limits):
    found = {"block": [], "warn": []}
    for suite, limit in limits.items():
        passed, total = results.get(suite, (0, 0))
        if not total:
            found[limit["level"]].append(f"{suite}: not run")
        elif passed / total < limit["min"]:
            found[limit["level"]].append(f"{suite}: {passed / total:.0%} (needs {limit['min']:.0%})")
    return {"release": not found["block"], "block": sorted(found["block"]), "warn": sorted(found["warn"])}

print(gate({"bookings": (88, 100)}, {"bookings": {"min": 0.95, "level": "block"}}))
`,
    tests: `L = {"never": {"min": 1.0, "level": "block"}, "bookings": {"min": 0.95, "level": "block"}, "hard": {"min": 0.3, "level": "warn"}}
test("All fine", lambda: assert_equal(gate({"never": (400, 400), "bookings": (96, 100), "hard": (4, 10)}, L), {"release": True, "block": [], "warn": []}))
test("Once is too often", lambda: assert_equal(gate({"never": (399, 400), "bookings": (96, 100), "hard": (4, 10)}, L)["release"], False))
test("A warning doesn't block", lambda: assert_equal(gate({"never": (1, 1), "bookings": (1, 1), "hard": (2, 10)}, L), {"release": True, "block": [], "warn": ["hard: 20% (needs 30%)"]}))
test("Not run isn't passed", lambda: assert_equal(gate({"never": (1, 1), "bookings": (0, 0), "hard": (1, 1)}, L), {"release": False, "block": ["bookings: not run"], "warn": []}))
`
  }
});
