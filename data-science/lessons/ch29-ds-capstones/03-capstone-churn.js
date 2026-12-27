window.LESSONS.push({
  id: 'capstone-churn',
  title: 'Who will leave the plant box?',
  summary: 'A churn model with a threshold chosen by cost, and a model card.',
  sections: [
    {
      heading: 'The brief',
      html: `
<p>Every month, about one in ten subscribers of the plant box leaves. Ida's team can make phone calls: one call costs $6. If somebody who wants to leave is called, a quarter stays, which is worth about $80. Whom should they call?</p>
<p><code>subscribers.csv</code> (4,000, summer) for building, <code>subscribers_autumn.csv</code> (2,500) for the honest test: this is where the model would have been used.</p>
`
    },
    {
      heading: 'Your route',
      html: `
<ol><li><b>What is known at the time of the forecast?</b> One column isn't.</li><li><b>Baseline, two models, cross-validation.</b></li><li><b>The threshold from the costs.</b> Are the probabilities right?</li><li><b>The honest test</b> on autumn, for the money and for groups.</li><li><b>The model card.</b></li></ol>
`
    },
    {
      heading: 'The value of a call',
      html: `
<p>Whoever is called costs $6. If the person would leave (probability p), the call saves 25% · $80 = $20 on average. So a call is worth it if p · 20 > 6, that is <b>p > 0.30</b>. This threshold follows from the costs, not from the data. But it is only right if the probabilities are right (Lesson 22.4).</p>
`,
      tip: 'Don\'t sell a model that finds "leavers" as a model that finds people who <b>can be kept</b>. Write this into the model card.'
    }
  ],
  exercises: [
    {
      id: 'capstone-churn-1',
      title: 'Part 1: build and choose',
      instructions: `<ol><li><code>s</code>: summer. <code>num</code>: the list of the number columns that may be used: <code>price</code>, <code>months</code>, <code>gift</code>, <code>skipped_boxes</code>, <code>late_deliveries</code>, <code>support_calls</code>, <code>emails_opened</code>. <code>cat</code>: <code>plan</code>, <code>channel</code>, <code>town</code>. <code>leak</code>: the name of the column that is only known when it is too late.</li><li><code>models</code>: a dictionary with two pipelines: <code>logistic</code>: <code>StandardScaler</code> for <code>num</code>, <code>OneHotEncoder(handle_unknown="ignore")</code> for <code>cat</code>, then <code>LogisticRegression(max_iter=1000)</code>; <code>boost</code>: <code>num</code> unchanged, <code>cat</code> as in <code>logistic</code>, then <code>HistGradientBoostingClassifier(max_iter=80, learning_rate=0.05, random_state=0)</code>.</li><li><code>cv</code>: a Series: mean AUC with <code>StratifiedKFold(5, shuffle=True, random_state=0)</code> for both.</li><li><code>with_leak</code>: the AUC of <code>logistic</code> if you add the leak column to <code>num</code>.</li><li><code>p</code>: the forecasts of the better model from <code>cross_val_predict</code> (same folds). <code>bins</code>: a table with 5 equal-sized groups (<code>pd.qcut</code>) of <code>p</code>: mean of <code>p</code> and share of <code>left</code>.</li><li><code>best</code>: the name of the better model.</li></ol>`,
      kind: 'nb',
      data: ['subscribers'],
      cells: [`import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
s = pd.read_csv("data/subscribers.csv")
s.head(3)`, ``],
      goals: [
      { t: 'What may be used', py: `assert leak == "goodbye_email" and set(num) == {"price", "months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"} and set(cat) == {"plan", "channel", "town"}, "Which email is only sent after somebody has left?"` },
      { t: 'Two models', py: `f_ = StratifiedKFold(5, shuffle=True, random_state=0); assert near(cv["logistic"], cross_val_score(models["logistic"], s[num + cat], s.left, cv=f_, scoring="roc_auc").mean(), 1e-3) and .6 < cv["boost"] < .9 and best == cv.idxmax(), "<code>scoring=\\"roc_auc\\"</code>"` },
      { t: 'The leak', py: `assert with_leak > cv.max() + .1, "Suddenly wonderful: that is the warning sign"` },
      { t: 'Are the probabilities right?', py: `assert len(p) == 4000 and len(bins) == 5 and np.abs(bins.iloc[:, 0] - bins.iloc[:, 1]).max() < .06, "<code>s.groupby(pd.qcut(p, 5))</code>"` }
    ],
      hint: 'Write <code>build(num)</code>, which returns the logistic pipeline for given columns.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
s = pd.read_csv("data/subscribers.csv")
# %%
leak = "goodbye_email"
cat = ["plan", "channel", "town"]
num = ["price", "months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]
hot = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
def logistic(num):
    return make_pipeline(make_column_transformer((StandardScaler(), num), (hot, cat)), LogisticRegression(max_iter=1000))

models = {"logistic": logistic(num),
          "boost": make_pipeline(make_column_transformer(("passthrough", num), (hot, cat)), HistGradientBoostingClassifier(max_iter=80, learning_rate=0.05, random_state=0))}
folds = StratifiedKFold(5, shuffle=True, random_state=0)
def auc(m, cols):
    return cross_val_score(m, s[cols], s["left"], cv=folds, scoring="roc_auc").mean()

cv = pd.Series({k: auc(m, num + cat) for k, m in models.items()})
with_leak = auc(logistic(num + [leak]), num + [leak] + cat)
best = cv.idxmax()
p = cross_val_predict(models[best], s[num + cat], s["left"], cv=folds, method="predict_proba")[:, 1]
bins = pd.DataFrame({"p": p, "left": s["left"]}).groupby(pd.qcut(p, 5, labels=range(5)), observed=True).mean()
print(cv.round(3).to_dict(), round(with_leak, 3))
bins.round(3)`
    },
    {
      id: 'capstone-churn-2',
      title: 'Part 2: autumn, money and groups',
      instructions: `<p><code>model</code> is the logistic pipeline, trained on summer. <code>a</code> is the autumn table.</p>
<ol><li><code>p</code>: P(left) for <code>a</code>. <code>call</code>: p > 0.30.</li><li><code>profit(call, left)</code>: 20 · (number called who would leave) − 6 · (number called).</li><li><code>money</code>: a dictionary: <code>model</code> (threshold 0.30), <code>nobody</code> (0), <code>everybody</code>, <code>late</code> (simple rule: call everybody with at least 3 late deliveries).</li><li><code>best_cut</code>: the threshold among 0.05, 0.06, …, 0.60 with the largest profit <b>on autumn</b>. <code>missed</code>: how much more would it have earned than 0.30? (Only for information: you couldn't have known it in advance.)</li><li><code>calib</code>: mean of <code>p</code> divided by the share of <code>left</code> in autumn: does the model promise too few leavers?</li><li><code>T</code>: per <code>plan</code>: <code>found</code> = share of the leavers who are called, <code>wrong</code> = share of those called who would have stayed.</li></ol>`,
      kind: 'nb',
      data: ['subscribers', 'subscribers_autumn'],
      setup: `import pandas as _p
from sklearn.compose import make_column_transformer as _mc
from sklearn.linear_model import LogisticRegression as _LR
from sklearn.pipeline import make_pipeline as _mp
from sklearn.preprocessing import OneHotEncoder as _OH, StandardScaler as _SS
_n = ["price", "months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]; _k = ["plan", "channel", "town"]
_s = _p.read_csv("data/subscribers.csv"); a = _p.read_csv("data/subscribers_autumn.csv"); cols = _n + _k
model = _mp(_mc((_SS(), _n), (_OH(handle_unknown="ignore"), _k)), _LR(max_iter=1000)).fit(_s[cols], _s["left"])`,
      cells: [`import numpy as np, pandas as pd
a["left"].mean()`, ``],
      goals: [
      { t: 'Whom do we call?', py: `assert near(p, model.predict_proba(a[cols])[:, 1]) and call.sum() == (p > .3).sum(), "<code>model.predict_proba(a[cols])[:, 1]</code>"` },
      { t: 'The money', py: `f_ = lambda c: 20 * (c & (a.left == 1)).sum() - 6 * c.sum(); assert near(money["model"], f_(p > .3)) and money["nobody"] == 0 and near(money["everybody"], 20 * a.left.sum() - 6 * len(a)) and near(money["late"], f_(a.late_deliveries >= 3)), "20 per right one, −6 per call"` },
      { t: 'Threshold and promise', py: `g_ = {k: profit(p > k, a.left) for k in np.arange(.05, .601, .01).round(2)}; assert near(g_[round(best_cut, 2)], max(g_.values())) and near(missed, max(g_.values()) - money["model"]) and near(calib, p.mean() / a.left.mean()), "<code>max(cuts, key=...)</code>"` },
      { t: 'Per plan', py: `z_ = a.plan == "small"; assert near(T.loc["small", "found"], (p > .3)[(z_ & (a.left == 1)).to_numpy()].mean()) and set(T.index) == {"small", "medium", "large"}, "Only the leavers for <code>found</code>, only those called for <code>wrong</code>"` }
    ],
      hint: '<code>for name, g in a.assign(call=call).groupby("plan"):</code>',
      solution: `# %%
import numpy as np, pandas as pd
a["left"].mean()
# %%
p = model.predict_proba(a[cols])[:, 1]
call = p > 0.30
def profit(call, left):
    call, left = np.asarray(call), np.asarray(left) == 1
    return 20 * (call & left).sum() - 6 * call.sum()

y = a["left"]
money = {"model": profit(call, y), "nobody": 0, "everybody": profit(np.ones(len(a), bool), y), "late": profit(a["late_deliveries"] >= 3, y)}
cuts = np.arange(0.05, 0.601, 0.01).round(2)
best_cut = max(cuts, key=lambda k: profit(p > k, y))
missed = profit(p > best_cut, y) - money["model"]
calib = p.mean() / y.mean()
T = pd.DataFrame({k: {"found": g.loc[g["left"] == 1, "call"].mean(), "wrong": 1 - g.loc[g["call"], "left"].mean(), "called": g["call"].sum()} for k, g in a.assign(call=call).groupby("plan")}).T
print({k: int(v) for k, v in money.items()}, best_cut, int(missed), round(calib, 2))
T.round(2)`
    }
  ],
  quiz: [
    { q: 'A call costs $6 and saves $20 on average if the person would leave. From which probability on is it worth it?', options: ['6%', '20%', '30%', '50%'], answer: 2, explain: '6 / 20.' },
    { q: 'Suppose that next winter, clearly more people leave than the model promises. What does this mean for the threshold 0.30?', options: ['Nothing at all', 'The probabilities are too low, so people are missed for whom a call would be worth it', 'It has to be raised', 'The AUC must be wrong'], answer: 1, explain: 'Recalibrate, or train with newer data.' },
    { q: 'Why is a random tenth of the list not called?', options: ['To save costs', 'To measure whether the calls have an effect at all', 'Because it isn\'t nice to call', 'To train the model'], answer: 1, explain: 'Without a comparison group, nobody knows what the calls bring.' }
  ],
  project:
  {
    id: 'capstone-churn-p',
    title: 'Part 3: the model card',
    instructions: `<p>Write the card for the model from parts 1 and 2 (compare Lesson 23.6).</p>`,
    kind: 'decision',
    prompts: [{ label: 'What it is for, and what it must not be used for |', placeholder: '', rows: 4 }, { label: 'Data and time, and the column left out', placeholder: 'From when, how many, why without goodbye_email', rows: 4 }, { label: 'Performance in the honest test', placeholder: 'In people and dollars, not only as AUC', rows: 4 }, { label: 'Known weaknesses', placeholder: 'Autumn, groups, "can be kept"', rows: 4 }, { label: 'Operation: who watches what, and when is it switched off? |', placeholder: '', rows: 4 }],
    checklist: ['The purpose and the forbidden uses are named', 'The numbers come from autumn, not from training', 'It says that the model doesn\'t know who can be kept', 'There is a limit at which it is switched off'],
    model: `<p><b>Purpose:</b> each month, a list of subscribers of the plant box who should get a phone call. <b>Not for:</b> cancelling service, other prices, judging customers. Not for new subscribers in the first month, about whom we know almost nothing.</p>
<p><b>Data:</b> 4,000 subscribers from the summer, logistic regression with 10 columns. <code>goodbye_email</code> was left out: it is only sent after somebody has cancelled.</p>
<p><b>Honest test:</b> 2,500 subscribers in autumn, whom the model had never seen. If we call everybody with a chance above 30% (about 220 people), the calls bring about $560 more than they cost. Calling everybody would lose about $8,700. So the model is useful, but no gold mine.</p>
<p><b>Weaknesses:</b> (1) The world changes: in summer 9.75% left, in autumn 12.5%. This time the model noticed it, because it knows the late deliveries. It wouldn't notice a new competitor. (2) It finds the leavers of the different plans with different success, see the table. (3) It says who will probably leave, <b>not who will stay because of a call</b>. The "25% stay" is an estimate.</p>
<p><b>Operation:</b> Juno checks every month: promised against real share of leavers (alarm at more than 25% deviation), and the share found per plan. A tenth of the list is chosen by lot and <b>not</b> called: this shows us whether the calls work. If the profit is below zero in two months in a row, the list is switched off.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
