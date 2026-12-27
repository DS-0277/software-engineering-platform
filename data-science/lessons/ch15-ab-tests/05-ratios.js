window.LESSONS.push({
  id: 'ratios',
  title: 'Ratios and revenue',
  summary: 'Clicks per visit, long tails and the delta method.',
  sections: [
    {
      heading: 'Two metrics that cause trouble',
      html: `
<p><b>Trouble 1: ratios.</b> You assign <b>visitors</b>, but the metric is counted per <b>page view</b> or per <b>order</b>: clicks per page, dollars per order, returns per item. Numerator and denominator both vary from visitor to visitor. If you do a t-test over all page views, you count the same person many times.</p>
<p><b>Trouble 2: money.</b> Most spend nothing, a few spend an enormous amount. A single wholesale order can turn the result round.</p>
`
    },
    {
      heading: 'Against the long tail',
      html: `
<ul><li><b>Cap</b> (winsorise): cut everything over a fixed value, for example $150. Set the limit <b>before</b> the test. You then measure "spend up to $150 per visitor", less noise for a little bias.</li><li><b>Split it up</b>: buyers per visitor (yes/no) and spend per buyer. The first is usually the more sensitive one.</li><li><b>Leave out wholesale customers</b>, if they were recognisable <b>before</b> the test.</li><li>Not: delete large orders afterwards because they get in the way.</li></ul>
`
    },
    {
      heading: 'Against wrong counting: per visitor or delta method',
      html: `
<p>Step 1: sum up <b>per visitor</b>: x (clicks) and y (page views). The ratio is R = Σx / Σy. Step 2: the standard error by the <b>delta method</b>. It sounds hard, but it is a small trick: calculate for each visitor the "surplus" <b>x − R · y</b>, and take its scatter.</p>
<p>SE(R) = sd(x − R·y) / (ȳ · √n)</p>
<div class="ds-slot" data-i="0"></div>
<p>If you don't trust the formula: <b>bootstrap over the visitors</b> (draw whole visitors with all their pages) gives the same.</p>
`,
      examples: [
        { caption: 'Naive and correct', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(8)
def visitors(n):
    pages = 1 + rng.poisson(6, n)
    taste = rng.beta(2, 8, n)                                # some click on everything, others on nothing
    return rng.binomial(pages, taste), pages

def ratio_se(x, y):
    R = x.sum() / y.sum()
    return R, (x - R * y).std(ddof=1) / (y.mean() * np.sqrt(len(x)))

x, y = visitors(2000)
R, se = ratio_se(x, y)
naive = np.sqrt(R * (1 - R) / y.sum())
true = np.std([(lambda a, b: a.sum() / b.sum())(*visitors(2000)) for _ in range(3000)])
print(f"R = {R:.3f}   naive SE {naive:.4f}, delta method {se:.4f}, real scatter {true:.4f}")`, out: [{"k":"text","v":"R = 0.200   naive SE 0.0033, delta method 0.0042, real scatter 0.0044\n"}] }
      ],
      tip: 'Ask of every metric with a "per": per what? Is that the same as what the coin was tossed for? If not, you need the delta method or the bootstrap.'
    }
  ],
  exercises: [
    {
      id: 'ratios-1',
      title: 'Clicks per page view',
      instructions: `<p><code>d</code> holds for each visitor <code>group</code>, <code>pages</code> and <code>clicks</code>.</p>
<ol><li><code>rate</code>: a Series (new, old) with Σ clicks / Σ pages.</li><li>A function <code>se(x, y)</code> by the delta method.</li><li><code>diff</code>, <code>low</code>, <code>high</code>: new − old with the 95% interval (combine both standard errors: √(a² + b²)).</li><li><code>low_n</code>, <code>high_n</code>: the naive interval, as if each page view were independent.</li><li><code>boot</code>: 1,000 differences by bootstrap over visitors, and <code>se_boot</code>: their standard deviation.</li><li><code>differs</code>: do the two intervals lead to different decisions? (<code>True</code>/<code>False</code>)</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1563); _k = 1600; d = _p.DataFrame({"group": _r.permutation(["new", "old"] * 800), "pages": 1 + _r.negative_binomial(1.2, .12, _k)}); d["clicks"] = _r.binomial(d.pages, _r.beta(1.6, 9, _k) + .016 * (d.group == "new"))`,
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(4)
d.groupby("group")[["pages", "clicks"]].sum()`, ``],
      goals: [
      { t: 'Two rates', py: `k = d.groupby("group")[["clicks", "pages"]].sum(); assert near(rate["new"], k.clicks["new"] / k.pages["new"]) and near(rate["old"], k.clicks["old"] / k.pages["old"]), "Sum ÷ sum"` },
      { t: 'The delta method', py: `x_ = np.array([1., 2, 0, 5]); y_ = np.array([4., 5, 3, 9]); R_ = 8 / 21; assert near(se(x_, y_), np.std(x_ - R_ * y_, ddof=1) / (y_.mean() * 2)), "<code>(x - R * y).std(ddof=1) / (y.mean() * np.sqrt(len(x)))</code>"` },
      { t: 'The interval', py: `f = lambda g: se(d[d.group == g].clicks, d[d.group == g].pages); s_ = (f("new") ** 2 + f("old") ** 2) ** .5; assert near([diff, low, high], [rate["new"] - rate["old"], rate["new"] - rate["old"] - 1.96 * s_, rate["new"] - rate["old"] + 1.96 * s_], 1e-5), "diff ± 1.96 · √(se² + se²)"` },
      { t: 'The naive one', py: `k = d.groupby("group")[["clicks", "pages"]].sum(); q = k.clicks / k.pages; s_ = ((q * (1 - q) / k.pages).sum()) ** .5; assert near([low_n, high_n], [diff - 1.96 * s_, diff + 1.96 * s_], 1e-5), "√(p·q / number of page views) for each group"` },
      { t: 'The bootstrap agrees', py: `f = lambda g: se(d[d.group == g].clicks, d[d.group == g].pages); s_ = (f("new") ** 2 + f("old") ** 2) ** .5; assert len(boot) == 1000 and abs(se_boot / s_ - 1) < .12, "Draw row numbers with replacement within each group."` },
      { t: 'The decision', py: `assert differs == ((low > 0) != (low_n > 0)), "Is zero inside?"` }
    ],
      hint: 'For the bootstrap: <code>i = rng.integers(0, len(x), len(x))</code>, then <code>x[i].sum() / y[i].sum()</code> with NumPy arrays.',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(4)
# %%
k = d.groupby("group")[["clicks", "pages"]].sum()
rate = k["clicks"] / k["pages"]
def se(x, y):
    R = x.sum() / y.sum()
    return (x - R * y).std(ddof=1) / (y.mean() * np.sqrt(len(x)))

G = {g: d[d["group"] == g][["clicks", "pages"]].to_numpy() for g in ["new", "old"]}
s = np.hypot(*[se(a[:, 0], a[:, 1]) for a in G.values()])
diff = rate["new"] - rate["old"]
low, high = diff - 1.96 * s, diff + 1.96 * s
sn = np.sqrt((rate * (1 - rate) / k["pages"]).sum())
low_n, high_n = diff - 1.96 * sn, diff + 1.96 * sn
def again(a):
    x, y = a[rng.integers(0, len(a), len(a))].sum(axis=0)
    return x / y

boot = np.array([again(G["new"]) - again(G["old"]) for _ in range(1000)])
se_boot = boot.std()
differs = (low > 0) != (low_n > 0)
(low, diff, high), (low_n, high_n), s, se_boot, differs`
    },
    {
      id: 'ratios-2',
      title: 'Per what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Simple test is enough', 'Delta method or bootstrap'],
      items: [
      { text: 'Purchases per visitor (visitors assigned)', bucket: 'Simple test is enough', why: 'Numerator per assigned unit.' },
      { text: 'Spend per visitor (visitors assigned)', bucket: 'Simple test is enough', why: 'The mean of one number per visitor.' },
      { text: 'Share of visitors who come back', bucket: 'Simple test is enough', why: 'Yes/no for each visitor.' },
      { text: 'Clicks per page view (visitors assigned)', bucket: 'Delta method or bootstrap', why: 'Each visitor has several page views.' },
      { text: 'Dollars per order (visitors assigned)', bucket: 'Delta method or bootstrap', why: 'Each visitor has a different number of orders.' },
      { text: 'Returned items per item sold (towns assigned)', bucket: 'Delta method or bootstrap', why: 'Even a town is just one unit.' }
    ]
    }
  ],
  quiz: [
    { q: 'Visitors are assigned, the metric is clicks per page view. What is wrong with a test over all page views?', options: ['Nothing', 'It counts the many page views of one person as independent, so the standard error is too small', 'Page views can\'t be counted', 'The rate is wrong'], answer: 1, explain: 'The rate is right, only its uncertainty isn\'t.' },
    { q: 'What does capping at a limit set beforehand do?', options: ['It makes the effect larger', 'It takes away noise from a few huge values, for a small bias', 'It deletes the customers', 'It makes the metric a yes/no question'], answer: 1, explain: 'The customers stay in, only the value is cut.' },
    { q: 'What does the bootstrap draw for a ratio metric?', options: ['Page views', 'Clicks', 'Whole visitors with everything that belongs to them', 'Groups'], answer: 2, explain: 'Always draw the unit that was assigned.' }
  ],
  project:
  {
    id: 'ratios-p',
    title: 'How high should the cap be?',
    instructions: `<p>In <code>data/ab_checkout.csv</code> you know the result. How much does a cap on <code>spend</code> help?</p>
<ol><li>A function <code>effect(cap)</code>: a dictionary with <code>diff</code>, <code>se</code> and <code>z</code> for new − old with the spend cut at <code>cap</code> (Welch standard error).</li><li><code>table</code>: a DataFrame with the rows 25, 50, 75, 100, 200, 10000 and the columns <code>diff</code>, <code>se</code>, <code>z</code>.</li><li><code>cut</code>: the share of the <b>buyers</b> whose spend is changed by the cap of 75.</li><li><code>saved</code>: with a cap of 75, how much smaller could the test be for the same precision <b>relative to the effect</b>? 1 − (z without a cap / z with a cap)².</li><li>A chart: z against the cap (logarithmic x axis).</li><li><code>note</code>: a sentence: why must the cap be fixed before the test?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("data/ab_checkout.csv")
v.loc[v["bought"] == 1, "spend"].describe().round(1)`, ``, `note = ""`],
    goals: [
    { t: 'The function', py: `x = v.spend.clip(upper=50); a_, b_ = x[v.group == "new"], x[v.group == "old"]; s_ = (a_.var() / len(a_) + b_.var() / len(b_)) ** .5; r_ = effect(50); assert near([r_["diff"], r_["se"], r_["z"]], [a_.mean() - b_.mean(), s_, (a_.mean() - b_.mean()) / s_], 1e-4), "<code>v[\\"spend\\"].clip(upper=cap)</code>"` },
    { t: 'Six caps', py: `assert list(table.index) == [25, 50, 75, 100, 200, 10000] and near(table.loc[75, "z"], effect(75)["z"]), "<code>pd.DataFrame({c: effect(c) for c in caps}).T</code>"` },
    { t: 'Who is cut?', py: `assert near(cut, (v[v.bought == 1].spend > 75).mean()) and near(saved, 1 - (effect(10000)["z"] / effect(75)["z"]) ** 2, 1e-3), "Only the buyers, and the formula from the task."` },
    { t: 'A chart and a note', py: `assert any(any(len(l.get_ydata()) >= 6 for l in a.lines) for a in axes) and len(note) > 40, "Six caps give six results. Which one would you choose afterwards?"` }
  ],
    hint: '<code>table["z"].plot(logx=True, marker="o")</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("data/ab_checkout.csv")
# %%
def effect(cap):
    x = v["spend"].clip(upper=cap)
    a, b = x[v["group"] == "new"], x[v["group"] == "old"]
    d, se = a.mean() - b.mean(), np.sqrt(a.var() / len(a) + b.var() / len(b))
    return {"diff": d, "se": se, "z": d / se}

caps = [25, 50, 75, 100, 200, 10000]
table = pd.DataFrame({c: effect(c) for c in caps}).T
cut = (v.loc[v["bought"] == 1, "spend"] > 75).mean()
saved = 1 - (table.loc[10000, "z"] / table.loc[75, "z"]) ** 2
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(table.index, table["z"], marker="o")
ax.set_xscale("log"); ax.set_xlabel("cap in $"); ax.set_ylabel("z")
print(cut, saved)
table.round(3)
# %%
note = "Each cap gives a different z. If I choose it after seeing the result, I choose the prettiest one, and that is a hidden multiple test."`
  }
});
