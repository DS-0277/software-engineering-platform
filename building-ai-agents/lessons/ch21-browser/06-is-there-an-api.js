window.LESSONS.push({
  id: 'is-there-an-api',
  title: 'Is there an API?',
  summary: 'Often the better road.',
  sections: [
    {
      heading: 'The browser is the last resort',
      html: `
<p>A browser agent makes an impression: the mouse moves as if by magic. But look at the bill. For the same order, it needs 15 looks and 40,000 tokens. The interface needs one call.</p>
`
    },
    {
      heading: 'Look for a better road first',
      html: `
<p>In this order:</p>
<ol><li><b>An interface or an MCP server</b> from the firm itself. Also look into the terms or ask by mail: many small firms have one and don't mention it</li><li><b>A file.</b> Perhaps there's a price list as CSV or a feed every night</li><li><b>The page behind the page.</b> Often, the page fetches its data from an address as JSON. Technically interesting, but not promised: ask whether you may use it</li><li><b>A fixed script</b> for a page that hardly ever changes: Playwright without a model. Fast and cheap, until the page changes</li><li><b>A browser agent</b>, for pages that are always different, or for something rare</li></ol>
<p>A mixture is often the best: a fixed script, and only when it gets stuck does an agent look at the page and suggest how to repair the script.</p>
<p>With two orders a month, the browser agent is the cheapest: hardly anything to build. With 200, it's by far the dearest, and not because of the tokens, but because somebody has to put right every eighth order. (Assumed numbers. Put in your own.)</p>
`,
      examples: [
        { caption: 'What does a month cost?', code: `def month(orders, tokens_each, success, build_hours, per_million=4, hour=60, repair=12):
    """Dollars per month in the first year: running, repairing by hand, and building spread over 12 months."""
    return round(orders * tokens_each / 1e6 * per_million + orders * (1 - success) * repair + build_hours * hour / 12, 2)

ROADS = {"interface": (300, 0.999, 6), "fixed script": (0, 0.96, 10), "browser agent": (40_000, 0.88, 4)}
print(f"{'orders':>7}" + "".join(f"{r:>15}" for r in ROADS))
for orders in (2, 20, 200):
    print(f"{orders:7}" + "".join(f"{month(orders, *road):15}" for road in ROADS.values()))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'is-there-an-api-1',
      title: 'Choose the road',
      instructions: `<p>Write <code>road(site, orders)</code>. <code>site</code> has <code>api</code>, <code>file</code>, <code>allows_programs</code> (true or false), <code>changes</code> (how many times a year the page changes), <code>needs</code> (<code>"read"</code> or <code>"act"</code>). Give back the first one that fits:</p>
<ul><li><code>"api"</code> if there is one</li><li><code>"file"</code> if there's one and you only want to read</li><li><code>"person"</code> if programs aren't allowed, or with fewer than 1 order a month</li><li><code>"script"</code> if <code>orders</code> is at least 10 and the page changes at most 4 times a year</li><li>otherwise <code>"browser agent"</code></li></ul>`,
      starter: `def road(site, orders):
    return "browser agent"

print(road({"api": False, "file": True, "allows_programs": True, "changes": 2, "needs": "act"}, 30))
`,
      hint: 'Five conditions, one after the other, each with its own <code>return</code>.',
      solution: `def road(site, orders):
    if site["api"]:
        return "api"
    if site["file"] and site["needs"] == "read":
        return "file"
    if not site["allows_programs"] or orders < 1:
        return "person"
    if orders >= 10 and site["changes"] <= 4:
        return "script"
    return "browser agent"

print(road({"api": False, "file": True, "allows_programs": True, "changes": 2, "needs": "act"}, 30))
`,
      tests: `S = lambda **k: {"api": False, "file": False, "allows_programs": True, "changes": 2, "needs": "act", **k}
test("Always the interface first", lambda: assert_equal(road(S(api=True, allows_programs=False), 0), "api"))
test("A file only for reading", lambda: assert_equal((road(S(file=True, needs="read"), 5), road(S(file=True), 30)), ("file", "script")))
test("Not allowed", lambda: assert_equal(road(S(allows_programs=False), 100), "person"))
test("Often changing or rare", lambda: assert_equal((road(S(changes=12), 100), road(S(), 3)), ("browser agent", "browser agent")))
`
    }
  ],
  quiz: [
    { q: 'When is a browser agent a good choice?', options: ['Always, it can do everything', 'When there\'s no interface, and it\'s rare or the page often changes', 'For 1,000 orders a day'], answer: 1, explain: 'The last resort, but sometimes exactly the right one.' },
    { q: 'What makes a browser agent dear in daily use?', options: ['Mostly the runs that somebody has to put right', 'The mouse', 'The pictures of the pages, because they need more electricity than text'], answer: 0, explain: '88% sounds a lot, until you have 200 orders.' },
    { q: 'A fixed script works for months and then suddenly doesn\'t. What\'s happened?', options: ['The script is tired', 'The model has changed', 'The page has changed'], answer: 2, explain: 'Here, an agent can help to repair it.' }
  ],
  project:
  {
    id: 'is-there-an-api-p',
    title: 'Your road',
    instructions: `<p>For the page from this chapter.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Is there an interface, a file, a contact address? What did you find?', placeholder: '...', rows: 4 }, { label: '2. How often do you need it?', placeholder: '...', rows: 4 }, { label: '3. Your road, and why', placeholder: '...', rows: 4 }, { label: '4. When would you change it?', placeholder: '...', rows: 4 }],
    checklist: ['I really looked for the interface'],
    model: `<p><b>1:</b> no interface. But a price list as PDF, each January.</p>
<p><b>2:</b> twice a year.</p>
<p><b>3:</b> I order myself. It takes ten minutes.</p>
<p><b>4:</b> if the club bought for all 60 plots.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
