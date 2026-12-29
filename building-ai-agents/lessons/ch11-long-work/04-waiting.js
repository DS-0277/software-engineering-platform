window.LESSONS.push({
  id: 'waiting',
  title: 'Waiting',
  summary: 'For a person, a delivery or a date.',
  sections: [
    {
      heading: 'Waiting costs nothing, if you do it right',
      html: `
<p>"The chain comes on Thursday, then I'll write to Amara." How does an agent wait for three days? Not by asking every minute "Is it here yet?" That would be 4320 requests and 4320 times the same answer. And not with a program that sleeps for three days either.</p>
<p>It <b>writes down what it's waiting for, and stops.</b> No program, no tokens, no costs. On Thursday, something wakes it up.</p>
`
    },
    {
      heading: 'What belongs in the note',
      html: `
<ul><li><b>What for</b>: "delivery CH-11", "Rosa's yes to proposal 12"</li><li><b>Until when at most</b>: "If nothing's here by Friday at 12:00, ask the supplier." Without an end, a run waits forever, and nobody notices</li><li><b>What then</b>: enough so that a fresh model understands it. "Write to Amara Obi (C-3) that the chain is here, and offer an appointment"</li></ul>
`,
      examples: [
        { caption: 'Wait until Thursday', code: `from spoke import Shop

shop = Shop()
waiting = [{"run": 4471, "for": {"type": "delivery", "part": "CH-11"}, "until": "2027-01-08", "then": "Write to C-3: the chain is here."}]

for _ in range(4):
    events = shop.tick(1)
    for w in waiting[:]:
        hit = any(all(e.get(k) == v for k, v in w["for"].items()) for e in events)
        if hit:
            shop.send_message("C-3", "Your chain is here. When would you like to come?")
            print(shop.today, "woken up:", w["then"])
            waiting.remove(w)
        elif shop.today >= w["until"]:
            print(shop.today, "waited too long, ask the supplier")
            waiting.remove(w)
        else:
            print(shop.today, "still waiting, cost: $0")
    if not waiting:
        break` }
      ]
    },
    {
      heading: 'The world has moved on',
      html: `
<p>After three days, nothing is certain any more. Perhaps Amara has called in the meantime and taken the bike away. So the first step after waking up is: <b>look again</b>. Is the job still open? Is the price still right? Only then act.</p>
<p>And one thing about waiting for people: they answer late, twice, or in a different place. "Yes" on Wednesday to Monday's question. So the question carries a <b>number</b>, and the answer refers to it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'waiting-1',
      title: 'Which ones wake up?',
      instructions: `<p>Write <code>wake(waiting, events, today)</code>. Every waiting run has <code>run</code>, <code>for</code> (dictionary) and <code>until</code> (date). An event fits if it has all the entries from <code>for</code>. Give back a list of pairs <code>(run, reason)</code>, in the order of <code>waiting</code>:</p>
<ul><li>an event fits: <code>"event"</code></li><li>no event fits, but <code>today &gt;= until</code>: <code>"too late"</code></li><li>otherwise the run isn't in the list</li></ul>`,
      starter: `def wake(waiting, events, today):
    return []

W = [{"run": 1, "for": {"type": "delivery", "part": "CH-11"}, "until": "2027-01-08"}]
print(wake(W, [{"type": "delivery", "part": "CH-11", "quantity": 10}], "2027-01-07"))
`,
      hint: '<code>all(e.get(k) == v for k, v in w["for"].items())</code> checks one event.',
      solution: `def wake(waiting, events, today):
    out = []
    for w in waiting:
        if any(all(e.get(k) == v for k, v in w["for"].items()) for e in events):
            out.append((w["run"], "event"))
        elif today >= w["until"]:
            out.append((w["run"], "too late"))
    return out

W = [{"run": 1, "for": {"type": "delivery", "part": "CH-11"}, "until": "2027-01-08"}]
print(wake(W, [{"type": "delivery", "part": "CH-11", "quantity": 10}], "2027-01-07"))
`,
      tests: `K = [{"run": 1, "for": {"type": "delivery", "part": "CH-11"}, "until": "2027-01-08"}, {"run": 2, "for": {"type": "yes", "id": 12}, "until": "2027-01-05"}]
test("The right parcel", lambda: assert_equal(wake(K, [{"type": "delivery", "part": "CH-11", "quantity": 10}], "2027-01-04"), [(1, "event")]))
test("A different parcel doesn't wake anybody", lambda: assert_equal(wake(K, [{"type": "delivery", "part": "BP-02"}], "2027-01-04"), []))
test("Waited too long", lambda: assert_equal(wake(K, [], "2027-01-05"), [(2, "too late")]))
test("On the last day, the event counts", lambda: assert_equal(wake(K, [{"type": "yes", "id": 12}], "2027-01-05"), [(2, "event")]))
`
    }
  ],
  quiz: [
    { q: 'An agent has to wait for three days. How?', options: ['It asks every minute', 'Its program sleeps for three days and then goes on at exactly the same line', 'It writes down what it\'s waiting for, and stops'], answer: 2, explain: 'Then waiting costs nothing, and a restart does no harm.' },
    { q: 'Why does every wait need an end?', options: ['Otherwise a run waits forever when the event never comes', 'So that it\'s faster', 'Because of the costs, since a waiting run uses tokens around the clock'], answer: 0, explain: 'Parcels get lost, people forget to answer.' },
    { q: 'What\'s the first thing after waking up?', options: ['Carry out the plan at once', 'Look whether everything\'s still the way it was', 'Start from scratch'], answer: 1, explain: 'Three days are a long time.' }
  ],
  project:
  {
    id: 'waiting-p',
    title: 'A note for later',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does your agent have to wait for?', placeholder: '...', rows: 4 }, { label: '2. Until when at most? And then?', placeholder: '...', rows: 4 }, { label: '3. The note for whoever goes on', placeholder: '...', rows: 4 }, { label: '4. What has to be checked first after waking up?', placeholder: '...', rows: 4 }],
    checklist: ['The note can be understood by somebody who doesn\'t know the conversation', 'While waiting, no program is running'],
    model: `<p><b>1:</b> the answer of the committee to a request for a garden house.</p>
<p><b>2:</b> 14 days. Then a friendly reminder to Karin, and a message to Mina that it's taking longer.</p>
<p><b>3:</b> "Request 31: Mina, plot 14, garden house of 9 m². When the committee has decided: write to Mina with reason and paragraph."</p>
<p><b>4:</b> does Mina still want to build it? Have the rules changed?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
