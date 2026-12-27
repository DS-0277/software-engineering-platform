window.LESSONS.push({
  id: 'words-to-columns',
  title: 'From words to columns',
  summary: 'Tokens, counts and TF-IDF.',
  sections: [
    {
      heading: 'A model can\'t read',
      html: `
<p>A model needs numbers. So you take a text apart into small pieces (<b>tokens</b>), usually words, and count them. Each different word becomes a column, each text a row. The order is lost: a <b>bag of words</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>fit</code> learns the vocabulary, <code>transform</code> counts. Words that are missing from the vocabulary are ignored later. As always: <code>fit</code> only on the training data.</p>
`,
      examples: [
        { caption: 'Three reviews, a few columns', kind: 'cell', lang: 'python', code: `import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
texts = ["The fern arrived healthy.", "The fern had brown leaves, not healthy!", "Late, late, late."]
cv = CountVectorizer()
X = cv.fit_transform(texts)
print(pd.DataFrame(X.toarray(), columns=cv.get_feature_names_out()).to_string())`, out: [{"k":"text","v":"   arrived  brown  fern  had  healthy  late  leaves  not  the\n0        1      0     1    0        1     0       0    0    1\n1        0      1     1    1        1     0       1    1    1\n2        0      0     0    0        0     3       0    0    0\n"}] }
      ]
    },
    {
      heading: 'What to do with "the"?',
      html: `
<p>"the" is in almost every text and says nothing. "rotten" is rare and says a lot. <b>TF-IDF</b> weighs: how often is the word in this text (term frequency) times how rare it is in all texts (inverse document frequency). At the end, each row is scaled to length 1, so that long texts don't count more.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Which words are special?', kind: 'cell', lang: 'python', code: `import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
r = pd.read_csv("data/reviews.csv")
tv = TfidfVectorizer(min_df=3).fit(r["text"])
idf = pd.Series(tv.idf_, tv.get_feature_names_out()).sort_values()
print("everywhere:", idf.head(5).round(1).to_dict())
print("rare:      ", idf.tail(5).round(1).to_dict())
x = pd.Series(tv.transform(["The fern had rotten roots"]).toarray()[0], tv.get_feature_names_out())
print(x[x > 0].sort_values(ascending=False).round(2).to_dict())`, out: [{"k":"text","v":"everywhere: {'the': 1.3, 'and': 1.8, 'my': 2.4, 'was': 2.4, 'very': 2.7}\nrare:       {'rotten': 4.6, 'roots': 4.6, 'refund': 4.8, 'weeks': 4.8, 'took': 4.8}\n{'roots': 0.51, 'rotten': 0.51, 'had': 0.5, 'fern': 0.45, 'the': 0.15}\n"}] }
      ]
    },
    {
      heading: 'Small decisions with large effects',
      html: `
<div class="tbl"><table><tr><th>decision</th><th>helps</th><th>danger</th></tr><tr><td>lower case</td><td>"Fern" = "fern"</td><td>names and "US" / "us"</td></tr><tr><td>leave out frequent words (<code>stop_words</code>)</td><td>fewer columns</td><td><b>"not"</b> disappears too!</td></tr><tr><td>word pairs (<code>ngram_range=(1, 2)</code>)</td><td>"not good" becomes one column</td><td>many more columns</td></tr><tr><td><code>min_df=3</code></td><td>typing errors disappear</td><td>rare but important words disappear</td></tr><tr><td>cut off endings ("leaves", "leaf")</td><td>fewer variants</td><td>sometimes different words fall together</td></tr></table></div>
<p>Most cells of this table are 0. So it is stored as a <b>sparse</b> matrix, which only remembers the others. Only call <code>.toarray()</code> for small tables.</p>
`
    },
    {
      heading: 'And the meaning?',
      html: `
<p>For a bag of words, "great" and "wonderful" are as different as "great" and "fern". <b>Embeddings</b> turn texts into lists of numbers in which similar meanings lie close together. They come out of large language models; more about them in the Machine Learning course. For sorting short texts with a few hundred examples, TF-IDF with a linear model often remains amazingly good, and you can explain it.</p>
`,
      tip: 'Before you count: read 50 texts. Really. You will notice signatures, copied text, other languages and jokes that no table shows.'
    }
  ],
  exercises: [
    {
      id: 'words-to-columns-1',
      title: 'Count it yourself',
      instructions: `<p><code>docs</code> is a list with six short reviews.</p>
<ol><li><code>tokens(text)</code>: a list of the words in lower case, without punctuation: <code>re.findall(r"[a-z']+", text.lower())</code>.</li><li><code>C</code>: a DataFrame: one row per text, one column per word (alphabetical), values = how often.</li><li><code>idf</code>: a Series per word: ln((1 + n) / (1 + df)) + 1, with n = number of texts and df = number of texts that contain the word. (This is how scikit-learn does it.)</li><li><code>T</code>: <code>C * idf</code>, each row divided by its length (√ of the sum of squares).</li><li><code>top</code>: a list: for each text, the word with the highest value in <code>T</code>.</li><li><code>bad</code>: check: which of the texts contain a "not"? (list of the row numbers)</li></ol>`,
      kind: 'nb',
      setup: `docs = ["The fern is lovely, lovely!", "The box was late.", "Not good: the fern was dry.", "Good soil, good price.", "The box was not late", "Dry soil and a dry fern"]`,
      cells: [`import re
import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
docs`, ``],
      goals: [
      { t: 'Taking texts apart', py: `assert tokens("Don't STOP, 3 ferns!") == ["don't", "stop", "ferns"], "<code>re.findall(r\\"[a-z']+\\", text.lower())</code>"` },
      { t: 'The table', py: `assert C.shape == (6, len({w for t in docs for w in tokens(t)})) and C.loc[0, "lovely"] == 2 and C.loc[5, "dry"] == 2 and list(C.columns) == sorted(C.columns), "<code>pd.DataFrame([Counter(tokens(t)) for t in docs]).fillna(0)</code>"` },
      { t: 'TF-IDF', py: `v_ = TfidfVectorizer(token_pattern=r"[a-z']+"); M_ = pd.DataFrame(v_.fit_transform(docs).toarray(), columns=v_.get_feature_names_out()); assert near(idf["the"], np.log(7 / 5) + 1) and near(T[M_.columns].to_numpy(), M_.to_numpy(), 1e-6), "df: <code>(C &gt; 0).sum()</code>"` },
      { t: 'What is special?', py: `assert list(top) == T.idxmax(axis=1).tolist() and list(bad) == [2, 4], "<code>T.idxmax(axis=1)</code>, <code>C.index[C[\\"not\\"] &gt; 0]</code>"` }
    ],
      hint: '<code>T.div(np.sqrt((T ** 2).sum(axis=1)), axis=0)</code>',
      solution: `# %%
import re
import numpy as np, pandas as pd
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
# %%
def tokens(text):
    return re.findall(r"[a-z']+", text.lower())

C = pd.DataFrame([Counter(tokens(t)) for t in docs]).fillna(0).astype(int).sort_index(axis=1)
df = (C > 0).sum()
idf = np.log((1 + len(docs)) / (1 + df)) + 1
T = C * idf
T = T.div(np.sqrt((T ** 2).sum(axis=1)), axis=0)
top = T.idxmax(axis=1).tolist()
bad = C.index[C["not"] > 0].tolist()
print(top, bad)
T.round(2)`
    },
    {
      id: 'words-to-columns-2',
      title: 'The missing "not"',
      instructions: `<p>You remove all frequent words with <code>stop_words="english"</code>. Which two reviews can no longer be told apart?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"late" and "early"', why: 'Both stay.' },
      { text: '"good plant" and "bad plant"', why: '"good" and "bad" stay.' },
      { text: '"not good" and "good"', why: 'Yes. "not" is on the list of frequent words. Better: keep it, and add word pairs.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What gets lost in a bag of words?', options: ['The number of words', 'The order of the words', 'The rare words', 'The length of the text'], answer: 1, explain: '"not good, very late" and "good, not very late" become the same.' },
    { q: 'When does a word get a high TF-IDF value?', options: ['If it is in all texts', 'If it is frequent in this text, but in few others', 'If it is long', 'If it comes first'], answer: 1, explain: 'Frequent here, rare elsewhere.' },
    { q: 'Why shouldn\'t you call <code>.toarray()</code> on a large text table?', options: ['It changes the values', 'Almost all cells are 0, and the full table would fill the memory', 'It sorts the words', 'It is forbidden'], answer: 1, explain: 'Sparse matrices only store the other values.' }
  ],
  project:
  {
    id: 'words-to-columns-p',
    title: 'Words of the complaints',
    instructions: `<p>Which words separate complaints from praise? Without a model, just by counting.</p>
<ol><li><code>C</code>: a <code>CountVectorizer(binary=True, min_df=20)</code> on <code>text</code>, as a DataFrame with the words as columns.</li><li><code>W</code>: a DataFrame per word: <code>bad</code> = share of the complaints that contain the word, <code>good</code> = the same for the others.</li><li><code>lift</code>: <code>W</code> with a new column <code>log</code>: log2((bad + 0.005) / (good + 0.005)), sorted from the highest to the lowest. (The 0.005 protects against 0.)</li><li><code>both</code>: the words that are in at least 5% of both groups <b>and</b> have |log| < 0.3: they say nothing.</li><li><code>pairs</code>: the 8 word pairs (<code>ngram_range=(2, 2)</code>, <code>binary=True</code>, <code>min_df=20</code>) with the largest difference <code>bad − good</code>.</li><li><code>for_ida</code>: three sentences: what do people complain about?</li></ol>`,
    kind: 'nb',
    data: ['reviews'],
    cells: [`import numpy as np, pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
r = pd.read_csv("data/reviews.csv")
r[["text", "stars", "complaint"]].sample(4, random_state=3)`, ``, `for_ida = ""`],
    goals: [
    { t: 'The columns', py: `assert C.shape[0] == 2000 and C.to_numpy().max() == 1 and "late" in C and C["late"].sum() == r.text.str.lower().str.contains(r"\\blate\\b").sum(), "<code>pd.DataFrame(cv.fit_transform(r[\\"text\\"]).toarray(), columns=cv.get_feature_names_out())</code>"` },
    { t: 'Two shares', py: `b_ = r.complaint == 1; assert near(W.loc["late", "bad"], C.loc[b_.to_numpy(), "late"].mean()) and near(W.loc["the", "good"], C.loc[~b_.to_numpy(), "the"].mean()), "<code>C[r[\\"complaint\\"] == 1].mean()</code>"` },
    { t: 'Which ones separate?', py: `assert near(lift["log"].iloc[0], np.log2((lift["bad"].iloc[0] + .005) / (lift["good"].iloc[0] + .005))) and lift["log"].is_monotonic_decreasing and set(both) == set(lift[(lift.bad >= .05) & (lift.good >= .05) & (lift["log"].abs() < .3)].index), "<code>np.log2(...)</code>, then <code>sort_values(ascending=False)</code>"` },
    { t: 'Pairs, and a summary', py: `assert len(pairs) == 8 and all(" " in p for p in pairs) and len(for_ida) > 120, "<code>ngram_range=(2, 2)</code>"` }
  ],
    hint: 'Write a function <code>shares(cv)</code> that returns <code>W</code> for a vectorizer.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
r = pd.read_csv("data/reviews.csv")
bad = r["complaint"] == 1
# %%
def shares(cv):
    C = pd.DataFrame(cv.fit_transform(r["text"]).toarray(), columns=cv.get_feature_names_out())
    return C, pd.DataFrame({"bad": C[bad].mean(), "good": C[~bad].mean()})

C, W = shares(CountVectorizer(binary=True, min_df=20))
lift = W.assign(log=np.log2((W["bad"] + 0.005) / (W["good"] + 0.005))).sort_values("log", ascending=False)
both = lift[(lift["bad"] >= 0.05) & (lift["good"] >= 0.05) & (lift["log"].abs() < 0.3)].index.tolist()
P = shares(CountVectorizer(binary=True, min_df=20, ngram_range=(2, 2)))[1]
pairs = (P["bad"] - P["good"]).nlargest(8).index.tolist()
print(lift.head(6).index.tolist(), lift.tail(6).index.tolist())
print(both, pairs)
# %%
for_ida = "Most complaints are about the delivery: boxes that come days late, crushed parcels, soil in the box, and things left in the rain. The second group is about plants with brown leaves, rotten roots or flies. In service, people wait for answers and refunds."`
  }
});
