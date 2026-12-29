window.LESSONS.push({
  id: 'search-tool',
  title: 'Search as a tool',
  summary: 'The agent decides when to look.',
  sections: [
    {
      heading: 'Two ways to a search',
      html: `
<p>In the AI Engineering course, you built the classic way: for <b>every</b> question, the code searches first, puts the best passages in front of the model, and the model answers. That's called RAG, and for a page full of questions and answers, it's still the best choice.</p>
<p>An agent can do it differently: search is a <b>tool</b>. The model decides <b>whether</b> it searches, <b>what</b> it searches for, and <b>whether once is enough</b>.</p>
<div class="tbl"><table><tr><th></th><th>Search always</th><th>Search as a tool</th></tr><tr><td>"Thanks, bye!"</td><td>Searches for "thanks bye"</td><td>Doesn't search</td></tr><tr><td>"Is a child's bike cheaper, and by when do I have to collect it?"</td><td>One search for both, half found</td><td>Two searches</td></tr><tr><td>First result is poor</td><td>Answers with it anyway</td><td>Searches again</td></tr><tr><td>Costs, time</td><td>One request, predictable</td><td>Two to five requests</td></tr></table></div>
<p>Look at the second question: our small practice model also searches after "Thank you, bye!". It isn't clever enough to leave it. That's exactly the mistake you have to look for with real models too: <b>searching without need</b>, and the opposite, <b>answering without searching</b>. Both are visible in the record of the run.</p>
`,
      examples: [
        { caption: 'Search as a tool', code: `from spoke import Shop, Model, Agent, show

RULES = "You are Pip. Today is 2027-01-04. If you do not know something, say so."
shop = Shop()
agent = Agent(Model(seed=3), RULES, shop.tools(["search_guide"]), run_tool=shop.run)
for question in ["Do you repair the battery of an electric bike?", "Thank you, bye!"]:
    run = agent.run(question)
    print(question, "->", [c["name"] for c in run.calls])
    print("   ", run.text)`, jsCaption: 'The same in JavaScript:', js: `const RULES = "You are Pip. Today is 2027-01-04. If you do not know something, say so.";
const shop = new Shop();
const agent = new Agent({ model: new Model({ seed: 3 }), rules: RULES, tools: shop.tools(["search_guide"]), runTool: (n, i) => shop.run(n, i) });
for (const question of ["Do you repair the battery of an electric bike?", "Thank you, bye!"]) {
  const run = await agent.run(question);
  console.log(question, "->", run.calls.map((c) => c.name));
  console.log("   ", run.text);
}` }
      ]
    },
    {
      heading: 'What the description has to say',
      html: `
<p>The most common mistake is the second one: the model believes it knows. "Bicycle workshops usually give a warranty of 12 months." So write into the description <b>when</b> to use it:</p>
<p>> Search the rules of Spoke & Bell: opening hours, warranty, payment, loan bikes. Use this for <b>every</b> question about our rules, even if you think you know the answer. Other workshops have other rules.</p>
`
    },
    {
      heading: 'And what comes back',
      html: `
<p>Not the whole page. Three to five passages, each with a <b>title, a place and a date</b>. Then the model can choose, quote, and notice that something's old.</p>
`
    }
  ],
  exercises: [
    {
      id: 'search-tool-1',
      title: 'Which way fits?',
      instructions: `<p>A page with 40 questions and answers about the workshop, 2000 visitors a day, each with one short question. What do you build?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An agent with search as a tool, three helpers and a judge', why: 'Five times as expensive, for "when do you open?"' },
      { text: 'No search, the model knows about bicycles', why: 'But not about your warranty.' },
      { text: 'The classic way: search once, answer once', why: 'Predictable, fast, cheap. The questions are simple and stand alone.' }
    ],
      answer: 2
    },
    {
      id: 'search-tool-2',
      title: 'Was it necessary?',
      instructions: `<p>Write <code>search_habits(runs)</code>. Every run is a dictionary with <code>needed</code> (does the question need a search?) and <code>calls</code> (list of the names of the tools called). Give back a dictionary with three percentages, rounded to whole numbers:</p>
<ul><li><code>"missed"</code>: of the runs that needed a search, how many had no call of <code>search_guide</code>?</li><li><code>"wasted"</code>: of the runs that needed none, how many had one anyway?</li><li><code>"again"</code>: of all runs, how many searched more than once?</li></ul>
<p>If a group is empty, its value is 0.</p>`,
      starter: `def search_habits(runs):
    return {"missed": 0, "wasted": 0, "again": 0}

print(search_habits([{"needed": True, "calls": ["search_guide"]}, {"needed": True, "calls": []}]))
`,
      hint: 'A small helper <code>share(part, whole)</code> that gives <code>round(100 * len(part) / len(whole))</code> or 0 keeps it readable.',
      solution: `def search_habits(runs):
    n = lambda r: r["calls"].count("search_guide")
    share = lambda part, whole: round(100 * len(part) / len(whole)) if whole else 0
    yes = [r for r in runs if r["needed"]]
    no = [r for r in runs if not r["needed"]]
    return {"missed": share([r for r in yes if n(r) == 0], yes),
            "wasted": share([r for r in no if n(r) > 0], no),
            "again": share([r for r in runs if n(r) > 1], runs)}

print(search_habits([{"needed": True, "calls": ["search_guide"]}, {"needed": True, "calls": []}]))
`,
      tests: `R = lambda needed, n, *more: {"needed": needed, "calls": ["search_guide"] * n + list(more)}
test("One of two missed", lambda: assert_equal(search_habits([R(True, 1), R(True, 0, "price_of")])["missed"], 50))
test("Wasted", lambda: assert_equal(search_habits([R(False, 1), R(False, 0), R(False, 0), R(True, 1)])["wasted"], 33))
test("Searched again", lambda: assert_equal(search_habits([R(True, 2), R(True, 1), R(False, 0), R(True, 3)])["again"], 50))
test("Nothing there", lambda: assert_equal(search_habits([]), {"missed": 0, "wasted": 0, "again": 0}))
`
    }
  ],
  quiz: [
    { q: 'What\'s the difference when search is a tool?', options: ['It finds more', 'The model decides whether, what and how often it searches', 'It costs nothing'], answer: 1, explain: 'More freedom, more requests.' },
    { q: 'When is the classic way better?', options: ['Many short questions that stand alone', 'Never', 'For long research with many questions, where each answer leads to the next one'], answer: 0, explain: 'One search, one answer, predictable costs.' },
    { q: '"Workshops usually give 12 months." Which mistake is this?', options: ['It searched too often and in the end took the average of all the results', 'The search is broken', 'Answered without searching, because the model thought it knew'], answer: 2, explain: 'The description should name exactly this case.' }
  ],
  project:
  {
    id: 'search-tool-p',
    title: 'Your search tool',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What can be searched in your case?', placeholder: '...', rows: 4 }, { label: '2. Always, or as a tool? Why?', placeholder: '...', rows: 4 }, { label: '3. The description, with "when"', placeholder: '...', rows: 4 }, { label: '4. What does one hit consist of?', placeholder: '...', rows: 4 }],
    checklist: ['The description says what the model would wrongly believe it knows', 'A hit has a place and a date'],
    model: `<p><b>1:</b> the rules of the club, 14 pages, and the minutes of the last three years.</p>
<p><b>2:</b> as a tool. Many questions need the water days or the list of plots instead.</p>
<p><b>3:</b> "Search the rules and minutes of our allotment club. Use it for every question about what is allowed, even if you know the usual rules: ours are stricter about sheds and fires."</p>
<p><b>4:</b> title, paragraph number, date of the version, text.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
