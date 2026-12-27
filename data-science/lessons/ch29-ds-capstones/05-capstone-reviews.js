window.LESSONS.push({
  id: 'capstone-reviews',
  title: 'What 2,000 reviews say',
  summary: 'Text, themes and a report with honest uncertainty.',
  sections: [
    {
      heading: 'The brief',
      html: `
<p>Rosa: "2,000 reviews from the first half of the year. What do the people complain about most, and is it getting better?" Two students have carefully labelled 800 of them by hand (<code>review</code> 1 to 800): <code>complaint</code> and <code>topic</code>. For the other 1,200, you pretend that you only have the text and the stars.</p>
`
    },
    {
      heading: 'Your route',
      html: `
<ol><li><b>Train</b> a classifier on 500 labelled reviews.</li><li><b>Test</b> it on the other 300. How good is it for <b>your</b> question?</li><li><b>Count</b> in all 2,000, and correct with the 300 (Lesson 26.5).</li><li><b>Compare months</b>, with intervals. Is there really a trend?</li><li><b>Report:</b> what should change in the shop?</li></ol>
`
    },
    {
      heading: 'The target',
      html: `
<p>Rosa's question is about <b>complaints about the delivery</b>: <code>complaint == 1</code> <b>and</b> <code>topic == "delivery"</code>. This is one yes-or-no question. Don't first build a perfect system for everything.</p>
`
    },
    {
      heading: 'The envelope',
      html: `
<p>In this practice project, the true labels of the 1,200 are in the file as well. Don't use them for the calculation. At the very end, you may open the envelope and see whether your interval contained the truth. In real life, there is no envelope: that is why the method has to be right.</p>
`,
      tip: 'After these five, read 30 more before you write code. You will then understand the mistakes of your classifier much better.'
    }
  ],
  exercises: [
    {
      id: 'capstone-reviews-1',
      title: 'Part 1: train, test, count',
      instructions: `<ol><li><code>r["target"]</code>: 1 for a complaint about the delivery. <code>train</code>: review 1 to 500, <code>gold</code>: 501 to 800, <code>rest</code>: from 801 on.</li><li><code>m</code>: TF-IDF (<code>min_df=2</code>, <code>ngram_range=(1, 2)</code>) + <code>LogisticRegression(max_iter=1000, C=10)</code>, trained on <code>train</code> only.</li><li><code>T</code>: a dictionary for <code>gold</code>: <code>found</code> (share of the real ones that are found), <code>right</code> (share of those named that are real).</li><li><code>raw</code>: the share of 1 among the forecasts for <code>gold</code> and <code>rest</code> together (1,500 reviews).</li><li><code>fixed</code>, <code>ci</code>: corrected with the mean difference (target − forecast) on <code>gold</code>; interval with 1.96 · √(var(forecasts) / 1500 + var(difference) / 300).</li><li><code>only</code>: the interval if you only use the 300 of <code>gold</code>. <code>envelope</code>: the true share among the 1,500. Is it inside <code>ci</code>? (<code>hit</code>)</li></ol>`,
      kind: 'nb',
      data: ['reviews'],
      cells: [`import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
r = pd.read_csv("data/reviews.csv")`, ``],
      goals: [
      { t: 'The parts', py: `assert len(train) == 500 and len(gold) == 300 and len(rest) == 1200 and r.target.sum() == ((r.complaint == 1) & (r.topic == "delivery")).sum(), "<code>r[\\"review\\"].between(501, 800)</code>"` },
      { t: 'The test', py: `h_ = m.predict(gold.text); y_ = gold.target.to_numpy(); assert near(T["found"], h_[y_ == 1].mean()) and near(T["right"], y_[h_ == 1].mean()) and T["found"] > .6, "On <code>gold</code>, not on <code>train</code>"` },
      { t: 'Counted and corrected', py: `u_ = m.predict(pd.concat([gold, rest]).text); d_ = gold.target.to_numpy() - m.predict(gold.text); s_ = np.sqrt(u_.var(ddof=1) / 1500 + d_.var(ddof=1) / 300); assert near(raw, u_.mean()) and near(fixed, u_.mean() + d_.mean()) and near(list(ci), [fixed - 1.96 * s_, fixed + 1.96 * s_], 1e-3), "raw + mean of target − forecast"` },
      { t: 'The envelope', py: `assert near(envelope, pd.concat([gold, rest]).target.mean()) and bool(hit) == (ci[0] <= envelope <= ci[1]) and only[1] - only[0] > ci[1] - ci[0], "With the model, the interval is narrower"` }
    ],
      hint: '<code>both = pd.concat([gold, rest])</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
r = pd.read_csv("data/reviews.csv")
# %%
r["target"] = ((r["complaint"] == 1) & (r["topic"] == "delivery")).astype(int)
train, gold, rest = r[r["review"] <= 500], r[r["review"].between(501, 800)], r[r["review"] > 800]
m = make_pipeline(TfidfVectorizer(min_df=2, ngram_range=(1, 2)), LogisticRegression(max_iter=1000, C=10)).fit(train["text"], train["target"])
h, y = m.predict(gold["text"]), gold["target"].to_numpy()
T = {"found": h[y == 1].mean(), "right": y[h == 1].mean()}
both = pd.concat([gold, rest])
u, d = m.predict(both["text"]), y - h
raw, fixed = u.mean(), u.mean() + d.mean()
se = np.sqrt(u.var(ddof=1) / len(u) + d.var(ddof=1) / len(d))
ci = (fixed - 1.96 * se, fixed + 1.96 * se)
se_only = y.std(ddof=1) / np.sqrt(len(y))
only = (y.mean() - 1.96 * se_only, y.mean() + 1.96 * se_only)
envelope = both["target"].mean()
hit = ci[0] <= envelope <= ci[1]
print({k: round(v, 2) for k, v in T.items()}, round(raw, 3), round(fixed, 3), np.round(ci, 3), np.round(only, 3), round(envelope, 3), hit)`
    },
    {
      id: 'capstone-reviews-2',
      title: 'Part 2: is it getting better?',
      instructions: `<p><code>r</code> has the column <code>est</code>: your best estimate for each review (<code>1</code> = complaint about the delivery): labels where they exist, otherwise the forecast of the model.</p>
<ol><li><code>M</code>: a DataFrame per <code>month</code>: <code>n</code>, <code>share</code> (mean of <code>est</code>), <code>low</code>, <code>high</code> (± 1.96 · √(share · (1 − share) / n)).</li><li>Draw <code>share</code> with its intervals (<code>errorbar</code>), y-axis from 0.</li><li><code>p_trend</code>: is there a trend? Logistic regression of <code>est</code> on the month number (1 to 6): <code>smf.logit("est ~ m", ...)</code>, the p-value of <code>m</code>. <code>p_without</code>: the same without June. How much does the answer depend on one month?</li><li><code>needed</code>: how many reviews <b>per month</b> would you need in order to find a decrease from 19% to 15% between two months with 80% power? (Formula as in Lesson 14.4, rounded up)</li><li><code>stars</code>: the mean number of stars for <code>est</code> = 1 and <code>est</code> = 0 (Series).</li><li><code>top3</code>: the three most frequent word triples (<code>CountVectorizer(ngram_range=(3, 3))</code>) among the reviews with <code>est</code> = 1.</li></ol>`,
      kind: 'nb',
      data: ['reviews'],
      setup: `import pandas as _p
from sklearn.feature_extraction.text import TfidfVectorizer as _TV
from sklearn.linear_model import LogisticRegression as _LR
from sklearn.pipeline import make_pipeline as _mp
r = _p.read_csv("data/reviews.csv"); _y = ((r.complaint == 1) & (r.topic == "delivery")).astype(int); _m = _mp(_TV(min_df=2, ngram_range=(1, 2)), _LR(max_iter=1000, C=10)).fit(r.text[:500], _y[:500])
r["est"] = _y.where(r.review <= 800, _m.predict(r.text)); r = r[["review", "month", "text", "stars", "est"]]`,
      cells: [`import numpy as np, pandas as pd, matplotlib.pyplot as plt
import statsmodels.formula.api as smf
from sklearn.feature_extraction.text import CountVectorizer
r.head(3)`, ``],
      goals: [
      { t: 'Per month', py: `g_ = r.groupby("month").est.agg(["size", "mean"]); assert near(M["share"].tolist(), g_["mean"].tolist()) and near(M["high"].iloc[0], g_["mean"].iloc[0] + 1.96 * np.sqrt(g_["mean"].iloc[0] * (1 - g_["mean"].iloc[0]) / g_["size"].iloc[0]), 1e-3) and len(figs) >= 1, "Six rows, one picture"` },
      { t: 'A trend?', py: `z_ = r.assign(m=r.month.str[-2:].astype(int)); assert near(p_trend, smf.logit("est ~ m", z_).fit(disp=0).pvalues["m"], 1e-3) and near(p_without, smf.logit("est ~ m", z_[z_.m < 6]).fit(disp=0).pvalues["m"], 1e-3), "<code>r[\\"month\\"].str[-2:].astype(int)</code>"` },
      { t: 'How many would it take?', py: `assert needed == int(np.ceil((1.96 + .8416) ** 2 * (.19 * .81 + .15 * .85) / .04 ** 2)), "(1.96 + 0.8416)² · (p₁q₁ + p₂q₂) / 0.04²"` },
      { t: 'What exactly?', py: `assert near(stars[1], r[r.est == 1].stars.mean()) and len(top3) == 3 and all(len(t.split()) == 3 for t in top3), "<code>pd.Series(X.sum(axis=0).A1, words).nlargest(3)</code>"` }
    ],
      hint: '<code>np.asarray(X.sum(axis=0)).ravel()</code>',
      solution: `# %%
import numpy as np, pandas as pd, matplotlib.pyplot as plt
import statsmodels.formula.api as smf
from sklearn.feature_extraction.text import CountVectorizer
# %%
M = r.groupby("month")["est"].agg(n="size", share="mean")
half = 1.96 * np.sqrt(M["share"] * (1 - M["share"]) / M["n"])
M["low"], M["high"] = M["share"] - half, M["share"] + half
fig, ax = plt.subplots(figsize=(6.5, 3))
ax.errorbar(M.index, M["share"], yerr=half, marker="o", capsize=4); ax.set_ylim(0); ax.set_ylabel("complaints about delivery")
z = r.assign(m=r["month"].str[-2:].astype(int))
p_trend, p_without = [smf.logit("est ~ m", t).fit(disp=0).pvalues["m"] for t in (z, z[z["m"] < 6])]
needed = int(np.ceil((1.96 + 0.8416) ** 2 * (0.19 * 0.81 + 0.15 * 0.85) / 0.04 ** 2))
stars = r.groupby("est")["stars"].mean()
cv = CountVectorizer(ngram_range=(3, 3))
X = cv.fit_transform(r.loc[r["est"] == 1, "text"])
top3 = pd.Series(np.asarray(X.sum(axis=0)).ravel(), cv.get_feature_names_out()).nlargest(3).index.tolist()
print(round(p_trend, 2), round(p_without, 2), needed, stars.round(2).to_dict(), top3)
M.round(3)`
    }
  ],
  quiz: [
    { q: 'Your classifier finds 90% of the cases. Why do you still correct the share?', options: ['Because 90% is too few to count', 'It makes systematic mistakes, which don\'t disappear with more texts', 'To make the number rounder', 'It isn\'t necessary'], answer: 1, explain: 'The labelled sample shows the direction of the mistake.' },
    { q: 'In another shop, the p-value of the trend is 0.6. What do you write?', options: ['"Nothing has changed"', '"We can\'t see a trend. Smaller changes would not be visible with this number of reviews"', '"It is getting worse"', '"The test failed"'], answer: 1, explain: 'Not seen isn\'t the same as not there.' },
    { q: 'One in five reviews complains about the delivery. Does one in five parcels go wrong?', options: ['Yes', 'No, only some customers write reviews, and the annoyed ones more often', 'Yes, if there are 2,000', 'Only in summer'], answer: 1, explain: 'Who is in the data, and who isn\'t?' }
  ],
  project:
  {
    id: 'capstone-reviews-p',
    title: 'Part 3: the report for Rosa',
    instructions: `<p>Rosa has two minutes. Use your numbers from parts 1 and 2.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The answer in two sentences', placeholder: 'What most, and is it getting better?', rows: 4 }, { label: 'How sure are we?', placeholder: 'Share with a range, how it was counted', rows: 4 }, { label: 'What exactly goes wrong with the delivery', placeholder: 'In the customers\' words', rows: 4 }, { label: 'What we can\'t say |', placeholder: '', rows: 4 }, { label: 'What should happen first, and how do we see whether it helps? |', placeholder: '', rows: 4 }],
    checklist: ['The first two sentences answer Rosa\'s two questions', 'The range and the way of counting are given', 'It says how much the trend depends on a single month', 'There is one concrete measure with a check'],
    model: `<p><b>The largest topic is the delivery: about one in five reviews complains about it. There are weak signs that it is getting better, but they rest on one good June.</b></p>
<p><b>How sure?</b> Between about 16 and 20% of all reviews. People labelled 800 reviews, a program the rest. We tested the program on 300 reviews and corrected its mistakes. The monthly values jump up and down: 22% in January, 14% in March, 21% in May, 13% in June. With June, a trend test says "probably falling", without June it says "nothing to see". I wouldn't build on it. For a decrease from 19 to 15% we would need about 1,400 reviews a month, and we get about 330.</p>
<p><b>What goes wrong:</b> boxes come days late, soil in the box, parcels left in the rain, incomplete orders. These reviews have fewer than two stars on average, the others around four.</p>
<p><b>What we can't say:</b> only those who are angry or delighted write reviews. One in five <b>reviews</b> doesn't mean one in five <b>parcels</b>.</p>
<p><b>First step:</b> an inner bag around each pot and a note "please don't leave in the rain" on the box, for a random half of the parcels in July. We count damage reports per 1,000 parcels in both halves. This is faster and more precise than waiting for reviews.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
