window.LESSONS.push({
  id: 'parallel-tools',
  title: 'Several at once',
  summary: 'Safe and unsafe parallel calls.',
  sections: [
    {
      heading: 'Waiting together',
      html: `
<p>The model can ask for three things in one reply: stock, calendar, price. If they don't depend on each other, your code can run them <b>at the same time</b>. Then you wait as long as for the slowest one, not for all of them together.</p>
`
    },
    {
      heading: 'When is it safe?',
      html: `
<ul><li><b>Reading and reading</b>: yes</li><li><b>Reading and changing the same thing</b>: no. The result depends on who's faster</li><li><b>Changing and changing the same thing</b>: no</li><li><b>Changing different things</b>: usually. But then what if one of them fails?</li></ul>
<p>The model often doesn't know what depends on what. <b>You</b> know it. So a tool gets a mark: may run beside others, or not.</p>
`,
      examples: [
        { caption: 'Three at the same time', code: `import asyncio

async def look(what, seconds):
    await asyncio.sleep(seconds)
    return f"{what}: ok"

async def main():
    clock = asyncio.get_running_loop()
    jobs = [("stock", 0.3), ("calendar", 0.5), ("price", 0.2)]
    t = clock.time()
    for j in jobs:
        await look(*j)
    print(f"one after the other: {clock.time() - t:.1f} s")
    t = clock.time()
    results = await asyncio.gather(*(look(*j) for j in jobs))
    print(f"at the same time:    {clock.time() - t:.1f} s", results)

asyncio.run(main())`, jsCaption: 'The same in JavaScript:', js: `const look = (what, seconds) => new Promise((done) => setTimeout(() => done(what + ": ok"), seconds * 1000));
const jobs = [["stock", 0.3], ["calendar", 0.5], ["price", 0.2]];

let t = Date.now();
for (const j of jobs) await look(...j);
console.log("one after the other:", ((Date.now() - t) / 1000).toFixed(1), "s");
t = Date.now();
const results = await Promise.all(jobs.map((j) => look(...j)));
console.log("at the same time:   ", ((Date.now() - t) / 1000).toFixed(1), "s", results);` }
      ]
    },
    {
      heading: 'If one of three fails',
      html: `
<p>Then the other two still count. Give back <b>three</b> results: two good ones and one error, each with its id. With <code>asyncio.gather</code>, you say that with <code>return_exceptions=True</code>. Otherwise the first error throws away the other two.</p>
<p>And the order: put the results into the messages in the order in which the model asked, not in the order in which they were finished. Then two equal runs also look equal in the record.</p>
`
    }
  ],
  exercises: [
    {
      id: 'parallel-tools-1',
      title: 'Sort the calls into rounds',
      instructions: `<p>Write <code>rounds(calls, writes)</code>. <code>calls</code> is a list of names in the order the model asked for, <code>writes</code> the set of names that change something. Give back a list of rounds: calls in the same round run at the same time.</p>
<ul><li>Reading calls that stand next to each other go into one round</li><li>A writing call always has a round to itself</li><li>The order is kept</li></ul>`,
      starter: `def rounds(calls, writes):
    return [[c] for c in calls]

print(rounds(["stock", "slots", "book", "price", "guide"], {"book"}))
`,
      hint: 'Remember whether the last round may take another one: it\'s there, and it contains no writing call.',
      solution: `def rounds(calls, writes):
    out, open_round = [], False
    for c in calls:
        if c in writes:
            out.append([c])
            open_round = False
        elif open_round:
            out[-1].append(c)
        else:
            out.append([c])
            open_round = True
    return out

print(rounds(["stock", "slots", "book", "price", "guide"], {"book"}))
`,
      tests: `W = {"book", "cancel"}
test("Reading goes together", lambda: assert_equal(rounds(["stock", "slots", "price"], W), [["stock", "slots", "price"]]))
test("Writing stands alone", lambda: assert_equal(rounds(["stock", "book", "slots"], W), [["stock"], ["book"], ["slots"]]))
test("Two writing calls: two rounds", lambda: assert_equal(rounds(["book", "cancel"], W), [["book"], ["cancel"]]))
test("Nothing to do", lambda: assert_equal(rounds([], W), []))
`
    }
  ],
  quiz: [
    { q: 'How long do three lookups of 0.3, 0.5 and 0.2 seconds take at the same time?', options: ['About 0.5 seconds', '1.0 seconds', '0.2 seconds'], answer: 0, explain: 'As long as the slowest one.' },
    { q: 'Two bookings for the same slot run at the same time. What can happen?', options: ['The second one waits by itself', 'Both see "free", and both book', 'Nothing'], answer: 1, explain: 'That\'s why writing calls get a round to themselves, and the calendar checks once more.' },
    { q: 'One of three calls fails. What does the model get?', options: ['Only the error', 'Nothing at all: your code repeats all three until every one of them has worked', 'All three results, one of them as an error'], answer: 2, explain: 'Two thirds of the work were good, after all.' }
  ],
  project:
  {
    id: 'parallel-tools-p',
    title: 'What may run side by side?',
    instructions: `<p>Go through the tools of your own agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which ones only read?', placeholder: '...', rows: 4 }, { label: '2. Which ones change something, and what?', placeholder: '...', rows: 4 }, { label: '3. A pair that would be dangerous at the same time', placeholder: '...', rows: 4 }, { label: '4. What do you do if one of three fails?', placeholder: '...', rows: 4 }],
    checklist: ['Every tool has a mark: may run beside others, or not', 'For the dangerous pair, I can tell what would go wrong'],
    model: `<p><b>1:</b> rules, water days, plot info.</p>
<p><b>2:</b> <code>reserve_tool</code> changes the lending list, <code>send_mail</code> sends.</p>
<p><b>3:</b> <code>reserve_tool("shredder")</code> twice at the same time: both see "free", both reserve.</p>
<p><b>4:</b> the other two results go to the model anyway, with the error beside them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
