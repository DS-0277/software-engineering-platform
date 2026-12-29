window.LESSONS.push({
  id: 'quicker',
  title: 'Making it quicker',
  summary: 'Where the seconds go.',
  sections: [
    {
      heading: 'Measure first',
      html: `
<p>"It's too slow" isn't a finding. Look at the trace: where are the seconds? Usually, it's one of these four:</p>
<ul><li><b>Too many steps.</b> Each step is a trip to the model and back: two to four seconds</li><li><b>A slow tool.</b> The calendar takes six seconds, and nobody noticed</li><li><b>One after another</b> what could go at the same time</li><li><b>Long answers.</b> Models write word by word. 600 words take ten seconds, 60 take one</li></ul>
`
    },
    {
      heading: 'What helps',
      html: `
<ol><li><b>Fewer trips</b>: a tool that gives back everything needed at once (<code>job_overview</code> instead of four calls)</li><li><b>At the same time</b>: reading calls that don't need one another run in parallel (Lesson 8.5)</li><li><b>Prepare</b>: load the customer's job as soon as they open the page, before the first question</li><li><b>A smaller model</b> or less effort for the simple steps</li><li><b>Cache</b>: a beginning that's already been read is also quicker, not only cheaper</li></ol>
`
    },
    {
      heading: 'Quick and quickly felt',
      html: `
<p>Those are two things. <b>When does something move for the first time?</b> counts almost more than the total. An answer that begins after one second and flows for eight is felt to be quicker than one that appears in one piece after five.</p>
<p>All four together take as long as <b>the slowest one</b>. So after that, only the calendar is worth looking at. Making the stock list twice as quick would change nothing.</p>
`,
      examples: [
        { caption: 'Side by side', code: `import asyncio, time

async def tool(name, seconds):
    await asyncio.sleep(seconds / 20)                     # 20 times quicker, so that you don't wait
    return name

async def main():
    calls = [("customer", 0.8), ("job", 1.2), ("stock", 0.6), ("calendar", 3.0)]
    t = time.perf_counter()
    for c in calls:
        await tool(*c)
    one_by_one = (time.perf_counter() - t) * 20
    t = time.perf_counter()
    await asyncio.gather(*(tool(*c) for c in calls))
    print(f"one after another: about {one_by_one:.0f} s, together: about {(time.perf_counter() - t) * 20:.0f} s, the slowest alone: 3 s")

asyncio.run(main())` }
      ]
    }
  ],
  exercises: [
    {
      id: 'quicker-1',
      title: 'How long, at least?',
      instructions: `<p>Write <code>timeline(steps)</code>. <code>steps</code> goes from name to <code>{"seconds": number, "after": list of names}</code>. A step begins as soon as everything in <code>after</code> is finished; everything else runs at the same time. Give back a pair: the total duration (rounded to 1 place), and the <b>critical path</b>: the list of steps that determine the duration, from first to last. If several predecessors finish at the same time, take the one that comes first in the alphabet; the same for the last step.</p>`,
      starter: `def timeline(steps):
    return round(sum(s["seconds"] for s in steps.values()), 1), list(steps)

S = {"think": {"seconds": 2, "after": []}, "stock": {"seconds": 0.5, "after": ["think"]}, "calendar": {"seconds": 6, "after": ["think"]}, "answer": {"seconds": 2, "after": ["stock", "calendar"]}}
print(timeline(S))
`,
      hint: 'Work out the end of each step with a function that calls itself, and remember who it was waiting for. Then go back from the step that ends last.',
      solution: `def timeline(steps):
    end, before = {}, {}
    def finish(name):
        if name not in end:
            waits = sorted(steps[name]["after"], key=lambda n: (-finish(n), n))
            before[name] = waits[0] if waits else None
            end[name] = (finish(waits[0]) if waits else 0) + steps[name]["seconds"]
        return end[name]
    if not steps:
        return 0, []
    last = min(steps, key=lambda n: (-finish(n), n))
    path, name = [], last
    while name:
        path.insert(0, name)
        name = before[name]
    return round(end[last], 1), path

S = {"think": {"seconds": 2, "after": []}, "stock": {"seconds": 0.5, "after": ["think"]}, "calendar": {"seconds": 6, "after": ["think"]}, "answer": {"seconds": 2, "after": ["stock", "calendar"]}}
print(timeline(S))
`,
      tests: `S2 = lambda cal=6: {"think": {"seconds": 2, "after": []}, "stock": {"seconds": 0.5, "after": ["think"]}, "calendar": {"seconds": cal, "after": ["think"]}, "answer": {"seconds": 2, "after": ["stock", "calendar"]}}
test("The slowest one determines it", lambda: assert_equal(timeline(S2()), (10, ["think", "calendar", "answer"])))
test("A quicker calendar, another path", lambda: assert_equal(timeline(S2(0.1)), (4.5, ["think", "stock", "answer"])))
test("All at the same time", lambda: assert_equal(timeline({"b": {"seconds": 3, "after": []}, "a": {"seconds": 3, "after": []}, "c": {"seconds": 1, "after": []}}), (3, ["a"])))
test("Nothing", lambda: assert_equal(timeline({}), (0, [])))
`
    }
  ],
  quiz: [
    { q: 'Four calls run at the same time: 0.6, 0.8, 1.2 and 3 seconds. How long does it take?', options: ['5.6 seconds, because each one of them has to be finished before the next', 'About 3 seconds', '1.4 seconds'], answer: 1, explain: 'As long as the slowest.' },
    { q: 'Which improvement is worth nothing here?', options: ['Making the quickest of the four quicker still', 'Making the slowest one quicker', 'Asking for less afterwards, so that the answer is written more quickly'], answer: 0, explain: 'Only the critical path determines the duration.' },
    { q: 'What do people feel most strongly?', options: ['The total duration from the beginning to the end, to the tenth of a second', 'The number of tokens', 'How long it takes until something happens for the first time'], answer: 2, explain: 'That\'s why streaming is worth it.' }
  ],
  project:
  {
    id: 'quicker-p',
    title: 'Your seconds',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One run: the steps with their duration', placeholder: '...', rows: 4 }, { label: '2. Which step determines the total?', placeholder: '...', rows: 4 }, { label: '3. What could run at the same time or beforehand?', placeholder: '...', rows: 4 }, { label: '4. When does the user see something for the first time?', placeholder: '...', rows: 4 }],
    checklist: ['I measured before I changed anything'],
    model: `<p><b>1:</b> upload 4 s, read the photo 3 s, compare 0.1 s, answer 2 s.</p>
<p><b>2:</b> uploading! The photo has 8 megabytes.</p>
<p><b>3:</b> make the photo smaller on the phone.</p>
<p><b>4:</b> after 4 seconds. Better: "Photo's arriving" at once.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
