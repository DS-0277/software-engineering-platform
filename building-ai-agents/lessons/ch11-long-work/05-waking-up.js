window.LESSONS.push({
  id: 'waking-up',
  title: 'Waking up',
  summary: 'Messages, events and schedules.',
  sections: [
    {
      heading: 'Who rings the bell?',
      html: `
<p>An agent doesn't have to start with a customer's message. There are four kinds of bells:</p>
<div class="tbl"><table><tr><th>Bell</th><th>Example</th><th>Typical trap</th></tr><tr><td><b>A message</b></td><td>Noor writes</td><td>Three messages in one minute become three runs</td></tr><tr><td><b>An event</b></td><td>Parcel scanned, bike finished</td><td>It arrives twice, or in the wrong order</td></tr><tr><td><b>A schedule</b></td><td>Every evening at 18:00: the day's report</td><td>The computer was off at 18:00</td></tr><tr><td><b>A date</b></td><td>Reminder on Thursday at 9:00</td><td>Changed in the meantime</td></tr></table></div>
<p>In all four cases the same thing happens: something is put into a <b>queue</b>, and a worker takes one after the other out of it.</p>
`
    },
    {
      heading: 'Three rules for the queue',
      html: `
<ul><li><b>Every event has a number.</b> If it comes a second time, throw it away. Nearly all systems promise "at least once", not "exactly once"</li><li><b>One after the other per customer.</b> Two runs for Noor at the same time would book twice. Different customers may run side by side</li><li><b>Collect for a moment.</b> "Hi" ... "it's about my bike" ... "the blue one" is <b>one</b> question. Wait for a few seconds before you begin</li></ul>
<p>Six signals, three runs. Without these rules it would have been six, and Pip would have answered "Hi" with "Hi! How can I help?", twice.</p>
`,
      examples: [
        { caption: 'Three messages, one double, two customers', code: `from collections import OrderedDict

EVENTS = [(1, "C-1", "Hi", 0), (2, "C-1", "It's about my bike", 4), (3, "C-4", "Are you open?", 5), (2, "C-1", "It's about my bike", 6), (4, "C-1", "The blue one", 8), (5, "C-1", "And what does it cost?", 95)]
seen, open_ = set(), OrderedDict()

def close(now, quiet=10):
    for who in [w for w, (_, last) in open_.items() if now - last >= quiet]:
        print(f"{now:3} s: one run for {who}: {' / '.join(open_.pop(who)[0])}")

for number, who, text, t in EVENTS + [(None, None, None, 200)]:
    close(t)
    if number is None or number in seen:
        continue
    seen.add(number)
    texts, _ = open_.get(who, ([], 0))
    open_[who] = (texts + [text], t)` }
      ]
    },
    {
      heading: 'Schedules without surprises',
      html: `
<p>For "every evening at 18:00", ask three questions: What if the computer was off (<b>catch up or skip</b>)? What if yesterday's run is still going (<b>don't start a second one</b>)? And <b>which time zone</b> is it, also when the clocks change?</p>
`
    }
  ],
  exercises: [
    {
      id: 'waking-up-1',
      title: 'Collect the messages',
      instructions: `<p>Write <code>bundle(events, quiet=10)</code>. <code>events</code> is a list of dictionaries with <code>id</code>, <code>who</code>, <code>text</code>, <code>at</code> (seconds), sorted by <code>at</code>. Give back a list of runs, each <code>(who, [texts])</code>:</p>
<ul><li>an <code>id</code> that has come before is ignored</li><li>messages from the same person belong together if there are <b>fewer than</b> <code>quiet</code> seconds between one and the next</li><li>the runs are sorted by the time of their first message</li></ul>`,
      starter: `def bundle(events, quiet=10):
    return [(e["who"], [e["text"]]) for e in events]

E = [{"id": 1, "who": "C-1", "text": "Hi", "at": 0}, {"id": 2, "who": "C-1", "text": "My bike?", "at": 4}]
print(bundle(E))
`,
      hint: 'Keep the last run for each person: <code>last[who] = (run, at)</code>. Is the gap small? Add to it. Otherwise begin a new one and append it to the result.',
      solution: `def bundle(events, quiet=10):
    seen, last, runs = set(), {}, []
    for e in events:
        if e["id"] in seen:
            continue
        seen.add(e["id"])
        run, at = last.get(e["who"], (None, None))
        if run is None or e["at"] - at >= quiet:
            run = (e["who"], [])
            runs.append(run)
        run[1].append(e["text"])
        last[e["who"]] = (run, e["at"])
    return runs

E = [{"id": 1, "who": "C-1", "text": "Hi", "at": 0}, {"id": 2, "who": "C-1", "text": "My bike?", "at": 4}]
print(bundle(E))
`,
      tests: `V = lambda i, who, text, at: {"id": i, "who": who, "text": text, "at": at}
test("Together", lambda: assert_equal(bundle([V(1, "a", "x", 0), V(2, "a", "y", 9)]), [("a", ["x", "y"])]))
test("After a pause, a new run", lambda: assert_equal(bundle([V(1, "a", "x", 0), V(2, "a", "y", 10)]), [("a", ["x"]), ("a", ["y"])]))
test("A double counts once", lambda: assert_equal(bundle([V(1, "a", "x", 0), V(1, "a", "x", 3)]), [("a", ["x"])]))
test("Two people don't mix", lambda: assert_equal(bundle([V(1, "a", "x", 0), V(2, "b", "z", 1), V(3, "a", "y", 2)]), [("a", ["x", "y"]), ("b", ["z"])]))
`
    }
  ],
  quiz: [
    { q: 'A parcel is scanned, and the signal arrives twice. What prevents two messages to Amara?', options: ['Luck', 'Every event has a number, and one that\'s been seen is thrown away', 'A better model, which notices that it has just written the same message before'], answer: 1, explain: '"At least once" also means: sometimes twice.' },
    { q: 'Why only one run at a time per customer?', options: ['Two at once could book or write twice', 'Customers don\'t like it when two answers arrive shortly after one another', 'It\'s cheaper'], answer: 0, explain: 'Different customers may run side by side.' },
    { q: 'The report is due at 18:00, the computer was off until 20:00. What\'s right?', options: ['Always catch up on everything that was missed, in the order in which it was planned', 'Always skip', 'It depends on the job, but it has to be decided beforehand'], answer: 2, explain: 'A daily report is still useful at 20:00, a rain warning isn\'t.' }
  ],
  project:
  {
    id: 'waking-up-p',
    title: 'Your bells',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What starts your agent? List all the bells', placeholder: '...', rows: 4 }, { label: '2. For one of them: what if it rings twice?', placeholder: '...', rows: 4 }, { label: '3. For one schedule: what if the computer was off?', placeholder: '...', rows: 4 }, { label: '4. What\'s better not started by itself?', placeholder: '...', rows: 4 }],
    checklist: ['Every event has a number'],
    model: `<p><b>1:</b> a mail, a question on the page, every Monday at 7:00 the frost check.</p>
<p><b>2:</b> the mail has an id. The second one is thrown away.</p>
<p><b>3:</b> the frost check is caught up, but only on the same day. Tuesday's warning for Monday is of no use.</p>
<p><b>4:</b> mails to all members. Karin presses the button for that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
