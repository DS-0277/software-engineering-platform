window.LESSONS.push({
  id: 'checks',
  title: 'Check before you look',
  summary: 'A/A tests, broken splits and missing data.',
  sections: [
    {
      heading: 'Check first, then be happy',
      html: `
<p>You are itching to see the result. Don't look yet. First check whether the test <b>ran properly</b>. If something is wrong here, the result is worthless, however nice it is.</p>
<p>The most important check: <b>does the split match?</b> Planned was 50 : 50. If there are 45,071 to 43,874, that looks nearly equal. But is it chance?</p>
<div class="ds-slot" data-i="0"></div>
<p>With almost 90,000 visitors, such a split happens by chance about once in 17,000 tests. Something is broken. This is called a <b>sample ratio mismatch</b> (SRM). And the seemingly good result of the new banner (8.4% against 7.8%) can't be trusted.</p>
`,
      examples: [
        { caption: '50.7 to 49.3', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
a = pd.read_csv("data/ab_banner.csv")
n = a["group"].value_counts()
print(n.to_dict(), f"new: {n['new'] / n.sum():.1%}")
print("p =", f"{stats.chisquare(n).pvalue:.1e}")
print(a.groupby("group")["bought"].mean().round(4).to_dict())`, out: [{"k":"text","v":"{'old': 45071, 'new': 43874} new: 49.3%\np = 6.0e-05\n{'new': 0.0836, 'old': 0.0778}\n"}] }
      ]
    },
    {
      heading: 'Find the leak',
      html: `
<p>Where are the missing ones? Split the counts by device, browser, day and country.</p>
<div class="ds-slot" data-i="0"></div>
<p>The new banner was so heavy that visitors on slow phones left before the exposure was logged. The ones who are missing are exactly those who seldom buy. That is why the new group <b>looks</b> better: its weakest members have disappeared.</p>
`,
      examples: [
        { caption: 'Which visitors are missing?', kind: 'cell', lang: 'python', code: `t = a.pivot_table(index="device", columns="group", values="bought", aggfunc=["size", "mean"])
t.columns = ["n new", "n old", "rate new", "rate old"]
t["p"] = [stats.chisquare([x, y]).pvalue for x, y in zip(t["n new"], t["n old"])]
t.round(4)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>n new</th><th>n old</th><th>rate new</th><th>rate old</th><th>p</th></tr><tr><th>device</th><th></th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>computer</th><td>15890</td><td>15890</td><td>0.1274</td><td>0.1151</td><td>1.0000</td></tr><tr><th>fast phone</th><td>20046</td><td>20155</td><td>0.0701</td><td>0.0697</td><td>0.5867</td></tr><tr><th>slow phone</th><td>7938</td><td>9026</td><td>0.0300</td><td>0.0300</td><td>0.0000</td></tr></tbody></table><small>3 rows × 5 columns</small>"}] }
      ]
    },
    {
      heading: 'The other checks',
      html: `
<div class="tbl"><table><tr><th>Check</th><th>What goes wrong</th></tr><tr><td><b>A/A test</b></td><td>Run the test with two identical versions. In 5% of cases p < 0.05 is normal, much more isn't</td></tr><tr><td><b>Before the test</b></td><td>The groups should be alike in what happened earlier (purchases last month)</td></tr><tr><td><b>Duplicates</b></td><td>The same visitor twice, or in both groups</td></tr><tr><td><b>Robots and staff</b></td><td>400 page views an hour, orders of $1,500 a day</td></tr><tr><td><b>Missing days</b></td><td>Did the logging fail in one of the groups?</td></tr></table></div>
`,
      tip: 'Never repair a broken split by calculation ("we just weight it"). You don\'t know who is missing. Fix the cause and start again.'
    }
  ],
  exercises: [
    {
      id: 'checks-1',
      title: 'Four checks',
      instructions: `<p><code>t</code> is the table of a test (planned 50:50): <code>visitor</code>, <code>group</code>, <code>day</code>, <code>before</code> (purchases last month), <code>bought</code>.</p>
<ol><li><code>dup</code>: the number of rows that are too many (visitors that already occurred). <code>t1</code>: without them (keep the first row).</li><li><code>p_split</code>: the p-value of the split (chi-square) in <code>t1</code>.</li><li><code>p_before</code>: a Welch test for <code>before</code> between the groups.</li><li><code>per_day</code>: a table <code>day</code> × <code>group</code> with the counts. <code>gap_day</code>: the day on which a group is almost completely missing.</li><li><code>ok</code>: <code>True</code> or <code>False</code>: may you look at the result?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(152); t = _p.DataFrame({"visitor": _r.permutation(9000) + 1, "group": _r.choice(["new", "old"], 9000), "day": _r.integers(1, 15, 9000), "before": _r.poisson(.6, 9000), "bought": (_r.random(9000) < .08).astype(int)})
t = t[~((t.day == 9) & (t.group == "new") & (_r.random(9000) < .95))]; t = _p.concat([t, t.sample(130, random_state=3)]).sort_values("day", kind="stable").reset_index(drop=True)`,
      cells: [`import pandas as pd
from scipy import stats
t.head(3)`, ``],
      goals: [
      { t: 'Duplicates', py: `assert dup == int(t.duplicated("visitor").sum()) and len(t1) == t.visitor.nunique(), "<code>t.duplicated(\\"visitor\\").sum()</code> and <code>t.drop_duplicates(\\"visitor\\")</code>"` },
      { t: 'The split', py: `assert near(p_split, stats.chisquare(t.drop_duplicates("visitor").group.value_counts()).pvalue, 1e-6), "<code>stats.chisquare(counts).pvalue</code>"` },
      { t: 'Before the test', py: `u = t.drop_duplicates("visitor"); assert near(p_before, stats.ttest_ind(u[u.group == "new"].before, u[u.group == "old"].before, equal_var=False).pvalue), "Compare <code>before</code>, not <code>bought</code>."` },
      { t: 'The missing day', py: `assert gap_day == 9 and per_day.shape == (14, 2), "<code>pd.crosstab(t1[\\"day\\"], t1[\\"group\\"])</code>"` },
      { t: 'May you look?', py: `assert ok is False, "Is p for the split under 0.001?"` }
    ],
      hint: '<code>(per_day["new"] / per_day["old"]).idxmin()</code>',
      solution: `# %%
import pandas as pd
from scipy import stats
dup = int(t.duplicated("visitor").sum())
t1 = t.drop_duplicates("visitor")
p_split = stats.chisquare(t1["group"].value_counts()).pvalue
a, b = t1[t1["group"] == "new"], t1[t1["group"] == "old"]
p_before = stats.ttest_ind(a["before"], b["before"], equal_var=False).pvalue
per_day = pd.crosstab(t1["day"], t1["group"])
gap_day = int((per_day["new"] / per_day["old"]).idxmin())
ok = bool(p_split > 0.001)
print(dup, p_split, p_before, gap_day, ok)
per_day.T`
    },
    {
      id: 'checks-2',
      title: 'The boss is in a hurry',
      instructions: `<p>The split is broken (p = 0.0002), but the new version has 12% more orders. "That can't all come from the split, can it?"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, 12% is a lot. Introduce it.', why: 'If those who rarely buy are missing from the new group, 12% comes about very easily.' },
      { text: 'Throw away visitors of the larger group at random until it fits.', why: 'Then the counts match, but the wrong people are still missing.' },
      { text: 'Find the cause, repair it, start again.', why: 'Yes. It costs two weeks. A wrong decision costs more.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does an SRM tell you?', options: ['That the new version is better', 'That visitors are missing or were assigned wrongly, so that the groups are no longer comparable', 'That more visitors are needed', 'That the p-value is too large'], answer: 1, explain: 'It is a sign of a mistake, not of an effect.' },
    { q: 'In 1,000 A/A tests, 48 have p < 0.05. What do you say?', options: ['All is well, about 50 are to be expected', 'The system is broken', '48 changes were found', 'The limit should be lower'], answer: 0, explain: 'False alarms at 5% are what the test promises.' },
    { q: 'Why is the limit for the split check 0.001 and not 0.05?', options: ['Because there are more visitors', 'Because you run it for every test, and a false alarm would stop a good one', 'It is a law', 'Because chi-square is less exact'], answer: 1, explain: 'Real errors usually give extremely small p-values anyway.' }
  ],
  project:
  {
    id: 'checks-p',
    title: 'The A/A test',
    instructions: `<p>Before the first real test, Ida wants to know whether the machine is honest. Two identical versions, evaluated 1,000 times.</p>
<ol><li>A function <code>aa(n, per_visit)</code> that returns the p-value of a test without an effect:</li></ol>
<p>   - n visitors per group. Each visitor has their own buying rate from Beta(1, 9) and makes <code>1 + rng.poisson(8)</code> visits. Each visit is a purchase with this rate.    - <code>per_visit=True</code>: a Welch test over all <b>visits</b> (0/1). <code>False</code>: over the purchases <b>per visitor</b> (sum).</p>
<ol><li><code>P_visit</code>, <code>P_person</code>: arrays with 1,000 p-values each, for n = 300.</li><li><code>f_visit</code>, <code>f_person</code>: the share under 0.05.</li><li>Two histograms side by side.</li><li><code>honest</code>: which way of evaluating it is honest: <code>"visit"</code> or <code>"person"</code>? <code>reason</code>: a sentence.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(15)`, ``, `reason = ""`],
    goals: [
    { t: 'The function', py: `assert 0 <= aa(100, True) <= 1 and 0 <= aa(100, False) <= 1, "Draw a rate for each visitor, then the visits, then the purchases with <code>rng.binomial(visits, rate)</code>."` },
    { t: '1,000 of each', py: `assert len(P_visit) == 1000 and len(P_person) == 1000 and near([f_visit, f_person], [np.mean(np.asarray(P_visit) < .05), np.mean(np.asarray(P_person) < .05)]), "The share of p-values under 0.05"` },
    { t: 'One of them lies', py: `assert f_visit > .08 and f_person < .075 and honest == "person", "The visits of one visitor belong together."` },
    { t: 'Pictures and a reason', py: `assert sum(len(a.patches) >= 10 for a in axes) >= 2 and len(reason) > 40, "What was assigned?"` }
  ],
    hint: 'The visits as zeros and ones: <code>np.repeat([1, 0], [bought.sum(), (visits - bought).sum()])</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(15)
# %%
def side(n, per_visit):
    rate = rng.beta(1, 9, n)
    visits = 1 + rng.poisson(8, n)
    bought = rng.binomial(visits, rate)
    if per_visit:
        return np.repeat([1, 0], [bought.sum(), (visits - bought).sum()])
    return bought

def aa(n, per_visit):
    return stats.ttest_ind(side(n, per_visit), side(n, per_visit), equal_var=False).pvalue

P_visit = np.array([aa(300, True) for _ in range(1000)])
P_person = np.array([aa(300, False) for _ in range(1000)])
f_visit, f_person = (P_visit < 0.05).mean(), (P_person < 0.05).mean()
fig, ax = plt.subplots(1, 2, figsize=(7, 2.6), sharey=True)
for a, P, name in zip(ax, [P_visit, P_person], ["per visit", "per person"]):
    a.hist(P, bins=20)
    a.set_title(name); a.set_xlabel("p")
honest = "person"
f_visit, f_person
# %%
reason = f"Persons were assigned, so persons must be counted. By visit, {f_visit:.0%} of the tests without any effect raise an alarm, by person {f_person:.0%}."`
  }
});
