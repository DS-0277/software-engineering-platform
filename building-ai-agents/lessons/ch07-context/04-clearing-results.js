window.LESSONS.push({
  id: 'clearing-results',
  title: 'Clearing old results',
  summary: 'What can go, and what must stay.',
  sections: [
    {
      heading: 'The rubbish after the work',
      html: `
<p>In step 3, Pip read the calendar for Friday. In step 5, it booked. From then on, the calendar is not only unnecessary but <b>wrong</b>: 10:00 stands there as free. Now it's in the way, costs money, and can mislead.</p>
<p>The simplest kind of tidying: replace old tool results with a short line.</p>
<p>The <b>call</b> stays, so the model sees what it has already done. Only the content goes. Providers offer this ready-made too, but you should know what's happening there.</p>
`,
      examples: [
        { caption: 'Before and after:', noRun: true, lang: 'text', code: `result: {"day": "2027-01-08", "free": ["10:00", "14:00", "15:00", "16:00"]}
result: [cleared: free_slots for 2027-01-08. Call it again if needed]` }
      ]
    },
    {
      heading: 'The rule behind it',
      html: `
<div class="tbl"><table><tr><th>May go</th><th>Has to stay</th></tr><tr><td>Can be fetched again (calendar, stock, files)</td><td>What people have said</td></tr><tr><td>Superseded by something newer</td><td>Decisions, and the reasons for them</td></tr><tr><td>Large and already used</td><td>Errors that taught something</td></tr></table></div>
<p>And because of the cache (Lesson 7.2): not a little at every step, but <b>rarely and a lot at once</b>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'clearing-results-1',
      title: 'Clear, but with care',
      instructions: `<p>Write <code>clear_old(messages, keep, never)</code>. Give back a new list in which the contents of old tool results are replaced by <code>"[cleared: &lt;tool&gt;. Call it again if needed]"</code>.</p>
<ul><li>The last <code>keep</code> tool results stay</li><li>Results of tools in <code>never</code> always stay</li><li>Errors (<code>"error": True</code>) always stay</li><li>The original list isn't changed</li></ul>
<p>The name of the tool is in the assistant's message before: its <code>calls</code> have the same <code>id</code>.</p>`,
      starter: `def clear_old(messages, keep=2, never=()):
    return messages

M = [{"role": "assistant", "content": "", "calls": [{"id": "1", "name": "free_slots", "input": {}}]}, {"role": "tool", "id": "1", "content": "10:00, 14:00"}]
print(clear_old(M, keep=0))
`,
      hint: 'First build a dictionary from id to name. Then the positions of all tool results; <code>positions[:-keep]</code> goes wrong when <code>keep</code> is 0, so use <code>positions[:len(positions) - keep]</code>.',
      solution: `def clear_old(messages, keep=2, never=()):
    names = {c["id"]: c["name"] for m in messages for c in m.get("calls", [])}
    results = [i for i, m in enumerate(messages) if m["role"] == "tool"]
    old = set(results[:max(0, len(results) - keep)])
    out = []
    for i, m in enumerate(messages):
        if i in old and not m.get("error") and names.get(m["id"]) not in never:
            m = {**m, "content": f"[cleared: {names.get(m['id'])}. Call it again if needed]"}
        out.append(m)
    return out

M = [{"role": "assistant", "content": "", "calls": [{"id": "1", "name": "free_slots", "input": {}}]}, {"role": "tool", "id": "1", "content": "10:00, 14:00"}]
print(clear_old(M, keep=0))
`,
      tests: `def run(*items):
    out = []
    for i, (n, c, *e) in enumerate(items):
        out.append({"role": "assistant", "content": "", "calls": [{"id": str(i), "name": n, "input": {}}]})
        out.append({"role": "tool", "id": str(i), "content": c, **({"error": True} if e else {})})
    return out
C = lambda L: [m["content"] for m in L if m["role"] == "tool"]
test("The old one goes, the new one stays", lambda: assert_equal(C(clear_old(run(("a", "1"), ("b", "2")), keep=1)), ["[cleared: a. Call it again if needed]", "2"]))
test("Errors stay", lambda: assert_equal(C(clear_old(run(("a", "no", 1), ("b", "2")), keep=1)), ["no", "2"]))
test("Rosa's answers stay", lambda: assert_equal(C(clear_old(run(("ask_person", "blue"), ("b", "2")), keep=0, never=("ask_person",))), ["blue", "[cleared: b. Call it again if needed]"]))
def same():
    m = run(("a", "1")); clear_old(m, keep=0); assert_equal(C(m), ["1"])
test("The original stays as it was", same)
test("Fewer than keep", lambda: assert_equal(C(clear_old(run(("a", "1")), keep=5)), ["1"]))
`
    }
  ],
  quiz: [
    { q: 'Which old result may go without a worry?', options: ['The calendar from 20 minutes ago', 'Rosa\'s answer', 'What the customer said about the price'], answer: 0, explain: 'It can be fetched again, and by now it\'s outdated anyway.' },
    { q: 'Why do error messages often stay?', options: ['They\'re short, so it isn\'t worth the trouble of removing them from the context', 'They say what doesn\'t work, so that it isn\'t tried again', 'Because they\'re red'], answer: 1, explain: 'An error is also a finding.' },
    { q: 'Why does the call remain visible when its result is cleared?', options: ['For the bill', 'It can\'t be deleted, because the provider keeps every call that was made once and for all', 'So that the model knows what it has already done, and how to get it again'], answer: 2, explain: 'Otherwise it would start from the beginning.' }
  ],
  project:
  {
    id: 'clearing-results-p',
    title: 'What may go?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which results of your agent can be fetched again at any time?', placeholder: '...', rows: 4 }, { label: '2. Which only exist once?', placeholder: '...', rows: 4 }, { label: '3. Which can become wrong while the conversation goes on?', placeholder: '...', rows: 4 }, { label: '4. When do you tidy up: after how many steps or tokens?', placeholder: '...', rows: 4 }],
    checklist: ['What people have said is in the list of things that stay'],
    model: `<p><b>1:</b> paragraphs, water plan, plot info.</p>
<p><b>2:</b> the committee's answer, and what the member told us about the neighbour.</p>
<p><b>3:</b> the lending list.</p>
<p><b>4:</b> above 30,000 tokens, everything at once except the last three results.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
