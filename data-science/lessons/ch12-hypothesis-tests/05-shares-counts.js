window.LESSONS.push({
  id: 'shares-counts',
  title: 'Comparing shares and counts',
  summary: 'Tests for proportions, chi-square, Fisher\'s exact test.',
  sections: [
    {
      heading: 'From yes or no to a table',
      html: `
<p>Do soaked seeds germinate better? Here everything fits into a small table with four numbers. The <b>chi-square test</b> compares it with the table you would <b>expect</b> if soaking made no difference.</p>
<div class="ds-slot" data-i="0"></div>
<p>Chi-square adds up (seen − expected)² / expected over all cells. It works for larger tables, too: five colours and three shops, for example. Then it says <b>that</b> something differs somewhere, but not where.</p>
`,
      examples: [
        { caption: 'Tomatoes: dry or soaked', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
g = pd.read_csv("data/germination.csv")
t = g[g["seed"] == "Tomato"].groupby("treatment")[["sown", "sprouted"]].sum()
tab = pd.DataFrame({"up": t["sprouted"], "not up": t["sown"] - t["sprouted"]})
r = stats.chi2_contingency(tab, correction=False)
print(tab)
print("expected without a difference:")
print(r.expected_freq)
print(f"chi2 = {r.statistic:.1f}, p = {r.pvalue:.4f}")`, out: [{"k":"text","v":"            up  not up\ntreatment             \ndry        200     100\nsoaked     232      68\nexpected without a difference:\n[[216.  84.]\n [216.  84.]]\nchi2 = 8.5, p = 0.0036\n"}] }
      ]
    },
    {
      heading: 'The difference with an interval',
      html: `
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'How much better?', kind: 'cell', lang: 'python', code: `from statsmodels.stats.proportion import confint_proportions_2indep
up, n = t["sprouted"], t["sown"]
low, high = confint_proportions_2indep(up["soaked"], n["soaked"], up["dry"], n["dry"], compare="diff")
print(f"soaked {up['soaked'] / n['soaked']:.0%}, dry {up['dry'] / n['dry']:.0%}")
print(f"difference {100 * (up['soaked'] / n['soaked'] - up['dry'] / n['dry']):.0f} points (95% interval {100 * low:.0f} to {100 * high:.0f})")`, out: [{"k":"text","v":"soaked 77%, dry 67%\ndifference 11 points (95% interval 3 to 18)\n"}] }
      ]
    },
    {
      heading: 'Small numbers: Fisher',
      html: `
<p>If a cell in the <b>expected</b> table is smaller than about 5, chi-square becomes unreliable. <b>Fisher's exact test</b> counts through all the possible tables instead.</p>
<div class="ds-slot" data-i="0"></div>
<p>80% against 30%, and yet not very convincing evidence. With ten each, shares are simply very shaky.</p>
`,
      examples: [
        { caption: '8 of 10 against 3 of 10', kind: 'cell', lang: 'python', code: `print("Fisher:    ", stats.fisher_exact([[8, 2], [3, 7]]).pvalue.round(3))
print("chi-square:", stats.chi2_contingency([[8, 2], [3, 7]], correction=False).pvalue.round(3))`, out: [{"k":"text","v":"Fisher:     0.07\nchi-square: 0.025\n"}] }
      ]
    },
    {
      heading: 'Counts without a "of how many"',
      html: `
<p>12 broken parcels this month, 25 last month. For counts from two periods there is a simple comparison: under H₀, each of the 37 breakages would have fallen in either month with 50%.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Is 12 against 25 more than chance?', kind: 'cell', lang: 'python', code: `print(stats.binomtest(12, 37, 0.5).pvalue.round(3))`, out: [{"k":"text","v":"0.047\n"}] }
      ],
      tip: 'Several rows per person or per tray? Then don\'t just add up. The six trays here were treated as if every seed were independent. If trays differ, compare the shares <b>of the trays</b> with a t-test, as in Lesson 12.7.'
    }
  ],
  exercises: [
    {
      id: 'shares-counts-1',
      title: 'Baskets and buttons',
      instructions: `<p>Three buttons were tested. <code>tab</code> holds the visitors who bought and who didn't.</p>
<ol><li><code>r</code>: the chi-square test over all three buttons, and <code>p_all</code>: its p-value.</li><li><code>expected</code>: the expected number of buyers for the <b>green</b> button.</li><li><code>rates</code>: the share of buyers for each button (Series).</li><li><code>diff_ci</code>: the 95% interval for "orange minus green" (a pair, as a share).</li><li><code>rare</code>: the p-value of Fisher's test for <code>[[1, 24], [7, 18]]</code>.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
tab = _p.DataFrame({"bought": [212, 251, 198], "not": [1788, 1749, 1802]}, index=["green", "orange", "grey"])`,
      cells: [`import pandas as pd
from scipy import stats
from statsmodels.stats.proportion import confint_proportions_2indep
tab`, ``],
      goals: [
      { t: 'All three together', py: `assert near(p_all, stats.chi2_contingency(tab).pvalue, 1e-6), "<code>stats.chi2_contingency(tab)</code>"` },
      { t: 'Expected for green', py: `assert near(expected, 661 / 3), "<code>r.expected_freq[0, 0]</code>: 661 buyers, spread evenly over 3 × 2,000 visitors."` },
      { t: 'The shares', py: `assert near(rates, tab.bought / 2000), "<code>tab[\\"bought\\"] / tab.sum(axis=1)</code>"` },
      { t: 'Orange minus green', py: `assert near(list(diff_ci), confint_proportions_2indep(251, 2000, 212, 2000, compare="diff"), .0005), "<code>confint_proportions_2indep(251, 2000, 212, 2000, compare=\\"diff\\")</code>"` },
      { t: 'Small numbers', py: `assert near(rare, stats.fisher_exact([[1, 24], [7, 18]]).pvalue, 1e-6), "<code>stats.fisher_exact(...).pvalue</code>"` }
    ],
      done: 'Something differs somewhere (p is small). But the interval "orange minus green" touches zero. The clearest difference is between orange and grey.',
      hint: '<code>r = stats.chi2_contingency(tab)</code> has <code>.pvalue</code> and <code>.expected_freq</code>.',
      solution: `# %%
import pandas as pd
from scipy import stats
from statsmodels.stats.proportion import confint_proportions_2indep
# %%
r = stats.chi2_contingency(tab)
p_all = r.pvalue
expected = r.expected_freq[0, 0]
rates = tab["bought"] / tab.sum(axis=1)
diff_ci = confint_proportions_2indep(251, 2000, 212, 2000, compare="diff")
rare = stats.fisher_exact([[1, 24], [7, 18]]).pvalue
p_all, expected, diff_ci, rare`
    },
    {
      id: 'shares-counts-2',
      title: 'Relative or absolute?',
      instructions: `<p>"The new pot <b>doubles</b> the risk of root rot!" The study: 2 of 1,000 plants rotted in the new pot, 1 of 1,000 in the old one. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Terrible, never use it.', why: 'One plant more in a thousand, and that by chance.' },
      { text: 'The difference is 0.1 points, and with 2 against 1 case it could just as well be the other way round.', why: 'Yes. Always ask for the counts behind "doubled".' },
      { text: 'The study is too small to say anything about pots at all.', why: 'It does say that rot is rare in both.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does the chi-square test compare?', options: ['Two averages', 'The table you saw with the table you would expect without a relation', 'Two standard deviations', 'The largest cells'], answer: 1, explain: 'The further apart they are, the smaller p.' },
    { q: 'When do you use Fisher\'s exact test instead?', options: ['With large samples', 'When expected counts are very small', 'With three groups', 'With averages'], answer: 1, explain: 'Chi-square is an approximation that needs enough cases per cell.' },
    { q: '"Risk up by 50%". What do you ask first?', options: ['Who paid for it?', 'From how much to how much, and how many cases?', 'How large is chi-square?', 'Is it blue?'], answer: 1, explain: 'From 2 to 3 in 10,000 is also +50%.' }
  ],
  project:
  {
    id: 'shares-counts-p',
    title: 'Does the greeting card help?',
    instructions: `<p>Omar put a greeting card into every second parcel (by lot). For each of the four shops, <code>k</code> holds how many customers ordered again.</p>
<ol><li><code>overall</code>: a table with <code>again</code> and <code>sent</code> for <code>card</code> "yes" and "no", over all shops.</li><li><code>diff</code>: the difference of the shares in points, with the interval <code>low</code>, <code>high</code> (in points).</li><li><code>p</code>: the p-value of the chi-square test (<code>correction=False</code>).</li><li><code>per_shop</code>: a Series with the difference in points for each shop.</li><li><code>cost_ok</code>: a card costs $0.40, a repeat order brings $6 profit. Is it worth it for the estimated effect? (<code>True</code>/<code>False</code>) And <code>cost_low</code>: is it still worth it at the <b>lower</b> end of the interval?</li><li><code>advice</code>: a sentence for Omar.</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
k = _p.DataFrame([("Harbour", "yes", 750, 171), ("Harbour", "no", 750, 141), ("Mill", "yes", 620, 128), ("Mill", "no", 640, 109), ("Station", "yes", 410, 70), ("Station", "no", 400, 61), ("Online", "yes", 1500, 251), ("Online", "no", 1490, 206)], columns=["shop", "card", "sent", "again"])`,
    cells: [`import pandas as pd
from scipy import stats
from statsmodels.stats.proportion import confint_proportions_2indep
k.head(3)`, ``, `advice = ""`],
    goals: [
    { t: 'All shops together', py: `T = k.groupby("card")[["again", "sent"]].sum(); assert near(overall.loc[["yes", "no"], ["again", "sent"]].values, T.loc[["yes", "no"]].values), "<code>k.groupby(\\"card\\")[[\\"again\\", \\"sent\\"]].sum()</code>"` },
    { t: 'The difference with its interval', py: `T = k.groupby("card")[["again", "sent"]].sum(); a, n = T.loc["yes"]; b, m = T.loc["no"]; assert near(diff, 100 * (a / n - b / m), .01) and near([low, high], [100 * x for x in confint_proportions_2indep(a, n, b, m, compare="diff")], .05), "In points, so times 100."` },
    { t: 'The test', py: `T = k.groupby("card")[["again", "sent"]].sum(); X = [[T.again["yes"], T.sent["yes"] - T.again["yes"]], [T.again["no"], T.sent["no"] - T.again["no"]]]; assert near(p, stats.chi2_contingency(X, correction=False).pvalue, 1e-5), "The table needs those who ordered again and those who <b>didn't</b>."` },
    { t: 'For each shop', py: `P = k.assign(r=100 * k.again / k.sent).pivot(index="shop", columns="card", values="r"); assert near(per_shop.sort_index(), (P["yes"] - P["no"]).sort_index(), .01), "<code>pivot</code>, then yes − no."` },
    { t: 'Is it worth it?', py: `assert cost_ok == (diff / 100 * 6 > .4) and cost_low == (low / 100 * 6 > .4), "Per card: difference × $6 against $0.40."` },
    { t: 'Advice', py: `assert len(advice) > 40, "The effect is there. Is it also large enough?"` }
  ],
    hint: 'An effect of 6.7 points is needed to cover the cost of a card.',
    solution: `# %%
import pandas as pd
from scipy import stats
from statsmodels.stats.proportion import confint_proportions_2indep
# %%
overall = k.groupby("card")[["again", "sent"]].sum()
a, n = overall.loc["yes"]; b, m = overall.loc["no"]
diff = 100 * (a / n - b / m)
low, high = [100 * x for x in confint_proportions_2indep(a, n, b, m, compare="diff")]
p = stats.chi2_contingency([[a, n - a], [b, m - b]], correction=False).pvalue
w = k.assign(rate=100 * k["again"] / k["sent"]).pivot(index="shop", columns="card", values="rate")
per_shop = w["yes"] - w["no"]
cost_ok = bool(diff / 100 * 6 > 0.40)
cost_low = bool(low / 100 * 6 > 0.40)
diff, low, high, p, cost_ok
# %%
advice = f"The card works: about {diff:.1f} points more repeat orders. But that brings only {diff / 100 * 6:.2f} dollars per card at a cost of 0.40, so either make it cheaper or leave it."
advice`
  }
});
