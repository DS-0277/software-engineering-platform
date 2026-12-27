window.LESSONS.push({
  id: 'sorting-reviews',
  title: 'Sorting reviews',
  summary: 'A text classifier you can explain.',
  sections: [
    {
      heading: 'Praise or complaint?',
      html: `
<p>Every month, hundreds of reviews arrive. Ida wants the complaints on the table first. Somebody has labelled 2,000 of them. With columns made of words, this is a normal classification, exactly like in Chapter 22.</p>
<div class="ds-slot" data-i="0"></div>
<p>99% sounds wonderful. Too wonderful?</p>
`,
      examples: [
        { caption: 'From text to a decision', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
r = pd.read_csv("data/reviews.csv")
m = make_pipeline(TfidfVectorizer(min_df=3, ngram_range=(1, 2)), LogisticRegression(max_iter=1000))
for name, k in [("always praise", DummyClassifier()), ("TF-IDF + logistic", m)]:
    print(f"{name:<18} {cross_val_score(k, r['text'], r['complaint'], cv=5).mean():.1%}")`, out: [{"k":"text","v":"always praise      61.7%\nTF-IDF + logistic  98.9%\n"}] }
      ]
    },
    {
      heading: 'Too similar',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Our practice reviews are put together from a small stock of sentences. So the model has seen almost every phrase before. Real reviews have typing errors, irony and new words; there, 85 to 92% is a good result for such a method. Whenever texts repeat themselves (forms, templates, quotes in replies), keep equal ones together.</p>
`,
      examples: [
        { caption: 'How many reviews are the same?', kind: 'cell', lang: 'python', code: `print("different texts:", r["text"].nunique(), "of", len(r))
from sklearn.model_selection import GroupKFold
g = cross_val_score(m, r["text"], r["complaint"], cv=GroupKFold(5), groups=r["text"])
print(f"same texts never on both sides: {g.mean():.1%}")`, out: [{"k":"text","v":"different texts: 1259 of 2000\nsame texts never on both sides: 98.7%\n"}] }
      ]
    },
    {
      heading: 'Looking inside',
      html: `
<p>The great advantage: each word has a weight. You can see <b>why</b> something was sorted.</p>
<div class="ds-slot" data-i="0"></div>
<p>Look at the word "of" among the complaints. It is only there because of sentences like "the roots of the fern". This is a <b>shortcut</b>, not a meaning, and it breaks as soon as people write differently.</p>
<p>And "rude" was never in the training data. For the model, the word doesn't exist. So texts age: new products, new problems, new words. Check regularly how many words of the new texts are unknown.</p>
`,
      examples: [
        { caption: 'The words with the largest weights', kind: 'cell', lang: 'python', code: `m.fit(r["text"], r["complaint"])
w = pd.Series(m[-1].coef_[0], m[0].get_feature_names_out()).sort_values()
print("praise:   ", ", ".join(w.head(8).index))
print("complaint:", ", ".join(w.tail(8).index[::-1]))
t = "The fern arrived healthy, but the driver was rude."
x = m[0].transform([t])
print(f"{t}  P = {m.predict_proba([t])[0, 1]:.2f}, 'rude' known: {'rude' in m[0].vocabulary_}")`, out: [{"k":"text","v":"praise:    happy, very happy, quick, was quick, you, thank, thank you, beautifully\ncomplaint: not, very disappointed, disappointed, never, never again, of, not good, parcel was\nThe fern arrived healthy, but the driver was rude.  P = 0.08, 'rude' known: False\n"}] }
      ]
    },
    {
      heading: 'Which mistakes are expensive?',
      html: `
<p>An overlooked complaint costs a customer. A praise on the complaints pile costs ten seconds. So choose the threshold as in Lesson 22.2, for example "at least 98% of the complaints found", and read whatever lies in between yourself.</p>
`,
      tip: 'Always read the 20 mistakes with the greatest certainty. Half of them are usually wrong <b>labels</b>, not wrong forecasts.'
    }
  ],
  exercises: [
    {
      id: 'sorting-reviews-1',
      title: 'Praise or complaint?',
      instructions: `<p><code>mails</code> has 600 short messages from customers. Columns <code>text</code>, <code>complaint</code>, <code>week</code> (1 to 12). In week 9, a new product appeared.</p>
<ol><li><code>m</code>: <code>make_pipeline(TfidfVectorizer(min_df=2), LogisticRegression(max_iter=1000, C=5))</code>, trained on weeks 1 to 8.</li><li><code>acc</code>: a Series: accuracy per week for weeks 9 to 12.</li><li><code>unknown</code>: a Series for weeks 1 to 12: the share of the words (tokens of the vectorizer's analyzer) that aren't in the vocabulary of <code>m</code>.</li><li><code>surprise</code>: the most frequent word in weeks 9 to 12 that isn't in the vocabulary.</li><li><code>m2</code>: the same pipeline, trained on weeks 1 to 10. <code>acc2</code>: its accuracy for weeks 11 and 12 together, <code>acc1</code>: the one of <code>m</code> for the same two weeks.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2621)
_g = ["the pot is lovely", "quick delivery", "my basil grows well", "great help from the team", "very happy with the soil"]; _b = ["the pot was broken", "late delivery", "my basil is dead", "no answer from the team", "the soil smells bad"]
_g2 = ["the smartlamp shines brightly", "the smartlamp was easy to pair", "love the smartlamp"]; _b2 = ["the smartlamp flickers", "cannot pair the smartlamp", "the smartlamp overheats"]
_L = []
for _w in range(1, 13):
    for _i in range(50):
        _y = int(_r.random() < .45); _new = _w >= 9 and _r.random() < .55
        _s = str(_r.choice((_b2 if _y else _g2) if _new else (_b if _y else _g))); _t2 = str(_r.choice(_b if _y else _g)) if not _new and _r.random() < .5 else ""
        _L.append((_w, (_s + ". " + _t2).strip(), _y))
mails = _p.DataFrame(_L, columns=["week", "text", "complaint"])`,
      cells: [`import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
mails.sample(4, random_state=1)`, ``],
      goals: [
      { t: 'Trained on eight weeks', py: `assert "smartlamp" not in m[0].vocabulary_ and near(acc[9], m.score(mails[mails.week == 9].text, mails[mails.week == 9].complaint)) and len(acc) == 4, "Only <code>week &lt;= 8</code>"` },
      { t: 'Unknown words', py: `a_ = m[0].build_analyzer(); q_ = lambda k: [t in m[0].vocabulary_ for s in mails[mails.week == k].text for t in a_(s)]; assert len(unknown) == 12 and near(unknown[10], 1 - sum(q_(10)) / len(q_(10))) and near(unknown[1], 1 - sum(q_(1)) / len(q_(1))), "<code>m[0].build_analyzer()</code> takes a text apart"` },
      { t: 'The surprise', py: `assert surprise == "smartlamp", "Count the unknown words of weeks 9 to 12"` },
      { t: 'Learning again helps', py: `u_ = mails[mails.week >= 11]; assert near(acc2, m2.score(u_.text, u_.complaint)) and near(acc1, m.score(u_.text, u_.complaint)) and acc2 > acc1 + .1, "Trained on weeks 1 to 10, tested on 11 and 12"` }
    ],
      hint: '<code>collections.Counter(w for t in ... for w in analyze(t) if w not in m[0].vocabulary_).most_common(1)</code>',
      solution: `# %%
import pandas as pd
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
# %%
def train(d):
    return make_pipeline(TfidfVectorizer(min_df=2), LogisticRegression(max_iter=1000, C=5)).fit(d["text"], d["complaint"])
def score(model, d):
    return model.score(d["text"], d["complaint"])

m = train(mails[mails["week"] <= 8])
acc = pd.Series({k: score(m, mails[mails["week"] == k]) for k in range(9, 13)})
analyze, known = m[0].build_analyzer(), m[0].vocabulary_
def words(d):
    return [w for t in d["text"] for w in analyze(t)]
unknown = pd.Series({k: pd.Series(words(d)).map(lambda w: w not in known).mean() for k, d in mails.groupby("week")})
surprise = Counter(w for w in words(mails[mails["week"] >= 9]) if w not in known).most_common(1)[0][0]
late = mails[mails["week"] >= 11]
m2 = train(mails[mails["week"] <= 10])
acc1, acc2 = score(m, late), score(m2, late)
print(acc.round(2).to_dict(), surprise, round(acc1, 2), round(acc2, 2))
unknown.round(2).to_dict()`
    },
    {
      id: 'sorting-reviews-2',
      title: 'Irony',
      instructions: `<p>"Great, my basil only took a day to die. Thank you!" The model says: praise, 97%. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, the model knows best', why: 'This is obviously a complaint.' },
      { text: 'Accept that a bag of words doesn\'t understand irony, and use further signals such as the stars', why: 'Yes. One star and "great" is a good reason for a look by a person.' },
      { text: 'Remove the word "great"', why: 'Then it misses a lot of real praise.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Your text model reaches 99%. What do you check first?', options: ['Whether it can be made faster', 'Whether equal or almost equal texts are in training and test', 'Whether 100% is possible', 'The font'], answer: 1, explain: 'Templates and copies make the test too easy.' },
    { q: 'What happens to a word that never occurred in training?', options: ['The model guesses its meaning', 'It is ignored', 'It causes an error', 'It counts as a complaint'], answer: 1, explain: 'So the share of unknown words is a good warning light.' },
    { q: 'What is the advantage of TF-IDF with logistic regression?', options: ['It understands irony', 'Each word has a weight, so you can give a reason for each decision', 'It needs no labels', 'It is always the best'], answer: 1, explain: 'Simple, fast, explainable.' }
  ],
  project:
  {
    id: 'sorting-reviews-p',
    title: 'The complaints desk',
    instructions: `<p>Build the sorting for Ida: complaints first, with a threshold and a reason.</p>
<ol><li><code>train</code>, <code>test</code>: 1,400 / 600 rows, by month: training = months up to <code>2026-04</code>, test = from <code>2026-05</code> on. (Use what the split gives.)</li><li><code>m</code>: TF-IDF (<code>min_df=3</code>, <code>ngram_range=(1, 2)</code>, <code>stop_words=small</code>) + <code>LogisticRegression(max_iter=1000)</code>. <code>small</code> is a short list in the first cell: words that must never be a reason. "not" isn't in it.</li><li><code>p</code>: P(complaint) for <code>test</code>. <code>cut</code>: the largest threshold in steps of 0.01 at which at least 98% of the complaints <b>in the training data</b> are found (use <code>cross_val_predict</code> with 5 folds for this).</li><li><code>desk</code>: a dictionary for <code>test</code>: <code>found</code> (share of the complaints with p ≥ cut), <code>to_read</code> (share of all reviews on the pile), <code>useless</code> (share of praise on the pile).</li><li><code>why(text)</code>: a list of the 3 words or pairs of the text with the largest contribution (TF-IDF value × weight), largest first.</li><li><code>odd</code>: the three rows of <code>test</code> with the largest contradiction to the stars: p high and 4 or 5 stars, or p low and 1 to 3 stars (sort by |p − (stars ≤ 3)|).</li></ol>`,
    kind: 'nb',
    data: ['reviews'],
    cells: [`import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_predict
from sklearn.pipeline import make_pipeline
r = pd.read_csv("data/reviews.csv")
small = ["the", "of", "and", "a", "an", "my", "is", "was", "were", "in", "on", "to", "for", "me", "it"]`, ``],
    goals: [
    { t: 'Split by time', py: `assert train.month.max() == "2026-04" and test.month.min() == "2026-05" and len(train) + len(test) == 2000, "<code>r[\\"month\\"] &lt;= \\"2026-04\\"</code>"` },
    { t: 'The threshold', py: `q_ = cross_val_predict(m, train.text, train.complaint, cv=5, method="predict_proba")[:, 1]; k_ = train.complaint.to_numpy() == 1; assert (q_[k_] >= cut).mean() >= .98 > (q_[k_] >= cut + .01).mean(), "Go down from 0.99 until 98% are found"` },
    { t: 'The desk', py: `c_ = test.complaint == 1; assert near(p, m.predict_proba(test.text)[:, 1]) and near(desk["found"], (p[c_.to_numpy()] >= cut).mean()) and near(desk["to_read"], (p >= cut).mean()) and near(desk["useless"], (test.complaint[p >= cut] == 0).mean()), "Everything calculated on <code>test</code>"` },
    { t: 'The reason', py: `assert "rotten" in " ".join(why("The roots of the basil were rotten, but delivery was quick")) and len(why("The box came four days late")) == 3 and len(odd) == 3, "<code>x = m[0].transform([text])</code>, then <code>x.multiply(m[-1].coef_[0])</code>"` }
  ],
    hint: '<code>pd.Series(m[0].transform([text]).toarray()[0] * m[-1].coef_[0], m[0].get_feature_names_out()).nlargest(3)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_predict
from sklearn.pipeline import make_pipeline
r = pd.read_csv("data/reviews.csv")
small = ["the", "of", "and", "a", "an", "my", "is", "was", "were", "in", "on", "to", "for", "me", "it"]
# %%
early = r["month"] <= "2026-04"
train, test = r[early], r[~early]
m = make_pipeline(TfidfVectorizer(min_df=3, ngram_range=(1, 2), stop_words=small), LogisticRegression(max_iter=1000))
cv_p = cross_val_predict(m, train["text"], train["complaint"], cv=5, method="predict_proba")[:, 1]
is_bad = train["complaint"].to_numpy() == 1
cut = max(c for c in np.arange(0.01, 1, 0.01).round(2) if (cv_p[is_bad] >= c).mean() >= 0.98)
m.fit(train["text"], train["complaint"])
p = m.predict_proba(test["text"])[:, 1]
pile, bad = p >= cut, test["complaint"].to_numpy() == 1
desk = {"found": pile[bad].mean(), "to_read": pile.mean(), "useless": 1 - bad[pile].mean()}
def why(text):
    x = m[0].transform([text]).toarray()[0] * m[-1].coef_[0]
    return pd.Series(x, m[0].get_feature_names_out()).nlargest(3).index.tolist()

gap = (p - (test["stars"] <= 3)).abs()
odd = test.assign(p=p).loc[gap.nlargest(3).index]
print(cut, {k: round(float(v), 3) for k, v in desk.items()}, why("The roots of the basil were rotten, but delivery was quick"))
odd[["text", "stars", "p"]]`
  }
});
