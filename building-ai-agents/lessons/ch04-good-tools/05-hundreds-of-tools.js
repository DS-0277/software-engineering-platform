window.LESSONS.push({
  id: 'hundreds-of-tools',
  title: 'When there are hundreds',
  summary: 'Finding tools on demand.',
  sections: [
    {
      heading: 'The catalogue doesn\'t fit on the desk',
      html: `
<p>A company agent soon has access to calendars, bookkeeping, mail, stock and the wiki. Every connection brings 20 to 50 tools. Two things happen: the descriptions fill the context, and the choice gets worse.</p>
<p>The way out: the model doesn't see all the tools, but <b>one tool that finds tools</b>. Only what has been found gets its full description.</p>
<p>In a published example from Anthropic, this took the tool descriptions from about 77,000 tokens down to 8,700. Claude's interface has it built in: the tools get <code>defer_loading: true</code>, and a search tool stands beside them (checked in December 2026).</p>
`
    },
    {
      heading: 'Built by hand',
      html: `
<p></p>
`,
      examples: [
        { caption: 'A tool that finds tools', code: `from spoke import Script, tokens, show, Agent, tool
import re, json

CATALOGUE = {
    "stock_level": "How many of a part are in stock", "stock_move": "Move parts between two shelves", "invoice_create": "Create an invoice for a customer",
    "invoice_list": "List open invoices of a customer", "holiday_request": "Ask for days off", "van_book": "Book the delivery van", "calendar_free": "Free times in the workshop calendar",
}

@tool
def find_tools(query: str):
    """Search the catalogue of tools. Use it first if no tool on your desk fits.
    query: What you want to do, in two or three words"""
    words = set(re.findall(r"[a-z]{3,}", query.lower()))
    score = lambda n: len(words & set(re.findall(r"[a-z]{3,}", (n.replace("_", " ") + " " + CATALOGUE[n]).lower())))
    best = sorted((n for n in CATALOGUE if score(n)), key=score, reverse=True)[:2]
    return [{"name": n, "description": CATALOGUE[n]} for n in best] or "Nothing found. Try other words."

for q in ("open invoices customer", "free van", "coffee machine"):
    print(q, "gives", find_tools["run"](q))
print("On the desk:", tokens(find_tools["description"]), "tokens instead of", sum(tokens(n + d) for n, d in CATALOGUE.items()))` }
      ]
    },
    {
      heading: 'What belongs on the desk permanently?',
      html: `
<ul><li>The <b>five to ten</b> tools that almost every job needs</li><li>The search itself</li><li>A sentence in the rules saying what's in the catalogue: "You can also find tools for invoices, the van and holidays." Otherwise the model doesn't know that searching is worth it</li></ul>
`,
      tip: 'Before building a search: do you really need one agent with 180 tools? Often it\'s five jobs with 15 each, and the person has already chosen the job by clicking on it.'
    }
  ],
  exercises: [
    {
      id: 'hundreds-of-tools-1',
      title: 'A better search',
      instructions: `<p>The search above fails if somebody writes "bill" and the tool is called "invoice". Write <code>find(query, catalogue, also)</code>. <code>also</code> contains words that mean the same: <code>{"bill": "invoice"}</code>. Give back the names of the best <b>three</b>, best first. Points: 2 for every word that's in the name, 1 for every word that's only in the description. If two are level, the order of the alphabet decides. No points means not in the list.</p>`,
      starter: `import re

def find(query, catalogue, also):
    return []

C = {"invoice_create": "Create an invoice", "invoice_list": "List open invoices", "van_book": "Book the van"}
print(find("list bill", C, {"bill": "invoice"}))
`,
      hint: 'Turn the words of the query into a set first: <code>{also.get(w, w) for w in words}</code>. Sort with <code>key=lambda n: (-points[n], n)</code>.',
      solution: `import re

def find(query, catalogue, also):
    words = {also.get(w, w) for w in re.findall(r"[a-z]+", query.lower())}
    points = {}
    for name, text in catalogue.items():
        in_name, in_text = set(name.lower().split("_")), set(re.findall(r"[a-z]+", text.lower()))
        points[name] = sum(2 if w in in_name else 1 if w in in_text else 0 for w in words)
    return sorted((n for n in points if points[n]), key=lambda n: (-points[n], n))[:3]

C = {"invoice_create": "Create an invoice", "invoice_list": "List open invoices", "van_book": "Book the van"}
print(find("list bill", C, {"bill": "invoice"}))
`,
      tests: `K = {"invoice_create": "Create an invoice", "invoice_list": "List open invoices", "van_book": "Book the van", "calendar_free": "Free times to book a visit", "holiday_request": "Ask for days off"}
test("Another word for the same thing", lambda: assert_equal(find("list bill", K, {"bill": "invoice"}), ["invoice_list", "invoice_create"]))
test("The name counts more than the text", lambda: assert_equal(find("book", K, {}), ["van_book", "calendar_free"]))
test("Nothing fits", lambda: assert_equal(find("coffee", K, {}), []))
test("Three at most", lambda: assert_equal(len(find("invoice book free", K, {})), 3))
`
    }
  ],
  quiz: [
    { q: 'What\'s the problem with 180 tools in one request?', options: ['The provider forbids it, since requests with more than a hundred tools are refused', 'Their descriptions fill the context, and choosing gets worse', 'They can\'t be sorted'], answer: 1, explain: 'Both cost: one money, the other quality.' },
    { q: 'With a tool search, how does the model know that a search is worth it?', options: ['From a sentence in the rules that names the topics in the catalogue', 'It tries at every step', 'It doesn\'t have to know'], answer: 0, explain: 'What it doesn\'t suspect, it doesn\'t look for.' },
    { q: 'What stays on the desk permanently?', options: ['Nothing', 'All of them, but with shorter descriptions, so that nothing has to be searched for', 'The few that almost every job needs, and the search'], answer: 2, explain: 'Whoever has to look for the hammer every time is slow.' }
  ],
  project:
  {
    id: 'hundreds-of-tools-p',
    title: 'Desk or catalogue?',
    instructions: `<p>Imagine your agent in two years, with everything it could do by then.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Fifteen tools it might have', placeholder: '...', rows: 4 }, { label: '2. Which of them lie on the desk permanently?', placeholder: '...', rows: 4 }, { label: '3. The sentence in the rules that points to the catalogue', placeholder: '...', rows: 4 }, { label: '4. Would two separate agents be better?', placeholder: '...', rows: 4 }],
    checklist: ['Not more than ten lie on the desk', 'The sentence names topics, not tools'],
    model: `<p><b>1:</b> rules, water, plots, members, waiting list, fees, mail, minutes, keys, tools for lending, weather, seeds, events, photos, accounts.</p>
<p><b>2:</b> rules, water, plots, mail.</p>
<p><b>3:</b> "You can also find tools for fees, keys, events and lending."</p>
<p><b>4:</b> yes: one for members and one for the committee. The second may see money.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
