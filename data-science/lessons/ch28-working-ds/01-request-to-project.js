window.LESSONS.push({
  id: 'request-to-project',
  title: 'From request to project',
  summary: 'Turning "use AI on this" into a question worth answering.',
  sections: [
    {
      heading: 'Nobody brings you a finished question',
      html: `
<p>In courses, the task says what to calculate. At work it sounds like this: "We have so much data, do something with AI." Half of the work happens before the first line of code. The five questions of a good first meeting:</p>
<ol><li><b>What will be decided?</b> Who does something differently when the result is there?</li><li><b>What happens today,</b> without the project? That is the baseline to beat.</li><li><b>What would be good enough?</b> Perhaps 80% found is already worth thousands.</li><li><b>What can go wrong,</b> and who would be harmed?</li><li><b>By when,</b> and what can we do in the first two weeks to learn whether it is worth it?</li></ol>
`
    },
    {
      heading: 'Three kinds of questions',
      html: `
<div class="tbl"><table><tr><th>kind</th><th>example</th><th>tools</th></tr><tr><td><b>Describe</b></td><td>How many customers come back?</td><td>counting, charts, intervals</td></tr><tr><td><b>Predict</b></td><td>Who will probably leave?</td><td>models, tested on new data</td></tr><tr><td><b>Cause</b></td><td>Would a voucher keep them?</td><td>experiments, causal study</td></tr></table></div>
<p>The most common confusion: somebody asks "Who will leave?" and means "What can we do so that they stay?". The best prediction doesn't answer that. A list of people who will leave <b>anyway</b> is worthless for the voucher campaign.</p>
`
    },
    {
      heading: 'Is it worth it?',
      html: `
<p>Do the arithmetic before you build. On the back of an envelope:</p>
<div class="ds-slot" data-i="0"></div>
<p>In the realistic case, a few thousand dollars are left. That is worth two weeks, but not six months. This number protects you from beautiful projects that nobody needs.</p>
`,
      examples: [
        { caption: 'What could the project bring at best?', kind: 'cell', lang: 'python', code: `import numpy as np
n, leave, margin = 505, 0.0975, 9.0        # subscribers, share leaving per month, margin per month
months = 12
perfect = n * leave * months * margin * 6                # everyone who would leave stays 6 months longer
for found, saved in [(1.0, 1.0), (0.6, 0.25), (0.6, 0.10)]:
    print(f"found {found:.0%}, saved {saved:.0%}: \${perfect * found * saved:>8,.0f} a year")`, out: [{"k":"text","v":"found 100%, saved 100%: $  31,906 a year\nfound 60%, saved 25%: $   4,786 a year\nfound 60%, saved 10%: $   1,914 a year\n"}] }
      ]
    },
    {
      heading: 'Write it on one page',
      html: `
<p>Goal and decision, question, data, baseline, measure of success, what is <b>not</b> part of it, the first milestone. Everybody signs mentally. When the wishes grow later ("could you also ..."), you have something to point to.</p>
`,
      tip: 'Ask: "Suppose I had the perfect answer on Monday. What would you do on Tuesday?" If there is no answer, there is no project yet.'
    }
  ],
  exercises: [
    {
      id: 'request-to-project-1',
      title: 'Is it worth building?',
      instructions: `<p>Three requests are on your table. <code>req</code> is a DataFrame: <code>name</code>, <code>cases</code> (per year), <code>value</code> (dollars per case that goes well), <code>today</code> (share that goes well today), <code>reach</code> (share that would probably go well with the project), <code>weeks</code> (work), <code>yearly</code> (running cost per year).</p>
<ol><li><code>req["gain"]</code>: extra value per year: cases · (reach − today) · value − yearly.</li><li><code>req["cost"]</code>: weeks · 2,500 dollars.</li><li><code>req["payback"]</code>: months until the cost is earned back: cost / (gain / 12). If the gain is 0 or negative: <code>np.inf</code>.</li><li><code>order</code>: the names, sorted by payback, shortest first.</li><li><code>worst</code>: the gain once more, but only half of the improvement is achieved (reach − today halved). <code>safe</code>: the names of the projects that still earn back their cost within 12 months.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
req = _p.DataFrame({"name": ["leaf photo app", "delivery time", "reorder soil"], "cases": [900, 26000, 1400], "value": [6.0, 1.5, 26.0], "today": [.55, .62, .70], "reach": [.90, .80, .88], "weeks": [26, 5, 1], "yearly": [4000, 600, 300]})`,
      cells: [`import numpy as np, pandas as pd
req`, ``],
      goals: [
      { t: 'Gain and cost', py: `assert near(req["gain"].tolist(), (req.cases * (req.reach - req.today) * req.value - req.yearly).tolist()) and near(req["cost"].tolist(), (req.weeks * 2500).tolist()), "cases · (reach − today) · value − yearly"` },
      { t: 'Payback', py: `g_ = req.cases * (req.reach - req.today) * req.value - req.yearly; assert np.isinf(req["payback"].iloc[0]) == (g_.iloc[0] <= 0) and near(req["payback"].iloc[1], req.cost.iloc[1] / (g_.iloc[1] / 12)), "<code>np.where(gain &gt; 0, cost / (gain / 12), np.inf)</code>"` },
      { t: 'The order', py: `assert list(order) == req.sort_values("payback").name.tolist(), "<code>sort_values(\\"payback\\")</code>"` },
      { t: 'With half the success', py: `w_ = req.cases * (req.reach - req.today) / 2 * req.value - req.yearly; assert near(np.asarray(worst).tolist(), w_.tolist()) and set(safe) == set(req.name[(w_ > 0) & (req.weeks * 2500 <= w_)]), "cost ≤ worst"` }
    ],
      hint: 'Yearly costs also occur if the project only half succeeds.',
      solution: `# %%
import numpy as np, pandas as pd
req
# %%
req["gain"] = req["cases"] * (req["reach"] - req["today"]) * req["value"] - req["yearly"]
req["cost"] = req["weeks"] * 2500
req["payback"] = np.where(req["gain"] > 0, req["cost"] / (req["gain"] / 12), np.inf)
order = req.sort_values("payback")["name"].tolist()
worst = req["cases"] * (req["reach"] - req["today"]) / 2 * req["value"] - req["yearly"]
safe = req["name"][req["cost"] <= worst].tolist()
print(order, safe, worst.round(0).tolist())
req.round(1)`
    },
    {
      id: 'request-to-project-2',
      title: 'Describe, predict or cause?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Describe', 'Predict', 'Cause'],
      items: [
      { text: 'How many parcels were late in May?', bucket: 'Describe', why: 'Counting is enough.' },
      { text: 'Which products are bought together?', bucket: 'Describe', why: 'A pattern in what has happened.' },
      { text: 'How many tulips will we sell next week?', bucket: 'Predict', why: 'Looking ahead, without changing anything.' },
      { text: 'Which parcel will probably arrive late?', bucket: 'Predict', why: 'You want to know it beforehand.' },
      { text: 'Does the new photo sell more plants?', bucket: 'Cause', why: 'What would happen if we changed it?' },
      { text: 'Should we lower the delivery fee?', bucket: 'Cause', why: 'The effect of an action.' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you ask first when somebody says "do something with AI"?', options: ['Which model they would like', 'Which decision is to be taken with the result', 'How large the data are', 'When you may start'], answer: 1, explain: 'Without a decision, there is no use.' },
    { q: '"Who will leave?" is answered. Why doesn\'t this tell you whom to send a voucher?', options: ['It does', 'Prediction isn\'t effect: some leave despite the voucher, some would have stayed anyway', 'Vouchers are always bad', 'The model is too inaccurate'], answer: 1, explain: 'You need the effect of the voucher, best from an experiment.' },
    { q: 'What is a baseline?', options: ['The first model', 'What happens today without the project', 'The lowest value', 'The budget'], answer: 1, explain: 'Every improvement is measured against it.' }
  ],
  project:
  {
    id: 'request-to-project-p',
    title: 'One page before you start',
    instructions: `<p>Milo says: "The drivers are always late. Can't the AI do something?" Write the one page. Invent sensible numbers.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The decision, and who takes it', placeholder: 'What will somebody do differently?', rows: 4 }, { label: 'The question, and its kind', placeholder: 'Describe, predict or cause', rows: 4 }, { label: 'Today\'s baseline', placeholder: 'How is it done today, and how well?', rows: 4 }, { label: 'Measure of success, and good enough', placeholder: 'One number with a limit', rows: 4 }, { label: 'Not part of it, and the first two weeks', placeholder: 'A small step that shows whether it is worth it', rows: 4 }],
    checklist: ['The decision comes before the method', 'There is a baseline from today', 'There is a limit for "good enough"', 'The first step takes two weeks at most'],
    model: `<p><b>Decision:</b> Every morning, Milo tells the customers a time window. If the window is realistic, fewer people wait in vain. Milo decides.</p>
<p><b>Question (predict):</b> How many hours will this parcel take, with a range that is right in 9 of 10 cases?</p>
<p><b>Baseline:</b> Today, everybody is told "5 to 9 hours". That is right for 71% of the parcels.</p>
<p><b>Success:</b> The new window is right for 90%, and on average not wider than 5 hours. Good enough for a trial: 85%.</p>
<p><b>Not part of it:</b> Better routes, new vans, the question why Mondays are slow.</p>
<p><b>First two weeks:</b> A simple regression on distance, rain and weekday with last year's deliveries. If it doesn't beat "5 to 9 hours", we stop.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
