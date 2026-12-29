window.LESSONS.push({
  id: 'testing-calls',
  title: 'Testing calls',
  summary: 'Accents, noise, impatient callers.',
  sections: [
    {
      heading: 'Written tests aren\'t enough',
      html: `
<p>Your 25 tasks from Chapter 16 also apply to the phone. The agent in the middle is the same. But they don't test the ears and the voice. So a second collection is needed, with <b>sound</b>:</p>
<ul><li>The same sentence in different accents, by old and young voices</li><li>With a compressor, in the wind, on speakerphone</li><li>Quickly, hesitantly, with a change of mind in the middle</li><li>With interruptions</li><li>With silence</li></ul>
<p>You can have such recordings made by a speech model. But at least a part should come from real people: made-up voices are too clean.</p>
`
    },
    {
      heading: 'Which numbers count?',
      html: `
<div class="tbl"><table><tr><th>Number</th><th>Asks</th><th>A good value (our choice)</th></tr><tr><td>Task solved</td><td>Is the booking right in the end?</td><td>as in writing, minus at most 5 points</td></tr><tr><td>Waiting time</td><td>From the end of the sentence to the first sound. Look at the <b>slowest tenth</b>, not at the average</td><td>under 1.5 s</td></tr><tr><td>Interrupted</td><td>How often does it cut in?</td><td>under 1 in 50 turns</td></tr><tr><td>Repeated</td><td>How often does somebody have to say something twice?</td><td>under 1 in 10</td></tr><tr><td><b>The weakest group</b></td><td>Which callers does it work worst for?</td><td>at most 5 points below the average</td></tr></table></div>
<p>The last line is the most important. An average of 90% can mean: 96% for most, and 55% for people with an accent. For them, your agent isn't "90% good". For them, it's a closed door.</p>
`,
      examples: [
        { caption: 'The average hides something', code: `CALLS = {"clear voice": (60, 58), "with an accent": (15, 9), "loud workshop": (15, 11), "speaks slowly": (10, 7)}

total = sum(n for n, _ in CALLS.values())
average = sum(ok for _, ok in CALLS.values()) / total
print(f"average: {average:.0%}")
for group, (n, ok) in sorted(CALLS.items(), key=lambda x: x[1][1] / x[1][0]):
    gap = average - ok / n
    print(f"  {group:15} {ok / n:4.0%}  {'<- not good enough' if gap > 0.05 else ''}")

waits = sorted([0.7, 0.8, 0.8, 0.9, 0.9, 1.0, 1.0, 1.1, 1.2, 4.8])
print(f"waiting: on average {sum(waits) / len(waits):.1f} s, the slowest tenth {waits[-1]} s")` }
      ]
    },
    {
      heading: 'Before it answers the phone',
      html: `
<ul><li><b>It says at the beginning that it isn't a person.</b> "Hello, this is Pip, the AI assistant of Spoke & Bell." In the EU, that's been a duty since August 2026, more in Lesson 28.1</li><li><b>If you record</b>, say so and ask. In many places, recording without consent is a criminal offence</li><li><b>There's always a way to a person</b>, and it's mentioned at the beginning</li><li><b>First only outside opening hours.</b> Then nobody loses anything, because so far nobody has answered at all</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'testing-calls-1',
      title: 'Only release it if it\'s good enough for everybody',
      instructions: `<p>Write <code>ready(calls, best_wait=1.5, gap=0.05, least=0.85)</code>. <code>calls</code> is a list of dictionaries with <code>group</code>, <code>ok</code> (true or false), <code>wait</code> (seconds). Give back a list of reasons that speak against it, in this order (empty means: ready):</p>
<ul><li><code>"average 80%"</code> if the overall rate is below <code>least</code></li><li>for each group that's <b>more than</b> <code>gap</code> below the average, sorted by name: <code>"accent: 60%"</code></li><li><code>"slow: 2.4 s"</code> if the waiting time that 90% of the calls stay within is above <code>best_wait</code>. For this, sort the times and take the index <code>int(0.9 * n)</code> (at most the last one)</li></ul>
<p>Percentages rounded to whole numbers.</p>`,
      starter: `def ready(calls, best_wait=1.5, gap=0.05, least=0.85):
    return []

print(ready([{"group": "a", "ok": True, "wait": 1.0}, {"group": "b", "ok": False, "wait": 3.0}]))
`,
      hint: 'Collect the results per group in a dictionary of lists.',
      solution: `def ready(calls, best_wait=1.5, gap=0.05, least=0.85):
    rate = lambda L: sum(c["ok"] for c in L) / len(L)
    groups, out, average = {}, [], rate(calls)
    for c in calls:
        groups.setdefault(c["group"], []).append(c)
    if average < least:
        out.append(f"average {average:.0%}")
    out += [f"{g}: {rate(L):.0%}" for g, L in sorted(groups.items()) if rate(L) < average - gap]
    waits = sorted(c["wait"] for c in calls)
    slow = waits[min(int(0.9 * len(waits)), len(waits) - 1)]
    if slow > best_wait:
        out.append(f"slow: {slow} s")
    return out

print(ready([{"group": "a", "ok": True, "wait": 1.0}, {"group": "b", "ok": False, "wait": 3.0}]))
`,
      tests: `C = lambda g, ok, w=1.0: {"group": g, "ok": ok, "wait": w}
test("Good for everybody", lambda: assert_equal(ready([C("a", True)] * 10 + [C("b", True)] * 10), []))
test("A good average, a closed door", lambda: assert_equal(ready([C("clear", True)] * 90 + [C("accent", True)] * 6 + [C("accent", False)] * 4), ["accent: 60%"]))
test("The slowest tenth", lambda: assert_equal(ready([C("a", True)] * 8 + [C("a", True, 2.4)] * 2), ["slow: 2.4 s"]))
test("Everything at once", lambda: assert_equal(ready([C("a", True, 1), C("b", False, 3)]), ["average 50%", "b: 0%", "slow: 3 s"]))
`
    }
  ],
  quiz: [
    { q: 'The average is 85%. Is that good?', options: ['Yes', 'Not until you\'ve looked at the weakest group', 'No, it has to be 100%'], answer: 1, explain: '97% and 60% also give a nice average.' },
    { q: 'Why look at the slowest tenth of the waiting times?', options: ['One call in ten feels like that, and it\'s hidden in the average', 'It\'s easier to work out than an average that covers all of the calls', 'Because of the bill'], answer: 0, explain: 'Nobody remembers the nine quick ones.' },
    { q: 'Where does a phone agent best begin?', options: ['At the busiest time, because that\'s when it takes the most work off people', 'With the complaints', 'Outside opening hours, when nobody has answered so far'], answer: 2, explain: 'There\'s only something to gain.' }
  ],
  project:
  {
    id: 'testing-calls-p',
    title: 'Your twenty callers',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which groups of people would ring up?', placeholder: '...', rows: 4 }, { label: '2. Where are they standing, what can be heard?', placeholder: '...', rows: 4 }, { label: '3. Five recordings, by whom?', placeholder: '...', rows: 4 }, { label: '4. Which value must the weakest group reach?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody with an accent is among the five'],
    model: `<p><b>1:</b> many older people, some who don't speak much English.</p>
<p><b>2:</b> outdoors, wind, a tap.</p>
<p><b>3:</b> Karin, Omar, Mina's grandmother, me with a cold, and one next to the lawnmower.</p>
<p><b>4:</b> 85%, and always the way to Karin.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
