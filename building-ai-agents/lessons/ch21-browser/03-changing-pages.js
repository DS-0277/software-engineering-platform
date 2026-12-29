window.LESSONS.push({
  id: 'changing-pages',
  title: 'Pages that change',
  summary: 'Waiting, pop-ups and moved buttons.',
  sections: [
    {
      heading: 'The page doesn\'t keep still',
      html: `
<p>Modern pages load bit by bit. A button appears half a second later, a cookie notice slides over everything, a list moves down because an advertisement has arrived. Between the look and the click, the world has changed. People hardly notice, agents click into thin air. Or worse: on what's in that place <b>now</b>.</p>
`
    },
    {
      heading: 'What helps',
      html: `
<ul><li><b>Wait for something, not for a time.</b> "Until the button 'Reserve' is there, at most ten seconds" is better than "three seconds". The one is as fast as possible, the other either too short or too long</li><li><b>Look just before clicking.</b> An old list of numbers is a map of yesterday's town</li><li><b>Say what you mean</b>: <code>click(3, expected="Stand Oak")</code>. The harness compares: if there's something else at number 3, it doesn't click, and says so</li><li><b>Clear away what's in front.</b> Cookie notices: the most sparing choice, always the same rule</li></ul>
`,
      examples: [
        { caption: 'Wait for something', code: `class Page:
    """A page on which the button only appears after some time."""
    def __init__(self, ready_after):
        self.now, self.ready_after = 0.0, ready_after
    def buttons(self):
        return ["Reserve"] if self.now >= self.ready_after else []

def wait_for(page, name, most=10.0):
    pause = 0.25
    while page.now < most:
        if name in page.buttons():
            return f"there after {page.now:.2f} s"
        page.now += pause                               # here you'd really wait
        pause = min(pause * 1.5, 2)
    return "gave up: not there after 10 s"

for ready_after in (0, 0.6, 4, 60):
    print(f"button after {ready_after:4} s: {wait_for(Page(ready_after), 'Reserve')}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'changing-pages-1',
      title: 'A click that thinks along',
      instructions: `<p>Write <code>safe_click(page, number, expected)</code>. <code>page</code> is a dictionary with <code>elements</code> (list of texts, number 1 is the first), <code>popup</code> (text or <code>None</code>), <code>clicked</code> (list). Give back a text and only click (append the text of the element to <code>clicked</code>) if everything's right:</p>
<ul><li>There's a pop-up: <code>"blocked by: TEXT"</code></li><li>The number doesn't exist: <code>"no element 7"</code></li><li>There's something else there: if <code>expected</code> is in the list exactly once: <code>"moved: now number N"</code>, otherwise <code>"not found: EXPECTED"</code></li><li>otherwise click: <code>"clicked"</code></li></ul>`,
      starter: `def safe_click(page, number, expected):
    page["clicked"].append(page["elements"][number - 1])
    return "clicked"

page = {"elements": ["Buy a scooter", "Oak"], "popup": None, "clicked": []}
print(safe_click(page, 1, "Oak"), page["clicked"])
`,
      hint: '<code>elements.count(expected) == 1</code>, then <code>elements.index(expected) + 1</code>.',
      solution: `def safe_click(page, number, expected):
    elements = page["elements"]
    if page["popup"]:
        return f"blocked by: {page['popup']}"
    if not 1 <= number <= len(elements):
        return f"no element {number}"
    if elements[number - 1] != expected:
        if elements.count(expected) == 1:
            return f"moved: now number {elements.index(expected) + 1}"
        return f"not found: {expected}"
    page["clicked"].append(expected)
    return "clicked"

page = {"elements": ["Buy a scooter", "Oak"], "popup": None, "clicked": []}
print(safe_click(page, 1, "Oak"), page["clicked"])
`,
      tests: `P = lambda *e, pop=None: {"elements": list(e), "popup": pop, "clicked": []}
def right():
    p = P("Pine", "Oak"); assert_equal((safe_click(p, 2, "Oak"), p["clicked"]), ("clicked", ["Oak"]))
test("In its place", right)
def moved():
    p = P("Ad", "Pine", "Oak"); assert_equal((safe_click(p, 2, "Oak"), p["clicked"]), ("moved: now number 3", []))
test("Moved: not clicked", moved)
test("Twice the same: don't guess", lambda: assert_equal(safe_click(P("Ad", "Oak", "Oak"), 1, "Oak"), "not found: Oak"))
test("No such number", lambda: assert_equal((safe_click(P("a"), 7, "a"), safe_click(P("a"), 0, "a")), ("no element 7", "no element 0")))
test("Something in front", lambda: assert_equal(safe_click(P("Oak", pop="Cookies"), 1, "Oak"), "blocked by: Cookies"))
`
    }
  ],
  quiz: [
    { q: '"Wait 3 seconds" or "wait until the button\'s there, at most 10 seconds"?', options: ['The first one, because three seconds are enough for almost every page', 'The second one: as fast as possible, and still patient', 'It makes no difference'], answer: 1, explain: 'Fixed times are always either too short or too long.' },
    { q: 'The agent clicks on number 3 of an old look. What can happen?', options: ['Nothing', 'The page reloads and shows the old state again, so nothing can go wrong', 'It hits whatever\'s in this place now'], answer: 2, explain: 'An advertisement has moved everything down by one.' },
    { q: 'What does <code>expected</code> add to a click?', options: ['The harness can compare before it really clicks', 'A nicer log', 'More speed'], answer: 0, explain: 'A small check in code against a large class of mistakes.' }
  ],
  project:
  {
    id: 'changing-pages-p',
    title: 'Surprises on your page',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What appears late?', placeholder: '...', rows: 4 }, { label: '2. What slides over it?', placeholder: '...', rows: 4 }, { label: '3. What do you wait for, and at most how long?', placeholder: '...', rows: 4 }, { label: '4. What\'s your rule for cookie notices?', placeholder: '...', rows: 4 }],
    checklist: ['Nowhere do I wait for a fixed time'],
    model: `<p><b>1:</b> the prices, about a second.</p>
<p><b>2:</b> cookies, and "10% for your first order".</p>
<p><b>3:</b> until there's a price behind the first result, at most 10 seconds.</p>
<p><b>4:</b> always "only the necessary ones".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
