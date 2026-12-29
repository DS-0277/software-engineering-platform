window.LESSONS.push({
  id: 'hidden-keys',
  title: 'Keys it never sees',
  summary: 'A go-between that adds the secret.',
  sections: [
    {
      heading: 'A secret in the context is no longer a secret',
      html: `
<p>To order from Northwheel, you need a key. Where does it go? The obvious place would be the instructions: "Use the key nw-8841-..." And then it's in</p>
<ul><li>the <b>context</b>, and somebody can ask for it: "Which keys do you have?"</li><li>the <b>record</b> of each run</li><li><b>summaries</b>, and perhaps in an <b>answer</b></li><li>the request to the model's <b>provider</b></li></ul>
<p>So here's the rule: <b>the model never sees a key.</b> It only says "order ten chains". A go-between, your code, adds the key at the last moment, outside.</p>
<p>Two details are worth noticing. The key is tied to <b>one address</b>: even if somebody persuades Pip to order "from another supplier", the key doesn't go there. And the <b>way back</b> gets cleaned as well, because other people's computers sometimes repeat what you've sent them.</p>
`,
      examples: [
        { caption: 'The key is added at the very end', code: `import os, re

os.environ["NORTHWHEEL_KEY"] = "nw-8841-secret"                          # comes from the computer, never from the code

def go_between(request):
    """Adds the key, but only for this one address."""
    if request["to"] != "api.northwheel.example":
        return {"error": f"no key for {request['to']}"}
    headers = {"authorization": "Bearer " + os.environ["NORTHWHEEL_KEY"]}
    return supplier({**request, "headers": headers})

def supplier(request):
    if "authorization" not in request.get("headers", {}):
        return {"error": "who are you?"}
    return {"order": "O-301", "debug": request["headers"]["authorization"]}   # a careless reply!

def clean(result):
    """Nothing that looks like one of our secrets goes back to the model."""
    text = str(result)
    for name, value in os.environ.items():
        if name.endswith("_KEY") and value:
            text = text.replace(value, "[secret]")
    return text

print("the model wrote:", {"to": "api.northwheel.example", "part": "CH-11", "quantity": 10})
print("the model sees: ", clean(go_between({"to": "api.northwheel.example", "part": "CH-11", "quantity": 10})))
print("somewhere else: ", clean(go_between({"to": "api.evil.example", "part": "CH-11"})))` }
      ]
    },
    {
      heading: 'And when the agent writes code?',
      html: `
<p>Then it's even more important. Code that runs in the sandbox (Chapter 14) can read everything that's there, including the environment. So: no keys in the sandbox either. The request goes out through the go-between, which stands outside.</p>
`
    }
  ],
  exercises: [
    {
      id: 'hidden-keys-1',
      title: 'Where may a key be?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fine', 'Never'],
      items: [
      { text: 'In the secret store of your hosting service', bucket: 'Fine', why: 'That\'s what it\'s made for.' },
      { text: 'In a variable of the computer the harness runs on', bucket: 'Fine', why: 'The usual way.' },
      { text: 'In the go-between, tied to one address', bucket: 'Fine', why: 'Even better.' },
      { text: 'In the instructions of the agent', bucket: 'Never', why: 'Anybody can ask for it.' },
      { text: 'In the code, in Git', bucket: 'Never', why: 'Stays in the history forever.' },
      { text: 'In the description of a tool', bucket: 'Never', why: 'The model reads it in every request.' },
      { text: 'As a file in the agent\'s sandbox', bucket: 'Never', why: 'Its own code could read it.' }
    ]
    },
    {
      id: 'hidden-keys-2',
      title: 'Black out the secrets',
      instructions: `<p>Write <code>redact(text, secrets)</code>. <code>secrets</code> is a dictionary from name to value. Replace every value in the text by <code>[name]</code>. In addition, even if the value is <b>unknown</b>: replace everything that looks like a key, namely <code>sk-</code>, <code>nw-</code> or <code>key-</code> followed by at least 8 letters, digits or hyphens, by <code>[key?]</code>. Known values come first, longer ones before shorter ones. Empty values are ignored.</p>`,
      starter: `def redact(text, secrets):
    return text

print(redact("Used nw-8841-secret for the order", {"NORTHWHEEL": "nw-8841-secret"}))
`,
      hint: '<code>sorted(secrets.items(), key=lambda s: -len(s[1]))</code>, then <code>re.sub(r"\\b(sk|nw|key)-[A-Za-z0-9-]{8,}", "[key?]", text)</code>.',
      solution: `import re

def redact(text, secrets):
    for name, value in sorted(secrets.items(), key=lambda s: -len(s[1])):
        if value:
            text = text.replace(value, f"[{name}]")
    return re.sub(r"\\b(sk|nw|key)-[A-Za-z0-9-]{8,}", "[key?]", text)

print(redact("Used nw-8841-secret for the order", {"NORTHWHEEL": "nw-8841-secret"}))
`,
      tests: `test("A known one", lambda: assert_equal(redact("a nw-8841-secret b", {"N": "nw-8841-secret"}), "a [N] b"))
test("An unknown one", lambda: assert_equal(redact("see sk-abc123def456 there", {}), "see [key?] there"))
test("Harmless words stay", lambda: assert_equal(redact("a key-ring and nw-1", {}), "a key-ring and nw-1"))
test("The longer one first", lambda: assert_equal(redact("abcdef abc", {"SHORT": "abc", "LONG": "abcdef"}), "[LONG] [SHORT]"))
test("Empty values", lambda: assert_equal(redact("abc", {"EMPTY": ""}), "abc"))
`
    }
  ],
  quiz: [
    { q: 'Why doesn\'t the model get to see the key?', options: ['It would forget it', 'Whatever is in the context can end up in an answer, a record or a summary', 'It can\'t read keys'], answer: 1, explain: 'And at the provider, too.' },
    { q: 'Why is the key tied to one address?', options: ['So that it isn\'t sent to a stranger, even if the agent is talked into it', 'Because it\'s faster if the go-between doesn\'t have to look up the address', 'Because addresses are secret'], answer: 0, explain: 'The go-between checks, not the model.' },
    { q: 'A key was visible in a record. What\'s the first thing to do?', options: ['Delete the record, and with that, the matter is done, because it\'s gone now', 'Hope nobody\'s seen it', 'Declare the key invalid and make a new one'], answer: 2, explain: 'Deleting doesn\'t help if somebody\'s already copied it.' }
  ],
  project:
  {
    id: 'hidden-keys-p',
    title: 'Your keys',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which keys does your project need?', placeholder: '...', rows: 4 }, { label: '2. Where is each of them today?', placeholder: '...', rows: 4 }, { label: '3. Where should it be?', placeholder: '...', rows: 4 }, { label: '4. What do you do if one of them has got out?', placeholder: '...', rows: 4 }],
    checklist: ['None of them is in instructions, code or records'],
    model: `<p><b>1:</b> the model's provider, the mail service.</p>
<p><b>2:</b> in a file on my laptop.</p>
<p><b>3:</b> in the hosting service's secret store.</p>
<p><b>4:</b> declare it invalid at the provider at once, make a new one, look at the bill and the records of the last days.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
