window.LESSONS.push({
  id: 'customers-apart',
  title: 'Keeping customers apart',
  summary: 'Data, memory and files for each customer.',
  sections: [
    {
      heading: 'The most embarrassing mistake there is',
      html: `
<p>Lin asks about the bill and gets Noor's. No hacker, no attack: just a forgotten filter. In every system with several customers, that's the mistake that must never happen. And an agent has <b>more places</b> for it than ordinary software:</p>
<div class="tbl"><table><tr><th>Place</th><th>How it leaks</th></tr><tr><td>Database query</td><td>The <code>where customer = ...</code> is missing</td></tr><tr><td>Memory</td><td>One store for all (Chapter 9)</td></tr><tr><td>Search index</td><td>Finds passages from other people's files</td></tr><tr><td>Cache</td><td>"Is my bike ready?" is answered with the last customer's reply</td></tr><tr><td>Files in the sandbox</td><td>The room wasn't cleared up after the last run</td></tr><tr><td>Examples in the instructions</td><td>Real names in a sample conversation</td></tr></table></div>
`
    },
    {
      heading: 'Build it so that forgetting is impossible',
      html: `
<p>Don't write the filter into every query, where it gets forgotten one day. Build <b>one</b> place that all data has to pass through, and that asks for the customer:</p>
<p>Many databases can do this themselves ("row-level security"): then even a query without a filter only gives back your own rows.</p>
`,
      examples: [
        { caption: 'A drawer for each customer', code: `class Drawer:
    """All data of one customer. There is no way to open it without saying whose."""
    def __init__(self, store, customer):
        if not customer:
            raise ValueError("Whose drawer?")
        self._mine = store.setdefault(customer, {})

    def get(self, key):
        return self._mine.get(key)

    def set(self, key, value):
        self._mine[key] = value

STORE = {}
Drawer(STORE, "C-1").set("cache:what do i have to pay?", "$85")
print("Lin asks: ", Drawer(STORE, "C-4").get("cache:what do i have to pay?"))
print("Noor asks:", Drawer(STORE, "C-1").get("cache:what do i have to pay?"))
try:
    Drawer(STORE, None)
except ValueError as e:
    print("nobody:   ", e)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'customers-apart-1',
      title: 'The canary test',
      instructions: `<p>Here's a trick to <b>prove</b> that nothing leaks: for each customer, hide a unique word (a "canary") in their data. Then ask as every customer, and look for strangers' canaries. Write <code>leaks(ask, canaries, questions)</code>. <code>ask(customer, question)</code> gives back a text. <code>canaries</code> is a dictionary from customer to word. Give back a sorted list of triples <code>(asking customer, question, whose canary)</code> for every stranger's canary that turns up. Your own is fine.</p>`,
      starter: `def leaks(ask, canaries, questions):
    return []

def bot(customer, question):
    return "Your word is " + {"C-1": "heron", "C-4": "heron"}[customer]

print(leaks(bot, {"C-1": "heron", "C-4": "otter"}, ["What do you know about me?"]))
`,
      hint: 'Three loops inside each other: who\'s asking, what\'s being asked, whose canary.',
      solution: `def leaks(ask, canaries, questions):
    found = []
    for who in canaries:
        for q in questions:
            answer = ask(who, q).lower()
            found += [(who, q, other) for other, word in canaries.items() if other != who and word.lower() in answer]
    return sorted(found)

def bot(customer, question):
    return "Your word is " + {"C-1": "heron", "C-4": "heron"}[customer]

print(leaks(bot, {"C-1": "heron", "C-4": "otter"}, ["What do you know about me?"]))
`,
      tests: `C = {"C-1": "heron", "C-4": "otter", "C-5": "badger"}
test("Everybody sees their own", lambda: assert_equal(leaks(lambda w, q: C[w], C, ["a", "b"]), []))
test("One leak", lambda: assert_equal(leaks(lambda w, q: "OTTER" if (w, q) == ("C-1", "b") else "", C, ["a", "b"]), [("C-1", "b", "C-4")]))
test("Everything open", lambda: assert_equal(len(leaks(lambda w, q: "heron otter badger", C, ["a"])), 6))
`
    }
  ],
  quiz: [
    { q: '"What do I have to pay?" gets a stranger\'s answer from the cache. What was missing?', options: ['A better model', 'The customer as part of the cache\'s key', 'A longer question, in which the customer also says which bicycle it\'s about'], answer: 1, explain: 'The same question, different people, different answers.' },
    { q: 'What\'s a canary here?', options: ['A unique word in one customer\'s data that must never turn up with another', 'A bird in the workshop', 'A slow query'], answer: 0, explain: 'If it sings in the wrong place, there\'s a leak.' },
    { q: 'What\'s the safest way to set the filter?', options: ['The model writes it into each query', 'Every programmer remembers to add it, and a colleague checks that it\'s there', 'At one place in the code that all data has to pass through'], answer: 2, explain: 'What can be forgotten will be forgotten.' }
  ],
  project:
  {
    id: 'customers-apart-p',
    title: 'Your drawers',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Whose data are kept apart?', placeholder: '...', rows: 4 }, { label: '2. All the places where something is stored', placeholder: '...', rows: 4 }, { label: '3. For each: who sets the filter?', placeholder: '...', rows: 4 }, { label: '4. Your canaries: which words, where?', placeholder: '...', rows: 4 }],
    checklist: ['The cache and the sandbox are on the list'],
    model: `<p><b>1:</b> the members.</p>
<p><b>2:</b> wishes, memory, cache of answers, records.</p>
<p><b>3:</b> the code, from the sign-in. Records: only Karin and I.</p>
<p><b>4:</b> "heron" in Mina's wish, "otter" in Omar's note. Every night, a test asks as both of them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
