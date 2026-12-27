window.LESSONS.push({
  id: 'before-after',
  title: 'Before and after, with a comparison',
  summary: 'Difference in differences and its key assumption.',
  sections: [
    {
      heading: 'Two wrong comparisons make a good one',
      html: `
<p>In week 27, Harbour Street and Mill Lane introduce the loyalty card. Did it raise sales?</p>
<ul><li><b>Before and after?</b> In summer sales fall everywhere. The card would look useless.</li><li><b>With and without?</b> Harbour Street has always sold more than Station Road.</li></ul>
<p><b>Difference in differences</b> takes both: how much did the card shops change, <b>minus</b> how much the other shops changed in the same weeks?</p>
<div class="ds-slot" data-i="0"></div>
<p>The others lost 2.5%, the card shops gained 2.9%. Together about 5.5%. Logarithms are used here because a summer slump hits large and small shops by the same <b>percentage</b>.</p>
`,
      examples: [
        { caption: 'Four means', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
l = pd.read_csv("data/loyalty_card.csv")
l["log_sales"] = np.log(l["sales"])
m = l.groupby(["card_shop", "after"])["log_sales"].mean().unstack()
change = m[1] - m[0]
print((100 * change).round(1).set_axis(["other shops", "card shops"]).to_string())
did = change[1] - change[0]
print(f"difference in differences: {100 * (np.exp(did) - 1):+.1f}%")`, out: [{"k":"text","v":"other shops   -2.5\ncard shops     2.9\ndifference in differences: +5.5%\n"}] }
      ]
    },
    {
      heading: 'As a regression',
      html: `
<p>One dummy per shop, one per week, and one that is 1 for card shops after the start. Shop dummies take out every difference that stays the same, week dummies everything that hits all shops alike.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'With shop and week dummies', kind: 'cell', lang: 'python', code: `fit = smf.ols("log_sales ~ card_shop:after + C(shop) + C(week)", l).fit(
    cov_type="cluster", cov_kwds={"groups": l["shop"].astype("category").cat.codes})
b = fit.params["card_shop:after"]
print(f"{100 * (np.exp(b) - 1):.1f}%")`, out: [{"k":"text","v":"5.5%\n"}] }
      ]
    },
    {
      heading: 'The key assumption: parallel trends',
      html: `
<p><b>Without the card, the card shops would have developed like the others.</b> Nobody can prove this for the time after. But you can look at the time <b>before</b>: did the curves run in parallel then?</p>
<p>Two tests:</p>
<ul><li>Draw both curves for the time before the start.</li><li><b>Placebo:</b> pretend that the card came in week 14, and only use the weeks before 27. The "effect" should be close to zero.</li></ul>
`,
      tip: 'With only four shops, no standard error is trustworthy. Say honestly: "two against two". What convinces people is the picture and the placebos, not the p-value.'
    }
  ],
  exercises: [
    {
      id: 'before-after-1',
      title: 'The loyalty card',
      instructions: `<ol><li><code>W</code>: a table: index = week, two columns <code>card</code> and <code>others</code> (the mean <code>sales</code> of the shops in each group).</li><li>A line chart of both with a vertical line at week 26.5.</li><li><code>did</code>: the difference in differences of <code>log_sales</code>, from four means. <code>pct</code>: in percent.</li><li><code>placebo</code>: the same with only the weeks 1 to 26, and a made-up start in week 14. <code>placebo_pct</code> in percent.</li><li><code>money</code>: how many $ a week did the card bring both shops together on average, compared with "without the card"? (Sales after the start, minus sales after / (1 + pct/100), as a weekly mean.)</li></ol>`,
      kind: 'nb',
      data: ['loyalty_card'],
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
l = pd.read_csv("data/loyalty_card.csv")
l["log_sales"] = np.log(l["sales"])`, ``],
      goals: [
      { t: 'Two curves', py: `assert len(W) == 52 and near(W["card"].tolist(), l[l.card_shop == 1].groupby("week").sales.mean().tolist()) and near(W["others"].tolist(), l[l.card_shop == 0].groupby("week").sales.mean().tolist()), "<code>groupby([\\"week\\", \\"card_shop\\"])[\\"sales\\"].mean().unstack()</code>"
assert any(len(a.lines) >= 3 for a in axes), "Two curves and a line with <code>ax.axvline(26.5)</code>"` },
      { t: 'The difference of the differences', py: `m = l.groupby(["card_shop", "after"]).log_sales.mean(); d_ = (m[1, 1] - m[1, 0]) - (m[0, 1] - m[0, 0]); assert near(did, d_) and near(pct, 100 * (np.exp(d_) - 1), .01), "(after − before) of the card shops minus (after − before) of the others"` },
      { t: 'The placebo', py: `e_ = l[l.week <= 26].assign(z=lambda x: (x.week >= 14).astype(int)); m = e_.groupby(["card_shop", "z"]).log_sales.mean(); d_ = (m[1, 1] - m[1, 0]) - (m[0, 1] - m[0, 0]); assert near(placebo, d_) and near(placebo_pct, 100 * (np.exp(d_) - 1), .01), "Only weeks 1 to 26, and \\"after\\" is now <code>week >= 14</code>."` },
      { t: 'In dollars', py: `a_ = l[(l.card_shop == 1) & (l.after == 1)].groupby("week").sales.sum().mean(); assert near(money, a_ - a_ / (1 + pct / 100), .5), "Weekly sales of both shops together, minus the same divided by 1 + pct/100"` }
    ],
      hint: 'Write one function <code>did_of(d, start)</code> for the real and for the placebo test.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
l = pd.read_csv("data/loyalty_card.csv")
l["log_sales"] = np.log(l["sales"])
# %%
W = l.groupby(["week", "card_shop"])["sales"].mean().unstack().rename(columns={1: "card", 0: "others"})
fig, ax = plt.subplots(figsize=(7, 3.2))
ax.plot(W.index, W["card"], label="card shops"); ax.plot(W.index, W["others"], label="others")
ax.axvline(26.5, linestyle="--", color="gray"); ax.set_ylim(0); ax.set_xlabel("week"); ax.legend()

def did_of(d, start):
    m = d.assign(z=d["week"] >= start).groupby(["card_shop", "z"])["log_sales"].mean().unstack()
    change = m[True] - m[False]
    return change[1] - change[0]

did = did_of(l, 27)
pct = 100 * (np.exp(did) - 1)
placebo = did_of(l[l["week"] <= 26], 14)
placebo_pct = 100 * (np.exp(placebo) - 1)
after = l[(l["card_shop"] == 1) & (l["week"] >= 27)].groupby("week")["sales"].sum().mean()
money = after - after / (1 + pct / 100)
pct, placebo_pct, money`
    },
    {
      id: 'before-after-2',
      title: 'Which comparison group?',
      instructions: `<p>In Saltmarsh, a rival shop closed in May. Our shop there introduced the card in June. What is the problem?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The end of the rival only hit Saltmarsh. No comparison shop shows what it did.', why: 'Yes. Difference in differences only removes what hits <b>everyone</b>.' },
      { text: 'None, there are dummies for each week.', why: 'They only contain what all shops have in common.' },
      { text: 'The time is too short.', why: 'More time wouldn\'t make the two causes come apart.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Card shops: +4%. Other shops in the same weeks: −2%. What is the difference in differences?', options: ['2 points', '4 points', '6 points', '−2 points'], answer: 2, explain: '4 − (−2)' },
    { q: 'What is the key assumption?', options: ['The groups are equally large', 'The groups have the same level', 'Without the treatment, both would have developed in parallel', 'There is no trend'], answer: 2, explain: 'Different levels don\'t matter. Different trends do.' },
    { q: 'What does a placebo test in the time before show?', options: ['Whether the groups already drifted apart before', 'Whether the effect is large', 'Whether there are enough shops', 'Whether the season matters'], answer: 0, explain: 'An "effect" without a cause is a warning.' }
  ],
  project:
  {
    id: 'before-after-p',
    title: 'Event by event',
    instructions: `<p><code>data/card_panel.csv</code>: 1,400 customers over 18 months. Some joined the card programme in months 7 to 12 (<code>joined</code>), the others never did.</p>
<ol><li><code>never</code>: the mean spend per month of those who never joined (Series).</li><li><code>j</code>: the joiners, with <code>k</code> = month − joined, and <code>gap</code> = spend − <code>never</code> of the same month.</li><li><code>E</code>: the mean <code>gap</code> per <code>k</code> (Series), for k from −6 to 6.</li><li>A chart of <code>E</code> with a vertical line at −0.5.</li><li><code>vs_last</code>: mean of <code>E</code> from 0 to 6, minus <code>E</code> at −1. <code>vs_early</code>: minus the mean of <code>E</code> from −6 to −3.</li><li>The true effect is 4.50. <code>why</code>: why is <code>vs_last</code> so much too low?</li></ol>`,
    kind: 'nb',
    data: ['card_panel'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
q = pd.read_csv("data/card_panel.csv")`, ``, `why = ""`],
    goals: [
    { t: 'Those who never joined', py: `assert near(never.sort_index().tolist(), q[q.joined.isna()].groupby("month").spend.mean().tolist()), "<code>q[q[\\"joined\\"].isna()].groupby(\\"month\\")[\\"spend\\"].mean()</code>"` },
    { t: 'Time around the start', py: `g_ = q[q.joined.notna()].copy(); g_["k"] = (g_.month - g_.joined).astype(int); g_["gap"] = g_.spend - g_.month.map(q[q.joined.isna()].groupby("month").spend.mean()); e_ = g_[g_.k.between(-6, 6)].groupby("k").gap.mean(); assert len(E) == 13 and near(E.sort_index().tolist(), e_.tolist()), "<code>j[\\"month\\"].map(never)</code> gives the value of the same month."` },
    { t: 'The picture', py: `assert any(len(a.lines) >= 2 for a in axes), "<code>ax.plot(E.index, E, \\"o-\\")</code> and <code>ax.axvline(-0.5)</code>"` },
    { t: 'Two reference points', py: `assert near(vs_last, E.loc[0:6].mean() - E.loc[-1]) and near(vs_early, E.loc[0:6].mean() - E.loc[-6:-3].mean()), "<code>E.loc[0:6].mean()</code>. With <code>.loc</code>, both ends are included."` },
    { t: 'The reason', py: `assert len(why) > 50, "What do you see in the chart at −2 and −1?"` }
  ],
    hint: '<code>j["k"] = (j["month"] - j["joined"]).astype(int)</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
q = pd.read_csv("data/card_panel.csv")
# %%
never = q[q["joined"].isna()].groupby("month")["spend"].mean()
j = q[q["joined"].notna()].copy()
j["k"] = (j["month"] - j["joined"]).astype(int)
j["gap"] = j["spend"] - j["month"].map(never)
E = j[j["k"].between(-6, 6)].groupby("k")["gap"].mean()
fig, ax = plt.subplots(figsize=(6.5, 3))
ax.plot(E.index, E, "o-"); ax.axvline(-0.5, linestyle="--", color="gray")
ax.set_xlabel("months since joining"); ax.set_ylabel("$ more than the others")
vs_last = E.loc[0:6].mean() - E.loc[-1]
vs_early = E.loc[0:6].mean() - E.loc[-6:-3].mean()
vs_last, vs_early
# %%
why = "The joiners already spent more in the two months before they joined. If you compare with the last month, you compare with this rise instead of with their normal spend."`
  }
});
