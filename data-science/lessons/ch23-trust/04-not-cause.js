window.LESSONS.push({
  id: 'not-cause',
  title: 'Importance is not cause',
  summary: 'Why the model\'s favourite column may be useless to change.',
  sections: [
    {
      heading: 'A thermometer doesn\'t make a fever',
      html: `
<p>Whoever has a fever has a high reading. The thermometer predicts wonderfully. But nobody gets well by putting it into cold water.</p>
<p>In models, such thermometers are everywhere. "Opened emails" is one of the strongest columns for leaving. So should Ida make people open more emails? Those who want to leave don't read them any more. The missing openings are the <b>symptom</b>.</p>
`
    },
    {
      heading: 'Three kinds of important columns',
      html: `
<div class="tbl"><table><tr><th>kind</th><th>example</th><th>does it help to change it?</th></tr><tr><td>cause</td><td>late deliveries</td><td>yes</td></tr><tr><td>symptom</td><td>unopened emails, support calls</td><td>no, sometimes it even does harm</td></tr><tr><td>companion</td><td>umbrellas for rain</td><td>no</td></tr></table></div>
<p>For <b>predicting</b>, all three are fine. For <b>acting</b>, only the first kind counts, and the model can't tell you which one is which. This takes knowledge of the matter, a diagram (Chapter 18), or an experiment (Chapter 14).</p>
<div class="ds-slot" data-i="0"></div>
<p>Note the second line as well: for the real cause, the model promises <b>too little</b>. Part of the effect is hidden in "opened".</p>
`,
      examples: [
        { caption: 'A world in which we know the truth', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(234)
def world(n, late=None, reminders=0.0):
    late = rng.poisson(0.6, n) if late is None else np.full(n, late)
    annoyed = 0.9 * late + rng.normal(0, 1, n)                              # nobody can see this
    opened = np.clip(0.6 - 0.15 * annoyed + reminders + rng.normal(0, 0.1, n), 0, 1)
    left = rng.random(n) < 1 / (1 + np.exp(-(-2.6 + 1.1 * annoyed)))
    return pd.DataFrame({"late": late, "opened": opened, "left": left.astype(int)})
d = world(50_000)
m = LogisticRegression().fit(d[["late", "opened"]], d["left"])
print("today:", f"{d['left'].mean():.1%} leave")
promise = m.predict_proba(d[["late", "opened"]].assign(opened=(d["opened"] + 0.2).clip(upper=1)))[:, 1].mean()
print(f"more reminders: the model promises {promise:.1%}, really {world(50_000, reminders=0.2)['left'].mean():.1%}")
promise = m.predict_proba(d[["late", "opened"]].assign(late=0))[:, 1].mean()
print(f"no more delays: the model promises {promise:.1%}, really {world(50_000, late=0)['left'].mean():.1%}")`, out: [{"k":"text","v":"today: 17.9% leave\nmore reminders: the model promises 8.8%, really 17.6%\nno more delays: the model promises 14.9%, really 10.4%\n"}] }
      ]
    },
    {
      heading: 'The three questions before you act',
      html: `
<ol><li>What would have to happen in the world for this column to change <b>because of us</b>?</li><li>Would the customer then really be a different one, or would only the reading be different?</li><li>Can we try it out on a part, by lot?</li></ol>
`,
      tip: 'Replace "X is the most important factor for leaving" by "X is the best sign that somebody will leave". This little word saves a lot of money.'
    }
  ],
  exercises: [
    {
      id: 'not-cause-1',
      title: 'Promise and truth',
      instructions: `<p>In this notebook you can really turn the world: <code>world(n, **levers)</code> creates customers. Levers: <code>price_cut</code> (dollars), <code>reminders</code> (0 to 0.3), <code>hide_phone</code> (True: nobody can call any more). <code>d</code> is today's data (<code>price</code>, <code>opened</code>, <code>calls</code>, <code>left</code>).</p>
<ol><li><code>m</code>: a <code>LogisticRegression(max_iter=1000)</code> on the three columns.</li><li><code>promise</code>: a dictionary: what the model says for the mean chance of leaving, if in <code>d</code> for <code>price</code> everybody pays 3 less (<code>"price_cut"</code>), <code>opened</code> is 0.2 higher, at most 1 (<code>"reminders"</code>), <code>calls</code> is 0 (<code>"hide_phone"</code>).</li><li><code>real</code>: the same three levers, really pulled: <code>world(60000, price_cut=3)</code>, <code>world(60000, reminders=0.2)</code>, <code>world(60000, hide_phone=True)</code>: the share who left.</li><li><code>now</code>: today's share. <code>T</code>: a table with <code>promise</code> and <code>real</code> as the <b>change</b> against <code>now</code>, in percentage points.</li><li><code>best</code>: the lever that really helps most. <code>harmful</code>: the one that makes it worse.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2341)
def world(n, price_cut=0, reminders=0.0, hide_phone=False):
    p = _r.uniform(12, 36, n) - price_cut; trouble = _r.random(n) < .25; calls = _n.zeros(n, int) if hide_phone else _r.poisson(.1 + 1.1 * trouble); mood = .07 * (p - 24) + 1.6 * trouble - .5 * (calls > 0) * trouble + _r.normal(0, .8, n)
    o = _n.clip(.55 - .12 * mood + reminders + _r.normal(0, .1, n), 0, 1); return _p.DataFrame({"price": p.round(2), "opened": o.round(2), "calls": calls, "left": (_r.random(n) < 1 / (1 + _n.exp(2.5 - 1.1 * mood))).astype(int)})
d = world(40000)`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
cols = ["price", "opened", "calls"]
d.describe().round(2)`, ``],
      goals: [
      { t: 'The model', py: `assert near(m.predict_proba(d[cols])[:, 1].mean(), d.left.mean(), .002) and m.coef_[0][2] > 0, "More calls go with more leaving: the model has learned this."` },
      { t: 'The promises', py: `q = d[cols].assign(calls=0); assert set(promise) == set(real) == {"price_cut", "reminders", "hide_phone"} and near(promise["hide_phone"], m.predict_proba(q)[:, 1].mean(), 1e-3), "<code>m.predict_proba(d[cols].assign(calls=0))[:, 1].mean()</code>"` },
      { t: 'Really pulled', py: `assert near(real["price_cut"], world(60000, price_cut=3).left.mean(), .01) and near(real["hide_phone"], world(60000, hide_phone=True).left.mean(), .01) and near(now, d.left.mean()), "<code>world(60000, price_cut=3)[\\"left\\"].mean()</code>"` },
      { t: 'Promise and truth', py: `assert near(T.loc["reminders", "promise"], 100 * (promise["reminders"] - now), .01) and best == "price_cut" and harmful == "hide_phone" and T.loc["hide_phone", "promise"] < 0 < T.loc["hide_phone", "real"], "Change = new share minus <code>now</code>, times 100"` }
    ],
      hint: '<code>T = 100 * (pd.DataFrame({"promise": promise, "real": real}) - now)</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
cols = ["price", "opened", "calls"]
# %%
m = LogisticRegression(max_iter=1000).fit(d[cols], d["left"])
def says(**new):
    return m.predict_proba(d[cols].assign(**new))[:, 1].mean()

promise = {"price_cut": says(price=d["price"] - 3), "reminders": says(opened=(d["opened"] + 0.2).clip(upper=1)), "hide_phone": says(calls=0)}
real = {"price_cut": world(60000, price_cut=3)["left"].mean(), "reminders": world(60000, reminders=0.2)["left"].mean(),
        "hide_phone": world(60000, hide_phone=True)["left"].mean()}
now = d["left"].mean()
T = 100 * (pd.DataFrame({"promise": promise, "real": real}) - now)
best, harmful = T["real"].idxmin(), T["real"].idxmax()
print(f"today {now:.1%}", best, harmful)
T.round(1)`
    },
    {
      id: 'not-cause-2',
      title: 'Cause, symptom or companion?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Cause', 'Symptom', 'Companion'],
      items: [
      { text: 'Late deliveries, for customers who leave', bucket: 'Cause', why: 'If you deliver on time, more of them stay.' },
      { text: 'Emails no longer opened, for customers who leave', bucket: 'Symptom', why: 'They have already lost interest.' },
      { text: 'Ice cream sales, for full watering cans', bucket: 'Companion', why: 'Both follow the sun.' },
      { text: 'Many calls to the support, for angry customers', bucket: 'Symptom', why: 'Without the phone, they would be even angrier.' },
      { text: 'Six hours of sun, for tomatoes', bucket: 'Cause', why: 'This was tried out with lots.' }
    ]
    }
  ],
  quiz: [
    { q: 'A column has the highest importance. What do you know?', options: ['Changing it changes the target the most', 'The model uses it most for its predictions', 'It is the main cause', 'It should be left out'], answer: 1, explain: 'Not more than that.' },
    { q: 'Why can removing the support number raise the number of leavers, although "calls" goes with leaving?', options: ['Because of a calculation error', 'The calls are a symptom, and the help on the phone keeps some of them', 'Because of the season', 'It can\'t'], answer: 1, explain: 'The model only sees that callers leave more often.' },
    { q: 'How do you find out whether a column is a lever?', options: ['With a more accurate model', 'By changing it for a part chosen by lot', 'With more importance measures', 'With more data of the same kind'], answer: 1, explain: 'An experiment.' }
  ],
  project:
  {
    id: 'not-cause-p',
    title: 'What the model may not promise',
    instructions: `<p>Ida has a slide: "Our AI has found the 3 most important factors for leaving: 1. opened emails, 2. late deliveries, 3. number of support calls. Measures: more emails, better logistics, move the phone number to the small print." Write her a friendly answer.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is good about the slide', placeholder: 'The model really ...', rows: 4 }, { label: 'What each factor is: cause, symptom or companion', placeholder: 'Opened emails: ...', rows: 4 }, { label: 'Which of the three measures you support', placeholder: '...', rows: 4 }, { label: 'How we find out whether a measure works', placeholder: 'We draw lots ...', rows: 4 }, { label: 'A better headline for the slide', placeholder: '...', rows: 4 }],
    checklist: ['No blame and no jargon.', 'For at least one measure, the answer says what harm it could do.'],
    model: `<p>Dear Ida, the three signs are useful: with them, we can tell fairly well who is about to leave, and whom you should phone.</p>
<p>But they are signs and not all of them are causes. <b>Opened emails:</b> whoever has lost interest no longer opens them. More emails don't change that, and may annoy even more people. <b>Support calls:</b> those who call have a problem. If we hide the number, the problem remains, and we no longer hear about it. <b>Late deliveries:</b> I consider this a real cause.</p>
<p>So I support the better logistics. Before we do it everywhere, let us draw lots: from Monday, half of the tours with a time buffer, half as before, for eight weeks. Then we compare how many customers leave.</p>
<p>A better headline: "Three signs that a customer is about to leave, and one of them we can fix."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
