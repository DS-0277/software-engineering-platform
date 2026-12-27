window.LESSONS.push({
  id: 'topic-models',
  title: 'Themes in a pile of text',
  summary: 'Topic models, and naming topics carefully.',
  sections: [
    {
      heading: 'Without labels',
      html: `
<p>Nobody has labelled the 2,000 comments, and nobody wants to read them all. A <b>topic model</b> looks for groups of words that often occur together. It answers two questions at once:</p>
<ul><li>Which words belong to a topic?</li><li>How much of each topic is in a text? (A text may contain several.)</li></ul>
<p>A simple and good method for short texts: <b>NMF</b> (non-negative matrix factorisation) on TF-IDF. It splits the table texts × words into texts × topics and topics × words, without negative numbers: a text is a <b>sum</b> of topics.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Five topics', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import TfidfVectorizer
r = pd.read_csv("data/reviews.csv")
tv = TfidfVectorizer(min_df=5, stop_words="english")
X = tv.fit_transform(r["text"])
words = tv.get_feature_names_out()
nmf = NMF(5, random_state=0, max_iter=500)
D = nmf.fit_transform(X)                                   # texts x topics
for k, c in enumerate(nmf.components_):
    print(k, ", ".join(words[c.argsort()[::-1][:7]]))`, out: [{"k":"text","v":"0 green, lush, order, plant, leaves, highly, recommended\n1 box, came, day, early, late, days, soil\n2 delivery, quick, money, rain, left, good, value\n3 great, gave, rosa, advice, care, packed, thank\n4 arrived, healthy, strong, packed, safely, time, happy\n"}] }
      ]
    },
    {
      heading: 'The computer finds words, people find names',
      html: `
<p>Topic 1 is about boxes, days and soil. "Delivery problems"? Then have a look at the texts themselves before you write the name on a slide:</p>
<div class="ds-slot" data-i="0"></div>
<p>In topic 1, "came a day early" and "came four days late" stand side by side: the words are almost the same. The topic is "<b>when and how the box came</b>", not "late". A topic says what a text is <b>about</b>, not whether it is good or bad.</p>
`,
      examples: [
        { caption: 'Three texts per topic', kind: 'cell', lang: 'python', code: `for k in [1, 3]:
    print(f"topic {k}")
    for t in r["text"].iloc[D[:, k].argsort()[::-1][:150:50]]: print("   ", t)`, out: [{"k":"text","v":"topic 1\n    The box came a day early.\n    The box came four days late. Very disappointed.\n    The box came four days late and nobody answered my email.\ntopic 3\n    Rosa gave me great advice and everything was packed with great care.\n    Rosa gave me great advice, but not worth the money. Very happy.\n    The lavender arrived healthy and strong and Rosa gave me great advice. Will order again.\n"}] }
      ]
    },
    {
      heading: 'How many topics?',
      html: `
<p>There is no right number. Try several, and ask: can a person give each one a name? Do two people choose the same one? Is a topic missing that matters for the decision? Too few topics mix things, too many split one matter over three groups.</p>
`
    },
    {
      heading: 'Limits',
      html: `
<ul><li>Topics depend on the random start and on the settings. Repeat, and only keep those that return.</li><li>Frequent polite phrases ("thank you", "will order again") like to form their own topic. Put them on the list of words to be left out.</li><li>Whoever publishes "38% of the customers talk about X" should check with labelled examples (next lessons), not count topics.</li></ul>
`,
      tip: 'Use topics to get an overview and to write the instructions for real labels. As a measurement, they are too soft.'
    }
  ],
  exercises: [
    {
      id: 'topic-models-1',
      title: '2,000 comments',
      instructions: `<p>Improve the overview, and check it with the column <code>topic</code> (written by people), which you would normally not have.</p>
<ol><li><code>polite</code>: a list of words to leave out: English stop words (<code>ENGLISH_STOP_WORDS</code>) plus the polite phrases: <code>thank</code>, <code>highly</code>, <code>recommended</code>, <code>order</code>, <code>happy</code>, <code>disappointed</code>, <code>money</code>, <code>want</code>, <code>good</code>.</li><li><code>X</code>: TF-IDF with <code>min_df=5</code>, these stop words. <code>topics(k, seed)</code>: NMF with k topics (<code>init="random"</code>, <code>max_iter=800</code>), returns the matrix texts × topics.</li><li><code>main</code>: for k = 6, seed 0: the strongest topic per text (<code>argmax</code>).</li><li><code>pure</code>: put each topic on the most frequent true <code>topic</code> of its texts. Which share of all texts is then right?</li><li><code>stable</code>: the mean adjusted Rand index between <code>main</code> and the main topics for the seeds 1, 2, 3.</li><li><code>guess</code>: the same as <code>pure</code> if you put everything on the most frequent true topic.</li></ol>`,
      kind: 'nb',
      data: ['reviews'],
      cells: [`import numpy as np, pandas as pd
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.metrics import adjusted_rand_score
r = pd.read_csv("data/reviews.csv")`, ``],
      goals: [
      { t: 'Left out', py: `assert {"thank", "the", "order"} <= set(polite) and X.shape[0] == 2000 and X.shape[1] < 95, "<code>list(ENGLISH_STOP_WORDS) + [...]</code>, <code>stop_words=polite</code>"` },
      { t: 'Six topics', py: `assert len(main) == 2000 and set(np.unique(main)) <= set(range(6)) and (main == topics(6, 0).argmax(1)).mean() > .99, "<code>topics(6, 0).argmax(axis=1)</code>"` },
      { t: 'How pure are they?', py: `c_ = pd.crosstab(main, r.topic); assert near(pure, c_.max(axis=1).sum() / 2000) and near(guess, r.topic.value_counts(normalize=True).max()) and pure > guess, "<code>pd.crosstab(main, r[\\"topic\\"]).max(axis=1).sum() / len(r)</code>"` },
      { t: 'How stable?', py: `assert near(stable, np.mean([adjusted_rand_score(main, topics(6, s).argmax(1)) for s in [1, 2, 3]]), .02) and stable < 1, "<code>adjusted_rand_score(a, b)</code>"` }
    ],
      hint: '<code>NMF(k, init="random", random_state=seed, max_iter=800).fit_transform(X)</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.metrics import adjusted_rand_score
r = pd.read_csv("data/reviews.csv")
# %%
polite = list(ENGLISH_STOP_WORDS) + ["thank", "highly", "recommended", "order", "happy", "disappointed", "money", "want", "good"]
tv = TfidfVectorizer(min_df=5, stop_words=polite)
X = tv.fit_transform(r["text"])
def topics(k, seed):
    return NMF(k, init="random", random_state=seed, max_iter=800).fit_transform(X)

main = topics(6, 0).argmax(axis=1)
pure = pd.crosstab(main, r["topic"]).max(axis=1).sum() / len(r)
guess = r["topic"].value_counts(normalize=True).max()
stable = np.mean([adjusted_rand_score(main, topics(6, s).argmax(axis=1)) for s in [1, 2, 3]])
X.shape, round(pure, 2), round(guess, 2), round(stable, 2)`
    },
    {
      id: 'topic-models-2',
      title: 'A name for topic 4',
      instructions: `<p>The strongest words: "waiting, half, order, answered, email". A colleague writes "Customers hate our service" on the slide. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A model has no topics', why: 'It does, but only as lists of words.' },
      { text: 'Good and short', why: 'The words don\'t say "hate", and nobody read the texts.' },
      { text: '"Let us read 20 texts of this topic first, and then choose a sober name"', why: 'Yes. For example "waiting for goods or answers".' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a topic model give you?', options: ['Names of topics', 'Groups of words, and how much of each group is in every text', 'Praise and complaints', 'Correct shares of all topics'], answer: 1, explain: 'You have to find the names yourself.' },
    { q: '"came a day early" and "came four days late" land in the same topic. Is this a mistake?', options: ['Yes, the model is broken', 'No, both are about the arrival. A topic doesn\'t say whether it was good', 'Yes, there are too few topics', 'No, both are complaints'], answer: 1, explain: 'For good or bad, you need another model.' },
    { q: 'What do you do before you publish a name for a topic?', options: ['Take the first word', 'Read a number of texts from it', 'Increase the number of topics', 'Ask for the p-value'], answer: 1, explain: 'Words alone mislead.' }
  ],
  project:
  {
    id: 'topic-models-p',
    title: 'Themes only among the complaints',
    instructions: `<p>Ida wants to know what the 767 complaints are about. The praise only disturbs here.</p>
<ol><li><code>bad</code>: only the complaints (<code>complaint == 1</code>), new index.</li><li><code>T</code>: a dictionary for k = 3 to 7: the "pure" value (as in the lab) for NMF (<code>random_state=0</code>, <code>max_iter=800</code>) on TF-IDF (<code>min_df=3</code>, English stop words).</li><li><code>k</code>: your choice. <code>names</code>: a dictionary topic number to name (after you have read words and texts).</li><li><code>size</code>: the share of the complaints per topic name (by the strongest topic).</li><li><code>truth</code>: the shares of the real column <code>topic</code> among the complaints. <code>gap</code>: in how many percent of the complaints would you have counted the wrong topic if you put each topic on its most frequent true one? (1 − pure for your <code>k</code>)</li><li><code>report</code>: three sentences for Ida, with a warning about how exact this is.</li></ol>`,
    kind: 'nb',
    data: ['reviews'],
    cells: [`import numpy as np, pandas as pd
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import TfidfVectorizer
r = pd.read_csv("data/reviews.csv")`, ``, `report = ""`],
    goals: [
    { t: 'Only complaints', py: `assert len(bad) == (r.complaint == 1).sum() and set(T) == {3, 4, 5, 6, 7} and all(.4 < v <= 1 for v in T.values()), "<code>r[r[\\"complaint\\"] == 1].reset_index(drop=True)</code>"` },
    { t: 'Names', py: `assert len(names) == k and all(len(v) > 3 for v in names.values()) and near(size.sum(), 1), "One name for each of the k topics"` },
    { t: 'Compared with the truth', py: `assert near(truth["delivery"], (bad.topic == "delivery").mean()) and near(gap, 1 - T[k]), "<code>bad[\\"topic\\"].value_counts(normalize=True)</code>"` },
    { t: 'A careful report', py: `assert len(report) > 150, "What is the largest theme? How sure are you?"` }
  ],
    hint: 'Two topics may get the same name. Then <code>size</code> adds them up (<code>groupby</code>).',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import TfidfVectorizer
r = pd.read_csv("data/reviews.csv")
# %%
bad = r[r["complaint"] == 1].reset_index(drop=True)
tv = TfidfVectorizer(min_df=3, stop_words="english")
X = tv.fit_transform(bad["text"])
w = tv.get_feature_names_out()
def fit(k):
    m = NMF(k, random_state=0, max_iter=800)
    return m.fit_transform(X).argmax(axis=1), m
def purity(main):
    return pd.crosstab(main, bad["topic"]).max(axis=1).sum() / len(bad)

T = {k: purity(fit(k)[0]) for k in range(3, 8)}
print({a: round(b, 2) for a, b in T.items()})
k = 6
main, m = fit(k)
for i, c in enumerate(m.components_):
    print(i, ", ".join(w[c.argsort()[::-1][:6]]), "|", bad["topic"][main == i].value_counts().head(2).to_dict())
# %%
names = {i: "mostly " + bad["topic"][main == i].mode()[0] for i in range(k)}
size = pd.Series(main).map(names).value_counts(normalize=True)
truth = bad["topic"].value_counts(normalize=True)
gap = 1 - T[k]
print(size.round(2).to_dict(), truth.round(2).to_dict(), round(gap, 2))
# %%
report = f"The largest theme among the {len(bad)} complaints is the delivery: late, crushed, incomplete. After that come sick or small plants. These numbers are rough, because the computer puts about {gap:.0%} of the texts on the wrong pile, so please don't compare months with it. For exact shares, two people should label 200 complaints."`
  }
});
