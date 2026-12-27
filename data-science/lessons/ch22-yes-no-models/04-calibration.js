window.LESSONS.push({
  id: 'calibration',
  title: 'Can you believe 70%?',
  summary: 'Calibration.',
  sections: [
    {
      heading: 'A promise that can be checked',
      html: `
<p>"70% chance of rain." Can that be wrong? On a single day, no. But look at all the days with "70%": it should have rained on about 70 of 100. If it does, the forecast is <b>calibrated</b>.</p>
<p>Two different virtues: a model can <b>sort</b> well (high AUC) and still give wrong percentages. As soon as you calculate with the probabilities (costs, expected values, risk for a customer), they have to be right.</p>
<div class="ds-slot" data-i="0"></div>
<p>In the top fifth, naive Bayes says 50% on average, but only 22% leave. Its order isn't bad, its percentages are.</p>
`,
      examples: [
        { caption: 'Checking the promises', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import GaussianNB
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
for name, m in [("logistic regression", LogisticRegression(max_iter=2000)), ("naive Bayes", GaussianNB())]:
    d = pd.DataFrame({"said": m.fit(a, ya).predict_proba(b)[:, 1], "came": yb})
    print(name)
    print(d.groupby(pd.qcut(d["said"], 5, labels=["lowest", "low", "middle", "high", "highest"]), observed=True).mean().round(2))`, out: [{"k":"text","v":"logistic regression\n         said  came\nsaid               \nlowest   0.02  0.01\nlow      0.04  0.04\nmiddle   0.07  0.08\nhigh     0.11  0.12\nhighest  0.25  0.23\nnaive Bayes\n         said  came\nsaid               \nlowest   0.00  0.04\nlow      0.02  0.04\nmiddle   0.05  0.07\nhigh     0.13  0.11\nhighest  0.50  0.22\n"}] }
      ]
    },
    {
      heading: 'Who promises too much?',
      html: `
<ul><li><b>Logistic regression</b> is usually well calibrated.</li><li><b>Naive Bayes</b> and <b>boosting with many trees</b> exaggerate: too often close to 0 or 1.</li><li><b>Forests</b> are often too cautious: hardly ever near 0 or 1.</li><li>Whoever <b>balances</b> the classes (<code>class_weight="balanced"</code>, resampling) destroys the calibration: more in Lesson 22.6.</li></ul>
`
    },
    {
      heading: 'Repairing',
      html: `
<p>Take data that the model hasn't seen and learn a translation "said 50%, came 22%": either a small logistic regression on the scores (<b>Platt scaling</b>) or a staircase that only rises (<b>isotonic regression</b>, needs more than about a thousand cases). In scikit-learn: <code>CalibratedClassifierCV</code>.</p>
`
    },
    {
      heading: 'Two measures for good percentages',
      html: `
<ul><li><b>Brier score:</b> the mean of (said − came)². Smaller is better. Compare with always saying the mean share.</li><li><b>Log loss:</b> punishes certainty that turns out wrong very hard.</li></ul>
`,
      tip: 'Draw the calibration curve with the number of cases per point. Points with 12 cases jump around, that means nothing.'
    }
  ],
  exercises: [
    {
      id: 'calibration-1',
      title: 'Check the promises',
      instructions: `<p><code>d</code> holds 5,000 days: <code>said</code> (the promised chance of rain) and <code>rain</code> (0/1).</p>
<ol><li><code>C</code>: ten bands of the same width (<code>pd.cut(d["said"], np.linspace(0, 1, 11))</code>): <code>n</code>, <code>said</code> (mean) and <code>came</code> (mean of <code>rain</code>).</li><li><code>ece</code>: the mean distance |said − came| of the bands, weighted by <code>n</code>.</li><li><code>brier</code>: the Brier score. <code>brier_guess</code>: the one of "always the mean".</li><li><code>fix</code>: an <code>IsotonicRegression(out_of_bounds="clip")</code>, trained on the first 2,500 rows. <code>brier_before</code> and <code>brier_after</code>: Brier scores on the last 2,500 rows.</li><li>Draw said against came, with the diagonal.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2241); _q = _r.beta(1.2, 1.6, 5000); d = _p.DataFrame({"said": (1 / (1 + _n.exp(-2.1 * _n.log(_q / (1 - _q))))).round(3), "rain": (_r.random(5000) < _q).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.isotonic import IsotonicRegression
d.head(3)`, ``],
      goals: [
      { t: 'Ten bands', py: `q = d[(d.said > .2) & (d.said <= .3)]; assert len(C) == 10 and C["n"].iloc[2] == len(q) and near(C["came"].iloc[2], q.rain.mean()) and near(C["said"].iloc[2], q.said.mean()), "<code>groupby(bands, observed=True).agg(n=(\\"rain\\", \\"size\\"), said=(\\"said\\", \\"mean\\"), came=(\\"rain\\", \\"mean\\"))</code>"` },
      { t: 'The mean distance', py: `assert near(ece, ((C["said"] - C["came"]).abs() * C["n"]).sum() / C["n"].sum(), 1e-3), "<code>np.average(..., weights=C[\\"n\\"])</code>"` },
      { t: 'Brier', py: `assert near(brier, ((d.said - d.rain) ** 2).mean()) and near(brier_guess, ((d.rain.mean() - d.rain) ** 2).mean()), "Mean of the squared differences"` },
      { t: 'Repaired', py: `f_ = IsotonicRegression(out_of_bounds="clip").fit(d.said[:2500], d.rain[:2500]); w_ = d.iloc[2500:]; assert near(brier_before, ((w_.said - w_.rain) ** 2).mean()) and near(brier_after, ((f_.predict(w_.said) - w_.rain) ** 2).mean()) and brier_after < brier_before, "Learn on the first half, measure on the second"` },
      { t: 'The curve', py: `assert any(len(q.lines) >= 2 for q in axes), "<code>ax.plot(C[\\"said\\"], C[\\"came\\"], \\"o-\\")</code>"` }
    ],
      hint: '<code>fix.predict(d["said"][2500:])</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.isotonic import IsotonicRegression
# %%
C = d.groupby(pd.cut(d["said"], np.linspace(0, 1, 11)), observed=True).agg(n=("rain", "size"), said=("said", "mean"), came=("rain", "mean"))
ece = np.average((C["said"] - C["came"]).abs(), weights=C["n"])
def score(p, y):
    return ((p - y) ** 2).mean()

brier, brier_guess = score(d["said"], d["rain"]), score(d["rain"].mean(), d["rain"])
fix = IsotonicRegression(out_of_bounds="clip").fit(d["said"][:2500], d["rain"][:2500])
rest = d.iloc[2500:]
brier_before, brier_after = score(rest["said"], rest["rain"]), score(fix.predict(rest["said"]), rest["rain"])
fig, ax = plt.subplots(figsize=(4.4, 4))
ax.plot(C["said"], C["came"], "o-"); ax.plot([0, 1], [0, 1], "--", color="gray")
ax.set_xlabel("said"); ax.set_ylabel("came")
print(round(ece, 3), round(brier, 3), round(brier_guess, 3), round(brier_before, 3), round(brier_after, 3))
C.round(2)`
    },
    {
      id: 'calibration-2',
      title: '"80% likely", and it didn\'t happen',
      instructions: `<p>The model gave a customer an 80% chance of leaving. They stayed. Was the model wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, a model is never wrong', why: 'It is wrong if only 40 out of 100 leave.' },
      { text: 'Yes, obviously', why: 'Two out of ten of those customers should stay.' },
      { text: 'It can\'t be judged from one case. Look at all customers with about 80%', why: 'Yes. If about 80 out of 100 leave, the model is right.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A model says "30%" for 200 customers. It is calibrated. About how many of them leave?', options: ['30', '60', '100', '200'], answer: 1, explain: '30% of 200.' },
    { q: 'High AUC, bad calibration. What is the model good for?', options: ['Nothing', 'For sorting, but not for calculating with the percentages', 'For calculating, but not for sorting', 'For everything'], answer: 1, explain: 'The order is right, the numbers aren\'t.' },
    { q: 'On which data do you learn the calibration?', options: ['On the training data', 'On data that the model hasn\'t seen in training', 'On the test set, repeatedly', 'On invented data'], answer: 1, explain: 'On the training data, it looks more certain than it is.' }
  ],
  project:
  {
    id: 'calibration-p',
    title: 'Percentages for Tess',
    instructions: `<p>Tess wants to multiply the chance of leaving with the value of each customer. Are the percentages good enough?</p>
<ol><li>Split as in the lesson. Train three models on <code>a</code>: <code>log</code> (<code>LogisticRegression(max_iter=2000)</code>), <code>forest</code> (<code>RandomForestClassifier(150, random_state=0)</code>), <code>nb</code> (<code>GaussianNB()</code>). <code>P</code>: a DataFrame (index as <code>yb</code>) with their probabilities on <code>b</code>.</li><li><code>T</code>: per model <code>auc</code>, <code>brier</code> and <code>gap</code> (mean said minus mean came, in the top fifth by this model's score).</li><li><code>P["nb_fixed"]</code>: <code>CalibratedClassifierCV(GaussianNB(), method="isotonic", cv=5)</code>, trained on <code>a</code>. Add it to <code>T</code>.</li><li><code>loss</code>: per column of <code>P</code>: the expected loss = sum of (chance × 12 × <code>price</code>) over <code>b</code> (<code>price</code> = price of a box, 12 months). <code>real</code>: the actual loss (with 0/1 instead of the chance).</li><li><code>verdict</code>: which column may Tess use, and which one not?</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])`, ``, `verdict = ""`],
    goals: [
    { t: 'Three models', py: `assert {"log", "forest", "nb"} <= set(P.columns) and near(P["nb"].mean(), GaussianNB().fit(a, ya).predict_proba(b)[:, 1].mean(), .001) and near(P["log"].mean(), LogisticRegression(max_iter=2000).fit(a, ya).predict_proba(b)[:, 1].mean(), .003), "<code>predict_proba(b)[:, 1]</code>"` },
    { t: 'Sorted well, promised badly', py: `q = P["nb"].nlargest(320); assert near(T.loc["nb", "auc"], roc_auc_score(yb, P["nb"])) and near(T.loc["nb", "brier"], ((P["nb"] - yb) ** 2).mean()) and near(T.loc["nb", "gap"], q.mean() - yb[q.index].mean(), .02), "Top fifth: the 320 highest scores of this model"` },
    { t: 'Repaired', py: `assert "nb_fixed" in P and T.loc["nb_fixed", "brier"] < T.loc["nb", "brier"] and abs(T.loc["nb_fixed", "gap"]) < abs(T.loc["nb", "gap"]) / 2, "<code>CalibratedClassifierCV(GaussianNB(), method=\\"isotonic\\", cv=5).fit(a, ya)</code>"` },
    { t: 'In dollars', py: `assert near(loss["nb"], (P["nb"] * 12 * b["price"]).sum(), .5) and near(real, (yb * 12 * b["price"]).sum(), .5) and len(loss) == len(P.columns), "chance × 12 × price, added up"` },
    { t: 'The verdict', py: `assert len(verdict) > 60, "Which sum comes close to the real one?"` }
  ],
    hint: '<code>P.mul(12 * b["price"], axis=0).sum()</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
# %%
models = {"log": LogisticRegression(max_iter=2000), "forest": RandomForestClassifier(150, random_state=0), "nb": GaussianNB(),
          "nb_fixed": CalibratedClassifierCV(GaussianNB(), method="isotonic", cv=5)}
P = pd.DataFrame({k: m.fit(a, ya).predict_proba(b)[:, 1] for k, m in models.items()}, index=yb.index)
def measures(p):
    top = p.nlargest(len(p) // 5)
    return {"auc": roc_auc_score(yb, p), "brier": ((p - yb) ** 2).mean(), "gap": top.mean() - yb[top.index].mean()}

T = pd.DataFrame({k: measures(P[k]) for k in P}).T
loss = P.mul(12 * b["price"], axis=0).sum()
real = (yb * 12 * b["price"]).sum()
print(loss.round(0).to_dict(), "real:", round(real))
T.round(3)
# %%
verdict = f"Tess can use the logistic regression: it expects \${loss['log']:,.0f}, and \${real:,.0f} were really lost. The raw naive Bayes sorts the customers similarly well, but promises \${loss['nb']:,.0f}: only use it after calibration."`
  }
});
