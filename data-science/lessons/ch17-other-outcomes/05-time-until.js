window.LESSONS.push({
  id: 'time-until',
  title: 'Time until it happens',
  summary: 'Survival curves and customers who haven\'t left yet.',
  sections: [
    {
      heading: 'The question with unfinished answers',
      html: `
<p>How long do subscribers stay? For those who have left, we know it. For the others we only know: <b>at least</b> until today. Such cases are called <b>censored</b>.</p>
<p>Two mistakes are close at hand:</p>
<ul><li>Only take those who have left. Then all the loyal ones are missing: <b>far too short</b>.</li><li>Pretend that the others have left today. Also <b>too short</b>.</li></ul>
`
    },
    {
      heading: 'The Kaplan-Meier curve',
      html: `
<p>The idea: go forward month by month. In each month, count only those who are <b>still being watched</b> at this moment (<b>at risk</b>). What share of them leaves? The share that stays is multiplied step by step.</p>
<div class="tbl"><table><tr><th>month</th><th>at risk</th><th>leave</th><th>stay this month</th><th>still here overall</th></tr><tr><td>1</td><td>10</td><td>1</td><td>9/10</td><td>90%</td></tr><tr><td>2</td><td>8</td><td>2</td><td>6/8</td><td>67.5%</td></tr><tr><td>4</td><td>5</td><td>1</td><td>4/5</td><td>54%</td></tr></table></div>
<p>After month 1 another person disappeared from view: they had only just subscribed. They count as long as they are there, and then no more.</p>
<div class="ds-slot" data-i="0"></div>
<p>The honest median is <b>18 months</b>. Whoever only looks at those who left says 6.</p>
`,
      examples: [
        { caption: 'The curve in code', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.api as sm
t = pd.read_csv("data/subscriptions_time.csv")
print(t.head(3).to_string(index=False))
km = sm.SurvfuncRight(t["months"], t["ended"])
def alive(curve, m):
    return float(curve.surv_prob[curve.surv_times <= m][-1])
for m in [3, 6, 12, 24]:
    print(f"still here after {m:>2} months: {alive(km, m):.0%}")
print("median:", km.quantile(0.5), "months")
gone = t.loc[t["ended"] == 1, "months"]
print("median only of those who left:", round(gone.median(), 1))`, out: [{"k":"text","v":" customer    plan  welcome_call  months  ended\n        1 monthly             0     6.8      0\n        2 monthly             1     9.1      0\n        3 monthly             1     5.1      1\nstill here after  3 months: 88%\nstill here after  6 months: 78%\nstill here after 12 months: 61%\nstill here after 24 months: 44%\nmedian: 18.2 months\nmedian only of those who left: 6.2\n"}] }
      ]
    },
    {
      heading: 'What the method relies on',
      html: `
<p>Those who disappear from view must be like the others. If they are censored <b>because</b> they were about to leave (for example, "paused" customers are deleted from the table), the curve is too optimistic.</p>
`,
      tip: 'There is often no mean: as long as some are still there, nobody knows how long they will stay. Give the <b>median</b>, or the share after 12 months.'
    }
  ],
  exercises: [
    {
      id: 'time-until-1',
      title: 'How long do subscribers stay?',
      instructions: `<ol><li><code>share</code>: the share that is <b>not</b> finished yet (censored).</li><li>A function <code>km_curve(months, ended)</code>: goes through the sorted different months in which somebody left, and returns a Series: index = month, value = share still here.</li><li><code>S</code>: your curve for all subscribers.</li><li><code>med</code>: the first month in which <code>S</code> is 0.5 or less.</li><li><code>year</code>: the share still here after 12 months.</li><li><code>naive_year</code>: the share of <b>all rows</b> with <code>months &gt; 12</code>. Why is it much too low?</li></ol>`,
      kind: 'nb',
      data: ['subscriptions_time'],
      cells: [`import numpy as np, pandas as pd
t = pd.read_csv("data/subscriptions_time.csv")`, ``, `why = ""`],
      goals: [
      { t: 'Unfinished', py: `assert near(share, (t.ended == 0).mean()), "<code>(t[\\"ended\\"] == 0).mean()</code>"` },
      { t: 'Your curve on a small example', py: `q = km_curve(pd.Series([1, 2, 2, 3, 4, 5]), pd.Series([1, 1, 0, 0, 1, 0])); assert near(list(q), [5 / 6, 5 / 6 * 4 / 5, 5 / 6 * 4 / 5 / 2]) and list(q.index) == [1, 2, 4], "At risk in month m: everyone with <code>months >= m</code>. Leaving: <code>months == m</code> and <code>ended == 1</code>."` },
      { t: 'All subscribers', py: `import statsmodels.api as sm; k = sm.SurvfuncRight(t.months, t.ended); assert near(float(S.iloc[-1]), float(k.surv_prob[-1]), 1e-6) and len(S) == len(k.surv_times), "<code>S = km_curve(t[\\"months\\"], t[\\"ended\\"])</code>"` },
      { t: 'Median and one year', py: `import statsmodels.api as sm; k = sm.SurvfuncRight(t.months, t.ended); assert near(med, k.quantile(.5)) and near(year, float(k.surv_prob[k.surv_times <= 12][-1]), 1e-6), "<code>S[S <= 0.5].index[0]</code> and <code>S[S.index <= 12].iloc[-1]</code>"` },
      { t: 'The wrong share', py: `assert near(naive_year, (t.months > 12).mean()) and len(why) > 40, "Can somebody who subscribed 5 months ago have been here for 12?"` }
    ],
      hint: 'Loop over <code>sorted(months[ended == 1].unique())</code>, and multiply <code>now *= 1 - left / at_risk</code>.',
      solution: `# %%
import numpy as np, pandas as pd
t = pd.read_csv("data/subscriptions_time.csv")
# %%
share = (t["ended"] == 0).mean()
def km_curve(months, ended):
    now, out = 1.0, {}
    for m in sorted(months[ended == 1].unique()):
        at_risk = (months >= m).sum()
        left = ((months == m) & (ended == 1)).sum()
        now *= 1 - left / at_risk
        out[m] = now
    return pd.Series(out)

S = km_curve(t["months"], t["ended"])
med = S[S <= 0.5].index[0]
year = S[S.index <= 12].iloc[-1]
naive_year = (t["months"] > 12).mean()
share, med, year, naive_year
# %%
why = "Many people subscribed less than 12 months ago. They cannot have more than 12 months yet, although most of them will stay."`
    },
    {
      id: 'time-until-2',
      title: 'The average age of a plant',
      instructions: `<p>"Our plants live 14 months on average", says a shop. They calculated it from the plants that customers brought back dead. What is wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '14 months is too short for a plant.', why: 'Perhaps. But this isn\'t the reason why the calculation is wrong.' },
      { text: 'They should have used the median.', why: 'That doesn\'t help. The living plants are still missing.' },
      { text: 'All the plants that are still alive are missing.', why: 'Yes. They have already lived longer, and nobody asks about them.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does "censored" mean here?', options: ['The customer\'s name is hidden', 'We only know that it took at least this long', 'The value is wrong', 'The customer has left'], answer: 1, explain: 'Still here on the last day of the data.' },
    { q: 'You only take the subscribers who have left. The average stay comes out ...', options: ['too short', 'too long', 'right, but uncertain', 'right if there are many'], answer: 0, explain: 'The loyal ones are missing.' },
    { q: '80 people are at risk in month 5, and 4 leave. The curve was at 60%. Where is it now?', options: ['56%', '57%', '55%', '76%'], answer: 1, explain: '60% · 76/80 = 57%.' }
  ],
  project:
  {
    id: 'time-until-p',
    title: 'Two plans, two curves',
    instructions: `<ol><li><code>K</code>: a dictionary with the keys <code>monthly</code> and <code>yearly</code>, each with a <code>sm.SurvfuncRight</code>.</li><li>A chart with both curves as <b>steps</b> (<code>ax.step(..., where="post")</code>), with labels, and the y axis from 0 to 1.</li><li><code>T</code>: a table: index = plan, columns 6, 12, 18, 24 = share still here.</li><li><code>med</code>: the median of the monthly plan. <code>none</code>: <code>K["yearly"].quantile(0.5)</code> gives <code>nan</code>. Why? One sentence.</li><li><code>p</code>: the p-value of the <b>log-rank test</b>: <code>sm.duration.survdiff(months, ended, group)</code> returns the statistic and p.</li><li><code>at_24</code>: how many yearly subscribers are still being watched at 24 months? The end of a curve often rests on few people.</li></ol>`,
    kind: 'nb',
    data: ['subscriptions_time'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.api as sm
t = pd.read_csv("data/subscriptions_time.csv")`, ``, `none = ""`],
    goals: [
    { t: 'Two curves', py: `assert set(K) == {"monthly", "yearly"} and near(K["monthly"].quantile(.5), 14.3), "One <code>SurvfuncRight</code> for each part of the table"` },
    { t: 'As steps', py: `assert any(len(a.lines) >= 2 and a.get_ylim()[0] <= 0 and a.get_ylim()[1] >= 1 for a in axes), "<code>ax.step(k.surv_times, k.surv_prob, where=\\"post\\", label=name)</code> and <code>ax.set_ylim(0, 1)</code>"` },
    { t: 'The table', py: `v_ = [[float(q.surv_prob[q.surv_times <= m][-1]) for m in (6, 12, 18, 24)] for q in (sm.SurvfuncRight(t[t.plan == k].months, t[t.plan == k].ended) for k in ("monthly", "yearly"))]; assert near(T.loc["monthly"].tolist(), v_[0]) and near(T.loc["yearly"].tolist(), v_[1]), "The last value of <code>surv_prob</code> with <code>surv_times <= m</code>"` },
    { t: 'The median', py: `assert near(med, 14.3) and len(none) > 30, "Does the yearly curve ever reach 50%?"` },
    { t: 'The test', py: `assert near(p, sm.duration.survdiff(t.months, t.ended, t.plan)[1], 1e-6) and at_24 == ((t.plan == "yearly") & (t.months >= 24)).sum(), "The second value of <code>survdiff</code>, and everybody with <code>months >= 24</code>"` }
  ],
    hint: '<code>K = {name: sm.SurvfuncRight(g["months"], g["ended"]) for name, g in t.groupby("plan")}</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.api as sm
t = pd.read_csv("data/subscriptions_time.csv")
# %%
K = {name: sm.SurvfuncRight(g["months"], g["ended"]) for name, g in t.groupby("plan")}
fig, ax = plt.subplots(figsize=(6, 3.4))
for name, k in K.items():
    ax.step(k.surv_times, k.surv_prob, where="post", label=name)
ax.set_ylim(0, 1); ax.set_xlabel("months"); ax.set_ylabel("still here"); ax.legend()
T = pd.DataFrame({m: {name: k.surv_prob[k.surv_times <= m][-1] for name, k in K.items()} for m in [6, 12, 18, 24]})
med = K["monthly"].quantile(0.5)
p = sm.duration.survdiff(t["months"], t["ended"], t["plan"])[1]
at_24 = int(((t["plan"] == "yearly") & (t["months"] >= 24)).sum())
print(med, p, at_24)
T.round(2)
# %%
none = "More than half of the yearly subscribers are still here at the end of the data, so the curve never falls to 50%."`
  }
});
