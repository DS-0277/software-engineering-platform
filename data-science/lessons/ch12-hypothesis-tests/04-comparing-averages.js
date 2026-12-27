window.LESSONS.push({
  id: 'comparing-averages',
  title: 'Comparing averages',
  summary: 'Welch\'s t-test, paired data.',
  sections: [
    {
      heading: 'The shortcut for the shuffle',
      html: `
<p>The <b>t-test</b> divides the difference by its standard error: t = difference / SE. It is a signal divided by noise. The larger |t|, the less chance alone can explain it. Always use <b>Welch's version</b> (<code>equal_var=False</code>), which allows the two groups to scatter differently.</p>
<div class="ds-slot" data-i="0"></div>
<p>Almost the same p as from 10,000 shuffles. And you get the interval as well, which is the more important result.</p>
`,
      examples: [
        { caption: 'The lamp, the quick way', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
d = pd.read_csv("data/light_trial.csv")
red   = d.loc[d["light"] == "red-blue", "height_cm"]
white = d.loc[d["light"] == "white", "height_cm"]
r = stats.ttest_ind(red, white, equal_var=False)
ci = r.confidence_interval()
print(f"difference {red.mean() - white.mean():.2f} cm, 95% interval {ci.low:.2f} to {ci.high:.2f}")
print(f"t = {r.statistic:.2f}, p = {r.pvalue:.4f}")`, out: [{"k":"text","v":"difference 2.09 cm, 95% interval 0.55 to 3.63\nt = 2.75, p = 0.0090\n"}] }
      ]
    },
    {
      heading: 'Pairs: take away what you know',
      html: `
<p>Two feeds, A and B, were tested on 14 plots. Each plot was divided: one half got A, the other B. The plots differ strongly in their soil. If you compare all A with all B, this drowns the small difference. Compare <b>within each plot</b> instead.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The paired test is a test of the differences', kind: 'cell', lang: 'python', code: `w = pd.read_csv("data/feeds.csv").pivot(index="plot", columns="feed", values="yield_kg")
diff = w["B"] - w["A"]
print(stats.ttest_rel(w["B"], w["A"]).pvalue.round(4), stats.ttest_1samp(diff, 0).pvalue.round(4))
print("B better in", (diff > 0).sum(), "of 14 plots")`, out: [{"k":"text","v":"0.014 0.014\nB better in 10 of 14 plots\n"}] }
      ]
    },
    {
      heading: 'Before you type ttest',
      html: `
<ul><li>Are the rows independent, or do they belong together (pairs, the same plants twice)?</li><li>Are there enough values for the central limit theorem? With long tails: more, or take the logarithm.</li><li>What effect would be <b>interesting</b>? Write it down before you look.</li></ul>
`,
      tip: 'Measured before and after? Often the best thing is to compare the <b>change</b>, or to include the starting value in a regression (Chapter 16). For the lamp, looking at the growth instead of the final height gives a clearer result.'
    }
  ],
  exercises: [
    {
      id: 'comparing-averages-1',
      title: 'Growth instead of height',
      instructions: `<ol><li>Add a column <code>growth</code> to <code>d</code>: <code>height_cm − start_cm</code>.</li><li><code>r</code>: Welch's t-test for <code>growth</code>, red-blue against white.</li><li><code>low</code>, <code>high</code>: the 95% interval of the difference.</li><li><code>width_height</code>, <code>width_growth</code>: the width of the interval for <code>height_cm</code> and for <code>growth</code>.</li><li><code>report</code>: a sentence with the effect, the interval and p.</li></ol>`,
      kind: 'nb',
      data: ['light_trial'],
      cells: [`import pandas as pd
from scipy import stats
d = pd.read_csv("data/light_trial.csv")`, ``, `report = ""`],
      goals: [
      { t: 'The growth', py: `assert near(d["growth"], d.height_cm - d.start_cm), "<code>d[\\"height_cm\\"] - d[\\"start_cm\\"]</code>"` },
      { t: 'Welch\'s test', py: `g = d.height_cm - d.start_cm; k = stats.ttest_ind(g[d.light == "red-blue"], g[d.light == "white"], equal_var=False); assert near(abs(r.statistic), abs(k.statistic)) and near(r.pvalue, k.pvalue, 1e-6), "<code>equal_var=False</code>"` },
      { t: 'The interval', py: `g = d.height_cm - d.start_cm; k = stats.ttest_ind(g[d.light == "red-blue"], g[d.light == "white"], equal_var=False).confidence_interval(); assert near([low, high], [k.low, k.high]), "<code>r.confidence_interval()</code>, red-blue first."` },
      { t: 'Which is narrower?', py: `assert width_growth < width_height and near(width_growth, high - low), "high − low for both."` },
      { t: 'A report', py: `assert len(report) > 50 and any(c.isdigit() for c in report), "Effect, interval, p."` }
    ],
      hint: 'A small function <code>compare(column)</code> saves you from writing it twice.',
      solution: `# %%
import pandas as pd
from scipy import stats
d = pd.read_csv("data/light_trial.csv")
# %%
d["growth"] = d["height_cm"] - d["start_cm"]
def compare(col):
    return stats.ttest_ind(d.loc[d["light"] == "red-blue", col], d.loc[d["light"] == "white", col], equal_var=False)

r = compare("growth")
low, high = r.confidence_interval()
a, b = compare("height_cm").confidence_interval()
width_height, width_growth = b - a, high - low
r, low, high, width_height
# %%
report = f"Under red-blue light, plants grew {(low + high) / 2:.1f} cm more (95% interval {low:.1f} to {high:.1f}, p = {r.pvalue:.3f}, 24 plants per lamp)."
report`
    },
    {
      id: 'comparing-averages-2',
      title: 'Paired or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paired', 'Not paired'],
      items: [
      { text: 'Blood pressure of the same people before and after', bucket: 'Paired', why: 'Every person is their own comparison.' },
      { text: 'Two sun creams, one on each arm', bucket: 'Paired', why: 'Two values from one person.' },
      { text: 'Sales of the same 40 shops in May and June', bucket: 'Paired', why: 'The shop is the pair.' },
      { text: '30 customers saw version A, 30 others version B', bucket: 'Not paired', why: 'Nobody belongs to anybody.' },
      { text: 'Heights of roses in two gardens', bucket: 'Not paired', why: 'Two separate groups.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is t in a t-test?', options: ['The time', 'The difference divided by its standard error', 'The number of plants', 'The p-value'], answer: 1, explain: 'Signal divided by noise.' },
    { q: 'Why does a paired test often have more power?', options: ['It uses more data', 'It removes the differences between the pairs, which would otherwise be noise', 'It has a different α', 'It ignores wild values'], answer: 1, explain: 'But only if the values really belong together in pairs.' },
    { q: 'Which version of the t-test do you use as a rule?', options: ['The one with equal variances', 'Welch\'s, <code>equal_var=False</code>', 'The one with the smaller p', 'None'], answer: 1, explain: 'It costs almost nothing if the variances are equal, and saves you if they aren\'t.' }
  ],
  project:
  {
    id: 'comparing-averages-p',
    title: 'Tess wants the money',
    instructions: `<p>A new till program is said to save time. In 16 shops of a chain, the minutes for closing in the evening were measured before (<code>before</code>) and after (<code>after</code>). In 16 other shops nothing was changed (<code>c_before</code>, <code>c_after</code>).</p>
<ol><li><code>naive</code>: p of an <b>unpaired</b> test of <code>after</code> against <code>before</code>.</li><li><code>paired</code>: p of the paired test, and <code>saved</code>: the average minutes saved (positive = faster).</li><li><code>c_saved</code>: how much did the shops <b>without</b> the program save?</li><li><code>extra</code>: the saving that is really due to the program: <code>saved − c_saved</code>, and <code>p_extra</code>: Welch's test between the changes of both groups.</li><li><code>verdict</code>: two sentences for Tess.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(416); _b = _r.normal(38, 9, 16); _c = _r.normal(38, 9, 16); s = _p.DataFrame({"before": _b, "after": _b - _r.normal(5.6, 3.2, 16), "c_before": _c, "c_after": _c - _r.normal(3.6, 3.2, 16)}).round(1)`,
    cells: [`import pandas as pd
from scipy import stats
s.head()`, ``, `verdict = ""`],
    goals: [
    { t: 'Unpaired and paired', py: `assert near(naive, stats.ttest_ind(s.after, s.before, equal_var=False).pvalue, 1e-4) and near(paired, stats.ttest_rel(s.after, s.before).pvalue, 1e-8), "<code>ttest_ind(..., equal_var=False)</code> and <code>ttest_rel</code>"` },
    { t: 'How much time was saved?', py: `assert near(saved, (s.before - s.after).mean()) and near(c_saved, (s.c_before - s.c_after).mean()), "before − after"` },
    { t: 'What is due to the program?', py: `assert near(extra, (s.before - s.after).mean() - (s.c_before - s.c_after).mean()) and near(p_extra, stats.ttest_ind(s.before - s.after, s.c_before - s.c_after, equal_var=False).pvalue, 1e-4), "Compare the changes of the two groups."` },
    { t: 'The verdict', py: `assert len(verdict) > 60, "The others got faster, too. What does that mean?"` }
  ],
    hint: '<code>change = s["before"] - s["after"]</code>',
    solution: `# %%
import pandas as pd
from scipy import stats
change, c_change = s["before"] - s["after"], s["c_before"] - s["c_after"]
naive = stats.ttest_ind(s["after"], s["before"], equal_var=False).pvalue
paired = stats.ttest_rel(s["after"], s["before"]).pvalue
saved, c_saved = change.mean(), c_change.mean()
extra = saved - c_saved
t = stats.ttest_ind(change, c_change, equal_var=False)
p_extra = t.pvalue
print(t.confidence_interval())
naive, paired, saved, c_saved, extra, p_extra
# %%
verdict = f"Closing became {saved:.1f} minutes faster, but {c_saved:.1f} minutes faster in the other shops as well, probably because the evenings were calmer. About {extra:.1f} minutes remain for the program, and even that is uncertain."
verdict`
  }
});
