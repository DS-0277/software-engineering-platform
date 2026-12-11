window.LESSONS.push({
  id: 'capstone-search',
  title: 'Capstone 6: A Mini Search Engine',
  summary: 'Build the core of a search engine over a folder of documents: tokenizing and normalising text, an inverted index, TF-IDF ranking, AND and phrase queries, highlighted snippets, and saving the index to disk.',
  sections: [
    {
      heading: 'How search engines find things fast',
      html: `
        <p>Searching by reading every document for every query is far too slow once there are thousands of documents. Search engines do the hard work <b>once</b>, up front: they build an <b>inverted index</b>, a dict from each word to the documents (and positions) where it appears, like the index at the back of a book. A query then only looks up a few words.</p>
        <p>The pipeline: <b>tokenize</b> each document (lower-case words, accents removed, common words dropped), <b>index</b> the tokens, then at query time <b>look up</b>, <b>rank</b> and <b>show snippets</b>. This capstone reuses text processing, Counter, defaultdict, math, files and JSON from earlier chapters. Try the index explorer below.</p>`,
      examples: []
    },
    {
      heading: 'Step 1: Tokenize',
      html: `
        <p>Both documents and queries go through the <b>same</b> tokenizer, so that "Running", "running" and "RUNNING" all match. Ours lower-cases with <code>casefold</code>, strips accents, keeps runs of letters and digits, and drops <b>stop words</b> (the, a, of...) that appear everywhere and carry no meaning.</p>`,
      examples: [
        {
          code: py`import re, unicodedata

STOP = {"a", "an", "and", "the", "of", "to", "in", "is", "it", "on", "for"}

def tokenize(text):
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch)).casefold()
    return [w for w in re.findall(r"[a-z0-9]+", text) if w not in STOP]

print(tokenize("The Café on the Corner: Best Crème Brûlée in Town!"))
print(tokenize("Python 3.13 is out"))`
        }
      ]
    },
    {
      heading: 'Step 2: The inverted index',
      html: `
        <p>For each word, store which documents contain it and at which <b>positions</b>. Positions let us answer phrase queries later ("ice cream" means "cream" right after "ice"). A <code>defaultdict(dict)</code> of lists does it in a few lines.</p>`,
      examples: [
        {
          code: py`from collections import defaultdict
import re

def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())

docs = {
    "d1": "Ice cream is cold and sweet",
    "d2": "Cold weather, hot soup",
    "d3": "Cream soup with ice",
}
index = defaultdict(dict)                # word -> {doc_id: [positions]}
for doc_id, text in docs.items():
    for pos, word in enumerate(tokenize(text)):
        index[word].setdefault(doc_id, []).append(pos)

for word in ["ice", "cream", "cold", "soup"]:
    print(f"{word:6} {index[word]}")

both = set(index["ice"]) & set(index["cream"])     # AND query: intersect the doc sets
print("ice AND cream:", sorted(both))`
        }
      ]
    },
    {
      heading: 'Step 3: Rank with TF-IDF',
      html: `
        <p>Many documents may match; which first? <b>TF-IDF</b> scores each (word, document) pair:</p>
        <ul>
          <li><b>TF</b> (term frequency): how often the word appears in this document, divided by the document's length. More mentions, more relevant.</li>
          <li><b>IDF</b> (inverse document frequency): <code>log(N / df)</code>, where N is the number of documents and df how many contain the word. Rare words are worth more than words found everywhere.</li>
        </ul>
        <p>A document's score for a query is the sum of TF × IDF over the query words.</p>`,
      examples: [
        {
          code: py`import math
from collections import Counter

docs = {
    "d1": "python python snake".split(),
    "d2": "python code tutorial code".split(),
    "d3": "snake zoo animals".split(),
}
N = len(docs)
df = Counter(word for words in docs.values() for word in set(words))

def score(query, doc_id):
    words = docs[doc_id]
    tf = Counter(words)
    return sum(tf[w] / len(words) * math.log(N / df[w]) for w in query if w in df)

for q in (["python"], ["snake"], ["python", "code"]):
    ranked = sorted(docs, key=lambda d: -score(q, d))
    print(q, [(d, round(score(q, d), 3)) for d in ranked if score(q, d) > 0])`
        }
      ],
      tip: 'Real engines use refinements such as BM25, which stops very long documents from winning just by repeating a word, but the idea is the same.'
    },
    {
      heading: 'Step 4: Phrases and snippets',
      html: `
        <p>A <b>phrase</b> query matches only when the words appear next to each other: for each candidate document, check whether some position <code>p</code> of the first word has the second word at <code>p + 1</code>, the third at <code>p + 2</code>, and so on. Sets of positions make each check fast.</p>
        <p>A <b>snippet</b> shows the words around the first match, with the matched words highlighted, so the user can see why a result was chosen.</p>`,
      examples: [
        {
          code: py`import re

text = "Homemade ice cream is easy. You need cream, sugar and ice. Ice cream keeps for a week."
words = re.findall(r"\w+", text.lower())
positions = {}
for i, w in enumerate(words):
    positions.setdefault(w, set()).add(i)

def phrase_at(phrase):
    first, *rest = phrase
    return sorted(p for p in positions.get(first, ())
                  if all(p + k + 1 in positions.get(w, ()) for k, w in enumerate(rest)))

hits = phrase_at(["ice", "cream"])
print("phrase starts at word", hits)

def snippet(words, start, length, width=3):
    lo, hi = max(0, start - width), start + length + width
    out = [f"[{w}]" if start <= i < start + length else w for i, w in enumerate(words[lo:hi], lo)]
    return ("..." if lo > 0 else "") + " ".join(out) + ("..." if hi < len(words) else "")
print(snippet(words, hits[1], 2))`
        }
      ]
    }
  ],
  mistakes: [
    'Tokenizing documents and queries differently, so nothing ever matches.',
    'Scanning every document for every query instead of building an index once.',
    'Ranking only by how many times a word appears, so long documents and common words win.',
    'Forgetting that an AND query is an intersection and OR is a union of document sets.',
    'Saving the index with sets or tuples as JSON without converting them.'
  ],
  recap: [
    'Same tokenizer for documents and queries: casefold, strip accents, drop stop words.',
    'Inverted index: word → {doc: [positions]}.',
    'TF-IDF: frequent in this document, rare overall, scores high.',
    'Phrases need consecutive positions; snippets show the match in context.'
  ],
  exercises: [
    {
      id: 'cap6-index',
      title: 'Build the index',
      instructions: `<p>Write <code>tokenize(text)</code> (casefold, strip accents with NFD, keep <code>[a-z0-9]+</code> runs, drop words in <code>STOP</code>) and <code>build_index(docs)</code>, where <code>docs</code> maps an id to text. Return a dict <code>word → {doc_id: [positions]}</code>, with positions counted in the <b>tokenized</b> list (after stop words are removed).</p>`,
      starter: py`import re, unicodedata

STOP = {"a", "an", "and", "the", "of", "to", "in", "is", "it", "on", "for"}

def tokenize(text):
    return []

def build_index(docs):
    return {}`,
      hint: 'index = {}; for doc_id, text in docs.items(): for pos, w in enumerate(tokenize(text)): index.setdefault(w, {}).setdefault(doc_id, []).append(pos).',
      solution: py`import re, unicodedata

STOP = {"a", "an", "and", "the", "of", "to", "in", "is", "it", "on", "for"}

def tokenize(text):
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch)).casefold()
    return [w for w in re.findall(r"[a-z0-9]+", text) if w not in STOP]

def build_index(docs):
    index = {}
    for doc_id, text in docs.items():
        for pos, word in enumerate(tokenize(text)):
            index.setdefault(word, {}).setdefault(doc_id, []).append(pos)
    return index`,
      tests: py`
test('tokenize', lambda: assert_equal(tokenize("The Café is OPEN, on Sundays: 9-5!"), ["cafe", "open", "sundays", "9", "5"]))
D = {"a": "Cold ice and cold cream", "b": "Crème glacée is ice cream", "c": ""}
idx = build_index(D)
test('positions', lambda: assert_equal(idx["cold"], {"a": [0, 2]}))
test('across docs', lambda: assert_equal(idx["ice"], {"a": [1], "b": [2]}))
test('accents', lambda: assert_equal(idx["creme"], {"b": [0]}))
test('no stop words', lambda: assert_true("and" not in idx and "is" not in idx, "Stop words should not be indexed."))
`
    },
    {
      id: 'cap6-tfidf',
      title: 'TF-IDF ranking',
      instructions: `<p>Given an index (word → {doc: [positions]}) and <code>lengths</code> (doc → number of tokens), write <code>rank(query_words, index, lengths)</code>: the documents that contain <b>at least one</b> query word, as a list of <code>(doc_id, score)</code> with the score rounded to 4 decimals, highest first, ties by doc id. Score = sum over query words of <code>tf × idf</code>, with <code>tf = count in doc / doc length</code> and <code>idf = log(N / df)</code>, where N is the number of documents in <code>lengths</code>. Repeated query words count once.</p>`,
      starter: py`import math

def rank(query_words, index, lengths):
    return []`,
      hint: 'scores = {}; for w in set(query_words): postings = index.get(w, {}); idf = math.log(N / len(postings)) if postings; for doc, pos in postings.items(): scores[doc] = scores.get(doc, 0) + len(pos) / lengths[doc] * idf.',
      solution: py`import math

def rank(query_words, index, lengths):
    n = len(lengths)
    scores = {}
    for w in set(query_words):
        postings = index.get(w, {})
        if not postings:
            continue
        idf = math.log(n / len(postings))
        for doc, positions in postings.items():
            scores[doc] = scores.get(doc, 0) + len(positions) / lengths[doc] * idf
    return sorted(((d, round(s, 4)) for d, s in scores.items()), key=lambda ds: (-ds[1], ds[0]))`,
      tests: py`
IDX = {"python": {"d1": [0, 1], "d2": [0]}, "snake": {"d1": [2], "d3": [0]}, "code": {"d2": [1, 3]}, "zoo": {"d3": [1]}}
L = {"d1": 3, "d2": 4, "d3": 3, "d4": 5}
test('one word', lambda: assert_equal(rank(["python"], IDX, L), [("d1", 0.4621), ("d2", 0.1733)]))
test('two words', lambda: assert_equal(rank(["python", "code"], IDX, L), [("d2", 0.8664), ("d1", 0.4621)]))
test('repeats count once', lambda: assert_equal(rank(["zoo", "zoo"], IDX, L), [("d3", 0.4621)]))
test('no match', lambda: assert_equal(rank(["java"], IDX, L), []))
`
    }
  ],
  quiz: [
    { q: 'What does an inverted index map?', options: ['Documents to their text', 'Words to the documents (and positions) where they appear', 'Queries to results', 'Positions to words'], answer: 1, explain: 'Like the index at the back of a book.' },
    { q: 'Why does IDF give "the" almost no weight?', options: ['It is short', 'It appears in nearly every document, so log(N / df) is close to 0', 'It is a stop word in Python', 'It has no vowels'], answer: 1, explain: 'Rare words distinguish documents; common ones do not.' },
    { q: 'How is "ice AND cream" answered with the index?', options: ['Union of the two document sets', 'Intersection of the two document sets', 'Only the first word', 'Scanning every document'], answer: 1, explain: 'Documents must contain both words.' },
    { q: 'What extra information does a phrase query need?', options: ['Document titles', 'Word positions', 'File sizes', 'Nothing'], answer: 1, explain: 'The words must be at consecutive positions.' }
  ],
  project: {
    id: 'cap6-full',
    title: 'Project: The search engine',
    instructions: `<p>The folder <code>docs/</code> holds text files. Write <code>class SearchEngine</code>:</p>
      <ul>
        <li><code>add_folder(path)</code>: index every <code>*.txt</code> file in the folder (sorted by name). The doc id is the file name without <code>.txt</code>. Use the given <code>tokenize</code>.</li>
        <li><code>search(query, limit=10)</code>: return a list of <code>(doc_id, score)</code> ranked by TF-IDF as in the exercise (4 decimals, highest first, ties by id). Plain words are an <b>AND</b> query: only documents containing every query word. Text in double quotes is a <b>phrase</b> that must appear as consecutive tokens, for example <code>'"ice cream" recipe'</code>. Score only by the individual words. An empty query returns <code>[]</code>.</li>
        <li><code>snippet(doc_id, query, width=3)</code>: the tokenized document around the <b>first</b> position of the first query word, from <code>width</code> tokens before to <code>width</code> after (the word itself included), with every query word wrapped in <code>[ ]</code>, joined by spaces, with <code>"..."</code> at the start and/or end if cut.</li>
        <li><code>save(path)</code> and <code>classmethod load(path)</code> store the index and lengths as JSON, so a loaded engine gives the same search results.</li>
      </ul>`,
    starter: py`import re, os, json, math, unicodedata

STOP = {"a", "an", "and", "the", "of", "to", "in", "is", "it", "on", "for", "with"}

def tokenize(text):
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch)).casefold()
    return [w for w in re.findall(r"[a-z0-9]+", text) if w not in STOP]

class SearchEngine:
    pass`,
    hint: 'Store self.index (word -> {doc: [positions]}), self.lengths and self.tokens (doc -> token list). For a query: phrases = re.findall(r\'"([^"]*)"\', q); words = tokenize(q.replace(\'"\', " ")). Candidates = intersection of the doc sets of all words; then keep docs where every phrase matches; then rank.',
    solution: py`import re, os, json, math, unicodedata

STOP = {"a", "an", "and", "the", "of", "to", "in", "is", "it", "on", "for", "with"}

def tokenize(text):
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch)).casefold()
    return [w for w in re.findall(r"[a-z0-9]+", text) if w not in STOP]

class SearchEngine:
    def __init__(self):
        self.index = {}
        self.tokens = {}

    def add(self, doc_id, text):
        words = tokenize(text)
        self.tokens[doc_id] = words
        for pos, w in enumerate(words):
            self.index.setdefault(w, {}).setdefault(doc_id, []).append(pos)

    def add_folder(self, path):
        for name in sorted(os.listdir(path)):
            if name.endswith(".txt"):
                with open(os.path.join(path, name), encoding="utf-8") as f:
                    self.add(name[:-4], f.read())

    def _has_phrase(self, doc_id, phrase):
        if not phrase:
            return True
        first, *rest = phrase
        spots = {w: set(self.index.get(w, {}).get(doc_id, [])) for w in phrase}
        return any(all(p + k + 1 in spots[w] for k, w in enumerate(rest)) for p in spots[first])

    def search(self, query, limit=10):
        phrases = [tokenize(p) for p in re.findall(r'"([^"]*)"', query)]
        words = list(dict.fromkeys(tokenize(query.replace('"', " "))))
        if not words:
            return []
        candidates = set(self.tokens)
        for w in words:
            candidates &= set(self.index.get(w, {}))
        candidates = {d for d in candidates if all(self._has_phrase(d, p) for p in phrases)}
        n = len(self.tokens)
        scores = {}
        for d in candidates:
            s = 0
            for w in words:
                postings = self.index[w]
                s += len(postings[d]) / len(self.tokens[d]) * math.log(n / len(postings))
            scores[d] = round(s, 4)
        return sorted(scores.items(), key=lambda ds: (-ds[1], ds[0]))[:limit]

    def snippet(self, doc_id, query, width=3):
        words = tokenize(query.replace('"', " "))
        toks = self.tokens[doc_id]
        start = self.index[words[0]][doc_id][0]
        lo, hi = max(0, start - width), min(len(toks), start + width + 1)
        shown = [f"[{t}]" if t in words else t for t in toks[lo:hi]]
        return ("..." if lo > 0 else "") + " ".join(shown) + ("..." if hi < len(toks) else "")

    def save(self, path):
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"index": self.index, "tokens": self.tokens}, f)

    @classmethod
    def load(cls, path):
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        engine = cls()
        engine.index, engine.tokens = data["index"], data["tokens"]
        return engine`,
    files: {
      'docs/icecream.txt': 'Homemade ice cream is easy. Whip the cream, add sugar, then freeze. Ice cream keeps for a week.',
      'docs/sorbet.txt': 'Sorbet has no cream. Blend fruit with sugar and ice, then freeze it.',
      'docs/coffee.txt': 'Iced coffee: pour cold coffee over ice. Add a spoon of cream if you like.',
      'docs/python.txt': 'Python is a programming language. The cream of Python libraries is in the standard library.',
      'docs/notes.md': 'ice cream ice cream ice cream'
    },
    tests: py`
e = SearchEngine()
e.add_folder("docs")
test('only .txt files', lambda: assert_equal(sorted(e.tokens), ["coffee", "icecream", "python", "sorbet"]))
test('AND query', lambda: assert_equal([d for d, s in e.search("ice cream")], ["icecream", "sorbet", "coffee"]))
test('scores', lambda: assert_equal(e.search("ice cream")[0], ("icecream", 0.0411)))
test('phrase', lambda: assert_equal([d for d, s in e.search('"ice cream"')], ["icecream"]))
test('phrase plus word', lambda: assert_equal(e.search('"standard library" python'), [("python", 0.6931)]))
test('no match and empty', lambda: assert_equal((e.search("pizza"), e.search("   "), e.search("the")), ([], [], [])))
test('limit', lambda: assert_equal(len(e.search("cream", limit=2)), 2))
test('snippet', lambda: assert_equal(e.snippet("coffee", "ice cream"), "...cold coffee over [ice] add spoon [cream]..."))
test('snippet at start', lambda: assert_equal(e.snippet("icecream", "homemade", width=2), "[homemade] ice cream..."))
def round_trip():
    e.save("index.json")
    f = SearchEngine.load("index.json")
    assert_equal(f.search("ice cream"), e.search("ice cream"))
    assert_equal(f.search('"ice cream"'), e.search('"ice cream"'))
test('save and load', round_trip)
`
  }
});
