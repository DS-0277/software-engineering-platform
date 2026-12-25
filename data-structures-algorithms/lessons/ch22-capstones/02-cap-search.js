window.LESSONS.push({
  id: 'cap-search',
  title: 'Search Box with Typo Help',
  summary: 'Suggestions while you type, and "Did you mean…?" when a finger slips.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>You type <code>par</code>, and the box suggests <code>parcel</code>, <code>park</code>, <code>party</code>: the words that people search most often. You type <code>pracel</code>, and it asks: "Did you mean <code>parcel</code>?"</p>`
    },
    {
      heading: 'The plan',
      html: `
        <ol><li>A <b>trie</b> (Chapter 13) finds all words with a given beginning. In each node we keep the <b>three best</b> words. Then a suggestion costs only as many steps as you typed letters.</li><li>The <b>edit distance</b> (Chapter 18) says how far a wrong word is from a right one. We only want distances up to 2, so we can stop early.</li><li>Compare the wrong word only with words of <b>similar length</b>. That saves most of the work.</li><li>Mistakes at the keyboard are often two <b>swapped</b> neighbours: <code>pracel</code>. We count that as one mistake.</li></ol>`,
      examples: [
        { code: py`
from functools import cache

def distance(a, b):                                   # with swapped neighbours as one mistake
    @cache
    def d(i, j):
        if not i or not j:
            return i + j
        best = min(d(i - 1, j) + 1, d(i, j - 1) + 1, d(i - 1, j - 1) + (a[i - 1] != b[j - 1]))
        if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
            best = min(best, d(i - 2, j - 2) + 1)
        return best
    return d(len(a), len(b))

print(distance("pracel", "parcel"), distance("kitten", "sitting"))
` }
      ],
      tip: 'Real search boxes also learn from clicks, and they know which letters are neighbours on the keyboard. But the skeleton is this one.'
    }
  ],
  exercises: [
    {
      id: 'cap-search-1',
      title: 'Milestone 1: suggestions',
      instructions: `<p>Write the class <code>Trie(words)</code>: <code>words</code> is a dictionary word to number of searches. <code>suggest(start, k=3)</code> returns up to <code>k</code> words with this beginning, the most searched first, and words with equal numbers in alphabetical order. An unknown beginning gives an empty list. <code>k</code> is at most 3. Store the best 3 in each node, so that <code>suggest</code> needs no search.</p>`,
      starter: py`
class Trie:
    def __init__(self, words):
        pass

    def suggest(self, start, k=3):
        pass
`,
      hint: 'Put the words in from best to worst: sorted(words, key=lambda w: (-words[w], w)). Then each node only takes the first three words that pass by.',
      solution: py`
class Trie:
    def __init__(self, words):
        self.root = {"best": []}
        for w in sorted(words, key=lambda w: (-words[w], w)):
            node = self.root
            node["best"] = (node["best"] + [w])[:3]
            for c in w:
                node = node.setdefault(c, {"best": []})
                node["best"] = (node["best"] + [w])[:3]

    def suggest(self, start, k=3):
        node = self.root
        for c in start:
            if c not in node:
                return []
            node = node[c]
        return node["best"][:k]
`,
      tests: py`
W = {"parcel": 90, "park": 50, "party": 50, "paper": 70, "post": 20, "a": 1}
@test("The most searched first")
def _(): t = Trie(W); assert_equal([t.suggest("pa"), t.suggest("par"), t.suggest("park"), t.suggest("p", 1)], [["parcel", "paper", "park"], ["parcel", "park", "party"], ["park"], ["parcel"]])
@test("Nothing found, and the empty beginning")
def _(): t = Trie(W); assert_equal([t.suggest("x"), t.suggest("parks"), t.suggest("", 2), Trie({}).suggest("a")], [[], [], ["parcel", "paper"], []])
@test("Many words")
def _():
    t = Trie({f"w{i}": i for i in range(5000)})
    for _ in range(20000): t.suggest("w49")
    assert_equal(t.suggest("w49"), ["w4999", "w4998", "w4997"])
`
    },
    {
      id: 'cap-search-2',
      title: 'Milestone 2: is it close enough?',
      instructions: `<p>Write <code>close(a, b, limit)</code>: the number of mistakes between <code>a</code> and <code>b</code> (put in, take out, change, or swap two neighbours), or <code>None</code> if it is more than <code>limit</code>. Stop early: if the lengths differ by more than <code>limit</code>, or if a whole row of the table is above the limit. Without recursion.</p>`,
      starter: py`
def close(a, b, limit):
    pass

print(close("pracel", "parcel", 2), close("cat", "elephant", 2))
`,
      hint: 'Keep three rows: two back, one back, and the new one. The swap looks at the row two back. Because of the swap, stop only if the smallest number of the new row AND of the row before are above the limit.',
      solution: py`
def close(a, b, limit):
    if abs(len(a) - len(b)) > limit:
        return None
    older, old = None, list(range(len(b) + 1))
    for i, x in enumerate(a, start=1):
        row = [i]
        for j, y in enumerate(b, start=1):
            best = min(old[j] + 1, row[j - 1] + 1, old[j - 1] + (x != y))
            if i > 1 and j > 1 and x == b[j - 2] and a[i - 2] == y:
                best = min(best, older[j - 2] + 1)
            row.append(best)
        if min(row) > limit and min(old) > limit:
            return None
        older, old = old, row
    return old[-1] if old[-1] <= limit else None

print(close("pracel", "parcel", 2), close("cat", "elephant", 2))
`,
      tests: py`
test('close("pracel", "parcel", 2) gives 1', lambda: assert_equal(close("pracel", "parcel", 2), 1))
test('close("cat", "elephant", 2) gives None', lambda: assert_equal(close("cat", "elephant", 2), None))
test('close("parcel", "parcel", 0) gives 0', lambda: assert_equal(close("parcel", "parcel", 0), 0))
test('close("kitten", "sitting", 3) gives 3', lambda: assert_equal(close("kitten", "sitting", 3), 3))
test('close("kitten", "sitting", 2) gives None', lambda: assert_equal(close("kitten", "sitting", 2), None))
test('close("", "ab", 2) gives 2', lambda: assert_equal(close("", "ab", 2), 2))
test('close("ab", "ba", 1) gives 1', lambda: assert_equal(close("ab", "ba", 1), 1))
test('close("abcdef", "badcfe", 3) gives 3', lambda: assert_equal(close("abcdef", "badcfe", 3), 3))
test('close("a" * 3000, "b" * 3000, 2) gives None', lambda: assert_equal(close("a" * 3000, "b" * 3000, 2), None))
`
    },
    {
      id: 'cap-search-3',
      title: 'Milestone 3: did you mean?',
      instructions: `<p>Write <code>did_you_mean(words, typed)</code>: <code>words</code> is a dictionary word to number of searches. Return the best known word with at most 2 mistakes, or <code>None</code>. Fewer mistakes win, then more searches, then the alphabet. For typed words with up to 3 letters allow only <b>1</b> mistake. Use your <code>close</code>.</p>`,
      starter: py`
def did_you_mean(words, typed):
    pass
`,
      hint: 'Collect (mistakes, −searches, word) for all words where close gives a number, and take the min.',
      solution: py`
def close(a, b, limit):
    if abs(len(a) - len(b)) > limit:
        return None
    older, old = None, list(range(len(b) + 1))
    for i, x in enumerate(a, start=1):
        row = [i]
        for j, y in enumerate(b, start=1):
            best = min(old[j] + 1, row[j - 1] + 1, old[j - 1] + (x != y))
            if i > 1 and j > 1 and x == b[j - 2] and a[i - 2] == y:
                best = min(best, older[j - 2] + 1)
            row.append(best)
        if min(row) > limit and min(old) > limit:
            return None
        older, old = old, row
    return old[-1] if old[-1] <= limit else None

def did_you_mean(words, typed):
    limit = 1 if len(typed) <= 3 else 2
    found = [(m, -n, w) for w, n in words.items() if (m := close(typed, w, limit)) is not None]
    return min(found)[2] if found else None
`,
      tests: py`
W = {"parcel": 90, "park": 50, "party": 50, "paper": 70, "post": 20, "past": 30, "map": 5}
@test("The nearest word")
def _(): assert_equal([did_you_mean(W, w) for w in ("pracel", "parcle", "parkk", "map")], ["parcel", "parcel", "park", "map"])
@test("Equal mistakes: more searches win, then the alphabet")
def _(): assert_equal([did_you_mean(W, "pist"), did_you_mean({"cat": 1, "bat": 1}, "rat")], ["past", "bat"])
@test("Short words allow only one mistake")
def _(): assert_equal([did_you_mean(W, "mxx"), did_you_mean(W, "mup"), did_you_mean(W, "xylophone"), did_you_mean({}, "a")], [None, "map", None, None])
@test("Many words")
def _(): import random; r = random.Random(3); w = {"".join(r.choice("abcdefgh") for _ in range(r.randint(4, 14))): i for i in range(3000)}; w["zzzparcelzzz"] = 1; assert_equal(did_you_mean(w, "zzzpracelzzz"), "zzzparcelzzz")
`
    }
  ],
  quiz: [
    { q: 'Why do we store the best words in each node of the trie?', options: ['To save memory', 'A suggestion then needs only one step for each typed letter', 'The trie would not work without it'], answer: 1, explain: 'We pay with memory, and once when we build it.' },
    { q: 'What saves the most work in <code>close</code>?', options: ['Words with a very different length are thrown out at once', 'The variable names', 'Sorting the letters'], answer: 0, explain: 'Comparing two numbers instead of filling a table.' },
    { q: 'Why only one mistake for short words?', options: ['Short words have no mistakes', 'It is quicker', 'With two mistakes, "cat" would fit almost every short word'], answer: 2, explain: 'A suggestion should not be a guess at random.' }
  ],
  project: {
    id: 'cap-search-p',
    title: 'The search box',
    instructions: `<p>Write the class <code>SearchBox(words)</code>:</p>
      <ul><li><code>type(text)</code>: returns <code>("found", [up to 3 words])</code> if words begin with this text. Otherwise <code>("did you mean", word)</code>, or <code>("nothing", None)</code>. Capital letters and spaces at the ends do not matter. For an empty text: <code>("nothing", None)</code>.</li><li><code>search(word)</code>: the user really searched for this word (cleaned in the same way). Its number grows by 1, so it can climb in the suggestions. A new word starts with 1. Empty texts are ignored.</li></ul>
      <p><code>type</code> is called far more often than <code>search</code>. After a <code>search</code> only the nodes on the way of this word may be changed. Do not build the trie again.</p>`,
    starter: py`
class SearchBox:
    def __init__(self, words):
        pass

    def type(self, text):
        pass

    def search(self, word):
        pass
`,
    hint: 'In each node on the way: put the word into "best" if it is missing, sort by (−number, word) and cut to 3. That is right, because only this one word went up.',
    solution: py`
def close(a, b, limit):
    if abs(len(a) - len(b)) > limit:
        return None
    older, old = None, list(range(len(b) + 1))
    for i, x in enumerate(a, start=1):
        row = [i]
        for j, y in enumerate(b, start=1):
            best = min(old[j] + 1, row[j - 1] + 1, old[j - 1] + (x != y))
            if i > 1 and j > 1 and x == b[j - 2] and a[i - 2] == y:
                best = min(best, older[j - 2] + 1)
            row.append(best)
        if min(row) > limit and min(old) > limit:
            return None
        older, old = old, row
    return old[-1] if old[-1] <= limit else None

class SearchBox:
    def __init__(self, words):
        self.count, self.root = {}, {"best": []}
        for w, n in words.items():
            self.count[w] = n
            self.lift(w)

    def lift(self, word):
        node = self.root
        for c in ["", *word]:
            if c:
                node = node.setdefault(c, {"best": []})
            best = node["best"]
            if word not in best:
                best.append(word)
            best.sort(key=lambda w: (-self.count[w], w))
            del best[3:]

    def type(self, text):
        text = text.strip().lower()
        if not text:
            return "nothing", None
        node = self.root
        for c in text:
            node = node.get(c)
            if node is None:
                break
        else:
            return "found", node["best"][:]
        limit = 1 if len(text) <= 3 else 2
        near = [(m, -n, w) for w, n in self.count.items() if (m := close(text, w, limit)) is not None]
        return ("did you mean", min(near)[2]) if near else ("nothing", None)

    def search(self, word):
        word = word.strip().lower()
        if word:
            self.count[word] = self.count.get(word, 0) + 1
            self.lift(word)
`,
    tests: py`
W = {"parcel": 90, "park": 50, "party": 50, "paper": 70, "post": 20}
@test("Suggestions")
def _(): b = SearchBox(W); assert_equal([b.type("pa"), b.type("  PAR "), b.type("post")], [("found", ["parcel", "paper", "park"]), ("found", ["parcel", "park", "party"]), ("found", ["post"])])
@test("Mistakes")
def _(): b = SearchBox(W); assert_equal([b.type("Pracel"), b.type("xylophone"), b.type("  ")], [("did you mean", "parcel"), ("nothing", None), ("nothing", None)])
@test("Searching changes the order")
def _():
    b = SearchBox(W); b.search("party"); assert_equal(b.type("par"), ("found", ["parcel", "party", "park"]))
    for _ in range(3): b.search(" Panda ")
    assert_equal(b.type("pan"), ("found", ["panda"])); b.search(""); assert_equal(b.type("pand"), ("found", ["panda"]))
@test("A fourth word can climb into the best three")
def _():
    b = SearchBox({"aa": 5, "ab": 4, "ac": 3, "ad": 3}); assert_equal(b.type("a")[1], ["aa", "ab", "ac"]); b.search("ad"); assert_equal(b.type("a")[1], ["aa", "ab", "ad"])
@test("Many searches")
def _():
    b = SearchBox({f"word{i}": i for i in range(3000)})
    for i in range(3000): b.search("word7"); 
    assert_equal(b.type("word")[1], ["word7", "word2999", "word2998"])
`
  }
});
