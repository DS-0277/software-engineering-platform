window.LESSONS.push({
  id: 'many-tests',
  title: 'Many tests at once',
  summary: 'Corrections, false discovery rate, forking paths.',
  sections: [
    {
      heading: 'Jelly beans',
      html: `
<p>A famous comic: scientists test whether jelly beans cause acne. No. "Perhaps only a certain colour?" They test 20 colours. Green: p < 0.05! The headline: "Green jelly beans linked to acne, only 5% chance of coincidence."</p>
<div class="ds-slot" data-i="0"></div>
<p>"On days with the late shift, sales differ by $36!" Nonsense. We created the data with random numbers. With 10 tests, the chance of at least one hit like this is 40%.</p>
`,
      examples: [
        { caption: 'Our own jelly beans', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
d = pd.read_csv("data/shop_days.csv")            # everything in here is pure chance
for c in d.columns[2:]:
    a, b = [x["sales"] for _, x in d.groupby(c)]
    p = stats.ttest_ind(a, b, equal_var=False).pvalue
    print(f"{c:<13} p = {p:.2f}", "  <-- !" if p < 0.05 else "")`, out: [{"k":"text","v":"apron_colour  p = 0.56 \nwindow        p = 0.37 \nmusic         p = 0.92 \ncoffee        p = 0.11 \ngreeting      p = 0.36 \nsign          p = 0.73 \ndoor          p = 0.59 \nscent         p = 0.58 \nshift         p = 0.04   <-- !\nmoon          p = 0.72 \n"}] }
      ]
    },
    {
      heading: 'Two ways of correcting',
      html: `
<div class="tbl"><table><tr><th>Method</th><th>Promises</th><th>When</th></tr><tr><td><b>Bonferroni / Holm</b></td><td>with 95%, <b>not one single</b> false alarm</td><td>few tests, each decision expensive</td></tr><tr><td><b>Benjamini-Hochberg (FDR)</b></td><td>of the reported hits, at most 5% wrong on average</td><td>many tests, a first search</td></tr></table></div>
<p>Bonferroni divides the limit by the number of tests. <b>Holm</b> does the same a little more cleverly, and is never worse. The <b>false discovery rate</b> is milder and finds more.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: '1,000 genes, 50 of them really matter', kind: 'cell', lang: 'python', code: `import numpy as np
from statsmodels.stats.multitest import multipletests
rng = np.random.default_rng(4)
real = np.arange(1000) < 50
p = 2 * stats.norm.sf(abs(rng.normal(3.2 * real, 1)))
for name, hit in [("p < 0.05", p < 0.05), ("Holm", multipletests(p, method="holm")[0]), ("FDR 5%", multipletests(p, method="fdr_bh")[0])]:
    print(f"{name:<9} {hit.sum():>3} hits, {(hit & ~real).sum():>2} of them false, {(hit & real).sum()} of the 50 found")`, out: [{"k":"text","v":"p < 0.05   96 hits, 53 of them false, 43 of the 50 found\nHolm        9 hits,  0 of them false, 9 of the 50 found\nFDR 5%     22 hits,  1 of them false, 21 of the 50 found\n"}] }
      ]
    },
    {
      heading: 'The garden of forking paths',
      html: `
<p>The most dangerous multiple testing is the kind nobody counts. "First we only looked at regular customers. Then without the wild values. Then with the logarithm …" At every fork you see the data and take the path that looks better. In the end there is <b>one</b> p-value, but behind it stand 50 possible ones. The cure: write down the plan <b>before</b> (Lesson 14.7), or report everything you tried.</p>
`,
      tip: 'Look for ideas in one half of the data, and test them on the other half. Nothing is easier, and nothing convinces more.'
    }
  ],
  exercises: [
    {
      id: 'many-tests-1',
      title: 'Correct ten p-values',
      instructions: `<p><code>p</code> holds the p-values of twelve tests (a Series with names).</p>
<ol><li><code>raw</code>: the number under 0.05.</li><li><code>bonf</code>: a list of the names that survive Bonferroni (p < 0.05 / 12).</li><li><code>holm</code>, <code>fdr</code>: lists of the names according to <code>multipletests</code> with <code>"holm"</code> and <code>"fdr_bh"</code>.</li><li><code>by_hand</code>: Benjamini-Hochberg yourself: sort, compare the k-th smallest p with 0.05 · k / 12, and take all up to the <b>last</b> one that lies below. (A list of names)</li><li><code>chance</code>: the probability of at least one false alarm in 12 tests without any effect.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
p = _p.Series({"banner": .0004, "price": .003, "font": .21, "video": .012, "colour": .048, "chat": .0155, "emoji": .74, "logo": .33, "search": .0041, "menu": .09, "footer": .51, "photo": .019})`,
      cells: [`import numpy as np, pandas as pd
from statsmodels.stats.multitest import multipletests
p.sort_values()`, ``],
      goals: [
      { t: 'Without correction', py: `assert raw == 7, "<code>(p < 0.05).sum()</code>"` },
      { t: 'Bonferroni', py: `assert set(bonf) == set(p.index[p < .05 / 12]), "0.05 / 12 = 0.0042"` },
      { t: 'Holm and FDR', py: `assert set(holm) == set(p.index[multipletests(p, method="holm")[0]]) and set(fdr) == set(p.index[multipletests(p, method="fdr_bh")[0]]), "<code>p.index[multipletests(p, method=\\"holm\\")[0]].tolist()</code>"` },
      { t: 'By hand', py: `assert set(by_hand) == set(p.index[multipletests(p, method="fdr_bh")[0]]), "The last position k at which <code>p_sorted <= 0.05 * k / 12</code>."` },
      { t: 'At least one false alarm', py: `assert near(chance, 1 - .95 ** 12), "1 − 0.95¹²"` }
    ],
      hint: '<code>s = p.sort_values()</code>; <code>ok = s.values &lt;= 0.05 * np.arange(1, 13) / 12</code>; <code>last = np.flatnonzero(ok).max()</code>',
      solution: `# %%
import numpy as np, pandas as pd
from statsmodels.stats.multitest import multipletests
# %%
raw = int((p < 0.05).sum())
bonf = p.index[p < 0.05 / 12].tolist()
holm = p.index[multipletests(p, method="holm")[0]].tolist()
fdr = p.index[multipletests(p, method="fdr_bh")[0]].tolist()
s = p.sort_values()
ok = s.values <= 0.05 * np.arange(1, 13) / 12
by_hand = s.index[:np.flatnonzero(ok).max() + 1].tolist()
chance = 1 - 0.95 ** 12
raw, bonf, holm, fdr, by_hand, chance`
    },
    {
      id: 'many-tests-2',
      title: '"We only looked at one thing"',
      instructions: `<p>Milo reports: "Customers from Oakford buy more on rainy Tuesdays, p = 0.02. We tested nothing else." On asking, he says he "browsed through the data for an afternoon first". How do you judge this?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Multiply p by the number of weekdays.', why: 'And by the towns, the weather, the products … nobody knows the number any more.' },
      { text: 'One test, so no correction is needed.', why: 'The afternoon was the testing. He only didn\'t write it down.' },
      { text: 'It is an idea, not a result. Test it with next quarter\'s data.', why: 'Yes. It was found in the data, so it can\'t be confirmed by the same data.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: '20 tests without any effect. How likely is at least one p < 0.05?', options: ['5%', '20%', 'About 64%', '100%'], answer: 2, explain: '1 − 0.95²⁰.' },
    { q: 'What does an FDR of 5% promise?', options: ['No false alarm at all', 'About 5% of the reported hits are false at most, on average', '5% of all tests are hits', '95% of the real effects are found'], answer: 1, explain: 'It suits a search among many candidates.' },
    { q: 'What are "forking paths"?', options: ['Several gardens', 'Decisions in the analysis that are made after looking at the data', 'Two hypotheses', 'A decision tree'], answer: 1, explain: 'Every one of them is a hidden additional test.' }
  ],
  project:
  {
    id: 'many-tests-p',
    title: 'Half for searching, half for testing',
    instructions: `<p>In <code>shop_days</code> nothing is going on. In <code>real_days</code> there is <b>one</b> real effect among ten columns. Show that the method "search, then test" separates the two.</p>
<ol><li>A function <code>search(d)</code> that returns a Series with the p-value of each of the ten columns (Welch, sorted).</li><li><code>split_test(d)</code>: use the first 90 days for searching (all columns with p < 0.10), and the last 90 for testing. Return a list of the columns with p < 0.05 in <b>both</b> halves in the same direction.</li><li><code>nothing</code>: the result for <code>shop_days</code>. <code>found</code>: the result for <code>real_days</code>.</li><li><code>often</code>: how often do 300 simulated tables <b>without</b> an effect (180 days, ten random yes/no columns, sales normal) deliver at least one hit when testing all 180 days with p < 0.05, and how often with your method? (A pair of shares)</li><li><code>lesson</code>: a sentence.</li></ol>`,
    kind: 'nb',
    data: ['shop_days'],
    setup: `import pandas as _p, numpy as _n
real_days = _p.read_csv("data/shop_days.csv"); _r = _n.random.default_rng(3); real_days["sales"] = (real_days["sales"] + 95 * (real_days["music"] == "jazz") + _r.normal(0, 5, 180)).round(0)`,
    cells: [`import numpy as np, pandas as pd
from scipy import stats
rng = np.random.default_rng(10)
days = pd.read_csv("data/shop_days.csv")`, ``, `lesson = ""`],
    goals: [
    { t: 'Searching', py: `x = search(days); assert len(x) == 10 and x.idxmin() == "shift" and x.is_monotonic_increasing, "All columns except <code>date</code> and <code>sales</code>, sorted by p."` },
    { t: 'Nothing and something', py: `assert list(nothing) == [] and list(found) == ["music"], "Search in <code>d.iloc[:90]</code>, test in <code>d.iloc[90:]</code>, and compare the sign."` },
    { t: 'How often is there a false alarm?', py: `assert .3 < often[0] < .52 and often[1] < .12, "The first number should be about 40%, the second only a few percent."` },
    { t: 'The lesson', py: `assert len(lesson) > 40, "What did the second half protect you from?"` }
  ],
    hint: 'For speed in 4, work with NumPy: <code>x = rng.random((180, 10)) &lt; 0.5</code>, or simply call your functions with a small DataFrame.',
    solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
rng = np.random.default_rng(10)
days = pd.read_csv("data/shop_days.csv")
# %%
def compare(d, c):
    a, b = [x["sales"].values for _, x in d.groupby(c)]
    return a.mean() - b.mean(), stats.ttest_ind(a, b, equal_var=False).pvalue

def columns(d):
    return [c for c in d.columns if c not in ("date", "sales")]

def search(d):
    return pd.Series({c: compare(d, c)[1] for c in columns(d)}).sort_values()

def split_test(d):
    first, second = d.iloc[:90], d.iloc[90:]
    hits = []
    for c in columns(d):
        d1, p1 = compare(first, c)
        if p1 < 0.10:
            d2, p2 = compare(second, c)
            if p1 < 0.05 and p2 < 0.05 and d1 * d2 > 0:
                hits.append(c)
    return hits

nothing, found = split_test(days), split_test(real_days)
A = B = 0
for _ in range(300):
    f = pd.DataFrame(rng.random((180, 10)) < 0.5, columns=list("abcdefghij"))
    f["sales"] = rng.normal(900, 120, 180)
    A += search(f).min() < 0.05
    B += len(split_test(f)) > 0
often = (A / 300, B / 300)
nothing, found, often
# %%
lesson = "Whoever tests ten things on all the data finds something in about 40% of cases even if there is nothing. An idea only counts once it has also held in data that wasn't used to find it."`
  }
});
