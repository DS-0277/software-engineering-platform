window.LESSONS.push({
  id: 'finding-an-agent',
  title: 'Finding an agent',
  summary: 'Agent cards and signatures.',
  sections: [
    {
      heading: 'The sign on the door',
      html: `
<p>How does Pip know what Northwheel's agent can do, and how to reach it? There's a fixed place for that: a file on the firm's website, always in the same spot:</p>
<p><code>https://northwheel.example/.well-known/agent-card.json</code></p>
<p>This <b>agent card</b> is a sign on the door: who are we, what can we do, which door do you knock on, what do you need to show.</p>
`
    },
    {
      heading: 'Is the card genuine?',
      html: `
<p>Anybody can write "Northwheel" on a card. Two things help:</p>
<ol><li><b>The address.</b> You fetched the card from <code>northwheel.example</code>, over a secure connection. If you know this address from the last invoice, that's already a lot. If you found it in a mail, it's nothing</li><li><b>The signature.</b> Since version 1.0, a card can be signed. For this, the card is brought into a fixed form (so that a space doesn't change anything), and the firm signs it with its secret key. With the public key, anybody can check: <b>unchanged, and from the owner of this key</b></li></ol>
<p>And even then you only know <b>who</b> it is. Not whether it delivers on time.</p>
`,
      examples: [
        { caption: 'Sign and check', code: `import hashlib, hmac, json

SECRET = b"northwheel-secret"                       # simplified: one shared secret. Real cards use a pair: secret and public key

def canonical(card):
    """The same card always gives the same text: sorted, without spaces, without the signature itself."""
    return json.dumps({k: v for k, v in card.items() if k != "signature"}, sort_keys=True, separators=(",", ":"))

def sign(card):
    return {**card, "signature": hmac.new(SECRET, canonical(card).encode(), hashlib.sha256).hexdigest()[:16]}

def genuine(card):
    return hmac.compare_digest(card.get("signature", ""), sign(card)["signature"])

card = sign({"name": "Northwheel Orders", "url": "https://northwheel.example/a2a", "skills": ["offer", "order"]})
print("original:       ", genuine(card))
print("fields swapped: ", genuine(dict(reversed(card.items()))))
print("one word changed:", genuine({**card, "url": "https://n0rthwheel.example/a2a"}))` }
      ]
    },
    {
      heading: 'Where do you get the addresses?',
      html: `
<p>Better not from the model. "Search the internet for a supplier's agent and order there" is an invitation to every swindler. For now, use a <b>list of your own</b>: five partners that Rosa knows, with address and key. New ones only get on it through a person.</p>
`
    }
  ],
  exercises: [
    {
      id: 'finding-an-agent-1',
      title: 'Read a card',
      instructions: `<p>Write <code>choose_door(card, known, speaks=("JSONRPC",), version="1.0")</code>. <code>card</code> has <code>name</code>, <code>supportedInterfaces</code> (list of <code>{"url", "protocolBinding", "protocolVersion"}</code>, the firm's favourite first) and <code>skills</code> (list of <code>{"id"}</code>). <code>known</code> is a dictionary from host to the list of skills we want to use there. Give back <code>(url, skills)</code>: the first interface that fits (a binding from <code>speaks</code>, the right version, <code>https://</code>, and a host from <code>known</code>), and the sorted list of the skills that are both on offer <b>and</b> wanted. If nothing fits, <code>None</code>.</p>`,
      starter: `def choose_door(card, known, speaks=("JSONRPC",), version="1.0"):
    return card["supportedInterfaces"][0]["url"], []

card = {"name": "N", "skills": [{"id": "offer"}], "supportedInterfaces": [{"url": "https://n.example/a2a", "protocolBinding": "JSONRPC", "protocolVersion": "1.0"}]}
print(choose_door(card, {"n.example": ["offer"]}))
`,
      hint: '<code>from urllib.parse import urlparse</code>, then <code>urlparse(url).scheme</code> and <code>.hostname</code>. Not <code>startswith</code>: <code>https://n.example.evil.example</code> also begins with <code>https://n.example</code>.',
      solution: `from urllib.parse import urlparse

def choose_door(card, known, speaks=("JSONRPC",), version="1.0"):
    for door in card["supportedInterfaces"]:
        url = urlparse(door["url"])
        if door["protocolBinding"] in speaks and door["protocolVersion"] == version and url.scheme == "https" and url.hostname in known:
            offered = {s["id"] for s in card["skills"]}
            return door["url"], sorted(offered & set(known[url.hostname]))
    return None

card = {"name": "N", "skills": [{"id": "offer"}], "supportedInterfaces": [{"url": "https://n.example/a2a", "protocolBinding": "JSONRPC", "protocolVersion": "1.0"}]}
print(choose_door(card, {"n.example": ["offer"]}))
`,
      tests: `D = lambda url, b="JSONRPC", v="1.0": {"url": url, "protocolBinding": b, "protocolVersion": v}
C = lambda *d: {"name": "N", "skills": [{"id": "order"}, {"id": "offer"}, {"id": "gossip"}], "supportedInterfaces": list(d)}
K = {"n.example": ["offer", "order", "repair"]}
test("The first one that fits", lambda: assert_equal(choose_door(C(D("https://n.example/g", "GRPC"), D("https://n.example/old", v="0.3"), D("https://n.example/a")), K), ("https://n.example/a", ["offer", "order"])))
test("A stranger's host", lambda: assert_equal(choose_door(C(D("https://n.example.evil.example/a")), K), None))
test("Not encrypted", lambda: assert_equal(choose_door(C(D("http://n.example/a")), K), None))
`
    }
  ],
  quiz: [
    { q: 'Where do you find a firm\'s agent card?', options: ['In the model\'s memory', 'At a fixed place on its website: <code>/.well-known/agent-card.json</code>', 'In a public list in which every firm with an agent has to be entered'], answer: 1, explain: 'Always in the same spot, so that programs can find it.' },
    { q: 'What does a valid signature prove?', options: ['That the card comes from the owner of the key and hasn\'t been changed', 'That the firm is honest', 'That the price is right'], answer: 0, explain: 'Who, not how good.' },
    { q: 'Where should Pip get the addresses of its partners?', options: ['From the mail that arrived today', 'From a web search', 'From a list that Rosa maintains'], answer: 2, explain: 'New ones only through a person.' }
  ],
  project:
  {
    id: 'finding-an-agent-p',
    title: 'A card for your agent',
    instructions: `<p>Imagine other agents could talk to yours.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Name and one sentence', placeholder: '...', rows: 4 }, { label: '2. At most three skills, each with an example', placeholder: '...', rows: 4 }, { label: '3. What must somebody show in order to come in?', placeholder: '...', rows: 4 }, { label: '4. What do you deliberately **not** put on the card?', placeholder: '...', rows: 4 }],
    checklist: ['A stranger may read all of this'],
    model: `<p><b>1:</b> Allotment Riverside. Answers questions about our rules and dates.</p>
<p><b>2:</b> <code>ask-rules</code> ("Is a pond allowed?"), <code>free-plots</code> ("Is there a free plot?").</p>
<p><b>3:</b> nothing for the first, for the second a member's sign-in.</p>
<p><b>4:</b> that it can also change the waiting list.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
