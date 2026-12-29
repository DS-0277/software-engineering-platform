window.LESSONS.push({
  id: 'who-keeps-it',
  title: 'Who keeps the conversation',
  summary: 'Your database or the provider\'s.',
  sections: [
    {
      heading: 'Everything, again, every time',
      html: `
<p>A model forgets everything after each request. So somebody has to keep the conversation. There are two ways:</p>
<ul><li><b>You keep it.</b> Your program holds the list of messages and sends all of it at each step</li><li><b>The provider keeps it.</b> You send only what's new, with a reference to what came before</li></ul>
<p>The second one sounds easier. Less to send, less to store. But the bill usually stays the same, because the model still has to read everything.</p>
`
    },
    {
      heading: 'What speaks for keeping it yourself',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>You keep it</th><th>The provider keeps it</th></tr><tr><td>Can I change to another provider?</td><td>yes, tomorrow</td><td>not in the middle of a conversation</td></tr><tr><td>Can I look at last month's run?</td><td>yes</td><td>as long as they store it</td></tr><tr><td>Can I shorten or repair the history?</td><td>yes</td><td>only the way they allow</td></tr><tr><td>Who has the customers' data?</td><td>you</td><td>both of you</td></tr><tr><td>Work for me</td><td>a table in the database</td><td>almost none</td></tr></table></div>
<p>A good middle way: use the provider's memory for <b>speed</b>, and keep a complete copy for yourself. The provider can lose it, you can't.</p>
`,
      examples: [
        { caption: 'The provider keeps it: two ways, checked in December 2026. Not for running here:', noRun: true, lang: 'python', code: `# OpenAI's Responses API: name the previous response
second = client.responses.create(
    model=MODEL,
    previous_response_id=first.id,
    input="And how much is it?",
)

# A list of your own, for any provider: add, and send all of it
messages.append({"role": "user", "content": "And how much is it?"})` }
      ]
    },
    {
      heading: 'The list is your agent\'s diary',
      html: `
<p>There's another reason. The list of messages is also your record, your test case and your save point. In Chapter 11, Pip waits three days for a part. That works because the list lies in <i>our</i> database, and any computer can take it up again.</p>
`
    }
  ],
  exercises: [
    {
      id: 'who-keeps-it-1',
      title: 'A conversation that survives',
      instructions: `<p>Write a small store. <code>save(store, id, messages)</code> puts the messages into the dictionary <code>store</code> <b>as JSON text</b>, <code>load(store, id)</code> gives them back, and for an unknown id an empty list. Why as text? Because then it's a real copy: whoever changes the list afterwards doesn't change what was saved.</p>`,
      starter: `import json

def save(store, id, messages):
    store[id] = messages

def load(store, id):
    return store[id]

db = {}
talk = [{"role": "user", "content": "Is it ready?"}]
save(db, "noor", talk)
talk.append({"role": "assistant", "content": "Yes, $85."})
print(load(db, "noor"))
`,
      hint: '<code>json.dumps(messages)</code> when saving, <code>json.loads(...)</code> when loading. For the unknown id: <code>if id not in store</code>.',
      solution: `import json

def save(store, id, messages):
    store[id] = json.dumps(messages)

def load(store, id):
    return json.loads(store[id]) if id in store else []

db = {}
talk = [{"role": "user", "content": "Is it ready?"}]
save(db, "noor", talk)
talk.append({"role": "assistant", "content": "Yes, $85."})
print(load(db, "noor"))
`,
      tests: `def copy():
    d, m = {}, [{"role": "user", "content": "a"}]
    save(d, "x", m); m.append({"role": "user", "content": "b"})
    assert_equal(len(load(d, "x")), 1)
test("What was saved stays as it was", copy)
def text():
    d = {}; save(d, "x", []); assert_true(isinstance(d["x"], str), "store it as text")
test("It's stored as text", text)
test("An unknown conversation is empty", lambda: assert_equal(load({}, "nobody"), []))
`
    }
  ],
  quiz: [
    { q: 'The provider keeps the conversation. Does that make it cheaper?', options: ['Usually not, because the model still has to read all of it', 'Yes, by about half, because only your newest message is sent over the line', 'Yes, it\'s free'], answer: 0, explain: 'You save on sending, not on reading.' },
    { q: 'What\'s a good reason to keep a full copy yourself?', options: ['It\'s faster, because your own computer is closer than the provider\'s', 'You can look things up, change provider, and go on after a crash', 'The provider asks for it'], answer: 1, explain: 'The list is your record and your save point.' },
    { q: 'Why does the store in the exercise save text and not the list itself?', options: ['Text is shorter', 'Lists can\'t be saved', 'So that later changes to the list don\'t change what was saved'], answer: 2, explain: 'Otherwise your record would quietly rewrite itself.' }
  ],
  project:
  {
    id: 'who-keeps-it-p',
    title: 'Your diary',
    instructions: `<p>Decide who keeps the conversations of your own agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who keeps them, and why?', placeholder: '...', rows: 4 }, { label: '2. For how long?', placeholder: '...', rows: 4 }, { label: '3. Who may read them?', placeholder: '...', rows: 4 }, { label: '4. What would you do if your provider were gone tomorrow?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a date on which old conversations are deleted', 'I can answer question 4 in one sentence'],
    model: `<p><b>1:</b> we do, in a small database. There are names in it, and I want them in one place only.</p>
<p><b>2:</b> three months, then everything is deleted except the numbers.</p>
<p><b>3:</b> me, and the person concerned if they ask.</p>
<p><b>4:</b> I'd send the same lists to another one, and test for an afternoon.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
