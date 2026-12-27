window.LESSONS.push({
  id: 'tests-fix-it',
  title: 'Fix-it set: five shaky results',
  summary: 'Five published-looking results with a flaw.',
  sections: [
    {
      heading: 'The reviewer\'s glasses',
      html: `
<p>Somebody hands you a finished result. The code runs, p is small, the chart is pretty. Before you believe it, ask:</p>
<ol><li>What was <b>assigned</b> or drawn, and does n count exactly that?</li><li>How many tests stand behind this one?</li><li>Do values belong together in pairs?</li><li>Is the conclusion larger than the data? ("No effect", "proved", "causes")</li><li>Was the group formed by something that happened <b>afterwards</b>?</li></ol>
`,
      tip: 'For every ticket first write down what you would expect as a result if there were no effect at all. Then look at the code.'
    }
  ],
  exercises: [
    {
      id: 'tests-fix-it-1',
      title: 'Ticket 1: p = 0.0000001',
      instructions: `<p>"Gardens watered by hose have shorter plants, p < 0.0000001, n = 384." The watering was decided for each garden.</p>
<p>Repair <code>p</code>: every <b>garden</b> counts once.</p>`,
      kind: 'nb',
      data: ['school_gardens'],
      cells: [`import pandas as pd
from scipy import stats
g = pd.read_csv("data/school_gardens.csv")
g.head(3)`, `hose = g.loc[g["watering"] == "by hose", "height_cm"]
hand = g.loc[g["watering"] == "by hand", "height_cm"]
p = stats.ttest_ind(hose, hand, equal_var=False).pvalue
p`],
      goals: [
      { t: 'The garden is the unit', py: `k = g.groupby(["garden", "watering"]).height_cm.mean().reset_index(); assert near(p, stats.ttest_ind(k[k.watering == "by hose"].height_cm, k[k.watering == "by hand"].height_cm, equal_var=False).pvalue, 1e-4), "First the mean per garden, then the test with 6 against 6."` }
    ],
      hint: '<code>m = g.groupby(["garden", "watering"], as_index=False)["height_cm"].mean()</code>',
      solution: `# %%
import pandas as pd
from scipy import stats
g = pd.read_csv("data/school_gardens.csv")
# %%
m = g.groupby(["garden", "watering"], as_index=False)["height_cm"].mean()
p = stats.ttest_ind(m.loc[m["watering"] == "by hose", "height_cm"], m.loc[m["watering"] == "by hand", "height_cm"], equal_var=False).pvalue
p`
    },
    {
      id: 'tests-fix-it-2',
      title: 'Ticket 2: "Feed B doesn\'t help"',
      instructions: `<p>"No difference between the feeds, p = 0.60." But each of the 14 plots had both feeds.</p>
<p>Repair <code>p</code> and <code>ci</code> (95% interval for B − A).</p>`,
      kind: 'nb',
      data: ['feeds'],
      cells: [`import pandas as pd
from scipy import stats
f = pd.read_csv("data/feeds.csv")
f.head(4)`, `a = f.loc[f["feed"] == "A", "yield_kg"]
b = f.loc[f["feed"] == "B", "yield_kg"]
r = stats.ttest_ind(b, a, equal_var=False)
p, ci = r.pvalue, tuple(r.confidence_interval())
p, ci`],
      goals: [
      { t: 'Paired by plot', py: `w = f.pivot(index="plot", columns="feed", values="yield_kg"); k = stats.ttest_rel(w.B, w.A); assert near(p, k.pvalue, 1e-5) and near(list(ci), list(k.confidence_interval()), 1e-4), "<code>pivot</code> puts A and B of the same plot side by side. Then <code>ttest_rel</code>."` }
    ],
      hint: '<code>w = f.pivot(index="plot", columns="feed", values="yield_kg")</code>',
      solution: `# %%
import pandas as pd
from scipy import stats
f = pd.read_csv("data/feeds.csv")
# %%
w = f.pivot(index="plot", columns="feed", values="yield_kg")
r = stats.ttest_rel(w["B"], w["A"])
p, ci = r.pvalue, tuple(r.confidence_interval())
p, ci`
    },
    {
      id: 'tests-fix-it-3',
      title: 'Ticket 3: the late shift',
      instructions: `<p>"The late shift lowers sales, p = 0.04." The report doesn't mention that ten columns were tested.</p>
<p>Repair <code>result</code>: a list of the columns that are still convincing after a <b>Holm</b> correction.</p>`,
      kind: 'nb',
      data: ['shop_days'],
      cells: [`import pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests
d = pd.read_csv("data/shop_days.csv")
p = {}
for c in d.columns[2:]:
    a, b = [x["sales"] for _, x in d.groupby(c)]
    p[c] = stats.ttest_ind(a, b, equal_var=False).pvalue
p = pd.Series(p)`, `result = p.index[p < 0.05].tolist()
result`],
      goals: [
      { t: 'After the correction', py: `assert list(result) == [] and ("holm" in src or "multipletests" in src.split("p = pd.Series(p)")[-1]), "<code>multipletests(p, method=\\"holm\\")[0]</code> gives true or false for each."` }
    ],
      hint: 'An empty list is a perfectly good result.',
      solution: `# %%
import pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests
d = pd.read_csv("data/shop_days.csv")
p = {}
for c in d.columns[2:]:
    a, b = [x["sales"] for _, x in d.groupby(c)]
    p[c] = stats.ttest_ind(a, b, equal_var=False).pvalue
p = pd.Series(p)
# %%
result = p.index[multipletests(p, method="holm")[0]].tolist()
result`
    },
    {
      id: 'tests-fix-it-4',
      title: 'Ticket 4: the workshop makes loyal',
      instructions: `<p>"Customers who took part in at least <b>three</b> workshops spend twice as much. Workshops work!" <code>c</code> also contains who was <b>invited</b> by lot.</p>
<p>Repair <code>effect</code>: the effect of the invitation, i.e. the comparison that chance has made fair. With <code>ci</code> as the 95% interval.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(124); _love = _r.normal(0, 1, 3000); _inv = _r.integers(0, 2, 3000); _w = _r.poisson(_n.exp(-.6 + .8 * _love + .5 * _inv)); c = _p.DataFrame({"invited": _inv, "workshops": _w, "spend": _n.clip(60 + 28 * _love + 3 * _inv + _r.normal(0, 18, 3000), 0, None).round(2)})`,
      cells: [`import pandas as pd
from scipy import stats
c.groupby("invited")[["workshops", "spend"]].mean().round(2)`, `many = c.loc[c["workshops"] >= 3, "spend"]
few = c.loc[c["workshops"] < 3, "spend"]
effect = many.mean() - few.mean()
ci = tuple(stats.ttest_ind(many, few, equal_var=False).confidence_interval())
effect, ci`],
      goals: [
      { t: 'The fair comparison', py: `a, b = c[c.invited == 1].spend, c[c.invited == 0].spend; assert near(effect, a.mean() - b.mean()) and near(list(ci), list(stats.ttest_ind(a, b, equal_var=False).confidence_interval()), .001), "Compare <code>invited == 1</code> with <code>invited == 0</code>. Whoever loves plants comes more often <b>and</b> buys more."` }
    ],
      hint: 'Only the invitation was decided by lot. Taking part was decided by the customers.',
      solution: `# %%
import pandas as pd
from scipy import stats
# %%
yes = c.loc[c["invited"] == 1, "spend"]
no = c.loc[c["invited"] == 0, "spend"]
effect = yes.mean() - no.mean()
ci = tuple(stats.ttest_ind(yes, no, equal_var=False).confidence_interval())
effect, ci`
    },
    {
      id: 'tests-fix-it-5',
      title: 'Ticket 5: "Both are the same"',
      instructions: `<p>"The cheap glue is as good as the expensive one, because p = 0.37 (n = 8 each)." A loss of more than <b>5 N</b> of strength would be bad.</p>
<p>Repair <code>equal</code>: it should only be <code>True</code> if the whole <b>90% interval</b> lies between −5 and +5. Then correct <code>sentence</code>.</p>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(58); cheap = _n.array([61.2, 48.9, 70.3, 55.8, 44.1, 66.0, 52.7, 59.4]); dear = _n.array([63.5, 58.2, 71.9, 60.7, 49.6, 69.8, 57.3, 64.1])`,
      cells: [`import numpy as np
from scipy import stats
cheap.mean(), dear.mean()`, `r = stats.ttest_ind(cheap, dear, equal_var=False)
equal = r.pvalue > 0.05
sentence = "The cheap glue is just as good."
r.pvalue, equal`],
      goals: [
      { t: 'The right question', py: `k = stats.ttest_ind(cheap, dear, equal_var=False).confidence_interval(.9); assert equal == False and "confidence_interval" in src, "<code>low, high = r.confidence_interval(0.90)</code>, then <code>low > -5 and high < 5</code>."` },
      { t: 'The right sentence', py: `assert sentence != "The cheap glue is just as good." and len(sentence) > 40, "What do you know, and what don't you?"` }
    ],
      done: 'Every one of these five results was calculated without a mistake. What was wrong was the question, the unit or the conclusion.',
      hint: 'The interval reaches far below −5.',
      solution: `# %%
import numpy as np
from scipy import stats
# %%
r = stats.ttest_ind(cheap, dear, equal_var=False)
low, high = r.confidence_interval(0.90)
equal = bool(low > -5 and high < 5)
sentence = f"We can't say yet: the cheap glue could be up to {-low:.0f} N weaker, so we need far more than 8 samples each."
low, high, equal, sentence`
    }
  ],
  quiz: [
    { q: '40 patients, treated by lot, measured on 5 days each. A report says "n = 200". What is wrong?', options: ['Nothing', 'The 5 values of one patient aren\'t independent. n is 40', 'n should be 5', 'Too few days'], answer: 1, explain: 'One number per patient, then the test.' },
    { q: '"Whoever used the app at least ten times lost more weight." Why is this no proof that the app works?', options: ['Ten is an odd number', 'The group formed itself afterwards. The motivated ones use the app more', 'Too many people', 'The app is new'], answer: 1, explain: 'Compare those who were given the app by lot with those who weren\'t, whether they used it or not.' },
    { q: 'What is a good first question about every result?', options: ['Which colour does the chart have?', 'What would it look like if there were no effect at all?', 'Is p below 0.05?', 'Which program was used?'], answer: 1, explain: 'If the answer is "about the same", the result isn\'t worth much.' }
  ],
  project:
  {
    id: 'tests-fix-it-p',
    title: 'Your own check-list as a function',
    instructions: `<p>Write a helper that keeps you from the most frequent mistakes.</p>
<p><code>report(d, value, group, unit=None)</code> should</p>
<ol><li>if <code>unit</code> is given, first take the mean per unit and group,</li><li>run Welch's test and return a dictionary with <code>n</code> (number of units, as a pair in the alphabetical order of the groups), <code>diff</code> (second minus first group in alphabetical order), <code>low</code>, <code>high</code> and <code>p</code>,</li><li>raise a <code>ValueError</code> if a unit occurs in <b>both</b> groups (then a paired test would be right),</li><li>raise a <code>ValueError</code> if a group has fewer than 5 units.</li></ol>
<p>Then: <code>gardens</code>: the report for the school gardens (<code>height_cm</code>, <code>watering</code>, <code>garden</code>). <code>lamp</code>: the report for the lamp trial (<code>height_cm</code>, <code>light</code>).</p>`,
    kind: 'nb',
    data: ['school_gardens', 'light_trial', 'feeds'],
    cells: [`import pandas as pd
from scipy import stats
g = pd.read_csv("data/school_gardens.csv")
t = pd.read_csv("data/light_trial.csv")
f = pd.read_csv("data/feeds.csv")`, ``],
    goals: [
    { t: 'Gardens as units', py: `k = g.groupby(["garden", "watering"]).height_cm.mean().reset_index(); q = stats.ttest_ind(k[k.watering == "by hose"].height_cm, k[k.watering == "by hand"].height_cm, equal_var=False); assert near(gardens["p"], q.pvalue, 1e-4) and tuple(gardens["n"]) == (6, 6) and gardens["diff"] < 0, "First the mean per garden. The second group in the alphabet is \\"by hose\\"."` },
    { t: 'The lamp without units', py: `a, b = t[t.light == "white"].height_cm, t[t.light == "red-blue"].height_cm; assert near(lamp["diff"], a.mean() - b.mean()) and tuple(lamp["n"]) == (24, 24) and lamp["low"] < lamp["diff"] < lamp["high"], "In the alphabet, \\"red-blue\\" comes before \\"white\\"."` },
    { t: 'Pairs are noticed', py: `try: report(f, "yield_kg", "feed", "plot"); ok = False
except ValueError: ok = True
assert ok, "Every plot has both feeds: <code>raise ValueError(\\"...\\")</code>"` },
    { t: 'Too few are noticed', py: `try: report(g[g.garden.isin(["G01", "G02", "G03", "G07", "G08"])], "height_cm", "watering", "garden"); ok = False
except ValueError: ok = True
assert ok, "Fewer than 5 units in a group."` }
  ],
    hint: '<code>d.groupby(unit)[group].nunique().max() &gt; 1</code> finds units that occur in both groups.',
    solution: `# %%
import pandas as pd
from scipy import stats
g = pd.read_csv("data/school_gardens.csv")
t = pd.read_csv("data/light_trial.csv")
f = pd.read_csv("data/feeds.csv")
# %%
def report(d, value, group, unit=None):
    if unit is not None:
        if d.groupby(unit)[group].nunique().max() > 1:
            raise ValueError("units occur in both groups: use a paired test")
        d = d.groupby([unit, group], as_index=False)[value].mean()
    a, b = [x[value] for _, x in d.groupby(group)]
    if min(len(a), len(b)) < 5:
        raise ValueError("too few units in a group")
    r = stats.ttest_ind(b, a, equal_var=False)
    low, high = r.confidence_interval()
    return {"n": (len(a), len(b)), "diff": b.mean() - a.mean(), "low": low, "high": high, "p": r.pvalue}

gardens = report(g, "height_cm", "watering", "garden")
lamp = report(t, "height_cm", "light")
gardens, lamp`
  }
});
