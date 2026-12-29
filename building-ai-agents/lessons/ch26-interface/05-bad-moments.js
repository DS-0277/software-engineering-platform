window.LESSONS.push({
  id: 'bad-moments',
  title: 'Bad moments',
  summary: 'Slow, unsure, failed, half finished.',
  sections: [
    {
      heading: 'The demo never shows them',
      html: `
<p>Designs nearly always show the good case. But people remember the bad moments: "Oops, something went wrong." What went wrong? Is my appointment booked or not?</p>
<p>Five states that every screen of an agent needs:</p>
<div class="tbl"><table><tr><th>State</th><th>What the person must learn</th></tr><tr><td><b>Slow</b></td><td>It's still running, and I can go away</td></tr><tr><td><b>Unsure</b></td><td>What it doesn't know, and who does</td></tr><tr><td><b>Failed</b></td><td>Nothing's happened, and what I can do now</td></tr><tr><td><b>Half finished</b></td><td>What's done, what isn't</td></tr><tr><td><b>Stopped</b></td><td>By whom, and how it goes on</td></tr></table></div>
`
    },
    {
      heading: 'What a good message contains',
      html: `
<ol><li><b>What's the state now?</b> "Your appointment is <b>not</b> booked"</li><li><b>Is something lost?</b> "Your details are saved"</li><li><b>What next?</b> One button, not five: "Try again", or a telephone number</li><li><b>No blame and no jargon.</b> Not "invalid input", not "Error 529"</li></ol>
<p>The most difficult one is <b>half finished</b>. The appointment is there, but the confirmation didn't go out. An agent that then says "error" makes Noor book a second time. So say exactly what's done.</p>
`,
      examples: [
        { caption: 'From the state to the sentence', code: `def message(done, failed, waiting_since=0):
    parts = []
    if done:
        parts.append("Done: " + ", ".join(done) + ".")
    if failed and done:
        parts.append("Not done: " + ", ".join(failed) + ". You don't have to start again, I'll try once more in ten minutes.")
    elif failed:
        parts.append("That didn't work: " + ", ".join(failed) + ". Nothing has been changed. Try again, or ring us: 555-0100.")
    elif waiting_since > 20:
        parts.append("It's taking longer than usual. You can close the page, we'll write to you.")
    return " ".join(parts) or "One moment ..."

print(message([], [], 30))
print(message(["appointment on Friday, 10:00"], ["the confirmation by e-mail"]))
print(message([], ["the booking"]))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'bad-moments-1',
      title: 'The model provider is down',
      instructions: `<p>It's Monday, 9:15. Pip can't think at all, because the provider is down. What does the website show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Error 529: overloaded_error"', why: 'Noor can\'t do anything with that.' },
      { text: 'The chat box as always, and every question is answered with "Please try later"', why: 'They type three times before they give up.' },
      { text: '"Pip\'s taking a break at the moment. You can book here in the calendar, or ring us."', why: 'It says what\'s going on and offers two ways that work without a model.' }
    ],
      answer: 2
    },
    {
      id: 'bad-moments-2',
      title: 'The right state',
      instructions: `<p>Write <code>state(run)</code>. <code>run</code> is a dictionary: <code>"steps"</code>: list of <code>{"text", "ok"}</code> (<code>ok</code>: <code>True</code>, <code>False</code>, or <code>None</code> for not yet), <code>"stopped_by"</code>: <code>None</code> or a name, <code>"seconds"</code>: how long the current step has been running. Give back a pair <code>(state, texts)</code>:</p>
<ul><li><code>("stopped", done)</code> if <code>stopped_by</code> is set</li><li><code>("half", failed)</code> if at least one failed and at least one succeeded</li><li><code>("failed", failed)</code> if at least one failed and none succeeded</li><li><code>("done", done)</code> if there are steps and all have succeeded</li><li><code>("slow", [current text])</code> if a step's open and <code>seconds &gt; 20</code>, otherwise <code>("working", [current text])</code>; the current one is the first with <code>None</code>; without steps, the list is empty</li></ul>
<p><code>done</code> and <code>failed</code> are the texts in question, in order.</p>`,
      starter: `def state(run):
    return ("working", [])

print(state({"steps": [{"text": "appointment", "ok": True}, {"text": "e-mail", "ok": False}], "stopped_by": None, "seconds": 2}))
`,
      hint: 'First make the three lists, then the conditions exactly in this order.',
      solution: `def state(run):
    pick = lambda want: [s["text"] for s in run["steps"] if s["ok"] is want]
    done, failed, still = pick(True), pick(False), pick(None)
    if run["stopped_by"]:
        return ("stopped", done)
    if failed:
        return ("half" if done else "failed", failed)
    if run["steps"] and not still:
        return ("done", done)
    return ("slow" if still and run["seconds"] > 20 else "working", still[:1])

print(state({"steps": [{"text": "appointment", "ok": True}, {"text": "e-mail", "ok": False}], "stopped_by": None, "seconds": 2}))
`,
      tests: `R = lambda *oks, by=None, s=1: state({"steps": [{"text": "abc"[i], "ok": o} for i, o in enumerate(oks)], "stopped_by": by, "seconds": s})
test("Half and failed", lambda: assert_equal([R(True, False), R(False, None)], [("half", ["b"]), ("failed", ["a"])]))
test("Done and stopped", lambda: assert_equal([R(True, True), R(True, None, by="Rosa")], [("done", ["a", "b"]), ("stopped", ["a"])]))
test("Slow and working", lambda: assert_equal([R(True, None, None, s=21), R(None, s=20), R(s=99)], [("slow", ["b"]), ("working", ["a"]), ("working", [])]))
`
    }
  ],
  quiz: [
    { q: 'The appointment is booked, the mail failed. What does the page show?', options: ['"Error"', '"Your appointment is booked. The confirmation will follow later."', 'Nothing'], answer: 1, explain: 'Otherwise Noor books twice.' },
    { q: 'What belongs in every message about a failure?', options: ['Whether something was changed, and what you can do now', 'The error number', 'An apology of three lines, so that the customer sees that you mean it'], answer: 0, explain: 'State, loss, next step.' },
    { q: 'The model provider is down. What does good design offer?', options: ['A pretty error page with a drawing of a bicycle that has a flat tyre', 'An endless wheel', 'A way that works without a model: a form, a calendar, a phone number'], answer: 2, explain: 'Think of it before Monday.' }
  ],
  project:
  {
    id: 'bad-moments-p',
    title: 'Your five states',
    instructions: `<p>Write the sentence for each.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Slow', placeholder: '...', rows: 4 }, { label: '2. Unsure', placeholder: '...', rows: 4 }, { label: '3. Failed', placeholder: '...', rows: 4 }, { label: '4. Half finished', placeholder: '...', rows: 4 }, { label: '5. The provider is down: which way still works?', placeholder: '...', rows: 4 }],
    checklist: ['Each sentence says whether something has happened or not'],
    model: `<p><b>1:</b> "Your photo's still being read. You can close the page."</p>
<p><b>2:</b> "I read 1482 or 1487. Which one's right?"</p>
<p><b>3:</b> "The photo didn't arrive. Nothing was entered. Take it again?"</p>
<p><b>4:</b> "The reading's entered. Only the mail to you didn't go out."</p>
<p><b>5:</b> a small form: plot and number.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
