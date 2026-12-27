window.LESSONS.push({
  id: 'blocks',
  title: 'Blocks and pairs',
  summary: 'Removing known differences before you start.',
  sections: [
    {
      heading: 'Chance is good, order is better',
      html: `
<p>Half of the bed lies in the sun, half in the shade. If you draw lots over all plants, it can happen that most of the plants with the new feed stand in the sun. Usually not, but sometimes. Why leave something you <b>know</b> to chance?</p>
<p><b>Blocking</b>: form groups of similar units (sunny side, shady side), and draw lots <b>within</b> each group.</p>
<p>"Block what you can, randomise what you can't."</p>
`
    },
    {
      heading: 'What it brings',
      html: `
<p>The difference between sun and shade no longer lands in the noise. You compare sun with sun and shade with shade.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The same number of plants, less scatter', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(145)
def trial(blocked):
    sun = np.repeat([0, 1], 8)
    if blocked: new = np.concatenate([rng.permutation([0, 1] * 4) for _ in range(2)])
    else:       new = rng.permutation([0, 1] * 8)
    y = 20 + 8 * sun + 2 * new + rng.normal(0, 2, 16)        # the feed brings 2 cm
    return y[new == 1].mean() - y[new == 0].mean()

for name, b in [("lots over all plants", False), ("lots within each block", True)]:
    d = np.array([trial(b) for _ in range(4000)])
    print(f"{name:<24} mean {d.mean():.2f}, scatter {d.std():.2f}, wrong sign {(d < 0).mean():.0%}")`, out: [{"k":"text","v":"lots over all plants     mean 2.00, scatter 2.34, wrong sign 20%\nlots within each block   mean 2.00, scatter 1.01, wrong sign 2%\n"}] }
      ]
    },
    {
      heading: 'The smallest block: a pair',
      html: `
<p>Two plants from the same mother, two halves of a leaf, the same customer before and after. Each pair gets both versions, and you evaluate the <b>differences</b> within the pairs. The feed trial from Lesson 12.4 worked like this.</p>
<div class="tbl"><table><tr><th>Design</th><th>Evaluate with</th></tr><tr><td>Lots over everything</td><td>Welch test</td></tr><tr><td>Pairs</td><td>Paired test: one difference for each pair</td></tr><tr><td>Blocks</td><td>Difference within each block, then the mean. Or a regression with the block as a column (Lesson 16.3)</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>You must tell the analysis about the blocks. Whoever blocks and then calculates as if they hadn't gives the gain away again.</p>
`,
      examples: [
        { caption: 'A blocked trial, evaluated by regression', kind: 'cell', lang: 'python', code: `import pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(21)
d = pd.DataFrame({"block": np.repeat(list("ABCDEF"), 6)})
d["new"] = np.concatenate([rng.permutation([0, 1] * 3) for _ in range(6)])
d["y"] = 20 + d["block"].map(dict(zip("ABCDEF", rng.normal(0, 6, 6)))) + 2 * d["new"] + rng.normal(0, 2, 36)
for f in ["y ~ new", "y ~ new + block"]:
    m = smf.ols(f, d).fit()
    print(f"{f:<16} effect {m.params['new']:.2f} ± {m.bse['new']:.2f}")`, out: [{"k":"text","v":"y ~ new          effect 1.24 ± 1.65\ny ~ new + block  effect 1.24 ± 0.57\n"}] }
      ],
      tip: 'For websites, blocking is rarely worth the trouble: with thousands of visitors, the groups are alike anyway. For 20 shops or 40 plants, it is worth its weight in gold.'
    }
  ],
  exercises: [
    {
      id: 'blocks-1',
      title: 'Draw lots in blocks',
      instructions: `<p><code>shops</code> holds 24 partner shops with <code>size</code> (small, medium, large) and <code>sales_before</code>.</p>
<ol><li>A column <code>group</code>: <code>"new"</code> or <code>"old"</code>, drawn by lot within each <code>size</code>, exactly half each.</li><li><code>count</code>: a cross table of <code>size</code> against <code>group</code>.</li><li><code>pairs</code>: another way: sort by <code>sales_before</code>, form pairs of neighbours, and draw lots within each pair. A column <code>pair</code> (0 to 11) and a column <code>group2</code>.</li><li><code>gap_all</code>, <code>gap_pair</code>: the mean <b>size</b> of the difference in <code>sales_before</code> between the groups over 1,000 draws: with lots over all shops, and with lots within the pairs.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1451); shops = _p.DataFrame({"shop": [f"S{i:02d}" for i in range(1, 25)], "size": _r.permutation(["small"] * 10 + ["medium"] * 8 + ["large"] * 6)}); shops["sales_before"] = (shops["size"].map({"small": 40, "medium": 75, "large": 130}) * _r.lognormal(0, .25, 24)).round(1)`,
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(77)
shops.head(3)`, ``],
      goals: [
      { t: 'Half in each size', py: `k = pd.crosstab(shops["size"], shops["group"]); assert (k["new"] == k["old"]).all() and k.values.sum() == 24, "For each size: <code>rng.permutation([\\"new\\", \\"old\\"] * (n // 2))</code>"` },
      { t: 'The cross table', py: `assert count.loc["small", "new"] == 5 and count.loc["large", "old"] == 3, "<code>pd.crosstab(shops[\\"size\\"], shops[\\"group\\"])</code>"` },
      { t: 'Pairs of neighbours', py: `q = shops.sort_values("sales_before"); assert q["pair"].tolist() == sorted(list(range(12)) * 2) and (shops.groupby("pair")["group2"].nunique() == 2).all(), "After sorting: <code>np.arange(24) // 2</code>"` },
      { t: 'What it brings', py: `assert 4 < gap_pair * 4 < gap_all * 4 and gap_pair < gap_all / 2.5, "The mean of the absolute differences over 1,000 draws each."` }
    ],
      hint: '<code>shops.groupby("size")["shop"].transform(lambda x: rng.permutation(["new", "old"] * (len(x) // 2)))</code>',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(77)
# %%
shops["group"] = shops.groupby("size")["shop"].transform(lambda x: rng.permutation(["new", "old"] * (len(x) // 2)))
count = pd.crosstab(shops["size"], shops["group"])
shops = shops.sort_values("sales_before").reset_index(drop=True)
shops["pair"] = np.arange(24) // 2
def lots():
    return np.concatenate([rng.permutation(["new", "old"]) for _ in range(12)])

shops["group2"] = lots()
pairs = shops[["shop", "pair", "group2"]]
x = shops["sales_before"].to_numpy()
def gap(g):
    return abs(x[g == "new"].mean() - x[g == "old"].mean())

gap_all = np.mean([gap(rng.permutation(["new", "old"] * 12)) for _ in range(1000)])
gap_pair = np.mean([gap(lots()) for _ in range(1000)])
print(gap_all, gap_pair)
count`
    },
    {
      id: 'blocks-2',
      title: 'Block or randomise?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Block', 'Randomise'],
      items: [
      { text: 'Two greenhouses with different temperatures', bucket: 'Block', why: 'You know it, and it matters.' },
      { text: 'Small, medium and large shops', bucket: 'Block', why: 'Sales depend on it.' },
      { text: 'Two people measure, and one always reads a little high', bucket: 'Block', why: 'Each measures the same number from both groups.' },
      { text: 'Plants that look alike in the same tray', bucket: 'Randomise', why: 'Nothing to go by.' },
      { text: 'The mood of each customer', bucket: 'Randomise', why: 'Can\'t be known.' },
      { text: '40,000 anonymous visitors', bucket: 'Randomise', why: 'The law of large numbers takes care of it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a block?', options: ['A group that gets the new version', 'A group of similar units within which lots are drawn', 'A plant that is left out', 'A second trial'], answer: 1, explain: 'Both versions occur in each block.' },
    { q: 'You drew lots within blocks. What do you do in the analysis?', options: ['Nothing special', 'Include the blocks, for example as a column in the regression', 'Leave out the largest block', 'Draw again'], answer: 1, explain: 'Otherwise the differences between the blocks remain in the noise.' },
    { q: 'For which characteristic is blocking worthwhile?', options: ['One that you know beforehand and that strongly influences the result', 'One that is only known afterwards', 'One that has no influence', 'Any one'], answer: 0, explain: 'The stronger the influence, the larger the gain.' }
  ],
  project:
  {
    id: 'blocks-p',
    title: 'What would it have cost without pairs?',
    instructions: `<p><code>data/feeds.csv</code> holds the feed trial: 14 plots, each split into two halves, with feed A and B (<code>plot</code>, <code>feed</code>, <code>yield_kg</code>).</p>
<ol><li><code>w</code>: the wide table (<code>plot</code> as the index, columns <code>A</code> and <code>B</code>).</li><li><code>se_pair</code>: the standard error of the mean difference with pairs.</li><li><code>se_two</code>: the standard error if A and B were two independent groups: √(var A / 14 + var B / 14).</li><li><code>factor</code>: how many times more plots would a trial without pairs need for the same precision? ((se_two / se_pair)²)</li><li><code>r</code>: the correlation of A and B over the plots.</li><li><code>rule</code>: check with a calculation: is <code>factor</code> equal to <code>(var A + var B) / (var A + var B − 2 · cov)</code>? (<code>True</code>/<code>False</code>)</li><li><code>lesson</code>: a sentence: when are pairs of no use?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
f = pd.read_csv("data/feeds.csv")
f.head(4)`, ``, `lesson = ""`],
    goals: [
    { t: 'The wide table', py: `assert w.shape == (14, 2) and list(w.columns) == ["A", "B"], "<code>f.pivot(index=\\"plot\\", columns=\\"feed\\", values=\\"yield_kg\\")</code>"` },
    { t: 'Two standard errors', py: `assert near(se_pair, (w.B - w.A).std() / 14 ** .5) and near(se_two, (w.A.var() / 14 + w.B.var() / 14) ** .5), "With pairs: sd of the differences ÷ √14"` },
    { t: 'The factor', py: `assert near(factor, (se_two / se_pair) ** 2) and factor > 5, "(se_two / se_pair)²"` },
    { t: 'The reason', py: `assert near(r, w.A.corr(w.B)) and rule == True, "var(B − A) = var A + var B − 2 · cov(A, B)"` },
    { t: 'The lesson', py: `assert len(lesson) > 40, "What if the halves of a plot had nothing in common?"` }
  ],
    hint: '<code>np.cov(w["A"], w["B"])[0, 1]</code>',
    solution: `# %%
import numpy as np, pandas as pd
f = pd.read_csv("data/feeds.csv")
# %%
w = f.pivot(index="plot", columns="feed", values="yield_kg")
d = w["B"] - w["A"]
se_pair = d.std() / np.sqrt(14)
se_two = np.sqrt(w["A"].var() / 14 + w["B"].var() / 14)
factor = (se_two / se_pair) ** 2
r = w["A"].corr(w["B"])
v = w["A"].var() + w["B"].var()
rule = bool(np.isclose(factor, v / (v - 2 * np.cov(w["A"], w["B"])[0, 1])))
se_pair, se_two, factor, r, rule
# %%
lesson = f"The pairs saved a factor of {factor:.0f} because both halves of a plot are so alike (r = {r:.2f}). If the partners had nothing in common, pairing would bring nothing."`
  }
});
