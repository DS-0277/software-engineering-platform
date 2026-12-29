window.LESSONS.push({
  id: 'when-to-stop',
  title: 'Knowing when to stop',
  summary: 'Finished, stuck, or out of budget.',
  sections: [
    {
      heading: 'Three endings',
      html: `
<p>A run can end in three ways, and your program must be able to tell them apart:</p>
<div class="tbl"><table><tr><th>Ending</th><th>How you notice</th><th>What then?</th></tr><tr><td><b>Finished</b></td><td>a reply without wishes</td><td>Check it, then send it</td></tr><tr><td><b>Stuck</b></td><td>the same call again and again, or a question to a person</td><td>Hand over, with what's known so far</td></tr><tr><td><b>Out of budget</b></td><td>steps, tokens, dollars or minutes used up</td><td>Stop, keep everything, tell somebody</td></tr></table></div>
<p>The worst agent isn't the one that fails. It's the one that fails and <b>doesn't say so</b>.</p>
`
    },
    {
      heading: 'Several limits, not just one',
      html: `
<p>A limit on steps is a start. Four are better, because each catches something different:</p>
<ul><li><b>Steps</b>: catches loops</li><li><b>Dollars or tokens</b>: catches a few huge steps</li><li><b>Minutes</b>: catches a tool that hangs</li><li><b>The same call again</b>: catches a loop long before the step limit does</li></ul>
<p><code>Script</code> is a model that says exactly what you tell it to. You'll need it often: to test your loop, you don't want surprises.</p>
`,
      examples: [
        { caption: 'Stuck in a loop', code: `from spoke import Shop, Script, Agent, show

again = {"name": "free_slots", "input": {"day": "2027-01-10"}}          # a Sunday: always empty
run = Agent(Script([again] * 9), "You are Pip.", Shop(), limit=5).run("I need an appointment on Sunday!")
print(run.end, "after", run.steps, "steps. Text:", repr(run.text))
show(run)` }
      ]
    },
    {
      heading: '"Finished" is only a claim',
      html: `
<p>When the model writes "Done, you're booked", then that's a sentence. Whether there's a booking, the calendar knows. So for everything that changes something: look at the <b>state</b>, not at the text. Chapter 8 makes a real check out of this.</p>
`
    }
  ],
  exercises: [
    {
      id: 'when-to-stop-1',
      title: 'Four stop signs',
      instructions: `<p>Write <code>why_stop(steps, cost, seconds, calls)</code>. It gives back the reason as text, or <code>None</code> if the run may go on. Check in this order:</p>
<ol><li>The last three calls are equal: <code>"loop"</code></li><li>10 steps or more: <code>"steps"</code></li><li>0.50 dollars or more: <code>"cost"</code></li><li>120 seconds or more: <code>"time"</code></li></ol>
<p><code>calls</code> is a list of pairs <code>(name, input)</code>.</p>`,
      starter: `def why_stop(steps, cost, seconds, calls):
    return None

print(why_stop(3, 0.02, 8, [("free_slots", {"day": "2027-01-10"})] * 3))
`,
      hint: '<code>len(calls) &gt;= 3 and calls[-1] == calls[-2] == calls[-3]</code>. Dictionaries can be compared with <code>==</code>.',
      solution: `def why_stop(steps, cost, seconds, calls):
    if len(calls) >= 3 and calls[-1] == calls[-2] == calls[-3]:
        return "loop"
    if steps >= 10:
        return "steps"
    if cost >= 0.50:
        return "cost"
    if seconds >= 120:
        return "time"
    return None

print(why_stop(3, 0.02, 8, [("free_slots", {"day": "2027-01-10"})] * 3))
`,
      tests: `a, b = ("free_slots", {"day": "2027-01-10"}), ("free_slots", {"day": "2027-01-11"})
test("Three times the same is a loop", lambda: assert_equal(why_stop(3, 0, 0, [a, a, a]), "loop"))
test("The same tool with other inputs isn't", lambda: assert_equal(why_stop(3, 0, 0, [a, b, a]), None))
test("Two calls are too few to say", lambda: assert_equal(why_stop(2, 0, 0, [a, a]), None))
test("Steps, cost and time", lambda: assert_equal([why_stop(10, 0, 0, []), why_stop(1, 0.5, 0, []), why_stop(1, 0, 120, [])], ["steps", "cost", "time"]))
test("The loop is named first", lambda: assert_equal(why_stop(12, 1, 500, [a, a, a]), "loop"))
`
    }
  ],
  quiz: [
    { q: 'Which run is the most dangerous one?', options: ['One that stops at the limit', 'One that asks a person at every second step and so needs a whole morning', 'One that fails and says it\'s finished'], answer: 2, explain: 'Nobody looks for a mistake where "done" is written.' },
    { q: 'Why isn\'t a limit on steps enough?', options: ['Three huge steps can cost more than twenty small ones', 'Steps can\'t be counted reliably, since the model decides on its own what a step is', 'Models don\'t have steps'], answer: 0, explain: 'Each limit catches a different kind of trouble.' },
    { q: 'Pip writes "You\'re booked". How do you know that it\'s true?', options: ['By asking it again', 'By looking into the calendar', 'By the friendly tone'], answer: 1, explain: 'Look at the state, not at the text.' }
  ],
  project:
  {
    id: 'when-to-stop-p',
    title: 'Handing over well',
    instructions: `<p>Pip has reached its limit. Write the note that goes to Rosa.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did the customer want?', placeholder: '...', rows: 4 }, { label: '2. What is already done, what isn\'t?', placeholder: '...', rows: 4 }, { label: '3. Where did it get stuck?', placeholder: '...', rows: 4 }, { label: '4. What does Rosa have to decide?', placeholder: '...', rows: 4 }, { label: '5. And what does the customer read in the meantime?', placeholder: '...', rows: 4 }],
    checklist: ['Rosa can act without reading the whole run', 'The customer isn\'t told that something is done if it isn\'t'],
    model: `<p><b>1:</b> Lin Wei wants a new chain on Friday.</p>
<p><b>2:</b> Done: customer found, Friday 10:00 is free. Not booked.</p>
<p><b>3:</b> The stock says 0, and ten chains arrive on Thursday. The rule says: no booking without the part.</p>
<p><b>4:</b> May I book Friday, if the delivery comes on Thursday?</p>
<p><b>5:</b> "I'm asking Rosa whether Friday works with the delivery. You'll hear from us today before 6 pm."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
