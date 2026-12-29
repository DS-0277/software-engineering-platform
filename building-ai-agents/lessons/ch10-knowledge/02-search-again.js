window.LESSONS.push({
  id: 'search-again',
  title: 'Searching again, better',
  summary: 'Rewriting the question after a poor result.',
  sections: [
    {
      heading: 'Nobody finds it the first time',
      html: `
<p>You search for "bike makes noise", find nothing useful, and try "chain grinding". You've learned from the first result what the thing is called <b>here</b>. An agent can do the same, if you let it, and if the result helps it.</p>
<p>Four good moves after a poor result:</p>
<ul><li><b>Other words</b>: "make it cheaper" becomes "discount", "half price"</li><li><b>Broader</b>: "child's bike 20 inch brakes" becomes "children"</li><li><b>Split</b>: two questions in one become two searches</li><li><b>Follow a trail</b>: the hit says "see warranty", so search for that</li></ul>
<p>The second line is worth its weight in gold. "Nothing found" is a dead end. "These pages exist" is a signpost, and the model finds "Children" right away.</p>
`,
      examples: [
        { caption: 'Give a useful answer when nothing is found', code: `from spoke import Shop

shop = Shop()

def search(query):
    hits = shop.search_guide(query)["found"]
    if hits:
        return hits
    titles = "Opening hours, Loan bikes, Warranty, Paying, Cancelling, Collecting, Electric bikes, Children"
    return f"Nothing found for '{query}'. Try one or two simple words. The guide has these pages: {titles}."

for query in ["discount for my daughter", "kids", "children"]:
    print(f"{query:26}", search(query))` }
      ]
    },
    {
      heading: 'The brake',
      html: `
<p>Searching again is good, searching forever isn't. After three poor attempts, the seventh won't be any better. So the harness says:</p>
<ul><li>the <b>same search again</b> gives no new result, but the message: "You've already searched for that"</li><li>after <b>three</b> searches without anything new: "Answer with what you have, or say that it isn't in the guide"</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'search-again-1',
      title: 'A search with a memory',
      instructions: `<p>Write the class <code>Search(find, most=4)</code>. <code>find(query)</code> gives back a list of titles. The method <code>ask(query)</code> gives back a text:</p>
<ul><li>the same query as before (small and capital letters and spaces at the ends don't matter): <code>"Already searched. Use other words."</code> This doesn't count as a new search</li><li>after <code>most</code> counted searches: <code>"Enough searched. Answer with what you have, or say it is not there."</code></li><li>no hits: <code>"Nothing found. Try fewer or simpler words."</code></li><li>only titles that already came up earlier: <code>"Nothing new."</code></li><li>otherwise the <b>new</b> titles, joined with <code>", "</code></li></ul>
<p>Check in this order.</p>`,
      starter: `class Search:
    def __init__(self, find, most=4):
        self.find = find

    def ask(self, query):
        return ", ".join(self.find(query))

s = Search(lambda q: ["Children"] if "child" in q else [])
print(s.ask("kids"), s.ask("children"), s.ask("Children "))
`,
      hint: 'Two sets: the queries that have been asked and the titles that have been seen.',
      solution: `class Search:
    def __init__(self, find, most=4):
        self.find, self.most = find, most
        self.asked, self.seen = set(), set()

    def ask(self, query):
        q = query.strip().lower()
        if q in self.asked:
            return "Already searched. Use other words."
        if len(self.asked) >= self.most:
            return "Enough searched. Answer with what you have, or say it is not there."
        self.asked.add(q)
        hits = self.find(q)
        if not hits:
            return "Nothing found. Try fewer or simpler words."
        new = [h for h in hits if h not in self.seen]
        self.seen.update(new)
        return ", ".join(new) or "Nothing new."

s = Search(lambda q: ["Children"] if "child" in q else [])
print(s.ask("kids"), s.ask("children"), s.ask("Children "))
`,
      tests: `def make(most=4): return Search(lambda q: {"a": ["One", "Two"], "b": ["Two"], "c": ["Two", "Three"]}.get(q, []), most)
def new():
    s = make(); assert_equal([s.ask("a"), s.ask("b"), s.ask("c")], ["One, Two", "Nothing new.", "Three"])
test("Only what's new", new)
def twice():
    s = make(); s.ask("a"); assert_equal(s.ask(" A "), "Already searched. Use other words.")
test("The same again", twice)
def full():
    s = make(2); s.ask("a"); s.ask("a"); s.ask("x"); assert_true(s.ask("c").startswith("Enough"), "after two counted searches, it's over")
test("At some point, it's enough", full)
test("Nothing found", lambda: assert_true(make().ask("zzz").startswith("Nothing found"), "help the model along"))
`
    }
  ],
  quiz: [
    { q: 'What helps the model most after an empty search?', options: ['A list of what there is, and a tip for the next attempt', '"Error 404"', 'An empty list, because then the model sees at once that there\'s nothing there'], answer: 0, explain: 'A signpost instead of a dead end.' },
    { q: 'Two questions in one sentence. What does a good search do?', options: ['It searches for the whole sentence', 'It answers one of them', 'It searches twice, once for each'], answer: 2, explain: 'One mixed search often finds half of both.' },
    { q: 'Why do you limit the number of searches?', options: ['Searching is forbidden', 'After three poor attempts, the seventh rarely brings anything new', 'Because the guide gets worn out'], answer: 1, explain: 'Then "it isn\'t in the guide" is the right answer.' }
  ],
  project:
  {
    id: 'search-again-p',
    title: 'Words of your customers',
    instructions: `<p>People ask with their words, your documents answer with others.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five things people say, and what they\'re called in your documents', placeholder: '...', rows: 4 }, { label: '2. A question that needs two searches', placeholder: '...', rows: 4 }, { label: '3. What does your tool say when it finds nothing?', placeholder: '...', rows: 4 }],
    checklist: ['The answer in 3 helps with the next attempt'],
    model: `<p><b>1:</b> hut: garden house. Bonfire: open fire. Rent: annual contribution. Leave: give notice. Tap: water point.</p>
<p><b>2:</b> "Can I build a shed, and who do I have to ask?"</p>
<p><b>3:</b> "Nothing found for 'hut'. The rules have these chapters: garden houses, fences, water, fire, giving notice."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
