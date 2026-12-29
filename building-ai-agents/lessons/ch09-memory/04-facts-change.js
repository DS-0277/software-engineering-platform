window.LESSONS.push({
  id: 'facts-change',
  title: 'When facts change',
  summary: 'Newer, older, and contradictory.',
  sections: [
    {
      heading: 'Two phone numbers',
      html: `
<p>In March, Noor says: "My number is 555-0101." In December: "I've got a new number, 555-0199." If you only ever add, both are there. Then chance decides which one Pip calls.</p>
<p>Four things can happen to a new fact:</p>
<ul><li><b>New</b>: nothing about it yet. Add it</li><li><b>Replaces</b>: same subject, new value. The old one gets an end date</li><li><b>Same</b>: already there. Refresh the date, don't add a second one</li><li><b>Contradicts</b>, and it isn't clear which one is right: keep both, and <b>ask</b></li></ul>
`
    },
    {
      heading: 'What counts is when it was said',
      html: `
<p>Not when it was saved. An import, a second pass, a repair of the database: all of them write later than the conversation. So an entry has <b>two</b> dates, or at least the right one.</p>
<p>And don't delete the old value, close it: <code>until: 2026-12-03</code>. Then you can still explain in January why Pip called the old number in November.</p>
`
    }
  ],
  exercises: [
    {
      id: 'facts-change-1',
      title: 'Replace, don\'t pile up',
      instructions: `<p>Write <code>save(memory, key, value, said_on)</code>. <code>memory</code> is a list of dictionaries with <code>key</code>, <code>value</code>, <code>on</code>, <code>until</code>. At most one entry per key is open (<code>until</code> is <code>None</code>).</p>
<ul><li>Nothing open for this key: add it, give back <code>"new"</code></li><li>Same value: set <code>on</code> to the later date, give back <code>"same"</code></li><li>Different value, and <code>said_on</code> is later than <code>on</code> of the open one: close the old one (<code>until = said_on</code>), add the new one, <code>"replaced"</code></li><li>Different value, but older: change nothing, <code>"ignored"</code></li><li>Different value on the <b>same day</b>: change nothing, <code>"ask"</code></li></ul>`,
      starter: `def save(memory, key, value, said_on):
    memory.append({"key": key, "value": value, "on": said_on, "until": None})
    return "new"

m = []
print(save(m, "phone", "555-0101", "2026-03-02"), save(m, "phone", "555-0199", "2026-12-03"), m)
`,
      hint: '<code>open = next((e for e in memory if e["key"] == key and e["until"] is None), None)</code>',
      solution: `def save(memory, key, value, said_on):
    current = next((e for e in memory if e["key"] == key and e["until"] is None), None)
    if current and current["value"] == value:
        current["on"] = max(current["on"], said_on)
        return "same"
    if current and said_on == current["on"]:
        return "ask"
    if current and said_on < current["on"]:
        return "ignored"
    if current:
        current["until"] = said_on
    memory.append({"key": key, "value": value, "on": said_on, "until": None})
    return "replaced" if current else "new"

m = []
print(save(m, "phone", "555-0101", "2026-03-02"), save(m, "phone", "555-0199", "2026-12-03"), m)
`,
      tests: `def go(*steps):
    m = []; r = [save(m, "phone", v, d) for v, d in steps]; return r, [(e["value"], e["until"]) for e in m]
test("New, then replaced", lambda: assert_equal(go(("1", "2026-03-02"), ("2", "2026-12-03")), (["new", "replaced"], [("1", "2026-12-03"), ("2", None)])))
test("An old import doesn't win", lambda: assert_equal(go(("2", "2026-12-03"), ("1", "2023-01-01")), (["new", "ignored"], [("2", None)])))
test("The same twice stays one", lambda: assert_equal(go(("1", "2026-03-02"), ("1", "2026-12-03")), (["new", "same"], [("1", None)])))
test("Two values on the same day: ask", lambda: assert_equal(go(("1", "2026-03-02"), ("2", "2026-03-02"))[0][1], "ask"))
def keys():
    m = []; save(m, "phone", "1", "2026-01-01"); save(m, "bike", "city", "2026-02-01"); assert_equal(len([e for e in m if e["until"] is None]), 2)
test("Different keys don't get in each other's way", keys)
`
    }
  ],
  quiz: [
    { q: 'A new phone number comes in. What happens to the old one?', options: ['It stays open as a second one', 'It\'s deleted without a trace', 'It gets an end date'], answer: 2, explain: 'Then only one is valid, and the past can still be explained.' },
    { q: 'Two dates: said on 3 March, saved on 5 May. Which one decides what\'s newer?', options: ['When it was said', 'When it was saved', 'The average'], answer: 0, explain: 'An import runs late and may still bring old facts.' },
    { q: 'Two contradicting facts from the same day. What does the agent do?', options: ['It takes the longer one', 'It asks', 'It deletes both'], answer: 1, explain: 'One question costs less than a wrong call.' }
  ],
  project:
  {
    id: 'facts-change-p',
    title: 'What changes?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A fact in your agent that changes often', placeholder: '...', rows: 4 }, { label: '2. One that almost never changes', placeholder: '...', rows: 4 }, { label: '3. A contradiction that could come up. How does it ask?', placeholder: '...', rows: 4 }, { label: '4. For how long do you keep the closed entries?', placeholder: '...', rows: 4 }],
    checklist: ['I know the difference between "said on" and "saved on"'],
    model: `<p><b>1:</b> who's looking after a plot during the holidays.</p>
<p><b>2:</b> the size of a plot.</p>
<p><b>3:</b> the list says 180 m², Mina says 210 m². "My list says 180 m². Shall I ask the committee to measure again?"</p>
<p><b>4:</b> two years.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
