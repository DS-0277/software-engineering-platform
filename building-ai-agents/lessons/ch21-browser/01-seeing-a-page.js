window.LESSONS.push({
  id: 'seeing-a-page',
  title: 'How an agent sees a page',
  summary: 'Picture, structure, or both.',
  sections: [
    {
      heading: 'Not every supplier has an interface',
      html: `
<p>Northwheel has one, Velo Direct too. But the small dealer for old hub parts only has a website from 2011, with a form. A person opens it, clicks, types. An agent can do that as well: it operates a <b>browser</b>. And with the same technique, a whole computer.</p>
<p>The loop is the same as in Chapter 3. Only the tools are different: <i>look</i>, <i>click</i>, <i>type</i>, <i>scroll</i>, <i>wait</i>. The first question is: what does "look" send back?</p>
`
    },
    {
      heading: 'Three ways',
      html: `
<div class="tbl"><table><tr><th></th><th>Picture (screenshot)</th><th>Structure (list of elements)</th><th>Both</th></tr><tr><td>The model gets</td><td>a photo of the page</td><td>a list: <code>[3] button "Order"</code></td><td>both</td></tr><tr><td>Clicks on</td><td>a point, x and y</td><td>a number</td><td>usually a number</td></tr><tr><td>Good for</td><td>maps, drawings, programs without a structure</td><td>forms, tables, normal websites</td><td>difficult pages</td></tr><tr><td>Weak at</td><td>small print, exact points</td><td>things that are only painted; badly built pages</td><td>costs the most</td></tr><tr><td>Tokens per look</td><td>about 1,000 to 2,000</td><td>from 200 to many thousands</td><td>the sum</td></tr></table></div>
<p>For the structure, the agent uses something that was made for people: the <b>accessibility tree</b>, with which screen readers read a page aloud for blind people. A page that's well built for them is well built for agents, too.</p>
<p>Do you see the fault? "Order now" is listed as <b>text</b>. On the page, it's a painted box with a script behind it, not a real button. A person sees the button, the list doesn't. Here you need the picture as well.</p>
`,
      examples: [
        { caption: 'From a page to a list', code: `from html.parser import HTMLParser

PAGE = '''<div class="x9"><div class="hero"><img src="a.jpg"></div><p>Hub gear parts since 1961</p>
<label for="p">Part number</label><input id="p"><input type="hidden" name="t" value="8f3">
<div onclick="go()">Order now</div><button>Ask a question</button><a href="/terms">Terms</a></div>'''

class Look(HTMLParser):
    """Turns a page into a short, numbered list: only what can be read or operated."""
    KINDS = {"a": "link", "button": "button", "input": "field"}
    def __init__(self):
        super().__init__()
        self.items, self.kind = [], None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.kind = self.KINDS.get(tag)
        if tag == "input" and a.get("type") != "hidden":
            self.items.append(("field", a.get("aria-label") or self.items.pop()[1]))
            self.kind = None
    def handle_data(self, data):
        if data.strip():
            self.items.append((self.kind or "text", data.strip()))
        self.kind = None

look = Look()
look.feed(PAGE)
for n, (kind, text) in enumerate(look.items, 1):
    print(f"[{n}] {kind:7} {text}")
print(f"\\n{len(PAGE) // 4} tokens of page, {sum(len(t) + 10 for _, t in look.items) // 4} tokens of list")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'seeing-a-page-1',
      title: 'Only what counts',
      instructions: `<p>Write <code>outline(elements, words)</code>. <code>elements</code> is a list of dictionaries with <code>kind</code>, <code>text</code>, <code>visible</code> (true or false). Give back a list of lines <code>[n] kind "text"</code>, numbered from 1:</p>
<ul><li>Leave out what isn't visible or has an empty text (also only spaces)</li><li>Elements of the kind <code>text</code> only if one of the words from <code>words</code> occurs in them (upper and lower case doesn't matter), or if they have a digit in them</li><li>Cut texts longer than 40 characters to 37 and add <code>...</code></li></ul>`,
      starter: `def outline(elements, words):
    return [f'[{i}] {e["kind"]} "{e["text"]}"' for i, e in enumerate(elements, 1)]

print(outline([{"kind": "button", "text": "Order", "visible": True}, {"kind": "text", "text": "Welcome!", "visible": True}], ["price"]))
`,
      hint: 'First collect the ones that stay, then number them. Otherwise there are gaps.',
      solution: `def outline(elements, words):
    lines = []
    for e in elements:
        text = e["text"].strip()
        if not e["visible"] or not text:
            continue
        if e["kind"] == "text" and not any(w.lower() in text.lower() for w in words) and not any(c.isdigit() for c in text):
            continue
        short = text if len(text) <= 40 else text[:37] + "..."
        lines.append(f'[{len(lines) + 1}] {e["kind"]} "{short}"')
    return lines

print(outline([{"kind": "button", "text": "Order", "visible": True}, {"kind": "text", "text": "Welcome!", "visible": True}], ["price"]))
`,
      tests: `E = lambda k, t, v=True: {"kind": k, "text": t, "visible": v}
test("Numbered without gaps", lambda: assert_equal(outline([E("text", "Welcome!"), E("button", "Hidden", False), E("button", "Order"), E("link", "Terms")], []), ['[1] button "Order"', '[2] link "Terms"']))
test("Text only if it matters", lambda: assert_equal(outline([E("text", "The PRICE"), E("text", "$28"), E("text", "Hello"), E("text", "  ")], ["price"]), ['[1] text "The PRICE"', '[2] text "$28"']))
test("Long texts", lambda: assert_equal(outline([E("button", "x" * 41), E("button", "y" * 40)], []), [f'[1] button "{"x" * 37}..."', f'[2] button "{"y" * 40}"']))
`
    }
  ],
  quiz: [
    { q: 'What\'s the accessibility tree?', options: ['The structure of a page, made for screen readers, that agents can use as well', 'A plant', 'The list of all the pictures'], answer: 0, explain: 'Pages that are well built for people with disabilities are easier for agents, too.' },
    { q: 'A button is only a painted box with a script. What does an agent notice that only gets the structure?', options: ['Everything', 'At best a text, but no button', 'An error message that tells it to look at the page with a different browser'], answer: 1, explain: 'Then the picture helps.' },
    { q: 'When is a picture on its own the best choice?', options: ['Always', 'For long forms, because in a picture you can see all the fields at the same time', 'For programs and pages that have no usable structure'], answer: 2, explain: 'It costs more, and clicking exact points is harder.' }
  ],
  project:
  {
    id: 'seeing-a-page-p',
    title: 'A page through different eyes',
    instructions: `<p>Open a website you often use.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you have to do there, in which steps?', placeholder: '...', rows: 4 }, { label: '2. Use only the Tab key: can you reach everything?', placeholder: '...', rows: 4 }, { label: '3. What would only be recognisable in a picture?', placeholder: '...', rows: 4 }, { label: '4. Which would you give an agent: picture, structure, or both?', placeholder: '...', rows: 4 }],
    checklist: ['I really tried it with the Tab key'],
    model: `<p><b>1:</b> order seeds: search, choose, basket, address.</p>
<p><b>2:</b> nearly everything. Not the button for the quantity, that's only painted.</p>
<p><b>3:</b> whether something's sold out: only a grey colour.</p>
<p><b>4:</b> structure, and one picture before the order.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
