window.LESSONS.push({
  id: 'what-to-watch',
  title: 'What to watch',
  summary: 'Success, handovers, cost, strange actions.',
  sections: [
    {
      heading: 'No error, and still wrong',
      html: `
<p>Ordinary programs shout when something breaks. Agents don't. The website's green, all the calls give back 200, and since Tuesday, Pip has been telling everybody that the workshop closes at 16:00.</p>
<p>So you don't only watch the machine, but the <b>work</b>:</p>
<div class="tbl"><table><tr><th>What</th><th>Why</th><th>Watch out if</th></tr><tr><td><b>Finished jobs</b></td><td>The only number that counts</td><td>under the usual range</td></tr><tr><td><b>Handed to a person</b></td><td>Rises before success falls</td><td>suddenly more, <b>or</b> suddenly fewer</td></tr><tr><td><b>Steps per run</b></td><td>Shows trouble with tools</td><td>the slowest tenth gets longer</td></tr><tr><td><b>Cost per finished job</b></td><td>Loops, a broken cache</td><td>twice as high</td></tr><tr><td><b>Asked again within a day</b></td><td>"Solved" that wasn't solved</td><td>more than usual</td></tr><tr><td><b>Rare actions</b></td><td>Cancelling, refunding, sending</td><td>more than ever before</td></tr></table></div>
`
    },
    {
      heading: 'Three kinds of alarm',
      html: `
<ul><li><b>Wake somebody up</b>: money or data is leaving, or nothing works at all. Rare, and always real</li><li><b>Tomorrow morning</b>: something's drifting</li><li><b>Only in the Monday report</b>: everything else</li></ul>
<p>If the alarm goes off every night, somebody switches it off. Then it's silent on the night that matters.</p>
`
    },
    {
      heading: 'And read every day',
      html: `
<p>No number replaces that: <b>read ten runs a day</b>, five of them at random, five that were strange. It takes 15 minutes, and most of what you'll improve in the first weeks comes from there. That's Lesson 17.1 as a habit.</p>
`,
      examples: [
        { caption: 'Which ten do you read?', code: `import random

random.seed(8)
RUNS = [{"id": f"R-{i}", "steps": random.choice([3, 4, 4, 5, 5, 6, 14]), "handed": random.random() < 0.1, "asked_again": random.random() < 0.08, "undone": random.random() < 0.03} for i in range(100, 220)]

def strange(r):
    return 3 * r["undone"] + 2 * r["asked_again"] + (r["steps"] > 10) + r["handed"]

odd = sorted(RUNS, key=lambda r: -strange(r))[:5]
chance = random.sample([r for r in RUNS if r not in odd], 5)
for title, runs in (("strange", odd), ("by chance", chance)):
    print(title)
    for r in runs:
        print("  ", r["id"], [k for k in ("undone", "asked_again", "handed") if r[k]] + ([f"{r['steps']} steps"] if r["steps"] > 10 else []))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'what-to-watch-1',
      title: 'Who gets woken?',
      instructions: `<p>Write <code>alarms(today, usual, rules)</code>. <code>today</code> goes from name to number, <code>usual</code> from name to <code>(low, high)</code>. <code>rules</code> goes from name to <code>"wake"</code>, <code>"morning"</code> or <code>"report"</code>. For each name in <code>today</code> that's <b>outside</b> its usual range, there's an alarm. Give back a dictionary with the three keys <code>"wake"</code>, <code>"morning"</code>, <code>"report"</code>, each with a sorted list of texts such as <code>"handed 31 (usually 5 to 12)"</code>. Names without a rule go into <code>"report"</code>, names without a usual range as well, with the text <code>"new: name 3"</code>.</p>`,
      starter: `def alarms(today, usual, rules):
    return {"wake": [f"{k} {v}" for k, v in today.items()], "morning": [], "report": []}

print(alarms({"refunds": 9, "handed": 8}, {"refunds": (0, 2), "handed": (5, 12)}, {"refunds": "wake", "handed": "morning"}))
`,
      hint: '<code>out[rules.get(name, "report")].append(...)</code>.',
      solution: `def alarms(today, usual, rules):
    out = {"wake": [], "morning": [], "report": []}
    for name, value in today.items():
        if name not in usual:
            out["report"].append(f"new: {name} {value}")
            continue
        low, high = usual[name]
        if not low <= value <= high:
            out[rules.get(name, "report")].append(f"{name} {value} (usually {low} to {high})")
    return {k: sorted(v) for k, v in out.items()}

print(alarms({"refunds": 9, "handed": 8}, {"refunds": (0, 2), "handed": (5, 12)}, {"refunds": "wake", "handed": "morning"}))
`,
      tests: `U, RU = {"refunds": (0, 2), "handed": (5, 12), "cost": (1, 3)}, {"refunds": "wake", "handed": "morning"}
test("All as usual", lambda: assert_equal(alarms({"refunds": 2, "handed": 5}, U, RU), {"wake": [], "morning": [], "report": []}))
test("Each to its place", lambda: assert_equal(alarms({"refunds": 9, "handed": 31, "cost": 7}, U, RU), {"wake": ["refunds 9 (usually 0 to 2)"], "morning": ["handed 31 (usually 5 to 12)"], "report": ["cost 7 (usually 1 to 3)"]}))
test("Too few is strange as well", lambda: assert_equal(alarms({"handed": 0}, U, RU)["morning"], ["handed 0 (usually 5 to 12)"]))
test("Something new", lambda: assert_equal(alarms({"voice": 3}, U, RU)["report"], ["new: voice 3"]))
`
    }
  ],
  quiz: [
    { q: 'Fewer cases than ever are handed to people. Good news?', options: ['Always, because fewer handovers mean that the agent has learned something', 'Look at it: perhaps Pip no longer notices when it\'s stuck', 'Never'], answer: 1, explain: 'Too little is as strange as too much.' },
    { q: 'The alarm goes off every night because of trifles. What happens?', options: ['Somebody switches it off, and then it\'s silent when it matters', 'Everybody stays alert, because they get practice at reacting quickly', 'The trifles stop'], answer: 0, explain: 'Only wake people for what can\'t wait.' },
    { q: 'What does no number replace?', options: ['A bigger screen', 'A second dashboard that shows whether the numbers on the first are right', 'Reading real runs, a few every day'], answer: 2, explain: 'Fifteen minutes a day.' }
  ],
  project:
  {
    id: 'what-to-watch-p',
    title: 'Your five numbers',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which number means "the work was done"?', placeholder: '...', rows: 4 }, { label: '2. Which one shows early that something\'s drifting?', placeholder: '...', rows: 4 }, { label: '3. For what do you want to be woken?', placeholder: '...', rows: 4 }, { label: '4. When do you read your ten runs?', placeholder: '...', rows: 4 }],
    checklist: ['For each number I know what\'s usual'],
    model: `<p><b>1:</b> plots with a confirmed reading.</p>
<p><b>2:</b> photos that go to Karin.</p>
<p><b>3:</b> if the agent changes more than 60 readings in a day.</p>
<p><b>4:</b> on the first and second of the month, with coffee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
