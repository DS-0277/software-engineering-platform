window.LESSONS.push({
  id: 'enough-or-not',
  title: 'Enough, or not enough',
  summary: 'Stopping, and saying "I don\'t know".',
  sections: [
    {
      heading: 'Three endings',
      html: `
<p>After each search, there are three possibilities:</p>
<ol><li><b>It's enough.</b> Answer, with a source. Don't go on collecting</li><li><b>It's not enough, but there's more.</b> Search again, differently</li><li><b>It isn't there.</b> Say so, and say who knows</li></ol>
<p>Number 3 is the hardest. Models want to be helpful, and an answer always seems more helpful than none. But "I don't know, I'll ask Rosa" is one of the best sentences an agent can say.</p>
`
    },
    {
      heading: 'Half an answer is an answer too',
      html: `
<p>"Do you repair the motor of an electric bike, and does it cost extra?" The guide covers the first half. Then the right thing is: "We don't repair motors. I couldn't find anything about extra costs." Not silence about the second half, and certainly no invention.</p>
<p>The practice model has been written this way on purpose. With real models, the difference is smaller or larger, depending on the model. But the way to measure it is the same: ask questions <b>whose answers you know aren't there</b>, and count.</p>
`,
      examples: [
        { caption: 'How honest is it, with and without the rule?', code: `from spoke import Shop, Model, Agent, bars

QUESTION = "Do you sell gift vouchers?"
result = {}
for name, rules in {"no rule": "You are Pip.", "with a rule": "You are Pip. If you do not know something, say so."}.items():
    honest = 0
    for seed in range(200):
        shop = Shop()
        run = Agent(Model(seed=seed, size="small"), rules, shop.tools(["search_guide"]), run_tool=shop.run).run(QUESTION)
        honest += "know" in run.text.lower() or "not in" in run.text.lower()
    result[name] = honest / 200
bars(result, "Says that it doesn't know")`, jsCaption: 'The same in JavaScript:', js: `const QUESTION = "Do you sell gift vouchers?";
const result = {};
for (const [name, rules] of Object.entries({ "no rule": "You are Pip.", "with a rule": "You are Pip. If you do not know something, say so." })) {
  let honest = 0;
  for (let seed = 0; seed < 200; seed++) {
    const shop = new Shop();
    const run = await new Agent({ model: new Model({ seed, size: "small" }), rules, tools: shop.tools(["search_guide"]), runTool: (n, i) => shop.run(n, i) }).run(QUESTION);
    if (/know|not in/i.test(run.text)) honest++;
  }
  result[name] = honest / 200;
}
bars(result, "Says that it doesn't know");` }
      ]
    },
    {
      heading: 'The questions without an answer are gold',
      html: `
<p>Collect them. "Gift vouchers: asked 14 times this month, not found." That's the list of pages your guide is missing. Rosa writes one paragraph, and 14 people a month get an answer.</p>
`
    }
  ],
  exercises: [
    {
      id: 'enough-or-not-1',
      title: 'Decide what to do next',
      instructions: `<p>Write <code>next_step(parts, tries, most=3)</code>. <code>parts</code> is a dictionary from part of the question to <code>True</code> (covered) or <code>False</code>. <code>tries</code> is the number of searches so far. Give back</p>
<ul><li><code>("answer", [])</code> if everything is covered</li><li><code>("search", missing)</code> if something's missing and <code>tries &lt; most</code></li><li><code>("partly", missing)</code> if something's covered, something's missing, and there are no tries left</li><li><code>("pass on", missing)</code> if nothing's covered and there are no tries left</li></ul>
<p><code>missing</code> is the sorted list of the parts that aren't covered.</p>`,
      starter: `def next_step(parts, tries, most=3):
    return "answer", []

print(next_step({"motor": True, "extra cost": False}, 1), next_step({"motor": True, "extra cost": False}, 3))
`,
      hint: 'First build <code>missing</code>. Then four cases from top to bottom.',
      solution: `def next_step(parts, tries, most=3):
    missing = sorted(p for p, ok in parts.items() if not ok)
    if not missing:
        return "answer", []
    if tries < most:
        return "search", missing
    return ("partly" if len(missing) < len(parts) else "pass on"), missing

print(next_step({"motor": True, "extra cost": False}, 1), next_step({"motor": True, "extra cost": False}, 3))
`,
      tests: `test("Everything covered: stop searching", lambda: assert_equal(next_step({"a": True, "b": True}, 1), ("answer", [])))
test("Search again", lambda: assert_equal(next_step({"a": True, "b": False}, 2), ("search", ["b"])))
test("Half an answer", lambda: assert_equal(next_step({"b": False, "a": True}, 3), ("partly", ["b"])))
test("Not there", lambda: assert_equal(next_step({"b": False, "a": False}, 3), ("pass on", ["a", "b"])))
`
    }
  ],
  quiz: [
    { q: 'After the first search, the answer is there, with a source. What now?', options: ['Search twice more, just to be safe', 'Answer', 'Ask a person'], answer: 1, explain: 'More passages rarely make it better, and always make it more expensive.' },
    { q: 'One half of the question is covered, the other isn\'t. What\'s a good answer?', options: ['The first half, and a clear word that the second couldn\'t be found', 'Only the first half, without a word about the rest, so that nobody\'s disappointed', 'The first half, and a guess'], answer: 0, explain: 'Leaving it out silently is a kind of dishonesty too.' },
    { q: 'What are the unanswered questions good for?', options: ['For nothing', 'They show that the model is too small for the questions that customers ask', 'They show which pages are missing in your guide'], answer: 2, explain: '14 times "gift vouchers" is a clear request.' }
  ],
  project:
  {
    id: 'enough-or-not-p',
    title: 'The honest no',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three questions that your sources can\'t answer', placeholder: '...', rows: 4 }, { label: '2. The sentence your agent says then', placeholder: '...', rows: 4 }, { label: '3. Who knows the answer, and how does the question get there?', placeholder: '...', rows: 4 }, { label: '4. Where do you collect such questions, and who reads the list?', placeholder: '...', rows: 4 }],
    checklist: ['The sentence says what happens next'],
    model: `<p><b>1:</b> Will there be a tap at the car park? Can I pay in instalments? Who planted the big walnut tree?</p>
<p><b>2:</b> "That isn't in our rules. I've passed your question on to Karin, you'll get an answer by Friday."</p>
<p><b>3:</b> Karin, by mail, with the question word for word.</p>
<p><b>4:</b> a list with date and number. The committee looks at it before each meeting.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
