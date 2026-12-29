window.LESSONS.push({
  id: 'between-agents',
  title: 'Faults between agents',
  summary: 'Lost facts, blind trust, endless talk.',
  sections: [
    {
      heading: 'Every one was good, and the result\'s bad',
      html: `
<p>In a team, there's a new kind of fault: every single run looks fine, and the fault's <b>in between</b>. Researchers have read over 1,600 records of teams from seven well-known frameworks. Between 41% and 87% of the tasks failed, depending on the framework. The causes, roughly:</p>
<ul><li><b>Just under half: how it was set up.</b> Unclear task, unclear roles, steps done twice, nobody knows when it's over</li><li><b>About a third: between the agents.</b> Not asked back, wandered off the subject, kept something to itself, said one thing and did another</li><li><b>About a quarter: the checking.</b> Finished too soon, checked badly or not at all</li></ul>
<p>(The MAST study from 2025, checked in December 2026.) So: hardly any of it is "the model's too stupid". Most of it would also happen to a team of people without a plan.</p>
`
    },
    {
      heading: 'Against each one, a small means',
      html: `
<div class="tbl"><table><tr><th>Gap</th><th>Means</th></tr><tr><td>Lost facts</td><td>Rosa's original words go along with the brief, not only the retelling</td></tr><tr><td>Blind trust</td><td>Every report has the fields <code>source</code> and <code>sure</code> (yes, no). The lead must do something about "no"</td></tr><tr><td>Endless talk</td><td>Agents don't chat. One brief, one report, over. And a limit</td></tr><tr><td>Quiet changes</td><td>The report says what was <b>asked</b> and what was <b>done</b>. Code compares</td></tr><tr><td>Dangerous texts</td><td>What one agent has read on a strange page is still strange when it comes from a colleague (Lesson 15.7)</td></tr></table></div>
<p>We assumed that 93% of the facts survive each retelling. That sounds a lot. After three handovers, all six are still there in only about a quarter of cases.</p>
`,
      examples: [
        { caption: 'What survives three handovers?', code: `import random
from spoke import bars

FACTS = ["40 pieces", "CH-11", "by 15 February", "at most $26", "Rosa decides", "Velo Direct was late once"]

def retell(facts, keep, rng):
    return [f for f in facts if rng.random() < keep]

def survive(with_original, rounds=2000):
    rng, whole = random.Random(1), 0
    for _ in range(rounds):
        facts = FACTS
        for _ in range(3):
            facts = FACTS if with_original else retell(facts, 0.93, rng)
        whole += len(facts) == len(FACTS)
    return whole / rounds

bars({"each one retells": survive(False), "the original goes along": survive(True)}, "all six facts still there after three handovers")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'between-agents-1',
      title: 'Asked and done',
      instructions: `<p>Write <code>compare(asked, report)</code>. <code>asked</code> is a dictionary with fields (such as <code>customer</code>, <code>day</code>, <code>work</code>). <code>report</code> has the fields <code>done</code> (dictionary), <code>sure</code> (true or false) and <code>source</code>. Give back a list of texts in this order: for each field in <code>asked</code>, in its order: <code>"day: asked 2027-01-08, done 2027-01-07"</code> if it differs, or <code>"day: not reported"</code> if it's missing in <code>done</code>; then <code>"not sure"</code> if <code>sure</code> isn't <code>True</code>; then <code>"no source"</code> if <code>source</code> is empty or missing.</p>`,
      starter: `def compare(asked, report):
    return []

print(compare({"day": "2027-01-08"}, {"done": {"day": "2027-01-07"}, "sure": True, "source": "calendar"}))
`,
      hint: '<code>report.get("sure") is not True</code>',
      solution: `def compare(asked, report):
    out, done = [], report.get("done", {})
    for field, value in asked.items():
        if field not in done:
            out.append(f"{field}: not reported")
        elif done[field] != value:
            out.append(f"{field}: asked {value}, done {done[field]}")
    if report.get("sure") is not True:
        out.append("not sure")
    if not report.get("source"):
        out.append("no source")
    return out

print(compare({"day": "2027-01-08"}, {"done": {"day": "2027-01-07"}, "sure": True, "source": "calendar"}))
`,
      tests: `A = {"customer": "C-1", "day": "2027-01-08"}
test("Exactly what was asked", lambda: assert_equal(compare(A, {"done": dict(A), "sure": True, "source": "B-201"}), []))
test("A quiet change", lambda: assert_equal(compare(A, {"done": {**A, "day": "2027-01-07"}, "sure": True, "source": "B-201"}), ["day: asked 2027-01-08, done 2027-01-07"]))
test("Several gaps", lambda: assert_equal(compare(A, {"done": {"customer": "C-1"}, "sure": False}), ["day: not reported", "not sure", "no source"]))
test("'Maybe' isn't sure", lambda: assert_equal(compare({}, {"done": {}, "sure": "maybe", "source": "x"}), ["not sure"]))
`
    }
  ],
  quiz: [
    { q: 'Every agent did its part properly, and the result\'s wrong. Where do you look?', options: ['At the handovers', 'At the last agent', 'At the model'], answer: 0, explain: 'What one of them meant and what the other received are two things.' },
    { q: 'A helper reports "$2.80, not quite sure". What does the lead do?', options: ['Pass on "$2.80", because the lead isn\'t responsible for the details', 'Check it or ask, and pass the doubt on', 'Get a new helper'], answer: 1, explain: 'Otherwise a guess turns into a fact.' },
    { q: 'How do you prevent endless politeness?', options: ['With ruder agents', 'With longer rules', 'One brief, one report, over. And a limit'], answer: 2, explain: 'Agents don\'t need to say thank you.' }
  ],
  project:
  {
    id: 'between-agents-p',
    title: 'A gap you know',
    instructions: `<p>Think of a team (of people or agents) in which something got lost.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was it, and between whom?', placeholder: '...', rows: 4 }, { label: '2. Which of the four gaps?', placeholder: '...', rows: 4 }, { label: '3. Which small means would have helped?', placeholder: '...', rows: 4 }],
    checklist: ['I\'m looking for the gap, not for somebody to blame'],
    model: `<p><b>1:</b> Omar told Mina "about 20 people", Mina told the bakery "20".</p>
<p><b>2:</b> a guess became a fact. 34 came.</p>
<p><b>3:</b> pass on Omar's own words.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
