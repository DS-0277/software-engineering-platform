window.LESSONS.push({
  id: 'no-model-needed',
  title: 'When not to use a model',
  summary: 'A rule, a count or a conversation may be enough.',
  sections: [
    {
      heading: 'The cheapest thing that works',
      html: `
<p>A model is one tool of several, and an expensive one. It has to be built, checked, explained and looked after for years. Before you build one, go up this ladder from the bottom:</p>
<ol><li><b>Talk.</b> Somebody may know the answer already.</li><li><b>Count.</b> A table with one number per group.</li><li><b>Rule.</b> "If a parcel is two days late, call the customer."</li><li><b>Model.</b> If there are too many cases and signs for a rule.</li></ol>
<p>Stop at the first step that is good enough for the decision.</p>
`
    },
    {
      heading: 'What a model needs',
      html: `
<p>A model earns its place when all four are true:</p>
<ul><li>the same decision comes up <b>often</b>, hundreds of times a month;</li><li>there is <b>data of the past with the right answer</b> in it;</li><li>being right <b>more often than the rule</b> is worth money;</li><li>somebody <b>does something</b> with each prediction.</li></ul>
<p>If the last one is missing, even a perfect model is worth nothing. A list of customers who will leave is only useful if somebody calls them.</p>
`
    },
    {
      heading: 'A rule is also the yardstick',
      html: `
<p>Even if you build a model in the end, build the rule first. It takes an hour, and it tells you what the model has to beat. Here is a rule for the plant box, with real customers of the course:</p>
<div class="ds-slot" data-i="0"></div>
<p>Whoever skipped two boxes leaves in 21% of the cases, everyone else in 9%. Nobody needed a model for that. In Chapter 21 a model will have to do better than this line.</p>
`,
      examples: [
        { caption: 'A rule of one line: who skipped two boxes, leaves', kind: 'cell', lang: 'python', code: `import pandas as pd
subs = pd.read_csv("data/subscribers.csv")
subs["rule"] = subs["skipped_boxes"] >= 2
subs.groupby("rule")["left"].agg(["mean", "size"])`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>mean</th><th>size</th></tr><tr><th>rule</th><th></th><th></th></tr></thead><tbody><tr><th>False</th><td>0.085659</td><td>3619</td></tr><tr><th>True</th><td>0.209974</td><td>381</td></tr></tbody></table><small>2 rows × 2 columns</small>"}] }
      ],
      tip: '"Use AI on this" is not a request yet. Ask which decision should become better, and start at the bottom of the ladder.'
    }
  ],
  exercises: [
    {
      id: 'no-model-needed-1',
      title: 'Which step of the ladder?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Talk', 'Count', 'Rule', 'Model'],
      items: [
      { text: 'Why did the supplier\'s roses come late twice in June?', bucket: 'Talk', why: 'One phone call.' },
      { text: 'Which of our 37 products come back most often?', bucket: 'Count', why: 'One table with one line per product.' },
      { text: 'Reorder a pot when fewer than ten are left', bucket: 'Rule', why: 'Simple, clear, and anyone can check it.' },
      { text: 'Predict for 16,000 orders a year which ones will probably come back', bucket: 'Model', why: 'Many cases, many weak signs, and the past has the answers.' },
      { text: 'What do the new neighbours want from the shop in Westbury?', bucket: 'Talk', why: 'Nothing has been recorded. Ask them.' },
      { text: 'Offer free delivery from $50 on', bucket: 'Rule', why: 'A border that everybody understands.' }
    ]
    },
    {
      id: 'no-model-needed-2',
      title: 'The perfect model',
      instructions: `<p>A model predicts very well which seedlings will die within a week. Nothing can be done for these seedlings. What is the model worth?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Very little, unless knowing it changes something, such as not selling them.', why: 'Right. A prediction is worth as much as the action it leads to.' },
      { text: 'That depends on the method.', why: 'The method doesn\'t matter if nothing follows.' },
      { text: 'A lot, because it is so accurate.', why: 'Accurate about what nobody can change.' }
    ],
      answer: 0
    },
    {
      id: 'no-model-needed-3',
      title: 'Build the yardstick',
      instructions: `<p>How good is a simple rule for the plant box? Use <code>data/subscribers.csv</code>: one row per subscriber, <code>left</code> is 1 if they left.</p>
<ol><li>Read the file into <code>subs</code>.</li><li><code>share</code>: the share of all subscribers who left.</li><li>A rule: <code>subs["rule"]</code> is true if somebody had <b>two or more late deliveries</b>.</li><li><code>caught</code>: of all who left, which share did the rule find?</li></ol>`,
      kind: 'nb',
      data: ['subscribers'],
      cells: [`import pandas as pd`],
      goals: [
      { t: 'The share of subscribers who left', py: `assert near(share, pd.read_csv("data/subscribers.csv")["left"].mean(), 1e-6), "<code>share</code> is the mean of the column <code>left</code>."` },
      { t: 'The rule: two or more late deliveries', py: `d = pd.read_csv("data/subscribers.csv")
assert "rule" in subs, "The column <code>rule</code> is missing."
assert (subs["rule"].astype(bool).values == (d["late_deliveries"] >= 2).values).all(), "True should mean two <b>or more</b> late deliveries."` },
      { t: 'The share of leavers that the rule catches', py: `d = pd.read_csv("data/subscribers.csv")
assert near(caught, (d[d["left"] == 1]["late_deliveries"] >= 2).mean(), 1e-6), "Take only the rows with <code>left == 1</code>, then the mean of <code>rule</code>."` }
    ],
      done: 'This rule finds a part of the leavers for free. A model has to find more, with the same number of calls.',
      hint: 'The mean of a column of true and false is the share of true. <code>subs[subs["left"] == 1]</code> keeps those who left.',
      solution: `# %%
import pandas as pd
subs = pd.read_csv("data/subscribers.csv")
share = subs["left"].mean()
share
# %%
subs["rule"] = subs["late_deliveries"] >= 2
caught = subs[subs["left"] == 1]["rule"].mean()
caught`
    }
  ],
  quiz: [
    { q: 'What comes first on the ladder?', options: ['A model', 'A rule', 'Talking to someone who may know', 'Collecting data'], answer: 2, explain: 'It takes five minutes and sometimes saves a month.' },
    { q: 'When is a very accurate model worth nothing?', options: ['When it is simple', 'When nobody does anything with its predictions', 'When it was built in Python', 'When it is wrong sometimes'], answer: 1, explain: 'Value comes from the action, not from the accuracy.' },
    { q: 'Why build a simple rule even if you want a model?', options: ['Because models need rules as input', 'Because rules are always better', 'Because it shows what the model has to beat', 'To have something for the slides'], answer: 2, explain: 'Without a yardstick, "82% right" means nothing.' }
  ],
  project:
  {
    id: 'no-model-needed-p',
    title: 'Answer the board',
    instructions: `<p>Rosa forwards a message from an investor: "Everyone uses AI now. Please predict with AI what every customer will buy next." Fern & Field has 2,942 customers, and most of them order a few times a year.</p>
<p>Write a friendly answer. What do you ask, and what do you suggest instead as a first step?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which decision could get better?', placeholder: '...', rows: 4 }, { label: 'The cheapest step that could work', placeholder: '...', rows: 4 }, { label: 'What would have to be true before we build a model?', placeholder: '...', rows: 4 }],
    checklist: ['I ask which decision depends on it', 'My first step is a count or a rule, not a model', 'I name a condition, such as enough orders per customer or someone who acts on the result', 'It is friendly and short'],
    model: `<p><b>Which decision?</b> Do you mean the product we show in the newsletter, or what we order from suppliers? The two need different things.</p>
<p><b>First step.</b> For the newsletter, a simple table: what do people who bought product A buy most often afterwards? We can send that next week and count the clicks.</p>
<p><b>Before a model.</b> Most of our customers order three or four times a year. That is little to learn from. If the simple table brings clearly more orders, we look at whether a model could beat it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
