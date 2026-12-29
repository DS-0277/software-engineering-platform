window.LESSONS.push({
  id: 'no-sessions',
  title: 'No sessions',
  summary: 'The 2026 version, and passing state openly.',
  sections: [
    {
      heading: 'A server that forgets',
      html: `
<p>Older versions of MCP began with a handshake, and after that the server remembered who you were. That sounds comfortable, but it made life hard: whoever ran three copies of a server had to make sure each client always reached the same one. If one crashed, all its conversations were gone.</p>
<p>Since the version of 28 July 2026, there's <b>no session</b> any more. Every request brings everything along: the version, what the client can do, and who it is. Any copy can answer any request.</p>
`
    },
    {
      heading: 'And if you need a memory?',
      html: `
<p>Say Pip is putting together an order in several steps. Where's the half-finished order? Not "in the session", but <b>openly</b>: the server creates a number and gives it back. The model passes it along with the next call.</p>
<p>This has an advantage nobody thinks of at first: the number stands in the conversation. You can see it in the record, two agents can work on the same draft, and after a crash things simply go on.</p>
`,
      examples: [
        { caption: 'State with an open number', code: `import json

DRAFTS = {}                                    # in reality: a table in the database

def start_order():
    id = f"draft-{len(DRAFTS) + 1}"
    DRAFTS[id] = []
    return {"draft": id, "next": "add_part(draft, part, quantity), then place_order(draft)"}

def add_part(draft, part, quantity):
    if draft not in DRAFTS:
        return {"error": f"No draft {draft}. Begin with start_order()."}
    DRAFTS[draft].append((part, quantity))
    return {"draft": draft, "parts": DRAFTS[draft]}

d = start_order()
print(d)
print(add_part(d["draft"], "CH-11", 5))
print(add_part("draft-9", "CH-11", 5))`, jsCaption: 'The same in JavaScript:', js: `const drafts = new Map();                      // in reality: a table in the database

function startOrder() {
  const id = "draft-" + (drafts.size + 1);
  drafts.set(id, []);
  return { draft: id, next: "addPart(draft, part, quantity), then placeOrder(draft)" };
}
function addPart(draft, part, quantity) {
  if (!drafts.has(draft)) return { error: \`No draft \${draft}. Begin with startOrder().\` };
  drafts.get(draft).push([part, quantity]);
  return { draft, parts: drafts.get(draft) };
}

const d = startOrder();
console.log(d);
console.log(addPart(d.draft, "CH-11", 5));
console.log(addPart("draft-9", "CH-11", 5));` }
      ],
      tip: 'A number that\'s easy to guess is an invitation. Use a random one, and check with <i>every</i> call whether this customer may see this draft. The number is a name, not a key.'
    }
  ],
  exercises: [
    {
      id: 'no-sessions-1',
      title: 'Stateless, with an open number',
      instructions: `<p>Write <code>cart(store, action, id=None, item=None, new_id=...)</code> for a shopping cart. <code>store</code> is the only memory.</p>
<ul><li><code>"open"</code>: creates an empty cart under <code>new_id()</code> and gives back <code>{"id": ...}</code></li><li><code>"add"</code>: adds <code>item</code>, gives back <code>{"id": ..., "count": n}</code></li><li><code>"close"</code>: gives back <code>{"id": ..., "items": [...]}</code> and removes the cart</li><li>unknown id: <code>{"error": ...}</code> with the id in the text</li></ul>`,
      starter: `import secrets

def cart(store, action, id=None, item=None, new_id=lambda: secrets.token_hex(4)):
    return {}

db = {}
c = cart(db, "open")
print(c, cart(db, "add", c.get("id"), "chain"))
`,
      hint: 'Handle <code>"open"</code> first. After that, one check for the unknown id is enough for both other actions. <code>store.pop(id)</code> removes and gives back.',
      solution: `import secrets

def cart(store, action, id=None, item=None, new_id=lambda: secrets.token_hex(4)):
    if action == "open":
        id = new_id()
        store[id] = []
        return {"id": id}
    if id not in store:
        return {"error": f"No cart {id}. Use action open first."}
    if action == "add":
        store[id].append(item)
        return {"id": id, "count": len(store[id])}
    return {"id": id, "items": store.pop(id)}

db = {}
c = cart(db, "open")
print(c, cart(db, "add", c.get("id"), "chain"))
`,
      tests: `def whole():
    db = {}; i = cart(db, "open", new_id=lambda: "k1")["id"]; cart(db, "add", i, "a"); r = cart(db, "add", i, "b")
    assert_equal(r, {"id": "k1", "count": 2}); assert_equal(cart(db, "close", i), {"id": "k1", "items": ["a", "b"]}); assert_equal(db, {})
test("Open, add twice, close", whole)
def two():
    db, n = {}, iter("xy"); a = cart(db, "open", new_id=lambda: next(n))["id"]; b = cart(db, "open", new_id=lambda: next(n))["id"]; cart(db, "add", a, "1")
    assert_equal(cart(db, "close", b)["items"], [])
test("Two carts don't mix", two)
test("An unknown id is named in the error", lambda: assert_true("zz" in cart({}, "add", "zz", "a")["error"], "name the id"))
`
    }
  ],
  quiz: [
    { q: 'What does every request bring along since the 2026 version?', options: ['Version, abilities and identity of the client', 'Only a session number', 'The whole conversation so far, so that the server can read what it\'s about'], answer: 0, explain: 'So any copy of the server can answer.' },
    { q: 'Where does a half-finished order live in a server without sessions?', options: ['In the memory of the connection, which stays open until the order is finished', 'In a database, under a number that\'s passed openly', 'Nowhere'], answer: 1, explain: 'The model passes the number along with the next call.' },
    { q: 'Is an open number protection enough?', options: ['Yes, if it\'s long', 'Yes, nobody sees it', 'No, every call has to check whether this person may use it'], answer: 2, explain: 'A number is a name, not a key.' }
  ],
  project:
  {
    id: 'no-sessions-p',
    title: 'Where\'s your state?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A job in your agent that needs several calls', placeholder: '...', rows: 4 }, { label: '2. What has to be remembered in between?', placeholder: '...', rows: 4 }, { label: '3. What\'s the open number called, and which tool hands it out?', placeholder: '...', rows: 4 }, { label: '4. What happens to drafts that nobody ever finishes?', placeholder: '...', rows: 4 }],
    checklist: ['My server could be restarted between two calls', 'There\'s a date when old drafts are deleted'],
    model: `<p><b>1:</b> borrowing three tools at once.</p>
<p><b>2:</b> the list of tools, and the day.</p>
<p><b>3:</b> <code>loan</code>, from <code>start_loan(day)</code>.</p>
<p><b>4:</b> after 24 hours they're gone, and the error says so.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
